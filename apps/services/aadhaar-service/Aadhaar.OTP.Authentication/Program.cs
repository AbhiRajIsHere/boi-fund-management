using System.IO;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------------------------------------
// 1) Configuration layering (external first, then in-app)
// ---------------------------------------------------------
// External overlay (machine-specific)
var externalConfigDir = @"C:\ProgramData\AadhaarOtpAuth";
var externalProductionConfig = Path.Combine(externalConfigDir, "production.config");
if (File.Exists(externalProductionConfig))
{
    builder.Configuration.AddJsonFile(externalProductionConfig, optional: true, reloadOnChange: true);
}
// In-app fallback (appsettings.json / appsettings.Development.json are auto-loaded)

// ---------------------------------------------------------
// 2) Logging (prefer external log4net.config, fallback to local)
// ---------------------------------------------------------
builder.Logging.ClearProviders();
var externalLog4Net = Path.Combine(externalConfigDir, "log4net.config");
var log4netPathToUse = File.Exists(externalLog4Net) ? externalLog4Net : "log4net.config";
builder.Logging.AddLog4Net(log4netPathToUse);

// ---------------------------------------------------------
// 3) CORS (from config so you don’t edit code post-deploy)
// ---------------------------------------------------------
// Config shape:
// "Cors": {
//   "AllowAll": false,
//   "AllowedOrigins": [ "http://localhost:4200", "https://partner.example.com" ]
// }
var corsSection = builder.Configuration.GetSection("Cors");
var allowAll = corsSection.GetValue<bool>("AllowAll");
var allowedOrigins = corsSection.GetSection("AllowedOrigins").Get<string[]>()
                     ?? new[] { "http://localhost:4200" };

const string CorsPolicy = "AadhaarOtpCors";

builder.Services.AddCors(options =>
{
    if (allowAll)
    {
        options.AddPolicy(CorsPolicy, p => p
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader());
    }
    else
    {
        options.AddPolicy(CorsPolicy, p => p
            .WithOrigins(allowedOrigins)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials());
    }
});

// ---------------------------------------------------------
// 4) Settings + Dependencies
// ---------------------------------------------------------
builder.Services.Configure<AadhaarSettings>(builder.Configuration.GetSection("AadhaarSettings"));
builder.Services.AddHttpClient();

// NOTE: Replace IAadhaarService/AadhaarService with your actual types/namespaces
builder.Services.AddScoped<IAadhaarService, AadhaarService>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.Logger.LogInformation("?? Aadhaar.Otp.Authentication starting…");

// ---------------------------------------------------------
// 5) Middleware pipeline
// ---------------------------------------------------------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// CORS before controllers
app.UseCors(CorsPolicy);

app.UseAuthorization();

app.MapControllers();

// simple health probe
app.MapGet("/healthz", () => Results.Ok(new { status = "ok", service = "Aadhaar.Otp.Authentication" }));

app.Logger.LogInformation("? Endpoints mapped.");
app.Run();


// -----------------------------
// Settings POCO (unchanged)
// -----------------------------
public class AadhaarSettings
{
    public string ApiVersion { get; set; }
    public string PidVersion { get; set; }
    public string AuaCode { get; set; }
    public string SubAuaCode { get; set; }
    public string AuaLicenseKey { get; set; }
    public string AsaLicenseKey { get; set; }
    public bool IsStaging { get; set; }
    public string StagingAuthUrl { get; set; }
    public string ProductionAuthUrl { get; set; }
    public string StagingOtpUrl { get; set; }
    public string ProductionOtpUrl { get; set; }
    public string DigitalCertThumbprint { get; set; }
    public string UidaiPublicKeyCertPath { get; set; }
}
