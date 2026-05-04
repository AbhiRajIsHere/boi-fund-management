# Quick Start Guide - Monorepo Development

## 📦 What's Included

You now have a complete **monorepo** structure ready to consolidate all your services:

```
C:\Users\techs\Downloads\boi-fund-management/
├── README.md                    # Main project documentation
├── CONSOLIDATION_GUIDE.md       # Detailed consolidation steps
├── QUICK_START.md              # This file
├── docker-compose.yml          # Docker setup for all services
├── .env.example                # Environment configuration template
├── .gitignore                  # Git ignore rules
├── dev-setup.ps1              # Development helper script
└── apps/
    ├── frontend/               # (Ready for Angular code)
    ├── backend/                # (Ready for BoiApi code)
    └── services/
        ├── iso-processor/      # (Ready for ISO service)
        └── aadhaar-service/    # (Ready for Aadhaar service)
```

---

## 🚀 Quick Setup (5 minutes)

### **Step 1: Copy Your Existing Code**

```powershell
# Copy Frontend
Copy-Item -Path "C:\Users\techs\Downloads\sakai-ng-master\sakai-ng-master\*" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\frontend\sakai-ng" `
          -Recurse -Force

# Copy Backend
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\BoiApi\BoiApi\*" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\backend\BoiApi" `
          -Recurse -Force

# Copy ISO Processor
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\IsoProcessor\*" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\services\iso-processor" `
          -Recurse -Force

# Copy Aadhaar Service
Copy-Item -Path "C:\Users\techs\OneDrive\Documents\Aadhaar.OTP.Authentication\*" `
          -Destination "C:\Users\techs\Downloads\boi-fund-management\apps\services\aadhaar-service" `
          -Recurse -Force
```

### **Step 2: Configure Environment**

```bash
cd C:\Users\techs\Downloads\boi-fund-management
cp .env.example .env
# Edit .env with your values (database, API keys, etc.)
```

### **Step 3: Start Development**

**Option A: Using PowerShell Script (Easiest)**
```powershell
cd C:\Users\techs\Downloads\boi-fund-management
.\dev-setup.ps1 start all
```

**Option B: Using Docker**
```bash
cd C:\Users\techs\Downloads\boi-fund-management
docker-compose up -d
```

**Option C: Manual Start (Different terminals)**
```bash
# Terminal 1 - Frontend
cd apps/frontend/sakai-ng
npm install
ng serve

# Terminal 2 - Backend
cd apps/backend/BoiApi
dotnet restore
dotnet run

# Terminal 3 - ISO Processor
cd apps/services/iso-processor
dotnet restore
dotnet run

# Terminal 4 - Aadhaar Service
cd apps/services/aadhaar-service
dotnet restore
dotnet run
```

### **Step 4: Access Services**

Once started, all services are available at:

- **Frontend:** http://localhost:4200
- **Backend API:** http://localhost:7160
- **API Documentation:** http://localhost:7160/swagger
- **ISO Processor:** http://localhost:5000
- **Aadhaar Service:** http://localhost:5001

---

## 📝 Making Changes (Workflow)

### **1. Create a Feature Branch**

```bash
cd C:\Users\techs\Downloads\boi-fund-management
git init                          # If not already initialized
git checkout -b feat/my-feature
```

### **2. Make Changes**

Edit files in one or more services:
- `apps/frontend/sakai-ng/` - Angular code
- `apps/backend/BoiApi/` - .NET backend code
- `apps/services/iso-processor/` - Payment service
- `apps/services/aadhaar-service/` - Identity service

### **3. Test Changes**

```bash
# Test each service
curl http://localhost:7160/swagger
curl http://localhost:4200
```

### **4. Commit All Changes Together**

```bash
git add .
git commit -m "feat(backend,frontend): description of changes

- Change 1
- Change 2
- Change 3"
```

### **5. Push to Repository**

```bash
git push origin feat/my-feature
```

---

## 🔧 Helper Commands

### **Development Setup Script**

```powershell
# Start all services
.\dev-setup.ps1 start all

# Start specific service
.\dev-setup.ps1 start backend
.\dev-setup.ps1 start frontend
.\dev-setup.ps1 start iso
.\dev-setup.ps1 start aadhaar

# Check service status
.\dev-setup.ps1 status

# Start with Docker
.\dev-setup.ps1 start docker

# Stop Docker services
.\dev-setup.ps1 stop docker

# Show help
.\dev-setup.ps1 help
```

---

## 📊 Project Structure Reference

### **Frontend** (`apps/frontend/sakai-ng/`)
- Angular 19 application
- Port: 4200
- Run: `ng serve`

### **Backend** (`apps/backend/BoiApi/`)
- .NET 8 Core Web API
- Port: 7160
- Run: `dotnet run`
- Database: SQL Server (FundManagementDB)

### **ISO Processor** (`apps/services/iso-processor/`)
- .NET 8 payment processing service
- Port: 5000
- Converts transactions to ISO 8583 format
- Communicates with financial host

### **Aadhaar Service** (`apps/services/aadhaar-service/`)
- .NET 8 identity verification service
- Port: 5001
- UIDAI authentication integration
- OTP generation and verification

---

## ✅ Common Tasks

### **Add Frontend Dependency**
```bash
cd apps/frontend/sakai-ng
npm install package-name
git add package.json package-lock.json
git commit -m "chore(frontend): add package-name dependency"
```

### **Add Backend Dependency**
```bash
cd apps/backend/BoiApi
dotnet add package NugetPackage
git add BoiApi.csproj
git commit -m "chore(backend): add NugetPackage dependency"
```

### **Database Migration**
```bash
cd apps/backend/BoiApi
dotnet ef migrations add MigrationName
dotnet ef database update
git add Migrations/
git commit -m "refactor(backend): migration - MigrationName"
```

### **Run Tests**
```bash
# Backend tests
cd apps/backend/BoiApi
dotnet test

# Frontend tests
cd apps/frontend/sakai-ng
npm test
```

---

## 🐛 Troubleshooting

### **Port Already in Use**
```powershell
# Find and kill process on port 7160
netstat -ano | findstr :7160
taskkill /PID <PID> /F
```

### **Database Connection Failed**
```powershell
# Verify SQL Server connection
sqlcmd -S TECHSAPPHIRE -U sa -P abhi2307
```

### **Dependencies Not Installed**
```bash
# Frontend
cd apps/frontend/sakai-ng
npm install

# Backend
cd apps/backend/BoiApi
dotnet restore
```

### **Docker Issues**
```bash
# Stop all Docker containers
docker-compose down

# Remove volumes
docker-compose down -v

# Rebuild
docker-compose build --no-cache
docker-compose up -d
```

---

## 📚 Documentation

- **Full Architecture:** [CONSOLIDATION_GUIDE.md](CONSOLIDATION_GUIDE.md)
- **Project Overview:** [README.md](README.md)
- **API Reference:** Check `/swagger` endpoint
- **Database Schema:** Inside BoiApi project

---

## 🎯 Next Steps

1. ✅ **Copy your existing code** to the monorepo structure
2. ✅ **Configure environment variables** in `.env`
3. ✅ **Start development** using `dev-setup.ps1` or `docker-compose`
4. ✅ **Initialize git repository** and make first commit
5. ✅ **Start making cross-service changes** atomically
6. ⏳ **Set up CI/CD pipeline** (GitHub Actions, Azure DevOps, etc.)
7. ⏳ **Deploy to staging/production** using Docker

---

## 💡 Pro Tips

1. **Always commit related changes together** - If frontend and backend both change, commit them together
2. **Use meaningful commit messages** - Include which services changed
3. **Create feature branches** - Keep main branch stable
4. **Run tests before committing** - Ensure code quality
5. **Update documentation** - Keep README and guides current
6. **Use docker-compose** - Easier to manage all services together

---

## 🆘 Need Help?

1. Read the **CONSOLIDATION_GUIDE.md** for detailed information
2. Check **README.md** for project overview
3. Review `.env.example` for configuration options
4. Run `.\dev-setup.ps1 help` for script usage

---

## 📞 Support

For detailed information, see:
- [CONSOLIDATION_GUIDE.md](CONSOLIDATION_GUIDE.md) - Complete consolidation guide
- [README.md](README.md) - Full project documentation
- Service-specific READMEs in each `apps/*/` directory

Happy coding! 🚀
