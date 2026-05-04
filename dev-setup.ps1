# BOI Fund Management - Local Development Setup
# Run: .\dev-setup.ps1

param(
    [string]$Action = "start",
    [string]$Service = "all"
)

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendPath = "$repoRoot\apps\frontend\sakai-ng"
$backendPath = "$repoRoot\apps\backend\BoiApi"
$isoPath = "$repoRoot\apps\services\iso-processor"
$aadhaarPath = "$repoRoot\apps\services\aadhaar-service"

function Start-Frontend {
    Write-Host "🚀 Starting Frontend (Port 4200)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit -Command cd '$frontendPath'; ng serve"
}

function Start-Backend {
    Write-Host "🚀 Starting Backend (Port 7160)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit -Command cd '$backendPath'; `$env:ConnectionStrings__FundManagementDB='Server=TECHSAPPHIRE;Database=FundManagementDB;User Id=sa;Password=abhi2307;TrustServerCertificate=True;'; dotnet run"
}

function Start-IsoProcessor {
    Write-Host "🚀 Starting ISO Processor (Port 5000)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit -Command cd '$isoPath'; dotnet run"
}

function Start-AadhaarService {
    Write-Host "🚀 Starting Aadhaar Service (Port 5001)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit -Command cd '$aadhaarPath'; dotnet run"
}

function Start-All {
    Write-Host "🎯 Starting All Services..." -ForegroundColor Cyan
    Write-Host ""
    Start-Frontend
    Start-Sleep -Seconds 2
    Start-Backend
    Start-Sleep -Seconds 2
    Start-IsoProcessor
    Start-Sleep -Seconds 2
    Start-AadhaarService

    Write-Host ""
    Write-Host "✅ All services started!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available at:" -ForegroundColor Yellow
    Write-Host "  Frontend:        http://localhost:4200" -ForegroundColor Cyan
    Write-Host "  Backend:         http://localhost:7160" -ForegroundColor Cyan
    Write-Host "  API Docs:        http://localhost:7160/swagger" -ForegroundColor Cyan
    Write-Host "  ISO Processor:   http://localhost:5000" -ForegroundColor Cyan
    Write-Host "  Aadhaar Service: http://localhost:5001" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📚 Documentation:" -ForegroundColor Yellow
    Write-Host "  - README.md" -ForegroundColor Cyan
    Write-Host "  - CONSOLIDATION_GUIDE.md" -ForegroundColor Cyan
}

function Start-Docker {
    Write-Host "🐳 Starting services with Docker..." -ForegroundColor Cyan
    Set-Location $repoRoot
    docker-compose up -d
    Write-Host "✅ Docker services started!" -ForegroundColor Green
    Write-Host ""
    Write-Host "View logs: docker-compose logs -f" -ForegroundColor Yellow
}

function Stop-Docker {
    Write-Host "🛑 Stopping Docker services..." -ForegroundColor Red
    Set-Location $repoRoot
    docker-compose down
    Write-Host "✅ Docker services stopped!" -ForegroundColor Green
}

function Show-Status {
    Write-Host "📊 Service Status:" -ForegroundColor Cyan
    Write-Host ""

    $ports = @{
        "Frontend (4200)"        = "http://localhost:4200"
        "Backend (7160)"         = "http://localhost:7160/swagger"
        "ISO Processor (5000)"   = "http://localhost:5000/swagger"
        "Aadhaar Service (5001)" = "http://localhost:5001/swagger"
    }

    foreach ($service in $ports.GetEnumerator()) {
        try {
            $response = Invoke-WebRequest -Uri $service.Value -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
            Write-Host "✅ $($service.Key)" -ForegroundColor Green
        }
        catch {
            Write-Host "❌ $($service.Key)" -ForegroundColor Red
        }
    }
}

# Main script
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "BOI Fund Management - Dev Setup" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

switch ($Action.ToLower()) {
    "start" {
        if ($Service -eq "all") {
            Start-All
        }
        elseif ($Service -eq "frontend") {
            Start-Frontend
        }
        elseif ($Service -eq "backend") {
            Start-Backend
        }
        elseif ($Service -eq "iso") {
            Start-IsoProcessor
        }
        elseif ($Service -eq "aadhaar") {
            Start-AadhaarService
        }
        elseif ($Service -eq "docker") {
            Start-Docker
        }
    }
    "stop" {
        if ($Service -eq "docker") {
            Stop-Docker
        }
        else {
            Write-Host "⚠️ Use Ctrl+C to stop local services" -ForegroundColor Yellow
        }
    }
    "status" {
        Show-Status
    }
    "help" {
        Write-Host "Usage: .\dev-setup.ps1 [Action] [Service]" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Actions:" -ForegroundColor Cyan
        Write-Host "  start              Start services (default)" -ForegroundColor White
        Write-Host "  stop               Stop services" -ForegroundColor White
        Write-Host "  status             Check service status" -ForegroundColor White
        Write-Host ""
        Write-Host "Services:" -ForegroundColor Cyan
        Write-Host "  all                All services (default)" -ForegroundColor White
        Write-Host "  frontend           Angular frontend only" -ForegroundColor White
        Write-Host "  backend            BoiApi backend only" -ForegroundColor White
        Write-Host "  iso                ISO Processor only" -ForegroundColor White
        Write-Host "  aadhaar            Aadhaar Service only" -ForegroundColor White
        Write-Host "  docker             Start with Docker Compose" -ForegroundColor White
        Write-Host ""
        Write-Host "Examples:" -ForegroundColor Cyan
        Write-Host "  .\dev-setup.ps1                      # Start all services" -ForegroundColor Gray
        Write-Host "  .\dev-setup.ps1 start backend        # Start backend only" -ForegroundColor Gray
        Write-Host "  .\dev-setup.ps1 start docker         # Start with Docker" -ForegroundColor Gray
        Write-Host "  .\dev-setup.ps1 status               # Check status" -ForegroundColor Gray
        Write-Host "  .\dev-setup.ps1 stop docker          # Stop Docker services" -ForegroundColor Gray
    }
    default {
        Write-Host "❌ Unknown action: $Action" -ForegroundColor Red
        Write-Host "Use 'help' for usage information" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Examples:" -ForegroundColor Cyan
        Write-Host "  .\dev-setup.ps1 help" -ForegroundColor Gray
        Write-Host "  .\dev-setup.ps1 start all" -ForegroundColor Gray
    }
}
