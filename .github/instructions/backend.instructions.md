---
applyTo: 'backend/**'
---

# Backend Code Conventions

## Project Structure

### Rule B.S.1: Directory Organization

**Applies to:** `backend/app/`, `backend/tests/`

**Convention:**
- Source code: `backend/app/`
- Tests: `backend/tests/`
- Configuration: `backend/requirements.txt`, `backend/Dockerfile`

**Evidence:**
- Source: [backend/app/main.py](backend/app/main.py), [backend/app/routes.py](backend/app/routes.py)
- Tests: [backend/tests/test_routes.py](backend/tests/test_routes.py), [backend/tests/conftest.py](backend/tests/conftest.py)

**Risk:** Mixing code and tests causes deployment bloat and confuses import paths.

---

## Types & Data Models

### Rule B.T.1: Pydantic Models at File Start

**Applies to:** `backend/app/routes.py`

**Convention:** All Pydantic `BaseModel` classes defined at the top of `routes.py` (after imports), before any functions or endpoints.

**Order:**
1. Imports
2. Type aliases (`Literal` unions)
3. Constants
4. Pydantic models (all `class X(BaseModel):`)
5. Helper functions (prefixed `_`)
6. Public functions
7. Endpoint decorators

**Evidence:**
[routes.py:11-60](backend/app/routes.py#L11-L60) shows all models before functions

**Example:**
```python
# Top of routes.py
class FinancialMovement(BaseModel):
    create_date: date
    amount: float
    operation_type: OperationType
    category: Category
    business_type: BusinessType

# Then type aliases, then functions
```

**Risk:** Dispersing models causes duplication, validation inconsistency, and breaks `/docs` auto-generation.

---

### Rule B.T.2: Use Literal Types (Never Enum)

**Applies to:** `backend/app/routes.py`

**Convention:** Use `Literal` for finite option sets, not Python `Enum`.

**Evidence:**
```python
# Correct (from routes.py:11-15)
OperationType = Literal["income", "outcome"]
Category = Literal["suppliers", "sales", "operational", "administrative", "others"]
BusinessType = Literal["B2B", "B2C"]
GroupBy = Literal["day", "week", "month"]
```

**Critical:** Exact string values must match Frontend types exactly (case-sensitive).

---

## Naming Conventions

### Rule B.N.1: Private Functions with Underscore Prefix

**Applies to:** `backend/app/routes.py`

**Convention:**
- Private/helper functions: `def _function_name():`
- Public functions: `def function_name():`

**Evidence:**
```python
# Private helpers (from routes.py)
def _year_for_month(month: int, today: date) -> int: ...
def _build_movement(month: int, income_probability: float, today: date) -> FinancialMovement: ...

# Public functions
def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]: ...
def filter_movements(...) -> list[FinancialMovement]: ...
```

**Risk:** Without prefix, unclear what's internal vs. part of public API.

---

## Type Hints

### Rule B.TH.1: Mandatory Type Hints

**Applies to:** `backend/app/routes.py`

**Convention:** Every function parameter and return type must have explicit type hints.

**Evidence:**
```python
def filter_movements_by_date(
    movements: list[FinancialMovement],
    start_date: date | None,
    end_date: date | None,
) -> list[FinancialMovement]:
    ...
```

**Enforcement:**
- Type hints enable FastAPI auto-validation
- Enable IDE autocomplete
- Catch bugs at "lint time"
- Generate `/docs` automatically

---

## Data & Logic

### Rule B.D.1: Pure Functions in Helpers

**Applies to:** `backend/app/routes.py`

**Convention:** All helper functions must be **pure** - no side effects, no mutations, deterministic output.

**Evidence:**
```python
# Pure function: given inputs, always returns same output
def compute_KPIs(movements: list[FinancialMovement]) -> MetricsComparison:
    # No fetch, no DB query, no random, no mutations
    return MetricsComparison(...)
```

**What's NOT allowed:**
- `random.random()` without seed control
- Database queries
- Global state mutations
- File I/O

**Exceptions:** Only `generate_mock_movements()` uses randomness, and it accepts `seed` parameter.

---

### Rule B.D.2: Seed Parameter for Reproducibility

**Applies to:** `backend/app/routes.py` function `generate_mock_movements()`

**Convention:** Any random data generation must accept optional `seed` parameter for test reproducibility.

**Evidence:**
```python
def generate_mock_movements(seed: int | None = None) -> list[FinancialMovement]:
    if seed is not None:
        random.seed(seed)
    # ... generates 360 movements
    return movements
```

**Usage in tests:**
```python
def test_something():
    movements = generate_mock_movements(seed=42)
    # Same seed always produces same data
```

**Enforcement:** Tests with random data must use seed to be deterministic (not flaky).

---

## API Design

### Rule B.API.1: Endpoint Naming Pattern

**Applies to:** `backend/app/routes.py` all `@router.get()` decorators

**Convention:** All financial metrics endpoints follow pattern `/api/metrics/*` with snake_case names.

**Evidence:**
```python
@router.get("/health")  # Health check exception
@router.get("/api/metrics", response_model=list[FinancialMovement])
@router.get("/api/metrics/facets", response_model=MetricsFacets)
@router.get("/api/metrics/summary", response_model=list[MetricsSummaryItem])
@router.get("/api/metrics/categories/top", response_model=list[TopCategoryItem])
@router.get("/api/metrics/comparison", response_model=MetricsComparison)
@router.get("/api/metrics/alerts", response_model=list[MetricsAlert])
@router.get("/api/metrics/b2b", response_model=list[FinancialMovement])
@router.get("/api/metrics/b2c", response_model=list[FinancialMovement])
```

**Risk:** Inconsistent naming makes endpoints unpredictable, breaks client code.

---

### Rule B.API.2: Response Models Required

**Applies to:** `backend/app/routes.py` all `@router` decorators

**Convention:** Every endpoint must specify `response_model=` with explicit Pydantic model.

**Evidence:**
```python
@router.get("/api/metrics", response_model=list[FinancialMovement])
def get_metrics(...) -> list[FinancialMovement]:
    return movements
```

**Benefits:**
- Pydantic validates response before sending
- FastAPI generates OpenAPI schema automatically
- `/docs` shows correct response structure
- Prevents accidental data leaks

**Enforcement:** Missing `response_model=` is a bug. Catch in code review.

---

### Rule B.API.3: Query Parameters with Type Hints

**Applies to:** `backend/app/routes.py` function parameters

**Convention:** Query/path parameters explicit with type hints and optional `Query()` wrapper when needed.

**Evidence:**
```python
@router.get("/api/metrics")
def get_metrics(
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    category: Category | None = Query(None),
    operation_type: OperationType | None = Query(None),
) -> list[FinancialMovement]:
    return filter_movements(movements, start_date, end_date, category, operation_type)
```

**Benefits:**
- FastAPI auto-validates types
- `/docs` shows parameters
- Type safety in code

---

### Rule B.API.4: Pydantic Auto-Validation

**Applies to:** `backend/app/routes.py` all models

**Convention:** Trust Pydantic to validate all input/output automatically via model definitions.

**Evidence:**
```python
class FinancialMovement(BaseModel):
    create_date: date  # Must be valid date
    amount: float      # Must be numeric
    operation_type: OperationType  # Must be "income" or "outcome"
    category: Category  # Must be one of defined categories
    business_type: BusinessType  # Must be "B2B" or "B2C"
```

**Benefit:** Invalid requests rejected at gateway, never reach business logic.

**Enforcement:** Pydantic raises `ValidationError` automatically if model constraints violated.

---

## Testing

### Rule B.TST.1: Tests in Dedicated Folder

**Applies to:** `backend/tests/**`

**Convention:**
- All tests in `backend/tests/`
- Use pytest framework
- Use `TestClient` from FastAPI
- Fixtures in `conftest.py`

**Evidence:**
- [backend/tests/test_routes.py](backend/tests/test_routes.py)
- [backend/tests/conftest.py](backend/tests/conftest.py)

**Commands:**
```bash
pytest                    # Run all tests
pytest -v               # Verbose
pytest --cov           # With coverage
pytest -k test_metrics  # Specific test
```

**Enforcement:** CI/CD runs tests before merge. Coverage should be tracked.

---

### Rule B.TST.2: Use Deterministic Data in Tests

**Applies to:** `backend/tests/test_routes.py`

**Convention:** All tests that use mock data must use `seed=` parameter for reproducibility.

**Evidence:**
```python
def test_generate_mock_movements_returns_full_year_sorted_data():
    movements = generate_mock_movements(seed=42)
    assert len(movements) == 360
    assert movements == sorted(movements, key=lambda item: item.create_date)
```

**Risk:** Without seed, tests are flaky and unpredictable, failing randomly.

---

## Validation & Constraints

### Rule B.V.1: Explicit Response Validation

**Applies to:** `backend/app/routes.py`

**Convention:** Models with constraints use Pydantic field validators when needed.

**Risk Example:**
```python
# Without validation:
class MetricsComparison(BaseModel):
    delta_pct: float | None  # Could be any number!

# Better:
class MetricsComparison(BaseModel):
    delta_pct: float | None = Field(None, ge=-100, le=100)  # Bounded range
```

**Enforcement:** Pydantic validates during instantiation.

---

## CORS & Security

### Rule B.S.2: CORS Enabled (Current Configuration)

**Applies to:** `backend/app/main.py`

**Convention:** CORS enabled for all origins for development.

**Evidence:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Warning:** `allow_origins=["*"]` is **only for development**. For production, restrict to specific domains.
