# BOI Fund Management System - Monorepo

Complete fund management application with frontend, backend, and microservices.

## 📋 Project Structure

```
boi-fund-management/
├── apps/
│   ├── frontend/                # Angular 19 application (Port 4200)
│   │   └── sakai-ng/
│   ├── backend/                 # .NET 8 BoiApi (Port 7160)
│   │   └── BoiApi/
│   └── services/
│       ├── iso-processor/       # ISO 8583 Payment Service (Port 5000)
│       └── aadhaar-service/     # UIDAI Authentication (Port 5001)
├── shared/                      # Shared models and documentation
│   ├── models/                  # DTOs and shared entities
│   └── docs/                    # API docs and diagrams
├── docker-compose.yml           # Docker setup for all services
└── .env.example                 # Environment configuration template
```

## 🚀 Quick Start

### Option 1: Docker (Recommended)
```bash
docker-compose up -d
# Frontend: http://localhost:4200
# Backend: http://localhost:7160
# API Docs: http://localhost:7160/swagger
```

### Option 2: Local Development

**1. Frontend (Angular)**
```bash
cd apps/frontend/sakai-ng
npm install
ng serve
# http://localhost:4200
```

**2. Backend (BoiApi)**
```bash
cd apps/backend/BoiApi
dotnet restore
dotnet run
# http://localhost:7160
```

**3. ISO Processor Service**
```bash
cd apps/services/iso-processor
dotnet restore
dotnet run
# http://localhost:5000
```

**4. Aadhaar Service**
```bash
cd apps/services/aadhaar-service
dotnet restore
dotnet run
# http://localhost:5001
```

## 🔐 Login Credentials

- **Email:** admin@boiapi.local
- **Password:** Admin@123456
- **Role:** Admin (Full system access)

## 📚 Documentation

- [Architecture Overview](shared/docs/ARCHITECTURE.md)
- [API Reference](shared/docs/API_REFERENCE.md)
- [Setup Guide](shared/docs/SETUP.md)
- [Deployment Guide](shared/docs/DEPLOYMENT.md)

## 🛠️ Development Workflow

### Making Changes Across Services

1. **Update Shared Models**
   - Edit in `shared/models/`
   - Update both frontend (TypeScript) and backend (C#)

2. **Update Frontend**
   - Make changes in `apps/frontend/sakai-ng/`
   - Update services in `src/app/core/services/`
   - Update models in `src/app/core/models/`

3. **Update Backend**
   - Make changes in `apps/backend/BoiApi/`
   - Update controllers in `Controllers/`
   - Update services in `Services/`
   - Create migrations: `dotnet ef migrations add MigrationName`

4. **Update Microservices**
   - ISO Processor: `apps/services/iso-processor/`
   - Aadhaar Service: `apps/services/aadhaar-service/`

5. **Commit All Changes**
   ```bash
   git add .
   git commit -m "feat: [service] Description of changes"
   # Example: git commit -m "feat: backend add new transaction endpoint"
   ```

## 🗂️ Service Ports

| Service | Port | Purpose |
|---------|------|---------|
| Frontend | 4200 | Angular UI |
| Backend | 7160 | BoiApi REST API |
| ISO Processor | 5000 | Payment processing |
| Aadhaar Service | 5001 | Identity verification |
| Database | 1433 | SQL Server |

## 🔄 Making Changes to Multiple Services

### Example: Add New Fund Type

1. **Update Database Schema** (Backend)
   ```bash
   cd apps/backend/BoiApi
   # Add migration
   dotnet ef migrations add AddNewFundType
   dotnet ef database update
   ```

2. **Update Backend API** (Backend)
   ```bash
   # Add controller endpoint
   # Update services
   # Update models
   ```

3. **Update Frontend** (Frontend)
   ```bash
   cd apps/frontend/sakai-ng
   # Update service
   # Update components
   # Update forms
   ```

4. **Test All Services**
   ```bash
   # Run backend tests
   cd apps/backend/BoiApi
   dotnet test

   # Run frontend tests
   cd apps/frontend/sakai-ng
   npm test
   ```

5. **Commit Everything**
   ```bash
   git add .
   git commit -m "feat: add new fund type support across all services"
   ```

## 📦 Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

See `.env.example` for all available options.

## 🐳 Docker Deployment

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 🧪 Testing

### Backend Tests
```bash
cd apps/backend/BoiApi
dotnet test
```

### Frontend Tests
```bash
cd apps/frontend/sakai-ng
npm test
```

## 📝 Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: feat, fix, docs, style, refactor, test, chore
Scopes: frontend, backend, iso-processor, aadhaar-service

Example:
```
feat(backend): add fund allocation validation

- Add validation for minimum fund amount
- Add validation for fund expiry date
- Update FundAllocation controller

Fixes #123
```

## 🔗 Git Workflow

```bash
# Create feature branch
git checkout -b feat/new-feature

# Make changes to one or more services
# ... edit files ...

# Stage and commit
git add .
git commit -m "feat(backend,frontend): implement new feature"

# Push to remote
git push origin feat/new-feature

# Create Pull Request
# PR should show changes across all affected services
```

## 📞 Support

- [Architecture Documentation](shared/docs/ARCHITECTURE.md)
- [API Documentation](http://localhost:7160/swagger)
- [Database Schema](shared/docs/DATABASE_SCHEMA.md)

## 📄 License

Internal use only.
