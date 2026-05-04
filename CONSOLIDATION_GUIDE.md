# Monorepo Consolidation Guide

This guide explains how to consolidate all BOI Fund Management services into a single repository and manage them effectively.

## 📋 Table of Contents

1. [Current State](#current-state)
2. [Target State](#target-state)
3. [Step-by-Step Consolidation](#step-by-step-consolidation)
4. [Code Organization](#code-organization)
5. [Making Cross-Service Changes](#making-cross-service-changes)
6. [Development Workflow](#development-workflow)
7. [Deployment](#deployment)

---

## Current State

You currently have **4 separate repositories**:

```
C:\Users\techs\Downloads\
├── sakai-ng-master/                          (Frontend)
├── OneDrive\Documents\BoiApi/                (Backend)
├── OneDrive\Documents\IsoProcessor/          (Payment Service)
└── OneDrive\Documents\Aadhaar.OTP.Authentication/ (Identity Service)
```

**Problems with this approach:**
- 🔴 Hard to coordinate changes across services
- 🔴 Difficult to maintain consistent versions
- 🔴 Complex CI/CD pipelines
- 🔴 Increased complexity for new developers

---

## Target State

**Single consolidated repository** with all services:

```
C:\Users\techs\Downloads\boi-fund-management/
├── apps/
│   ├── frontend/sakai-ng/           (Angular 19)
│   ├── backend/BoiApi/              (.NET 8)
│   └── services/
│       ├── iso-processor/           (.NET 8)
│       └── aadhaar-service/         (.NET 8)
├── shared/
│   ├── models/                      (Shared DTOs)
│   └── docs/                        (Documentation)
├── docker-compose.yml               (Local development)
└── README.md                        (Main documentation)
```

**Benefits:**
- ✅ Single source of truth
- ✅ Atomic commits across services
- ✅ Easier dependency management
- ✅ Simpler CI/CD
- ✅ Better team collaboration

---

## Step-by-Step Consolidation

### **Step 1: Copy All Services to Monorepo**

```powershell
# Frontend
Copy-Item -Path "C:\Users\techs\Downloads\sakai-ng-master\sakai-ng-master" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\frontend\sakai-ng" `
          -Recurse

# Backend
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\BoiApi\BoiApi" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\backend\BoiApi" `
          -Recurse

# ISO Processor
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\IsoProcessor\IsoProcessor" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\services\iso-processor\IsoProcessor" `
          -Recurse

# Aadhaar Service
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\Aadhaar.OTP.Authentication" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\services\aadhaar-service" `
          -Recurse
```

### **Step 2: Update Configuration Files**

Each service needs updated paths and configurations:

**apps/backend/BoiApi/appsettings.json**
```json
{
  "ConnectionStrings": {
    "FundManagementDB": "Server=TECHSAPPHIRE;Database=FundManagementDB;User Id=sa;Password=abhi2307;"
  },
  "Jwt": {
    "Secret": "${JWT_SECRET}"
  }
}
```

**apps/services/iso-processor/appsettings.json**
```json
{
  "IsoClient": {
    "IpAddress": "${ISO_CLIENT_IP}",
    "Port": 3055
  }
}
```

### **Step 3: Create Dockerfiles**

Create `Dockerfile` in each service directory for containerization.

**apps/backend/BoiApi/Dockerfile**
```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app
COPY . .
RUN dotnet restore
RUN dotnet publish -c Release -o out

FROM mcr.microsoft.com/dotnet/runtime:8.0
WORKDIR /app
COPY --from=build /app/out .
ENTRYPOINT ["dotnet", "BoiApi.dll"]
```

### **Step 4: Create Solution File (Optional but Recommended)**

For .NET, create a solution file to link all projects:

```powershell
cd C:\Users\techs\Downloads\boi-fund-management

# Create solution
dotnet new sln -n boi-fund-management

# Add projects
dotnet sln add apps/backend/BoiApi/BoiApi.csproj
dotnet sln add apps/services/iso-processor/IsoProcessor/IsoProcessor.csproj
dotnet sln add apps/services/aadhaar-service/Aadhaar.OTP.Authentication.csproj
```

### **Step 5: Initialize Git Repository**

```bash
cd C:\Users\techs\Downloads\boi-fund-management
git init
git add .
git commit -m "Initial commit: Consolidate all services into monorepo"
git remote add origin <your-git-url>
git push -u origin main
```

---

## Code Organization

### Shared DTOs/Models

Create shared model files used by multiple services:

**shared/models/Transaction.cs** (C# - shared between backend services)
```csharp
namespace BOI.Shared.Models
{
    public class Transaction
    {
        public int Id { get; set; }
        public string BeneficiaryId { get; set; }
        public decimal Amount { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
```

**shared/models/transaction.ts** (TypeScript - for frontend)
```typescript
export interface Transaction {
  id: number;
  beneficiaryId: string;
  amount: number;
  status: string;
  createdAt: Date;
}
```

---

## Making Cross-Service Changes

### **Scenario: Add New Fund Type**

This requires changes in multiple services. Here's how to do it atomically:

#### 1. **Database Schema** (Backend)
```bash
cd apps/backend/BoiApi
dotnet ef migrations add AddNewFundType
# Update migration file
dotnet ef database update
```

#### 2. **Update Backend Services**
- `apps/backend/BoiApi/Models/FundType.cs` - Add new entity
- `apps/backend/BoiApi/Controllers/FundsController.cs` - Add new endpoints
- `apps/backend/BoiApi/Services/FundService.cs` - Add business logic

#### 3. **Update Shared Models**
- `shared/models/FundType.cs` - Add C# DTO
- `shared/models/fund-type.ts` - Add TypeScript interface

#### 4. **Update Frontend**
- `apps/frontend/sakai-ng/src/app/models/fund-type.ts`
- `apps/frontend/sakai-ng/src/app/services/fund.service.ts`
- `apps/frontend/sakai-ng/src/app/components/fund-management/*`

#### 5. **Update ISO Processor** (if needed)
- `apps/services/iso-processor/Models/FundType.cs`

#### 6. **Update Aadhaar Service** (if needed)
- `apps/services/aadhaar-service/Models/FundType.cs`

#### 7. **Commit All Changes**
```bash
git add .
git commit -m "feat: add new fund type across all services

- Add FundType entity and migration to database
- Add FundType endpoints to BoiApi
- Add FundType models to shared
- Update frontend fund management components
- Update ISO processor fund handling
- Update Aadhaar service integration"
```

---

## Development Workflow

### **Starting Development Session**

```bash
# Navigate to monorepo
cd C:\Users\techs\Downloads\boi-fund-management

# Create feature branch
git checkout -b feat/user-story-name

# Start all services
docker-compose up -d
# OR run locally:
# Terminal 1: cd apps/frontend/sakai-ng && ng serve
# Terminal 2: cd apps/backend/BoiApi && dotnet run
# Terminal 3: cd apps/services/iso-processor && dotnet run
# Terminal 4: cd apps/services/aadhaar-service && dotnet run
```

### **During Development**

```bash
# Watch for changes in frontend
cd apps/frontend/sakai-ng
npm run build:watch

# Or use dotnet watch for backend
cd apps/backend/BoiApi
dotnet watch run
```

### **Testing Before Commit**

```bash
# Backend tests
cd apps/backend/BoiApi
dotnet test

# Frontend tests
cd apps/frontend/sakai-ng
npm test

# API integration test
curl http://localhost:7160/swagger
curl http://localhost:4200
```

### **Committing Changes**

```bash
# Add all related changes
git add .

# Use meaningful commit messages
git commit -m "feat(backend,frontend): implement user authentication

- Add JWT token generation
- Add authentication service to frontend
- Add login form component
- Update API endpoints
- Add security headers"

# Push to remote
git push origin feat/user-story-name

# Create Pull Request on GitHub
```

---

## Deployment

### **Local Development**

```bash
# Copy environment template
cp .env.example .env

# Start all services with Docker
docker-compose up -d

# Services available at:
# Frontend: http://localhost:4200
# Backend: http://localhost:7160
# API Docs: http://localhost:7160/swagger
# ISO Processor: http://localhost:5000
# Aadhaar Service: http://localhost:5001
```

### **Staging/Production Deployment**

```bash
# Update .env for staging
cp .env.example .env
# Edit .env with staging values

# Build Docker images
docker-compose build

# Push to registry
docker tag boi-frontend:latest registry.example.com/boi-frontend:v1.0.0
docker push registry.example.com/boi-frontend:v1.0.0

# Deploy to Kubernetes/Docker Swarm
docker-compose -f docker-compose.prod.yml up -d
```

---

## Troubleshooting Common Issues

### **Port Already in Use**
```bash
# Kill process using port
netstat -ano | findstr :7160
taskkill /PID <PID> /F

# Or use different ports in docker-compose.yml
```

### **Database Connection Issues**
```bash
# Verify SQL Server is running
sqlcmd -S TECHSAPPHIRE -U sa -P abhi2307

# Run migrations
cd apps/backend/BoiApi
dotnet ef database update
```

### **Dependencies Not Found**
```bash
# Restore all packages
cd apps/backend/BoiApi && dotnet restore
cd apps/frontend/sakai-ng && npm install
```

---

## Git Workflow Summary

```
Main Branch (Production)
    ↓
Create Feature Branch
    ↓
Make Changes (Multiple Services)
    ↓
Test Locally
    ↓
Commit Atomically
    ↓
Push to Remote
    ↓
Create Pull Request
    ↓
Code Review
    ↓
Merge to Main
    ↓
Deploy to Production
```

---

## Benefits of This Approach

| Aspect | Before | After |
|--------|--------|-------|
| **Repository** | 4 separate repos | 1 unified repo |
| **Changes** | Hard to coordinate | Atomic commits |
| **Testing** | Manual, time-consuming | Automated |
| **Deployment** | 4 separate pipelines | 1 unified pipeline |
| **Onboarding** | Complex | Simple |
| **Version Control** | Inconsistent versions | Single version |

---

## Next Steps

1. ✅ Create monorepo structure (already done)
2. ⏳ Copy all services to monorepo
3. ⏳ Update configuration files
4. ⏳ Create Dockerfiles
5. ⏳ Initialize Git repository
6. ⏳ Set up CI/CD pipeline
7. ⏳ Document team workflow
8. ⏳ Migrate to monorepo

---

## Questions?

Refer to the main [README.md](README.md) for more information.
