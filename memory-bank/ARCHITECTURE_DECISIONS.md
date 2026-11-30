# Project Architecture & Design Decisions

This document explains the overall architecture, design decisions, and patterns used in the Financial Metrics Dashboard project.

## Application Architecture

### High-Level Overview
```
┌─────────────────────────────────────────┐
│          Browser / Client                │
└─────────────────┬───────────────────────┘
                  │
                  │ HTTP/REST (JSON)
                  │ Vite Proxy: /api → http://backend:8000
                  │
       ┌──────────▼──────────┐
       │  Frontend (React)   │
       │  Port: 5173         │
       │  - Dashboard UI     │
       │  - Charts (Recharts)│
       │  - KPI Cards        │
       └──────────┬──────────┘
                  │
         ┌────────▼────────┐
         │  API Calls      │
         │  /api/metrics   │
         └────────┬────────┘
                  │
       ┌──────────▼──────────┐
       │  Backend (FastAPI)  │
       │  Port: 8000         │
       │  - REST API         │
       │  - Business Logic   │
       │  - Mock Data Gen    │
       │  - CORS Middleware  │
       └──────────┬──────────┘
                  │
         ┌────────▼────────┐
         │  Mock Data      │
         │  (In-Memory)    │
         │  360 movements  │
         └─────────────────┘
```

## Frontend Architecture

### Component-Based Design
- **React 19 with TypeScript**: Type-safe, component-driven UI
- **Functional Components**: Pure functions with hooks
- **Props Interface Pattern**: Explicit prop contracts
- **Composition Over Inheritance**: Build from smaller components

### Component Hierarchy
```
App (data fetching, state orchestration)
├─ DashboardHeader (static period display)
├─ Conditional error message
├─ KPIRow (grid container)
│  ├─ KPICard (income)
│  ├─ KPICard (outcome)
│  ├─ KPICard (profit)
│  └─ KPICard (profit %)
└─ Charts Grid
   ├─ IncomeOutcomeChart (trends)
   └─ ProfitPercentChart (margin trends)
```

### Data Flow
```
useEffect Hook
  ↓
fetch(/api/metrics)
  ↓
computeKPIs(movements)
computeMonthlyData(movements)
  ↓
setState(metrics, monthlyData)
  ↓
Render components with computed data
```

### Styling Architecture
- **Tailwind CSS**: Utility-first CSS framework
- **CSS Custom Properties**: Brand color variables
- **Dark Mode by Default**: Dark-themed dashboard
- **Responsive Design**: Mobile-first approach
- **Components use Tailwind**: No separate CSS files

## Backend Architecture

### Layered Approach
```
┌──────────────────────────────────────────────┐
│          FastAPI Application Layer           │
│  - Request validation (Pydantic)             │
│  - Route handlers (@router.get)              │
│  - Response serialization                    │
└──────────────────────┬───────────────────────┘
                       │
┌──────────────────────▼───────────────────────┐
│         Business Logic Layer                 │
│  - Filtering (filter_movements)              │
│  - Aggregation (summarize_movements)         │
│  - Calculations (calculate_net_value)        │
│  - Anomaly Detection (detect_outcome_alerts) │
└──────────────────────┬───────────────────────┘
                       │
┌──────────────────────▼───────────────────────┐
│          Data Model Layer                    │
│  - Pydantic BaseModel definitions            │
│  - Type aliases (Literal types)              │
│  - Mock data generation (generate_movements) │
└──────────────────────┬───────────────────────┘
                       │
┌──────────────────────▼───────────────────────┐
│           Data Layer                         │
│  - In-memory mock data (seed=42)             │
│  - 360 financial movements                   │
│  - Regenerated per request                   │
└──────────────────────────────────────────────┘
```

### Request-Response Cycle
1. **Request Validation**: Pydantic validates query parameters
2. **Data Generation**: Mock movements generated with consistent seed
3. **Filtering**: Apply user-specified filters
4. **Processing**: Aggregate, calculate, or detect anomalies
5. **Serialization**: Pydantic models convert to JSON
6. **Response**: Return with proper status code

### Processing Pipeline Pattern
Most endpoints follow this pattern:
```python
# 1. Generate/fetch base data
movements = generate_mock_movements(seed=42)

# 2. Apply business filters
if business_type is not None:
    movements = [m for m in movements if m.business_type == business_type]

# 3. Apply date/category filters
filtered = filter_movements(movements, start_date, end_date, category, operation_type)

# 4. Process results
result = summarize_movements(filtered, group_by)
# OR
result = build_top_categories(filtered, operation_type, limit)

# 5. Return (Pydantic handles JSON serialization)
return result
```

## Design Decisions Rationale

### Why Mock Data with Consistent Seed?
- **Development**: No database needed for local development
- **Testing**: Seed 42 fixes random choices when global random state is not changed concurrently; generated years also depend on the current date
- **Demo**: Shows realistic financial patterns
- **Future**: Easy to replace with real database queries

### Why TypeScript on Frontend?
- **Type Safety**: Catch errors at compile time
- **Developer Experience**: Better IDE support and autocompletion
- **Maintainability**: Clear contracts between components
- **Refactoring**: Types provide safety net

### Why Tailwind CSS?
- **Rapid Development**: No context switching to CSS files
- **Consistency**: Unified design system through utilities
- **Responsive**: Built-in breakpoint system
- **Performance**: Only unused CSS removed in production

### Why FastAPI?
- **Type Hints**: Python 3.10+ union syntax with full type support
- **Validation**: Pydantic models auto-validate input and serialize output
- **Documentation**: Auto-generated Swagger UI at /docs
- **Performance**: ASGI framework with async support
- **Developer Experience**: Less boilerplate than Flask

### Why Pydantic Models?
- **Validation**: Automatically validate request/response data
- **Documentation**: Types serve as self-documentation
- **Serialization**: Automatic JSON conversion
- **IDE Support**: Type hints enable better IntelliSense

### Backend Helper Functions
- **Testability**: No external dependencies to mock
- **Predictability**: Same input always produces same output
- **Reusability**: Functions can be used in multiple contexts
- **Limitation**: Mock generation uses the current date and global random state, so it is not a pure function

## Data Model Design

### Financial Movement
Core entity representing a single transaction:
- `create_date`: Temporal dimension for filtering and grouping
- `amount`: Monetary value being tracked
- `operation_type`: Income vs expense categorization
- `category`: Detailed categorization for analysis
- `business_type`: B2B vs B2C segmentation

### KPI Metrics
Aggregated metrics for dashboard display:
- Pre-calculated on frontend (from raw movements)
- Never aggregated twice (single source of truth)
- Always includes profit and profit percent for analysis

### Design Pattern: Aggregation Models
Different aggregation models serve different UI needs:
- `MetricsSummaryItem`: Time-series data for charts
- `TopCategoryItem`: Ranked categories for top-N analysis
- `MetricsAlert`: Anomalies for alerting
- `MetricsComparison`: Period-over-period for trend analysis

## API Design

### RESTful Principles
- **Resource-based URLs**: `/api/metrics/*` for financial data
- **HTTP Methods**: GET for retrieval (no POST for create in demo)
- **Status Codes**: 200 OK, 422 Unprocessable Entity (auto from FastAPI)
- **Standard Format**: JSON for all requests/responses

### Query Parameter Strategy
- **Filtering**: `category`, `operation_type`, `business_type`
- **Result limit**: `limit` for top-N results, without pagination
- **Grouping**: `group_by` for time-series aggregation
- **Date Ranges**: `start_date`, `end_date` for temporal filtering
- **Sensitivity**: `threshold` for anomaly detection configuration

### Endpoint Categories
1. **Raw Data**: `/api/metrics` - unfiltered movements
2. **Filtered Data**: `/api/metrics/b2b`, `/api/metrics/b2c`
3. **Metadata**: `/api/metrics/facets` - filter options
4. **Aggregations**: `/api/metrics/summary` - time-series
5. **Rankings**: `/api/metrics/categories/top` - top N
6. **Analysis**: `/api/metrics/comparison` - period comparison
7. **Alerting**: `/api/metrics/alerts` - anomaly detection

## Error Handling Strategy

### Frontend
- **Network Errors**: Catch in .catch() handler, display user-friendly message
- **Display**: "No se pudo cargar la información financiera..." (Spanish message in code)
- **Fallback**: Show empty state or error banner, not technical details

### Backend
- **Validation Errors**: Let FastAPI handle (422 Unprocessable Entity)
- **Empty Results**: Return empty list (not an error)
- **Type Errors**: Pydantic catches before function runs

## State Management

### Frontend State
- **Local Component State**: useState for metrics, monthlyData, loading, error
- **Effects**: useEffect with dependency array for side effects
- **No Redux**: Overkill for single-page data fetch
- **Future**: Easy to add if complexity increases

### Backend State
- **Stateless**: Each request generates fresh data
- **Seed Consistency**: seed=42 fixes random choices when global random state is not changed concurrently; dates also depend on the current date
- **No Sessions**: Stateless REST API (can be deployed horizontally)

## Security Considerations

### CORS
- **Development**: Allow all origins (`allow_origins=["*"]`)
- **Production**: Restrict to specific domain
- **Credentials**: `allow_credentials=True` is configured alongside wildcard origins

### Input Validation
- **Pydantic**: Automatically validates all query parameters
- **Type Coercion**: URL parameters converted to Python types
- **Range Checks**: Query constraints (e.g., `limit` between 1-20)

### No Authentication
- Dashboard is currently unauthenticated (demo/development)
- Mock data visible to all users
- Production would need authentication layer

## Scalability Considerations

### Frontend
- **Component Memoization**: Can add React.memo for expensive renders
- **Code Splitting**: No route-based splitting is configured in the current app
- **Bundle Size**: Monitored through build output
- **Performance**: Chart performance has not been measured in this documentation

### Backend
- **Stateless Design**: Easy to scale horizontally
- **In-Memory Data**: Acceptable for demo (replace with DB for production)
- **Seed Consistency**: Results depend on the current date and shared random state as well as the seed
- **Query Performance**: Current filtering is O(n), acceptable for dataset size

## Testing Strategy

### Unit Tests
- Utility functions (financial-utils.ts)
- Helper functions (backend filter/aggregation functions)
- Focused on pure logic, not UI rendering

### Integration Tests
- API endpoints tested end-to-end with TestClient
- Verifies filtering, aggregation, and ordering
- Uses seed 42 for mock data; generated dates also depend on the current date

### Component Testing
- No frontend component tests are present
- Loading states, error handling, and Recharts rendering are not covered by the existing frontend tests

## Future Extension Points

### Database Integration
- Replace `generate_mock_movements()` with database queries
- Keep same function signature for backward compatibility
- Use Pydantic models for ORM integration

### Authentication & Authorization
- Add OAuth2/JWT token validation
- Restrict data by user/company
- Add permission checks in endpoints

### Real-time Updates
- Add polling or WebSocket updates; the current dashboard fetches once on mount
- Use same response models over WebSocket
- Push updates when financial data changes

### Caching Strategy
- Cache expensive calculations
- Use Redis for distributed caching
- Invalidate on new data arrival

### Advanced Analytics
- More sophisticated anomaly detection
- Forecast future metrics
- Trend analysis and correlations

## Deployment Architecture

### Local Development
- Docker Compose with two services
- Shared network between frontend and backend
- Hot-reload enabled for both

### Production (Potential)
```
┌──────────────────────────────────────────┐
│          CDN / Load Balancer             │
└──────────────────────┬────────────────────┘
                       │
       ┌───────────────┴───────────────┐
       │                               │
   ┌───▼────┐  ┌───▼────┐  ┌───▼────┐
   │Frontend │  │Frontend │  │Frontend │
   │Instance1│  │Instance2│  │Instance3│
   └────┬────┘  └────┬────┘  └────┬────┘
        │            │            │
        └────────────┬────────────┘
                     │
        ┌────────────▼─────────────┐
        │   API Load Balancer      │
        └────────────┬─────────────┘
                     │
      ┌──────────────┼──────────────┐
      │              │              │
   ┌──▼──┐    ┌──▼──┐    ┌──▼──┐
   │API  │    │API  │    │API  │
   │Inst1│    │Inst2│    │Inst3│
   └──┬──┘    └──┬──┘    └──┬──┘
      │          │          │
      └──────────┬──────────┘
                 │
         ┌───────▼────────┐
         │   Database     │
         │   (PostgreSQL) │
         └────────────────┘
```

## Code Organization Philosophy

### Separation of Concerns
- **Components**: UI rendering only
- **Utils**: Pure computation and formatting
- **API**: Data fetching
- **Routes**: Request handling and response building
- **Models**: Data validation and serialization

### Single Responsibility
- Each function does one thing well
- Composed together for complex behavior
- Easy to test and maintain

### Explicit Over Implicit
- Explicit parameter passing
- Clear function names
- Type hints document contracts
- No magic or implicit conversions
