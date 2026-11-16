# Development Workflow & Commands

This document provides quick reference for running, testing, building, and deploying the financial dashboard.

## Local Development Setup

### Prerequisites
- Docker and Docker Compose installed
- Node.js 24+ (for local frontend development without Docker)
- Python 3.13+ (for local backend development without Docker)

### Quick Start with Docker Compose
```bash
# Start both frontend and backend with hot-reload
docker compose up --build

# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Local Development (Without Docker)

#### Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start dev server (Vite HMR enabled)
npm run dev

# In browser: http://localhost:5173
```

#### Backend
```bash
cd backend

# Create virtual environment (recommended)
python3.13 -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Start development server
python -m uvicorn app.main:app --reload

# API available at: http://localhost:8000
# Interactive docs: http://localhost:8000/docs
```

## Frontend Commands

```bash
cd frontend

# Development
npm run dev              # Start Vite dev server with HMR

# Production Build
npm run build            # TypeScript check + Vite build
npm run preview          # Preview production build locally

# Code Quality
npm run lint             # Run ESLint
npm run lint --fix       # Auto-fix linting issues

# Testing
npm run test             # Run Vitest once
npm run test:watch       # Run Vitest in watch mode
npm run test:coverage    # Generate coverage report
                         # Open: coverage/index.html
```

### Frontend Environment Variables
Create `frontend/.env.local` or `frontend/.env`:
```env
# Optional: Override backend API base URL
VITE_API_BASE_URL=http://localhost:8000
```

If not set, the Vite proxy will use `http://backend:8000` (Docker) or forward through dev server.

## Backend Commands

```bash
cd backend

# Development
python -m uvicorn app.main:app --reload

# Testing
pytest                   # Run all tests
pytest -v              # Verbose output
pytest -k test_name    # Run specific test
pytest --cov=app       # With coverage report
pytest -s              # Show print statements

# Debugging (Remote Debug via debugpy on port 5678)
# See Docker debugging section below
```

### Backend Environment
- Currently uses hardcoded seed (42) for reproducible mock data
- CORS enabled for all origins (development only)

## Docker Development

### Build & Run
```bash
# Build all containers
docker compose build

# Start services
docker compose up

# Start in background
docker compose up -d

# View logs
docker compose logs -f frontend
docker compose logs -f backend

# Stop services
docker compose down

# Remove volumes
docker compose down -v
```

### Hot Reload
- **Frontend**: Changes to `.tsx`, `.ts` files auto-reload browser (Vite HMR)
- **Backend**: Changes to `.py` files auto-reload server (Uvicorn `--reload`)
- Note: Some dependency changes may require container rebuild

### Remote Debugging Backend
```bash
# Backend debugpy listens on port 5678
# In IDE (VS Code, PyCharm), attach debugger to localhost:5678

# In docker-compose.yml, backend ports include:
# - "5678:5678"  # Debug port
```

## Build & Deployment

### Production Build

#### Frontend Build
```bash
cd frontend
npm run build        # Creates dist/ directory
npm run preview      # Test production build locally
```

#### Backend Build
```bash
cd backend
# No build needed - FastAPI runs directly
# Docker image is production-ready
```

### Docker Images

#### Frontend
- Base: `node:24-alpine`
- Runs: `npm run dev` in Docker (or use built `dist/` for production)

#### Backend
- Base: `python:3.13-slim`
- Runs: `python -m debugpy --listen 0.0.0.0:5678 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`

### Environment for Production
```bash
# For production, change main.py CORS settings:
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],  # Restrict to your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Testing Strategy

### Frontend Tests
```bash
npm run test              # Single run, exit
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report

# Test specific file
npm run test -- financial-utils.test.ts

# View coverage
open coverage/index.html
```

### Backend Tests
```bash
# From backend directory
pytest                    # Run all tests
pytest -v               # Verbose
pytest --cov=app        # Coverage
pytest tests/test_routes.py  # Specific file

# View coverage
open htmlcov/index.html  # If coverage enabled
```

### Pre-commit Validation
Run before committing:

#### Frontend
```bash
npm run lint
npm run build
npm run test
```

#### Backend
```bash
pytest
pytest --cov=app
```

## Project Structure Verification

Verify these directories exist and are properly structured:

```bash
# Memory bank (project documentation)
ls -la memory-bank/
# Should contain:
# - PROJECT_OVERVIEW.md
# - FRONTEND_ARCHITECTURE.md
# - BACKEND_ARCHITECTURE.md

# Coding standards
ls -la .agents/rules/
# Should contain:
# - FRONTEND_CODE_STANDARDS.md
# - BACKEND_CODE_STANDARDS.md
# - WORKFLOW_COMMANDS.md (this file)
```

## Useful Development Commands

### Format Code
```bash
# Frontend - ESLint auto-fix
cd frontend && npm run lint --fix

# Backend - Sort imports and format (if installed)
# Note: Project doesn't have black/isort configured yet
```

### View API Documentation
- Interactive Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Monitor Services
```bash
# Check container status
docker compose ps

# Check logs for specific service
docker compose logs -f [service_name]
# service_name: frontend or backend

# Real-time monitoring
docker stats
```

### Database/Data Notes
- Currently no persistent database
- Mock data regenerated per request with seed=42
- Perfect for development and testing
- Production version would need real database

## Troubleshooting

### Frontend Not Connecting to Backend
```bash
# Check backend is running
curl http://localhost:8000/health

# Check Vite proxy configuration (vite.config.ts)
# Should have: /api redirects to http://backend:8000

# In browser dev tools, check Network tab for /api requests
```

### Backend Port Already in Use
```bash
# Kill process using port 8000
lsof -i :8000
kill -9 <PID>

# Or use different port
python -m uvicorn app.main:app --port 8001 --reload
```

### Docker Compose Issues
```bash
# Clean rebuild
docker compose down -v
docker compose build --no-cache
docker compose up

# Check logs
docker compose logs backend
docker compose logs frontend
```

### TypeScript Errors
```bash
# Check in frontend directory
npx tsc --noEmit

# Or run build (includes type check)
npm run build
```

### Test Failures
```bash
# Frontend
npm run test -- --reporter=verbose

# Backend
pytest -v -s  # Verbose with print statements
```

## CI/CD Integration

### Pre-deployment Checklist
- [ ] All tests passing: `npm run test` (frontend), `pytest` (backend)
- [ ] Linting passes: `npm run lint` (frontend)
- [ ] Build succeeds: `npm run build` (frontend)
- [ ] No type errors: `npm run build` or `npx tsc --noEmit`
- [ ] Docker images build: `docker compose build`
- [ ] Environment variables configured for production
- [ ] CORS settings restricted to production domain

### Manual Testing Checklist
- [ ] Frontend loads at http://localhost:5173
- [ ] Dashboard displays KPI cards
- [ ] Charts render monthly data
- [ ] API docs accessible at http://localhost:8000/docs
- [ ] All endpoints return expected data

## Quick Reference Table

| Task | Command | Location |
|------|---------|----------|
| Start dev server | `docker compose up --build` | Root |
| Frontend only | `npm run dev` | frontend/ |
| Backend only | `python -m uvicorn app.main:app --reload` | backend/ |
| Run tests (frontend) | `npm run test` | frontend/ |
| Run tests (backend) | `pytest` | backend/ |
| Check linting | `npm run lint` | frontend/ |
| Build for production | `npm run build` | frontend/ |
| View API docs | http://localhost:8000/docs | Browser |
| Access frontend | http://localhost:5173 | Browser |
| Check logs | `docker compose logs -f [service]` | Root |
| Stop services | `docker compose down` | Root |

## Git Workflow Integration

### Before Committing
1. Run lint: `npm run lint` (frontend)
2. Run tests: `npm run test` (frontend), `pytest` (backend)
3. Check types: `npm run build` (frontend build includes type check)
4. Stage changes: `git add .`
5. Commit with message and Copilot co-author trailer

### Branch Names
- Feature: `feature/feature-name`
- Bug fix: `fix/bug-description`
- Chore: `chore/task-description`

### Commit Messages
```
feat: Add new financial comparison endpoint

- Implement /api/metrics/comparison endpoint
- Add MetricsComparison response model
- Add comprehensive tests for edge cases

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Useful Links

- FastAPI Docs: https://fastapi.tiangolo.com/
- Vite Docs: https://vitejs.dev/
- Tailwind CSS: https://tailwindcss.com/
- React Docs: https://react.dev/
- Recharts: https://recharts.org/
- Pydantic: https://docs.pydantic.dev/
