# Memory Bank Index

This directory contains project documentation for the Financial Metrics Dashboard. The current implementation is a mock-data demo; see [Current Project Status](./PROJECT_OVERVIEW.md#estado-actual-del-proyecto) for implemented features, limitations, and unverified items.

## 📚 Documentation Guide

### For New Team Members or Agents
Start here in this order:

1. **[PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)** ← **START HERE**
   - 15 min read
   - What is this project?
   - Technology stack
   - Project structure
   - Running instructions
   - Key features overview

2. **[ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md)**
   - 20 min read
   - Why is it designed this way?
   - Architecture diagrams
   - Design decision rationale
   - Future extension points
   - Scalability approach

3. **Then choose your path:**

   **For Frontend Development:**
   - [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md)
     - Component hierarchy
     - Styling system
     - Data flow
     - Utility functions

   **For Backend Development:**
   - [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md)
     - API endpoints
     - Data models
     - Business logic
     - Testing patterns

---

## 📄 Document Overview

### [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)
**Main reference for project context**

- Project purpose and description
- Complete technology stack with versions
- Directory structure and file organization
- Core data models and types
- Key features breakdown
- Running instructions (local and Docker)
- Code conventions
- Testing strategy
- Development notes and common tasks
- Git workflow basics

**Use this for:**
- Understanding what the project does
- Finding out what technologies are used
- Learning how to run the project locally
- Quick reference on project structure

**Length:** ~10KB

---

### [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md)
**Deep dive into frontend design and components**

- Frontend stack overview
- Complete component hierarchy
- Component documentation (every component)
- UI component library (Card, Skeleton)
- Utility functions (computeKPIs, formatCurrency, etc.)
- TypeScript type definitions
- Styling system and Tailwind setup
- Data flow on application load
- Testing approach
- Development patterns
- Browser environment and environment variables
- Accessibility considerations

**Use this for:**
- Understanding React component architecture
- Learning how to build new components
- Understanding data transformations
- Learning styling approach
- Utility testing patterns

**Length:** ~8.7KB

---

### [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md)
**Deep dive into backend design and APIs**

- Backend stack overview
- Complete project structure
- All Pydantic data model definitions
- Detailed helper function documentation
  - Data generation
  - Filtering functions
  - Aggregation functions
  - Ordering and calculations
- Complete API endpoint reference
  - Health check
  - Raw data endpoints
  - Filter endpoints
  - Aggregation endpoints
  - Comparison endpoints
  - Alerting endpoints
- Request/response flow
- Testing strategy and patterns
- Code patterns and conventions
- Deployment considerations
- Guidelines for extending backend

**Use this for:**
- Understanding API architecture
- Referencing endpoint details and parameters
- Learning business logic patterns
- Understanding data models
- Backend testing patterns
- Adding new endpoints

**Length:** ~11KB

---

### [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md)
**Why the project is designed the way it is**

- High-level application architecture diagram
- Frontend component-based design philosophy
- Backend layered architecture
- Data flow patterns
- Design decision rationale (Why TypeScript? Why FastAPI? etc.)
- Data model design philosophy
- API design principles (RESTful, endpoint categories)
- Error handling strategy
- State management approach
- Security considerations
- Scalability approach
- Testing strategy rationale
- Future extension points
- Production deployment architecture
- Code organization philosophy

**Use this for:**
- Understanding design decisions
- Knowing when/how to extend the system
- Understanding architectural tradeoffs
- Production deployment planning
- Code organization principles
- Making consistent changes

**Length:** ~13KB

---

## 🎯 Quick Reference Table

| Need | Document | Section |
|------|----------|---------|
| Project overview | PROJECT_OVERVIEW | "Project Purpose" |
| Technology stack | PROJECT_OVERVIEW | "Technology Stack" |
| Folder structure | PROJECT_OVERVIEW | "Project Structure" |
| Data models | PROJECT_OVERVIEW | "Core Data Models" |
| Run locally | PROJECT_OVERVIEW | "Running the Application" |
| Component list | FRONTEND_ARCHITECTURE | "Component Details" |
| Component data flow | FRONTEND_ARCHITECTURE | "Data Flow" |
| Styling system | FRONTEND_ARCHITECTURE | "Styling System" |
| API endpoints | BACKEND_ARCHITECTURE | "API Endpoints" |
| Query parameters | BACKEND_ARCHITECTURE | "API Endpoints" |
| Helper functions | BACKEND_ARCHITECTURE | "Helper Functions" |
| Test patterns | BACKEND_ARCHITECTURE | "Testing Strategy" |
| Design rationale | ARCHITECTURE_DECISIONS | "Design Decisions Rationale" |
| Future extensions | ARCHITECTURE_DECISIONS | "Future Extension Points" |
| Production deployment | ARCHITECTURE_DECISIONS | "Deployment Architecture" |

---

## 🏗️ Architecture at a Glance

### Technology
- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Backend**: FastAPI + Python 3.13
- **Charts**: Recharts
- **Build**: Vite (frontend), Uvicorn (backend)
- **Container**: Docker & Docker Compose

### Key Endpoints
```
GET /api/metrics                    # Raw movements
GET /api/metrics/facets             # Filter options
GET /api/metrics/summary            # Aggregated by period
GET /api/metrics/categories/top     # Top categories
GET /api/metrics/comparison         # Period comparison
GET /api/metrics/alerts             # Anomalies
GET /api/metrics/b2b                # B2B only
GET /api/metrics/b2c                # B2C only
```

### Core Components
```
App
├─ DashboardHeader
├─ KPIRow (4× KPICard)
└─ IncomeOutcomeChart + ProfitPercentChart
```

### Data Models
- `FinancialMovement`: Single transaction
- `KPIMetrics`: Aggregated financial metrics
- `MonthlyDataPoint`: Time-series data for charts
- Plus 5 more for different aggregations

---

## 🔍 Finding Information by Topic

### Understanding Components
→ See [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) → "Component Details"

### Understanding API Endpoints
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "API Endpoints"

### Understanding Data Models
→ See [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) → "Core Data Models"
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "Data Models"

### Understanding Data Flow
→ See [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) → "Data Flow"
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "Request/Response Flow"

### Understanding Styling
→ See [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) → "Styling System"

### Understanding Business Logic
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "Helper Functions"

### Understanding Test Patterns
→ See [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) → "Testing"
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "Testing Strategy"

### Understanding Design Decisions
→ See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) → "Design Decisions Rationale"

### Learning How to Extend
→ See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) → "Future Extension Points"
→ See [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) → "Extending the Backend"

---

## ✅ Verification Checklist

Before working on the project, verify:

- [ ] Understand project purpose (read PROJECT_OVERVIEW)
- [ ] Know your area (frontend or backend)
- [ ] Read ARCHITECTURE_DECISIONS for design philosophy
- [ ] Read appropriate architecture document (FRONTEND or BACKEND)
- [ ] Read applicable coding standards in .agents/rules/
- [ ] Can run project locally: `docker compose up --build`
- [ ] Frontend loads: http://localhost:5173
- [ ] Backend API works: http://localhost:8000/docs

---

## 📊 Document Statistics

| Document | Size | Topics |
|----------|------|--------|
| PROJECT_OVERVIEW.md | ~10KB | Stack, structure, features, running |
| FRONTEND_ARCHITECTURE.md | ~8.7KB | Components, styling, data flow |
| BACKEND_ARCHITECTURE.md | ~11KB | Endpoints, models, logic |
| ARCHITECTURE_DECISIONS.md | ~13KB | Rationale, design philosophy |
| **Total** | **~43KB** | Complete project documentation |

---

## 🚀 Getting Started Quick Path

For **5-minute overview**:
1. Read PROJECT_OVERVIEW → "Project Purpose" and "Technology Stack"
2. Run: `docker compose up --build`
3. Visit http://localhost:5173

For **15-minute understanding**:
1. Read PROJECT_OVERVIEW (all sections)
2. Read ARCHITECTURE_DECISIONS → "Application Architecture"
3. Run the project and explore

For **complete understanding**:
1. Read all four documents in order listed at top
2. Review .agents/rules documentation
3. Run the project and modify something

---

## 💡 Tips for Using This Documentation

- **Use Ctrl+F (Cmd+F)** to search within documents
- **Follow links** in documents to related sections
- **Check tables of contents** at the beginning of large documents
- **Refer to "Quick Reference" tables** for fast lookups
- **Read architecture document first** to understand the why
- **Then read detailed documents** for the how

---

## 🔗 Related Documentation

For coding standards and workflow:
→ See `.agents/rules/README.md`
→ See `.agents/rules/FRONTEND_CODE_STANDARDS.md`
→ See `.agents/rules/BACKEND_CODE_STANDARDS.md`
→ See `.agents/rules/WORKFLOW_COMMANDS.md`

For original project info:
→ See `README.md` (project README)
→ See `AGENTS.md` (agent guidance)
