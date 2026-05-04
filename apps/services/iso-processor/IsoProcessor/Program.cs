// Program.cs

using IsoProcessor.Services;
using Serilog;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Debug()
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File(
        path: "logs/isoprocessor-.log",
        rollingInterval: RollingInterval.Day,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {Message:lj}{NewLine}{Exception}"
    )
    .CreateLogger();

try
{
    Log.Information("Starting up the IsoProcessor web host...");

    var builder = WebApplication.CreateBuilder(args);

    // Load optional external settings (hot-reload enabled)
    builder.Configuration.AddJsonFile("external.settings.json", optional: true, reloadOnChange: true);

    // Use Serilog
    builder.Host.UseSerilog();

    // -------------------- CORS: allow your Angular app --------------------
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("Frontend", policy =>
        {
            policy
                .WithOrigins(
                    "http://localhost:4200",
                    "https://localhost:4200",
                    "http://127.0.0.1:4200",
                    "https://127.0.0.1:4200"
                // add more origins if your FE runs elsewhere
                )
                .AllowAnyHeader()
                .AllowAnyMethod();
            // .AllowCredentials(); // enable only if you send cookies across origins
        });
    });
    // ---------------------------------------------------------------------

    // MVC / API
    builder.Services.AddControllers();
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen();

    // App services
    builder.Services.AddScoped<IIsoMessageService, IsoMessageService>();
    builder.Services.AddSingleton<IIsoTcpClient, IsoTcpClient>();

    var app = builder.Build();

    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    app.UseHttpsRedirection();

    // CORS MUST come before Authorization and MapControllers
    app.UseCors("Frontend");

    app.UseAuthorization();

    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Host terminated unexpectedly.");
}
finally
{
    Log.CloseAndFlush();
}
