---
applyTo: ['**/*.test.ts', 'backend/tests/**']
---

# Testing Conventions

## Frontend Testing

### Rule T.F.1: Unit Tests Colocated

**Applies to:** `frontend/src/**/*.test.ts`

**Convention:**
- Test files in same directory as source
- Naming: `[source].test.ts`
- Framework: Vitest
- Structure: `describe()` → `it()` → `expect()`

**Evidence:**
[financial-utils.test.ts](frontend/src/lib/financial-utils.test.ts) in same directory as `financial-utils.ts`

**Example:**
```typescript
import { describe, expect, it } from "vitest";
import { computeKPIs } from "./financial-utils";

describe("computeKPIs", () => {
  it("calculates totals and profit values", () => {
    const metrics = computeKPIs(sampleMovements);
    expect(metrics.totalIncome).toBe(1500);
  });
});
```

**Commands:**
- Run: `npm run test`
- Watch: `npm run test:watch`
- Coverage: `npm run test:coverage`

**Enforcement:** 
- Tests must pass in CI/CD
- ESLint checks test syntax
- Vitest verifies type safety

---

### Rule T.F.2: Pure Function Testing

**Applies to:** `frontend/src/lib/**/*.test.ts`

**Convention:** Test utility functions with known inputs/outputs. No mocks, no async, pure deterministic tests.

**Evidence:**
[financial-utils.test.ts](frontend/src/lib/financial-utils.test.ts) tests `computeKPIs()` with sample data

**What to test:**
- `computeKPIs(movements)` with fixtures
- `computeMonthlyData(movements)` aggregations
- `formatCurrency(value)` output format
- `formatPercent(value)` output format

**What NOT to test:**
- Component rendering (optional for now)
- API fetch calls (use mock/stub)
- DOM manipulation

---

## Backend Testing

### Rule T.B.1: Backend Tests Structure

**Applies to:** `backend/tests/**`

**Convention:**
- All tests in `backend/tests/`
- Main test file: `test_routes.py`
- Fixtures/config: `conftest.py`
- Framework: pytest + TestClient

**Evidence:**
- [backend/tests/test_routes.py](backend/tests/test_routes.py)
- [backend/tests/conftest.py](backend/tests/conftest.py)

**Example:**
```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint_returns_ok():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
```

**Commands:**
```bash
pytest                      # Run all
pytest -v                  # Verbose
pytest --cov app          # Coverage
pytest -k test_metrics    # Filter by name
```

---

### Rule T.B.2: Deterministic Test Data

**Applies to:** `backend/tests/test_routes.py`

**Convention:** Use `seed=` parameter for all mock data to ensure reproducible, deterministic tests.

**Evidence:**
```python
def test_generate_mock_movements_returns_full_year_sorted_data():
    movements = generate_mock_movements(seed=42)  # ← Fixed seed
    assert len(movements) == 360
```

**Why:**
- Tests must pass consistently
- CI/CD runs same test suite multiple times
- Debugging impossible if tests are flaky

**Risk:** Without seed, test failures are random and irreproducible.

---

### Rule T.B.3: Test All Endpoints

**Applies to:** `backend/tests/test_routes.py`

**Convention:** Test all public endpoints, especially:
- Input validation (bad params)
- Response schema validation
- Filter logic (date ranges, categories)
- Business type filtering (B2B, B2C)

**Evidence:**
[test_routes.py](backend/tests/test_routes.py) includes:
- Health check: `test_health_endpoint_returns_ok()`
- Metrics with filters: `test_metrics_endpoint_respects_date_filters()`
- B2B filtering: `test_b2b_endpoint_only_returns_b2b_records()`
- B2C filtering: `test_b2c_endpoint_only_returns_b2c_records()`
- Category filtering: `test_metrics_endpoint_filters_by_category()`

---

### Rule T.B.4: Fixtures in conftest.py

**Applies to:** `backend/tests/conftest.py`

**Convention:** Reusable test setup (client, seed, fixtures) in `conftest.py`.

**Evidence:**
[conftest.py](backend/tests/conftest.py) sets up sys.path for imports

**Example additions:**
```python
# conftest.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def sample_movements():
    return generate_mock_movements(seed=42)
```

**Usage:**
```python
def test_something(client, sample_movements):
    response = client.get("/api/metrics")
    assert response.status_code == 200
```

---

## Cross-Stack Testing

### Rule T.C.1: Integration Testing

**Applies to:** `backend/tests/test_routes.py` for API contracts

**Convention:** Backend tests verify API contract (request/response schema) matches Frontend expectations.

**Critical:** Backend Pydantic models must match Frontend TypeScript types exactly.

**Example:** Frontend expects `create_date: string` (ISO format), Backend provides `create_date: date` (serializes to ISO).

---

## CI/CD Enforcement

### Rule T.CI.1: Tests in CI/CD

**Applies to:** GitHub Actions / CI workflow (future)

**Convention:** CI/CD runs:
- Frontend: `npm run test` (Vitest)
- Backend: `pytest` (all tests, with coverage)
- Linting: `npm run lint` (frontend)

**Enforcement:** Merge blocked if tests fail or coverage drops.

---

## Coverage Goals

### Rule T.COV.1: Test Coverage Targets

**Applies to:** `frontend/src/lib/`, `backend/app/`

**Convention:**
- Utilities (pure functions): **80%+** coverage
- Components: **50%+** coverage (optional for now)
- Backend helpers: **80%+** coverage
- Endpoints: **70%+** coverage

**Commands:**
- Frontend: `npm run test:coverage`
- Backend: `pytest --cov app`

**Enforcement:** Coverage reports in CI/CD (future policy to define).

