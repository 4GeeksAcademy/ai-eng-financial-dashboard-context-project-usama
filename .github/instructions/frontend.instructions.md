---
applyTo: 'frontend/**'
---

# Frontend Code Conventions

## Types & Structures

### Rule F.T.1: Centralize Shared Types

**Applies to:** `frontend/src/lib/financial-types.ts`, component files

**Convention:** Types and interfaces used by multiple components live in `financial-types.ts`. Component-specific Props types (used only by that component) can remain in the component file.

**Evidence:** 
- Shared types: `FinancialMovement`, `KPIMetrics`, `MonthlyDataPoint` defined in [financial-types.ts](frontend/src/lib/financial-types.ts)
- Component-specific types: `IncomeOutcomeChartProps`, `CustomTooltipProps` in [income-outcome-chart.tsx](frontend/src/components/dashboard/income-outcome-chart.tsx)

**Enforcement:**
- If a type is imported by 2+ files → move to `financial-types.ts`
- Use `import type { ... } from "@/lib/financial-types"` for all imports

---

### Rule F.T.2: Use Literal Types for Enumerations

**Applies to:** `frontend/src/lib/financial-types.ts`

**Convention:** Use TypeScript `type` aliases with `Literal` unions for finite option sets. Never use `enum`.

**Evidence:**
```typescript
// Correct (from financial-types.ts)
export type OperationType = 'income' | 'outcome'
export type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
export type BusinessType = 'B2B' | 'B2C'
```

**Critical:** Frontend types must use **exact same string values** as Backend Pydantic models (case-sensitive).

---

## Component Organization

### Rule F.O.1: Separate Components by Domain

**Applies to:** `frontend/src/components/**`

**Convention:** 
- `components/dashboard/` - Business domain components (KPICard, Charts, etc.)
- `components/ui/` - Reusable, generic base components (Card, Skeleton, etc.)

**Evidence:**
- Dashboard: [kpi-card.tsx](frontend/src/components/dashboard/kpi-card.tsx), [income-outcome-chart.tsx](frontend/src/components/dashboard/income-outcome-chart.tsx)
- UI: [card.tsx](frontend/src/components/ui/card.tsx), [skeleton.tsx](frontend/src/components/ui/skeleton.tsx)

**Risk:** Mixing domain logic into UI components makes them hard to reuse and test.

---

## Naming Conventions

### Rule F.N.1: Component File & Export Naming

**Applies to:** `frontend/src/components/**/*.tsx`

**Convention:**
- File name: `kebab-case` (e.g., `kpi-card.tsx`)
- Export name: `PascalCase` (e.g., `export function KPICard()`)

**Evidence:**
```typescript
// File: kpi-card.tsx
export function KPICard({ ... }) { ... }
```

**Enforcement:** ESLint validates via [eslint.config.js](frontend/eslint.config.js). Run `npm run lint` to check.

---

### Rule F.N.2: Utility Functions Naming

**Applies to:** `frontend/src/lib/financial-utils.ts`

**Convention:**
- Private/internal helpers (not exported): no prefix required
- Public utilities (exported): clear, descriptive names
- All functions must be **pure** (input → output, no side effects)

**Evidence:**
```typescript
// Private helpers (file-scoped)
function toYearMonthKey(value: Date): string { ... }
function formatMonthYearLabel(yearMonthKey: string): string { ... }

// Public utilities (exported)
export function computeKPIs(movements: FinancialMovement[]): KPIMetrics { ... }
export function formatCurrency(value: number): string { ... }
```

**Enforcement:** No `fetch()`, no state mutations, no console logs in utils.

---

## Styling

### Rule F.S.1: Centralize Colors as CSS Variables

**Applies to:** `frontend/src/index.css`

**Convention:** All colors and theme values defined as CSS custom properties. Never hard-code hex/rgb in components.

**Evidence:**
```css
/* From index.css */
:root {
  --background: oklch(0.97 0.005 240);
  --income-badge: oklch(0.93 0.06 155);
  --chart-profit: oklch(0.6 0.16 160);
}
```

**Usage:** Reference via `className="bg-[var(--background)]"` or in Tailwind config.

---

### Rule F.S.2: Type Hints for Props

**Applies to:** `frontend/src/components/**/*.tsx`

**Convention:** All React components must have properly typed `Props` interface/type.

**Evidence:**
```typescript
interface KPICardProps {
  label: string
  value: string
  helperText: string
  icon: LucideIcon
  variant: 'income' | 'outcome' | 'profit' | 'profitPercent'
  loading?: boolean
}

export function KPICard({ ... }: KPICardProps) { ... }
```

**Enforcement:** TypeScript compiler (`tsc -b`) rejects untyped props.

---

## Data Flow

### Rule F.D.1: Keep Data Logic Separate from Components

**Applies to:** `frontend/src/lib/financial-utils.ts`, `frontend/src/App.tsx`

**Convention:** Computation and transformation logic lives in `financial-utils.ts`. Components are responsible only for rendering and state management.

**Evidence:**
```typescript
// App.tsx fetches and computes, then passes to components
const [metrics, setMetrics] = useState<KPIMetrics | null>(null);
useEffect(() => {
  fetchFinancialData()
    .then((movements) => {
      setMetrics(computeKPIs(movements));  // ← logic from utils
      setMonthlyData(computeMonthlyData(movements));  // ← logic from utils
    });
}, []);
```

**Risk:** Embedding logic in components causes re-renders, makes testing harder, violates SRP.

---

## Testing

### Rule F.T.3: Unit Tests Colocated with Code

**Applies to:** `frontend/src/**/*.test.ts`

**Convention:**
- Test files live in same directory as source file
- Naming: `[source-file-name].test.ts`
- Framework: Vitest
- Structure: `describe()` blocks with `it()` test cases

**Evidence:**
[financial-utils.test.ts](frontend/src/lib/financial-utils.test.ts) in same directory as `financial-utils.ts`

**Commands:**
- Run tests: `npm run test`
- Watch mode: `npm run test:watch`
- Coverage: `npm run test:coverage`

**Enforcement:** Tests must pass in CI/CD before merge.

---

## TypeScript Configuration

### Rule F.C.1: Strict TypeScript Options

**Applies to:** `frontend/tsconfig.app.json`

**Convention:** Frontend TypeScript enforces strict options to catch errors at build time:
- `noUnusedLocals: true` - Fail on unused variables
- `noUnusedParameters: true` - Fail on unused function params
- `noFallthroughCasesInSwitch: true` - Catch missing cases

**Evidence:**
[tsconfig.app.json lines 10-14](frontend/tsconfig.app.json#L10-L14)

**Enforcement:** `npm run build` fails if TypeScript errors exist.

---

## ESLint

### Rule F.L.1: ESLint Must Pass

**Applies to:** `frontend/**/*.{ts,tsx}`

**Convention:** All TypeScript/React files must pass ESLint validation, especially React hooks rules.

**Configuration:** [eslint.config.js](frontend/eslint.config.js)

**Commands:**
- Check: `npm run lint`
- Fix automatically: `npm run lint -- --fix`

**Enforcement:** CI/CD blocks merge if linting fails. Run locally before commit.
