# Agent Guidance README

This directory contains all the documentation and rules that agents must follow when working on this project.

## 📚 Documentation Structure

### Project Context (`./memory-bank/`)
Essential documentation for understanding the project:

#### [PROJECT_OVERVIEW.md](./memory-bank/PROJECT_OVERVIEW.md)
- **Purpose**: Project purpose, stack, and structure
- **Contains**: 
  - Technology stack (React, FastAPI, Tailwind, Recharts)
  - Project structure and directory layout
  - Core data models (FinancialMovement, KPIMetrics, MonthlyDataPoint)
  - Key features and API endpoints overview
  - Running instructions and environment configuration
  - Code conventions and testing strategy

#### [FRONTEND_ARCHITECTURE.md](./memory-bank/FRONTEND_ARCHITECTURE.md)
- **Purpose**: Detailed frontend design and components
- **Contains**:
  - Frontend tech stack and dependencies
  - Component hierarchy and data flow
  - Detailed component documentation
  - Utility functions (financial-utils, financial-types)
  - Styling system and Tailwind setup
  - Testing patterns and browser environment

#### [BACKEND_ARCHITECTURE.md](./memory-bank/BACKEND_ARCHITECTURE.md)
- **Purpose**: Backend design, API, and business logic
- **Contains**:
  - Backend tech stack (FastAPI, Uvicorn, Pydantic)
  - Project structure and core files
  - All Pydantic data models
  - Helper functions (filtering, aggregation, anomaly detection)
  - Complete API endpoint reference with query parameters
  - Testing strategy and test patterns
  - Extension guidelines

#### [ARCHITECTURE_DECISIONS.md](./memory-bank/ARCHITECTURE_DECISIONS.md)
- **Purpose**: Design decisions and architectural reasoning
- **Contains**:
  - Application architecture diagrams
  - Frontend and backend layering
  - Design decision rationale
  - Data model design philosophy
  - API design principles
  - Error handling and state management strategy
  - Scalability considerations
  - Future extension points

---

### Coding Rules (`./.agents/rules/`)
Mandatory standards for code modifications:

#### [FRONTEND_CODE_STANDARDS.md](./.agents/rules/FRONTEND_CODE_STANDARDS.md)
- **Mandatory**: Must follow all rules
- **Coverage**:
  - TypeScript strict mode requirements
  - Component structure and props interfaces
  - Naming conventions (kebab-case files, PascalCase components)
  - State management with React hooks
  - Data fetching patterns
  - Styling with Tailwind CSS
  - Error handling and testing standards
  - Code comments guidelines
  - Accessibility requirements
  - ESLint compliance

#### [BACKEND_CODE_STANDARDS.md](./.agents/rules/BACKEND_CODE_STANDARDS.md)
- **Mandatory**: Must follow all rules
- **Coverage**:
  - Python 3.13 and type hints requirements
  - Pydantic model definitions
  - FastAPI endpoint patterns
  - Query parameter validation
  - Business logic patterns (filtering, aggregation)
  - Data processing patterns (immutability, sorting)
  - Testing standards with pytest
  - Code comments guidelines
  - Imports organization
  - Security and input validation

#### [WORKFLOW_COMMANDS.md](./.agents/rules/WORKFLOW_COMMANDS.md)
- **Reference**: Development and deployment commands
- **Coverage**:
  - Local development setup (with and without Docker)
  - Frontend commands (dev, build, test, lint)
  - Backend commands (dev, test)
  - Docker Compose commands
  - Testing strategy and commands
  - Build and deployment procedures
  - Troubleshooting guide
  - Git workflow integration
  - Pre-commit checklist

---

## 🚀 Quick Start for Agents

### 1. Read Project Context First
Before making ANY changes, read in this order:
1. `memory-bank/PROJECT_OVERVIEW.md` - Understand the project
2. `memory-bank/ARCHITECTURE_DECISIONS.md` - Understand why things are designed this way
3. `memory-bank/FRONTEND_ARCHITECTURE.md` or `BACKEND_ARCHITECTURE.md` - Understand specific layer

### 2. Check Applicable Coding Standards
**For Frontend Changes:**
- Read `.agents/rules/FRONTEND_CODE_STANDARDS.md`
- Verify TypeScript, component structure, Tailwind usage
- Check accessibility and testing requirements

**For Backend Changes:**
- Read `.agents/rules/BACKEND_CODE_STANDARDS.md`
- Verify type hints, Pydantic models, FastAPI patterns
- Check testing requirements

### 3. Use Workflow Commands
Reference `.agents/rules/WORKFLOW_COMMANDS.md` for:
- Running local development environment
- Building and testing before committing
- Deployment procedures

---

## 📋 Key Project Information

### Technology Stack
- **Frontend**: React 19 + TypeScript + Tailwind CSS + Recharts
- **Backend**: FastAPI + Python 3.13 + Pydantic
- **Build**: Vite (frontend), Uvicorn (backend)
- **Testing**: Vitest (frontend), pytest (backend)
- **Containerization**: Docker & Docker Compose

### Core Endpoints
- `GET /api/metrics` - Financial movements with filtering
- `GET /api/metrics/facets` - Available filter options
- `GET /api/metrics/summary` - Aggregated data by period
- `GET /api/metrics/categories/top` - Top categories
- `GET /api/metrics/comparison` - Period-over-period comparison
- `GET /api/metrics/alerts` - Spending anomalies
- `GET /api/metrics/b2b`, `GET /api/metrics/b2c` - Segmented data

### Running Locally
```bash
docker compose up --build
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Testing Before Commit
```bash
# Frontend
npm run lint
npm run build
npm run test

# Backend
pytest
pytest --cov=app
```

---

## ⚠️ Critical Rules Agents MUST Follow

### Code Quality
- ✅ Full TypeScript type hints (frontend)
- ✅ Full Python type hints (backend)
- ✅ No `any` types in TypeScript
- ✅ Explicit component Props interfaces
- ✅ Pydantic models for all data

### Component Patterns
- ✅ Functional components only (React)
- ✅ Explicit Props interfaces
- ✅ React hooks for state (useState, useEffect)
- ✅ Tailwind utilities for styling
- ✅ Loading and error states in components

### API Patterns
- ✅ FastAPI with Pydantic response models
- ✅ Query parameters via `Query()`
- ✅ Pure helper functions in business logic
- ✅ Seed=42 for reproducible mock data
- ✅ 2-decimal rounding for monetary values

### Testing
- ✅ Tests required for new functionality
- ✅ Comprehensive endpoint tests for backend
- ✅ Utility function tests for frontend
- ✅ All tests passing before merge

### Documentation
- ✅ No code changes without understanding architecture
- ✅ No new features without updating tests
- ✅ Type hints and interfaces serve as documentation
- ✅ Comments only for non-obvious logic

---

## 🔍 Common Modifications Reference

### Adding a Frontend Component
1. Create file: `frontend/src/components/[type]/[name].tsx`
2. Define Props interface
3. Use functional component with React hooks
4. Style with Tailwind CSS
5. Add loading state if data-dependent
6. Import and integrate in App.tsx
7. Add tests for logic

**Reference**: FRONTEND_CODE_STANDARDS.md → "Component Development"

### Adding a Backend Endpoint
1. Define Pydantic response model (if needed)
2. Create helper functions for business logic
3. Add route with `@router.get(..., response_model=Type)`
4. Add Query parameters with `Query()`
5. Test endpoint with TestClient
6. Document in BACKEND_ARCHITECTURE.md

**Reference**: BACKEND_CODE_STANDARDS.md → "FastAPI Endpoints"

### Adding a Filter
1. Add parameter to helper functions
2. Implement filtering logic
3. Add query parameter to endpoint
4. Update tests to verify new filter
5. Document filter in architecture doc

**Reference**: BACKEND_CODE_STANDARDS.md → "Data Processing Patterns"

---

## 🛠️ Development Environment

### Without Docker
```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend (separate terminal)
cd backend && python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### With Docker
```bash
docker compose up --build
```

### Environment Variables
- Frontend: Optional `VITE_API_BASE_URL` to override backend URL
- Backend: Uses hardcoded seed=42 for reproducible data

---

## 📞 Support & Questions

If you need clarification on:
- **Project purpose and structure**: See `PROJECT_OVERVIEW.md`
- **Why things are designed this way**: See `ARCHITECTURE_DECISIONS.md`
- **Frontend implementation details**: See `FRONTEND_ARCHITECTURE.md`
- **Backend implementation details**: See `BACKEND_ARCHITECTURE.md`
- **Code standards to follow**: See `*_CODE_STANDARDS.md` files
- **Commands and workflow**: See `WORKFLOW_COMMANDS.md`

---

## ✅ Pre-Modification Checklist

Before modifying ANY code:
- [ ] Read relevant documentation (memory-bank)
- [ ] Understand architecture and design decisions
- [ ] Review applicable coding standards (.agents/rules)
- [ ] Run local environment to verify setup
- [ ] Create feature branch with descriptive name
- [ ] Make minimal, focused changes
- [ ] Run linting and tests
- [ ] Update relevant documentation if needed
- [ ] Commit with clear message
- [ ] Submit PR for review

---

## 📝 Notes for Future Development

- **Database**: Currently using in-memory mock data with seed=42
- **Authentication**: None (development mode)
- **CORS**: Open to all origins (change for production)
- **Caching**: Not implemented (consider for performance)
- **Real-time**: Not implemented (uses HTTP polling)

For production deployment, see `ARCHITECTURE_DECISIONS.md` → "Deployment Architecture"
