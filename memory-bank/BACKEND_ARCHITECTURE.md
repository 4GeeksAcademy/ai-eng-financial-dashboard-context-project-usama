# Backend Architecture & API

## Backend Stack Overview
- **Framework**: FastAPI
- **Server**: Uvicorn with standard features
- **Language**: Python 3.13
- **Data Models**: Pydantic BaseModel
- **Testing**: pytest with pytest-cov and httpx TestClient
- **Debugging**: debugpy (port 5678)

## Backend Architecture

### Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app setup, middleware configuration
│   └── routes.py        # API endpoints, business logic, helper functions
├── tests/
│   ├── conftest.py      # pytest configuration
│   └── test_routes.py   # Endpoint integration tests
├── requirements.txt
├── Dockerfile
└── .venv/ (not tracked)
```

### Core Files

#### `app/main.py`
- **Purpose**: Application factory and middleware configuration
- **FastAPI Initialization**: Creates FastAPI app with title "Financial Metrics API"
- **CORS Middleware**: Enabled for all origins
  - `allow_origins=["*"]`: Accept requests from any domain
  - `allow_credentials=True`: Allow credentials in requests
  - `allow_methods=["*"]`: Accept all HTTP methods
  - `allow_headers=["*"]`: Accept all headers
- **Router Integration**: Includes router from `app.routes`

#### `app/routes.py`
- **Purpose**: All API endpoints and business logic
- **Organization**: Models first, then helper functions, then endpoints
- **Data Processing**: Procedural approach with filtering and aggregation helpers; data generation uses the current date and global random state

### Data Models (Pydantic)

#### Basic Types
```python
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]
```

#### `FinancialMovement` (BaseModel)
```python
class FinancialMovement(BaseModel):
    create_date: date
    amount: float
    operation_type: OperationType
    category: Category
    business_type: BusinessType
```
- Represents a single financial transaction
- Pydantic auto-validates and serializes to JSON

#### `MetricsFacets` (BaseModel)
```python
class MetricsFacets(BaseModel):
    operation_types: list[OperationType]
    business_types: list[BusinessType]
    categories: list[Category]
    min_date: date
    max_date: date
```
- Filter options available based on data

#### `MetricsSummaryItem` (BaseModel)
```python
class MetricsSummaryItem(BaseModel):
    period: str           # "YYYY-MM", "YYYY-Www", or ISO date
    income: float
    outcome: float
    net: float            # income - outcome
```
- Aggregated data by time period

#### `TopCategoryItem` (BaseModel)
```python
class TopCategoryItem(BaseModel):
    category: Category
    operation_type: OperationType
    total_amount: float
```
- Top spending/income categories

#### `MetricsComparison` (BaseModel)
```python
class MetricsComparison(BaseModel):
    current_period: float
    previous_period: float
    delta_abs: float
    delta_pct: float | None   # Percentage change (can be None)
```
- Period-over-period comparison metrics

#### `MetricsAlert` (BaseModel)
```python
class MetricsAlert(BaseModel):
    period: str
    outcome_total: float
    baseline_average: float
    increase_ratio: float     # (outcome - baseline) / baseline
```
- Spending anomaly alerts

### Helper Functions (Business Logic)

#### Data Generation
**`generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]`**
- Generates 360 movements across 12 months
- Each month: 30 random movements
- Income probability varies by month (45-70%)
- Business type probabilities: 55% B2B, 45% B2C; actual counts can differ
- Seed fixes random choices when generation is not interrupted by other uses of global random state; generated years also depend on the current date
- Returns movements sorted by date

#### Filtering
**`filter_movements_by_date(...) -> list[FinancialMovement]`**
- Filters by start_date and/or end_date (inclusive)
- Handles None values (no filtering if both None)

**`filter_movements(...) -> list[FinancialMovement]`**
- Composite filter: date range + category + operation_type
- Chains multiple filters (each optional)

#### Ordering
**`ensure_chronological_order(movements) -> list[FinancialMovement]`**
- Sorts by create_date ascending
- Called before returning to ensure consistency

#### Aggregation
**`build_metrics_facets(movements) -> MetricsFacets`**
- Extracts unique values from movements
- Provides filter options for API clients; the current dashboard has no filter controls
- Sorts movements before finding the date range

**`summarize_movements(movements, group_by) -> list[MetricsSummaryItem]`**
- Groups by day/week/month
- Aggregates income and outcome totals
- Calculates net value
- Supports three grouping modes:
  - `"day"`: ISO date format
  - `"week"`: "YYYY-Www" format (ISO week)
  - `"month"`: "YYYY-MM" format

**`build_top_categories(movements, operation_type, limit) -> list[TopCategoryItem]`**
- Totals by category for specific operation type
- Sorts descending and limits results

**`calculate_net_value(movements) -> float`**
- Simple aggregation: sum(income) - sum(outcome)

**`detect_outcome_alerts(summary, threshold) -> list[MetricsAlert]`**
- Compares each period's outcome to the average of all previous periods
- `increase_ratio = (current_outcome - baseline) / baseline`
- Triggers when ratio > threshold
- Returns list of alerts

### API Endpoints

#### Health Check
**`GET /health`**
- Returns: `{"status": "ok"}`
- Used for deployment health verification

#### Raw Financial Data

**`GET /api/metrics`**
- Returns: `list[FinancialMovement]`
- Query Params:
  - `start_date`: date (optional)
  - `end_date`: date (optional)
  - `category`: Category (optional)
  - `operation_type`: OperationType (optional)
- Filters all movements and returns sorted by date

**`GET /api/metrics/b2b`**
- Returns: `list[FinancialMovement]` (B2B only)
- Accepts same filters as `/api/metrics`

**`GET /api/metrics/b2c`**
- Returns: `list[FinancialMovement]` (B2C only)
- Accepts same filters as `/api/metrics`

#### Filter Options

**`GET /api/metrics/facets`**
- Returns: `MetricsFacets`
- No parameters
- Provides UI with available filter values

#### Aggregated Data

**`GET /api/metrics/summary`**
- Returns: `list[MetricsSummaryItem]`
- Query Params:
  - `group_by`: GroupBy (default: "month")
  - `start_date`: date (optional)
  - `end_date`: date (optional)
  - `category`: Category (optional)
  - `operation_type`: OperationType (optional)
  - `business_type`: BusinessType (optional)
- Groups data by time period with income/outcome/net

**`GET /api/metrics/categories/top`**
- Returns: `list[TopCategoryItem]`
- Query Params:
  - `operation_type`: OperationType (default: "outcome")
  - `limit`: int (default: 5, min: 1, max: 20)
  - `start_date`: date (optional)
  - `end_date`: date (optional)
  - `business_type`: BusinessType (optional)

#### Comparison & Analytics

**`GET /api/metrics/comparison`**
- Returns: `MetricsComparison`
- Query Params (required):
  - `start_date`: date (required)
  - `end_date`: date (required)
  - `business_type`: BusinessType (optional)
- Compares current period to previous period of same duration
- Calculates delta_abs and delta_pct

**`GET /api/metrics/alerts`**
- Returns: `list[MetricsAlert]`
- Query Params:
  - `threshold`: float (default: 0.3, min: 0)
  - `group_by`: GroupBy (default: "month")
  - `start_date`: date (optional)
  - `end_date`: date (optional)
  - `business_type`: BusinessType (optional)
- Detects spending anomalies where increase_ratio > threshold

### Request/Response Flow

#### Typical Request Flow
```
HTTP GET /api/metrics?operation_type=income
  ↓
FastAPI validates query parameters
  ↓
Route handler receives parsed parameters
  ↓
Generate mock movements (seed=42)
  ↓
Apply filters (business_type, category, operation_type, date range)
  ↓
Ensure chronological order
  ↓
Serialize to JSON via Pydantic
  ↓
Return 200 OK with JSON body
```

#### Query Parameter Validation
- Pydantic auto-validates against type definitions
- FastAPI returns 422 Unprocessable Entity for invalid params
- Required params marked with `Query(...)`
- Optional params marked with `Query(default=None)`
- Range constraints with `Query(default=X, ge=Y, le=Z)`

### Testing Strategy

#### Test File: `tests/test_routes.py`
- Uses `TestClient` from FastAPI/httpx
- Tests exercise each endpoint; coverage has not been measured here
- Tests verify:
  - Endpoint accessibility (200 status)
  - Response schema (fields, types)
  - Filter effectiveness (data filtered correctly)
  - Data ordering and sorting
  - Aggregation correctness
  - Edge cases (empty results, all data)

#### Key Test Patterns
1. **Data Generation Tests**: Verify mock data consistency
2. **Filtering Tests**: Verify filter combinations work correctly
3. **Endpoint Tests**: Verify each endpoint responds correctly
4. **Aggregation Tests**: Verify calculations are accurate
5. **Ordering Tests**: Verify data is returned in expected order

#### Running Tests
```bash
pytest                    # Run all tests
pytest -v               # Verbose output
pytest --cov=app        # With coverage
pytest -k test_name     # Specific test
```

## Code Patterns & Conventions

### Type Hints
- Full type annotations on all functions
- Explicit return types
- Union types for optional values: `X | None`
- Literal types for enums: `Literal["value1", "value2"]`

### Function Organization
1. Constants and type aliases at top
2. Pydantic models for data
3. Pure helper functions
4. Endpoint handlers (marked with `@router.get()`)

### Error Handling
- FastAPI automatically handles:
  - Invalid query parameters (422)
  - Invalid request bodies (422)
  - Type mismatches (422)
- Application returns valid response or raises exception
- CORS errors handled by middleware

### Data Processing Patterns
1. **Filter-then-Aggregate**: Filter movements first, then aggregate
2. **Immutability**: Create new lists rather than mutating
3. **Sorting**: Always sort before returning if order matters
4. **Rounding**: Round monetary values to 2 decimals

### Constants
```python
OUTCOME_CATEGORIES = ["suppliers", "operational", "administrative", "others"]
```
- Excludes "sales" (income category)

## Deployment Considerations

### Docker Configuration
- Python 3.13-slim base image
- Uvicorn with hot reload enabled (`--reload`)
- debugpy listener on port 5678 for remote debugging
- Port 8000 for HTTP API

### Environment Variables
- Currently hardcoded seed (42) for reproducible data
- CORS allows all origins (suitable for development)

### Database
- Currently using in-memory mock data generation
- No persistence between requests
- Dates change as the current month or year changes; concurrent uses of the global random generator can also affect reproducibility

## Extending the Backend

### Adding a New Endpoint
1. Define Pydantic model for response (if needed)
2. Create helper function(s) for business logic
3. Add route handler with `@router.get()` decorator
4. Add query parameters with `Query()`
5. Add tests in `test_routes.py`

### Adding a New Filter
1. Add filter parameter to relevant helper functions
2. Add filter logic to filter functions
3. Update endpoints to pass through new filter
4. Add query parameter to endpoint signature
5. Add tests for new filter

### Modifying Data Generation
- Update `generate_mock_movements()` for different data
- Ensure tests remain consistent with new generation logic
- Consider seed consistency for reproducibility
