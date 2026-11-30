# Financial Metrics Dashboard - Project Overview

## Project Purpose
A financial metrics dashboard for visualizing demo financial data, including B2B and B2C movements categorized as income or outcome. The dashboard fetches data once on load.

## Project Description
The Financial Metrics Dashboard is a full-stack demo that calculates key performance indicators (KPIs). Its API also supports spending anomaly detection and period comparisons. It generates 360 mock movements across 12 months.

## Estado actual del proyecto

- **Implemented**: The dashboard fetches `/api/metrics` on load, displays four KPIs and two monthly charts, and shows loading and fetch-error states.
- **Implemented in the API**: Movement filters, B2B/B2C endpoints, facets, summaries, top categories, comparisons, and spending alerts. The dashboard does not expose controls for these features.
- **Demo data**: The backend generates mock data for each request; there is no persistence. The seed fixes random choices for a given date when generation is not interrupted by other uses of the global random generator; generated years depend on the current date.
- **Known limitation**: The dashboard header always says `2024 - Full Year`, independently of the generated dates.
- **Not implemented**: Automatic data refresh, authentication, and a database-backed data source.
- **Not verified**: Current test results, coverage percentage, and production readiness. Existing tests cover frontend utilities and backend endpoints; no frontend component tests are present.

---

## Technology Stack

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 8.0.4
- **UI Framework**: Tailwind CSS 4.2.2
- **Chart Library**: Recharts 3.8.1
- **UI Components**: Custom components (Card, Skeleton, KPI cards)
- **Icon Library**: Lucide React 1.8.0
- **Testing**: Vitest 4.1.4 with coverage support
- **Linting**: ESLint 9.39.4 with TypeScript support
- **Package Manager**: npm (Node.js 24-alpine)

### Backend
- **Framework**: FastAPI (Python)
- **Server**: Uvicorn with standard features
- **Testing**: pytest with pytest-cov
- **Debug**: debugpy (remote debugging support)
- **Python Version**: 3.13-slim
- **CORS**: Enabled for all origins

### DevOps & Infrastructure
- **Containerization**: Docker & Docker Compose
- **Frontend Container**: Node.js 24-alpine
- **Backend Container**: Python 3.13-slim
- **Local Development**: Hot-reload enabled for both frontend and backend
- **Port Mapping**:
  - Frontend: 5173
  - Backend: 8000
  - Backend Debug: 5678
  - API Docs: 8000/docs

---

## Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/           # Dashboard-specific components
│   │   │   │   ├── dashboard-header.tsx
│   │   │   │   ├── kpi-row.tsx
│   │   │   │   ├── kpi-card.tsx
│   │   │   │   ├── income-outcome-chart.tsx
│   │   │   │   └── profit-percent-chart.tsx
│   │   │   └── ui/                  # Reusable UI components
│   │   │       ├── card.tsx
│   │   │       └── skeleton.tsx
│   │   ├── lib/
│   │   │   ├── financial-types.ts   # TypeScript interfaces for financial data
│   │   │   ├── financial-utils.ts   # Utility functions (KPI calculation, formatting)
│   │   │   ├── financial-utils.test.ts
│   │   │   ├── mock-data.ts
│   │   │   └── utils.ts
│   │   ├── assets/
│   │   ├── App.tsx                  # Main app component with data fetching
│   │   ├── main.tsx
│   │   ├── index.css
│   ├── package.json
│   ├── vite.config.ts               # Vite config with proxy and tailwind
│   ├── eslint.config.js
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── .env.example
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app setup with CORS
│   │   ├── routes.py                # All API endpoints and business logic
│   │   └── __init__.py
│   ├── tests/
│   │   ├── conftest.py
│   │   └── test_routes.py           # Endpoint tests
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .venv/ (not in repo)
├── docker-compose.yml
├── .gitignore
├── AGENTS.md                        # Agent guidance for development
├── README.md
└── README.es.md
```

---

## Core Data Models

### Financial Movement
Represents a single financial transaction:
```typescript
interface FinancialMovement {
  create_date: string        // ISO date (e.g., "2025-03-15")
  amount: number
  operation_type: 'income' | 'outcome'
  category: 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
  business_type: 'B2B' | 'B2C'
}
```

### KPI Metrics
Aggregated financial metrics:
```typescript
interface KPIMetrics {
  totalIncome: number
  totalOutcome: number
  profit: number
  profitPercent: number
}
```

### Monthly Data Point
Summarized monthly financial data for charts:
```typescript
interface MonthlyDataPoint {
  month: string               // Formatted (e.g., "Mar 2025")
  income: number
  outcome: number
  profitPercent: number
}
```

### Additional Response Models (Backend)
- `MetricsFacets`: Available filter options and date ranges
- `MetricsSummaryItem`: Grouped income/outcome/net by period
- `TopCategoryItem`: Top categories with totals
- `MetricsComparison`: Period-over-period comparison with deltas
- `MetricsAlert`: Anomaly detection alerts for spending

---

## Key Features

### Frontend Features
1. **Dashboard Display**
   - KPI cards showing totalIncome, totalOutcome, profit, profitPercent
   - Income/outcome trend chart (line chart by month)
   - Profit percent chart (line chart by month)
   - Loading states with skeleton components
   - Error handling with user-friendly messages

2. **Data Fetching**
   - Fetches `/api/metrics` endpoint
   - Computes KPIs and monthly data client-side
   - Vite proxy redirects `/api` to backend

3. **Styling**
   - Dark mode by default (class "dark" on main element)
   - Tailwind CSS with custom CSS variables for brand colors
   - Responsive design (grid changes at xl breakpoint)
   - Accessibility considerations (aria-labels)

### Backend Features
1. **Mock Data Generation**
   - Generates 360 movements across 12 months (seed=42 for consistency)
   - Random income/outcome distribution (45-70% income probability)
   - Business type probabilities: 55% B2B, 45% B2C; actual counts can differ

2. **API Endpoints**
   - `GET /health`: Health check
   - `GET /api/metrics`: Raw financial movements with optional filters
   - `GET /api/metrics/facets`: Available filter options
   - `GET /api/metrics/summary`: Grouped summary (by day/week/month)
   - `GET /api/metrics/categories/top`: Top categories by amount
   - `GET /api/metrics/comparison`: Period-over-period comparison
   - `GET /api/metrics/alerts`: Spending anomalies (> threshold)
   - `GET /api/metrics/b2b`: B2B-only movements
   - `GET /api/metrics/b2c`: B2C-only movements

3. **Query Filters**
   - `start_date`, `end_date`: Date range filtering
   - `category`: Filter by expense/income category
   - `operation_type`: Filter by income or outcome
   - `business_type`: Filter by B2B or B2C
   - `group_by`: Summarization granularity (day/week/month)
   - `limit`: Maximum number of top categories returned
   - `threshold`: Anomaly detection sensitivity

---

## Running the Application

### Local Development with Docker Compose
```bash
docker compose up --build
```

**Endpoints:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Environment Configuration
- Frontend uses Vite proxy for `/api` by default (points to `http://backend:8000`, the Docker Compose service name). Running Vite outside Compose requires a reachable backend URL or a proxy configuration change.
- To override backend URL, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`
- Backend CORS is open to all origins in development

### Frontend Commands
```bash
npm run dev          # Development server (Vite)
npm run build        # Build for production (TypeScript + Vite)
npm run lint         # Run ESLint
npm run test         # Run Vitest (single run)
npm run test:watch   # Run Vitest in watch mode
npm run test:coverage # Generate coverage report
```

### Backend Commands
```bash
# Inside backend directory or container:
python -m uvicorn app.main:app --reload
pytest                    # Run all tests
pytest -v                 # Verbose output
pytest --cov=app         # Coverage report
```

---

## Code Conventions

### Frontend
- **Language**: TypeScript with unused-code and switch fallthrough checks; `strict` is not enabled
- **Component Structure**: Functional components with hooks
- **File Naming**: kebab-case for files (e.g., `income-outcome-chart.tsx`)
- **Component Props**: Defined with explicit interfaces ending in `Props`
- **Styling**: Tailwind CSS with class-based composition (clsx, tailwind-merge)
- **API Calls**: Async functions using native `fetch` API
- **State Management**: React hooks (useState, useEffect)
- **Error Handling**: Try-catch with user-friendly error messages

### Backend
- **Language**: Python 3.13
- **Framework Pattern**: FastAPI with router-based organization
- **Type Hints**: Full type annotations on all functions
- **Models**: Pydantic BaseModel for request/response validation
- **Naming Conventions**: snake_case for functions and variables
- **Data Generation**: Seed-based for reproducible mock data
- **Testing**: pytest with httpx TestClient for endpoint testing
- **Code Organization**: Helper functions grouped logically before endpoints

---

## Testing Strategy

### Frontend
- Unit tests for utility functions (financial-utils.test.ts)
- No component tests are present
- Coverage reporting is available through @vitest/coverage-v8; no coverage target is configured

### Backend
- Endpoint integration tests using TestClient
- Tests verify filtering, aggregation, and data integrity
- Tests use seed 42 for mock data, whose dates also depend on the current date
- Tests include some edge cases and filter combinations; coverage has not been measured here

---

## Development Notes

### Common Development Tasks
1. **Adding a new chart**: Create component in `frontend/src/components/dashboard/`, type it with TypeScript, integrate in `App.tsx`
2. **Adding a new API endpoint**: Add route in `backend/app/routes.py`, define Pydantic model, add tests
3. **Filtering data**: Use helper functions in `backend/app/routes.py` (e.g., `filter_movements()`)
4. **Formatting output**: Use `frontend/src/lib/financial-utils.ts` functions (e.g., `formatCurrency()`)

### Hot Reload
- Frontend: Changes to `.tsx` files auto-reload in browser via Vite HMR
- Backend: Changes to `.py` files auto-reload due to `--reload` flag in Dockerfile
- Note: Some changes may require manual container rebuild

---

## Git Workflow
- **Branch Naming**: Follow 4Geeks Academy standards
- **Commits**: Include descriptive messages; Copilot co-authored commits use standard trailer
- **PRs**: Link to issues; include test validations
- **Code Review**: Ensure types check, tests pass, linting passes

---

## Useful Resources
- FastAPI Docs: http://localhost:8000/docs (auto-generated)
- TypeScript Handbook: https://www.typescriptlang.org/docs/
- Tailwind CSS: https://tailwindcss.com/
- Recharts: https://recharts.org/
- Vite: https://vitejs.dev/
