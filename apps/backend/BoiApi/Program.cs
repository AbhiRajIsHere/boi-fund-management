using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Text.Json.Serialization;

using FundManagementAPI.Data;
using BoiApi.Services;
using BoiApi.Models;
using BoiApi.Auth; // static token handler

using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Session;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

// ------------------ CONFIG LOADING (IMPORTANT) ------------------
var contentRoot = builder.Environment.ContentRootPath;
var programDataDir = Path.Combine(
    Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),
    "BoiApp"); // C:\ProgramData\BoiApp

var externalOverride = Path.Combine(programDataDir, "appsettings.override.json");

// The order matters: later providers override earlier ones.
builder.Configuration
    // base app settings (in your publish folder)
    .AddJsonFile("appsettings.json", optional: true, reloadOnChange: true)
    .AddJsonFile($"appsettings.{builder.Environment.EnvironmentName}.json", optional: true, reloadOnChange: true)

    // keep your existing extra file, plus allow external sibling
    .AddJsonFile("production.config", optional: true, reloadOnChange: true)
    .AddJsonFile(Path.Combine(programDataDir, "production.config"), optional: true, reloadOnChange: true)

    // external override file for ops
    .AddJsonFile(externalOverride, optional: true, reloadOnChange: true)

    // env vars override everything
    .AddEnvironmentVariables()                     // e.g., Jwt__Secret
    .AddEnvironmentVariables(prefix: "BoiApp__");  // e.g., BoiApp__Jwt__Secret
// ---------------------------------------------------------------

// ------------------ LOGGING ------------------------------------
builder.Logging.ClearProviders();
builder.Logging.AddLog4Net(Path.Combine(programDataDir, "log4net.config"));

// ------------------ CONNECTION STRING (for logging + EF) -------
var fundManagementConnectionString =
    builder.Configuration.GetConnectionString("FundManagementDB") ?? string.Empty;

// ------------------ 1) EF Core --------------------------------
builder.Services.AddDbContext<FundManagementContext>(options =>
    options.UseSqlServer(fundManagementConnectionString));

// ------------------ 2) Services & Controllers ------------------
builder.Services.AddSingleton<IImpsClient, MockImpsClient>();

builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.Preserve;
});

// Options bindings
builder.Services.Configure<AadhaarOptions>(builder.Configuration.GetSection("Aadhaar"));
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("Jwt"));
builder.Services.Configure<SmsSettings>(builder.Configuration.GetSection("SmsSettings"));
builder.Services.Configure<IsoClientSettings>(builder.Configuration.GetSection(IsoClientSettings.SectionName));

builder.Services.AddScoped<IIsoTransactionClient, IsoTransactionClient>();

builder.Services.AddHttpClient();
builder.Services.AddHttpContextAccessor();

// Aadhaar service (env-based)
if (builder.Environment.IsDevelopment())
    builder.Services.AddSingleton<IAadhaarService, MockAadhaarService>();
else
    builder.Services.AddSingleton<IAadhaarService, AadhaarService>();

// ------------------ 3) Session --------------------------------
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(opts =>
{
    opts.IdleTimeout = TimeSpan.FromMinutes(10);
    opts.Cookie.HttpOnly = true;
    opts.Cookie.IsEssential = true;
    // For cross-site iframe + HTTPS only:
    opts.Cookie.SameSite = SameSiteMode.None;
    opts.Cookie.SecurePolicy = CookieSecurePolicy.Always;
});

// ------------------ 4) AUTH (JWT + Static long-lived token) ----
var jwtSettings = new JwtSettings();
builder.Configuration.GetSection("Jwt").Bind(jwtSettings);

if (string.IsNullOrWhiteSpace(jwtSettings.Secret))
{
    throw new ArgumentNullException(nameof(jwtSettings.Secret),
        "JWT Secret missing in configuration.");
}

var key = Encoding.ASCII.GetBytes(jwtSettings.Secret);

builder.Services
    .AddAuthentication(options =>
    {
        // keep Bearer as the default (so existing JWT flow remains unchanged)
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),

            // Always validate issuer & audience against config
            ValidateIssuer = true,
            ValidIssuer = jwtSettings.Issuer,

            ValidateAudience = true,
            ValidAudience = jwtSettings.Audience,

            ClockSkew = TimeSpan.Zero,
            NameClaimType = ClaimTypes.Name,
            RoleClaimType = ClaimTypes.Role
        };
    })
    .AddScheme<AuthenticationSchemeOptions, StaticTokenAuthenticationHandler>(
        StaticTokenAuthenticationHandler.SchemeName,
        _ => { }
    );

// Authorization: a policy that allows EITHER JWT or the static token
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("JwtOrStatic", policy =>
    {
        policy.AddAuthenticationSchemes(
            JwtBearerDefaults.AuthenticationScheme,
            StaticTokenAuthenticationHandler.SchemeName
        );
        policy.RequireAuthenticatedUser();
    });
});

// ------------------ 5) CORS (values come from config) ----------
// ------------------ 5) CORS (values come from config) ----------
// Include all origins you actually use in dev & hosted environments
var angularOriginDev = builder.Configuration["Cors:AngularOriginDev"] ?? "http://localhost:4200";
var angularOriginHosted = builder.Configuration["Cors:AngularOriginHosted"] ?? "http://10.92.215.100:82";
// Only include embedder origin if that site’s JS calls your API directly
var embedderOriginHosted = builder.Configuration["Cors:EmbedderOrigin"] ?? "http://10.92.215.100:82";

builder.Services.AddCors(opts =>
{
    opts.AddPolicy("ApiCors", p =>
        p.WithOrigins(
             "http://localhost:4200",   // Angular dev (old port)
             "http://localhost:4201",   // Angular dev (current port)
             "http://localhost:82",     // if you still use this
             "http://10.92.215.100:82"  // hosted Angular
          )
         .AllowAnyMethod()
         .AllowAnyHeader()
         .AllowCredentials()
    );
});


// ------------------ 6) Swagger (with JWT) ----------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(opts =>
{
    opts.SwaggerDoc("v1", new OpenApiInfo { Title = "My API", Version = "v1" });

    opts.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    opts.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id   = "Bearer"
                },
                Scheme = "oauth2",
                Name   = "Bearer",
                In     = ParameterLocation.Header
            },
            new List<string>()
        }
    });
});

var app = builder.Build();

// ------------------ EXTRA STARTUP LOGGING ----------------------
var buildStamp = "BoiApi BUILD 2025-12-15-01";
app.Logger.LogInformation("=== {BuildStamp} ===", buildStamp);
app.Logger.LogInformation("Environment: {Env}", app.Environment.EnvironmentName);
app.Logger.LogInformation("ContentRootPath: {ContentRoot}", app.Environment.ContentRootPath);
app.Logger.LogInformation("FundManagementDB connection string configured: {HasConn}",
    !string.IsNullOrWhiteSpace(fundManagementConnectionString));

app.Logger.LogInformation("CORS AngularOriginDev: {Origin}", angularOriginDev);
app.Logger.LogInformation("CORS AngularOriginHosted: {Origin}", angularOriginHosted);
app.Logger.LogInformation("CORS EmbedderOrigin: {Origin}", embedderOriginHosted);

// ------------------ 7) Middleware pipeline ---------------------
// Show detailed errors only in Development
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}

app.Logger.LogInformation("Configuring Swagger middleware...");
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    app.Logger.LogInformation("Swagger UI configured at /swagger");
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "My API v1");
    c.RoutePrefix = "swagger"; // so URL is /swagger
});
app.Logger.LogInformation("Swagger middleware configured.");

// We are NOT forcing HTTPS here because the IIS site is http:81 only.
// If later you add HTTPS binding, you can re-enable this:
// app.UseHttpsRedirection();
// app.UseHsts();

// (Optional) CSP header on API responses (off by default).
var enableApiCsp = builder.Configuration.GetValue("Security:EmitApiCspHeader", false);
if (enableApiCsp)
{
    var frameAncestors = builder.Configuration["Security:Csp:FrameAncestors"]
                        ?? "'self' https://partner.example.com";

    app.Logger.LogInformation("Enabling CSP header with frame-ancestors: {FrameAncestors}", frameAncestors);

    app.Use(async (ctx, next) =>
    {
        ctx.Response.Headers["Content-Security-Policy"] =
            $"default-src 'self'; frame-ancestors {frameAncestors}; " +
            $"frame-src * blob: data:; img-src * blob: data:; " +
            $"script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';";
        ctx.Response.Headers.Remove("X-Frame-Options");
        await next();
    });
}
else
{
    app.Logger.LogInformation("CSP header middleware disabled (Security:EmitApiCspHeader = false).");
}

// CORS must be before auth
app.Logger.LogInformation("Enabling CORS policy 'ApiCors'.");
app.UseCors("ApiCors");

app.UseSession();
app.UseAuthentication();
app.UseAuthorization();

// Apply the "JwtOrStatic" policy globally (or decorate controllers)
app.Logger.LogInformation("Mapping controllers with 'JwtOrStatic' authorization policy.");
app.MapControllers().RequireAuthorization("JwtOrStatic");

app.Logger.LogInformation("Starting web application...");
app.Run();
