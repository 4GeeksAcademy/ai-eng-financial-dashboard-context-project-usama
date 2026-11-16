# Backend Code Standards

This document defines coding standards and conventions for the financial dashboard backend. All changes must comply with these rules.

## Python & Code Quality

### Python Version & Type Hints
- **Python 3.13**: All code must be compatible with Python 3.13
- **Type Hints**: Full type annotations on all functions, parameters, and return types
- **PEP 8**: Follow PEP 8 style guide
- **No `Any` types**: Avoid `Any` - use specific types or generics

```python
# ✅ Good
def filter_movements(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
) -> list[FinancialMovement]:
    # implementation

# ❌ Bad
def filter_movements(movements, start_date, end_date):
    # missing type hints
```

### Union Types
- Use `X | None` syntax (Python 3.10+)
- Prefer specific types over `Any`

```python
# ✅ Good
def get_value(key: str) -> float | None:
    return value

# ❌ Bad - avoid Optional
from typing import Optional
def get_value(key: str) -> Optional[float]:
    return value
```

### Naming Conventions
- **Functions**: snake_case (e.g., `generate_mock_movements`, `filter_movements`)
- **Variables**: snake_case (e.g., `start_date`, `income_probability`)
- **Constants**: UPPER_SNAKE_CASE if top-level module constants
- **Classes**: PascalCase for Pydantic models (e.g., `FinancialMovement`)
- **Private Functions**: Prefix with underscore (e.g., `_build_movement`, `_year_for_month`)
- **Type Aliases**: PascalCase (e.g., `OperationType`, `Category`)

## Pydantic Models

### Model Definition
- Use `BaseModel` from pydantic
- Add docstrings to complex models
- Use `Literal` for enum-like types (not Python enums)
- Keep models focused and atomic

```python
# ✅ Good
class FinancialMovement(BaseModel):
    create_date: date
    amount: float
    operation_type: OperationType
    category: Category
    business_type: BusinessType

# ❌ Bad
class APIResponse(BaseModel):
    # too many responsibilities
    movement: FinancialMovement
    facets: MetricsFacets
    summary: list[MetricsSummaryItem]
```

### Type Definitions
- Use `Literal` for restricted value sets
- Define type aliases at module top

```python
# ✅ Good at module level
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]
```

## FastAPI Endpoints

### Route Decorators
- Use `@router.get()` for read operations
- Use `@router.post()` for create operations (if needed)
- Always specify response model: `response_model=Type`
- One endpoint per route handler

```python
# ✅ Good
@router.get("/api/metrics", response_model=list[FinancialMovement])
def get_metrics(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
) -> list[FinancialMovement]:
    # implementation
```

### Query Parameters
- Use `Query()` for all parameters
- Always specify defaults: `Query(default=None)` or `Query(default=value)`
- Use `Query(...)` for required parameters
- Add validation: `Query(default=5, ge=1, le=20)`

```python
# ✅ Good
@router.get("/api/metrics/categories/top", response_model=list[TopCategoryItem])
def get_top_categories(
    operation_type: OperationType = Query(default="outcome"),
    limit: int = Query(default=5, ge=1, le=20),
    start_date: date | None = Query(default=None),
) -> list[TopCategoryItem]:
    # implementation

# ❌ Bad - missing Query wrapper
def get_top_categories(limit: int = 5):
    pass
```

### Error Responses
- Let FastAPI handle validation errors (422)
- Return 200 with empty list for no results
- Use HTTPException for custom errors if needed

```python
# ✅ Good - FastAPI auto-validates and returns 422
@router.get("/api/metrics/categories/top", response_model=list[TopCategoryItem])
def get_top_categories(
    limit: int = Query(default=5, ge=1, le=20),
) -> list[TopCategoryItem]:
    # limit is validated before function runs
```

## Business Logic Functions

### Function Organization
1. Constants and type aliases at top
2. Pydantic models for data
3. Pure helper functions (grouped by responsibility)
4. Endpoint handlers using helper functions

```python
# ✅ Good organization
OperationType = Literal["income", "outcome"]

class FinancialMovement(BaseModel):
    # model

def filter_movements_by_date(...) -> list[FinancialMovement]:
    # filtering logic

def summarize_movements(...) -> list[MetricsSummaryItem]:
    # aggregation logic

@router.get("/api/metrics")
def get_metrics(...) -> list[FinancialMovement]:
    # uses helper functions
```

### Pure Functions
- Functions should be stateless and deterministic
- Same inputs always produce same outputs
- Don't depend on global state
- Side effects only in endpoints (setting headers, etc.)

```python
# ✅ Good - pure function
def calculate_net_value(movements: list[FinancialMovement]) -> float:
    income = sum(item.amount for item in movements if item.operation_type == "income")
    outcome = sum(item.amount for item in movements if item.operation_type == "outcome")
    return round(income - outcome, 2)

# ❌ Bad - depends on global state
DATABASE_CONNECTION = None
def calculate_net_value():
    return DATABASE_CONNECTION.query(...)
```

### Immutability
- Create new lists instead of mutating: `filtered = [...]`
- Use list comprehensions for filtering
- Never modify function parameters

```python
# ✅ Good
filtered = [m for m in movements if m.operation_type == "income"]
return ensure_chronological_order(filtered)

# ❌ Bad
movements.sort(...)  # mutating parameter
return movements
```

## Data Processing Patterns

### Filtering Pattern
- Create filtered copies (don't mutate)
- Handle None parameters (treat as "no filter")
- Chain filters logically

```python
# ✅ Good
def filter_movements(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
    category: Category | None,
    operation_type: OperationType | None,
) -> list[FinancialMovement]:
    filtered = filter_movements_by_date(movements, start_date, end_date)
    if category is not None:
        filtered = [m for m in filtered if m.category == category]
    if operation_type is not None:
        filtered = [m for m in filtered if m.operation_type == operation_type]
    return filtered
```

### Aggregation Pattern
- Use `defaultdict` or dict for grouping
- Build results with explicit construction
- Round monetary values to 2 decimals

```python
# ✅ Good aggregation pattern
from collections import defaultdict

def summarize_movements(
    movements: list[FinancialMovement],
    group_by: GroupBy,
) -> list[MetricsSummaryItem]:
    summary_map: dict[str, dict[str, float]] = defaultdict(
        lambda: {"income": 0.0, "outcome": 0.0}
    )
    
    for movement in movements:
        key = movement.create_date.isoformat()
        summary_map[key][movement.operation_type] += movement.amount
    
    return [
        MetricsSummaryItem(
            period=period,
            income=round(values["income"], 2),
            outcome=round(values["outcome"], 2),
            net=round(values["income"] - values["outcome"], 2),
        )
        for period, values in sorted(summary_map.items())
    ]
```

### Sorting Pattern
- Use `sorted()` with key parameter
- Avoid in-place `.sort()` on parameters
- Document sort order in function name or docstring

```python
# ✅ Good
def ensure_chronological_order(movements: list[FinancialMovement]) -> list[FinancialMovement]:
    return sorted(movements, key=lambda item: item.create_date)

# Usage in endpoint
return ensure_chronological_order(filtered)
```

## Rounding & Precision

### Monetary Values
- Always round to 2 decimal places
- Use `round(value, 2)` function
- Apply rounding in Pydantic models or when building results

```python
# ✅ Good
MetricsSummaryItem(
    period=period,
    income=round(values["income"], 2),
    outcome=round(values["outcome"], 2),
    net=round(net_value, 2),
)
```

## Testing Standards

### Test File Naming & Organization
- Test file: `tests/test_routes.py`
- Test functions: `test_<functionality>_<expected_behavior>`
- Use `TestClient` from `fastapi.testclient`

### Test Structure
- Arrange-Act-Assert pattern
- One logical assertion per test (or related assertions)
- Descriptive test names that explain what's being tested

```python
# ✅ Good test structure
def test_metrics_endpoint_respects_date_filters():
    # Arrange
    base_response = client.get("/api/metrics")
    assert base_response.status_code == 200
    first_date = base_response.json()[0]["create_date"]
    
    # Act
    response = client.get(
        "/api/metrics",
        params={"start_date": first_date, "end_date": first_date},
    )
    
    # Assert
    assert response.status_code == 200
    payload = response.json()
    assert payload
    assert all(item["create_date"] == first_date for item in payload)
```

### Test Coverage
- Test all public endpoints
- Test filter combinations
- Test edge cases (empty results, boundary dates)
- Test data ordering and correctness
- Test error responses (422 for invalid params)

### Running Tests
```bash
pytest                   # Run all tests
pytest -v              # Verbose
pytest --cov=app       # With coverage
pytest -k test_name    # Specific test
```

## Code Comments

### When to Comment
- Complex business logic (e.g., anomaly detection algorithm)
- Non-obvious calculations or transformations
- Workarounds for datetime edge cases or library quirks
- Performance rationale

### No Comments Needed For
- Self-documenting code (clear function/variable names)
- Simple operations (list filtering, basic calculations)
- Type hints already explain the contract

```python
# ✅ Good - non-obvious logic explained
# ISO week calculation needed to group by calendar week (Mon-Sun)
iso_year, iso_week, _ = movement.create_date.isocalendar()
key = f"{iso_year}-W{iso_week:02d}"

# ✅ Good - no comment needed, code is clear
def calculate_net_value(movements: list[FinancialMovement]) -> float:
    income = sum(item.amount for item in movements if item.operation_type == "income")
    outcome = sum(item.amount for item in movements if item.operation_type == "outcome")
    return round(income - outcome, 2)
```

## Imports & Organization

### Import Order
1. Standard library imports
2. Third-party imports (fastapi, pydantic, etc.)
3. Local imports

```python
# ✅ Good import organization
from __future__ import annotations  # enables postponed evaluation

import random
from collections import defaultdict
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.routes import router  # local imports (if any)
```

### `from __future__ import annotations`
- Use at top of module for PEP 563 compliance
- Enables forward references in type hints
- Required for best compatibility

## Middleware & Configuration

### CORS Configuration (in main.py)
- Currently open to all origins for development
- Adjust for production:

```python
# ✅ Development
CORSMiddleware(allow_origins=["*"], ...)

# ✅ Production
CORSMiddleware(allow_origins=["https://yourdomain.com"], ...)
```

## Mock Data Generation

### Seed Usage
- Use `seed=42` consistently in development/tests
- Enables reproducible data for testing
- Random movements: 360 total (30 per month × 12 months)

```python
# ✅ Always use same seed for consistency
movements = generate_mock_movements(seed=42)

# Tests rely on consistent seed
def test_something():
    movements = generate_mock_movements(seed=42)
    # test expectations
```

## Common Patterns

### Optional Filtering
```python
# ✅ Good - check for None explicitly
if business_type is not None:
    movements = [item for item in movements if item.business_type == business_type]
```

### Date Handling
```python
# ✅ Good - use date type from datetime
def filter_movements_by_date(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
) -> list[FinancialMovement]:
    if start_date is not None:
        filtered = [m for m in filtered if m.create_date >= start_date]
    if end_date is not None:
        filtered = [m for m in filtered if m.create_date <= end_date]
    return filtered
```

### Responsive Type Validation
- Let Pydantic validate query parameters
- FastAPI returns 422 for invalid types automatically
- Use `Query()` constraints for range validation

## Pre-commit Checklist
- [ ] Type hints on all functions and parameters
- [ ] All imports organized correctly
- [ ] `python -m pytest` passes
- [ ] No unused imports or variables
- [ ] Monetary values rounded to 2 decimals
- [ ] Error responses are appropriate
- [ ] Response models match endpoint declarations
- [ ] Docstrings on complex functions

## Documentation

### Docstrings
- Add docstrings to complex business logic functions
- Explain non-obvious parameters or return values
- Use format: summary line, blank line, detailed description

```python
# ✅ Good docstring
def detect_outcome_alerts(
    summary: list[MetricsSummaryItem],
    threshold: float,
) -> list[MetricsAlert]:
    """Detect spending anomalies using sliding window comparison.
    
    Compares each period's outcome to the baseline (average of previous periods).
    Returns alerts when increase_ratio exceeds threshold.
    
    Args:
        summary: Aggregated financial data by period
        threshold: Minimum increase ratio to trigger alert (e.g., 0.3 = 30%)
    
    Returns:
        List of detected anomalies
    """
```

## Performance

### Data Processing
- Filter before aggregating when possible
- Use `defaultdict` for efficient grouping
- Pre-compute calculations rather than in-loop
- Avoid unnecessary list copies

## Security

### Input Validation
- Let Pydantic/FastAPI validate all inputs
- Use `Query()` constraints for numeric bounds
- Sanitize dates before using (Pydantic handles this)

### CORS in Development
- Currently unrestricted for local development
- Must be restricted in production

## Extending the Backend

### Adding a New Endpoint
1. Define Pydantic response model (if new structure)
2. Create helper functions for business logic
3. Add route with `@router.get()` decorator
4. Add query parameters with `Query()`
5. Add comprehensive tests
6. Update documentation

### Adding a Filter
1. Add parameter to helper functions
2. Implement filter logic
3. Add query parameter to endpoint
4. Update tests to verify filter
5. Document new filtering capability
