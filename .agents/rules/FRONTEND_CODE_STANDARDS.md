# Frontend Code Standards

This document defines coding standards and conventions for the financial dashboard frontend. All changes must comply with these rules.

## TypeScript & Code Quality

### Type Safety
- **Strict TypeScript**: All files use strict type checking
- **No `any` types**: Avoid `any` - use specific types or generics instead
- **Explicit interfaces**: Define interfaces for all component props
- **Return types**: Always declare explicit return types on functions

```typescript
// ✅ Good
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

// ❌ Bad
export function formatCurrency(value: any) {
  return value.toLocaleString();
}
```

### Component Structure
- **Props Interface**: Define explicit interface ending in `Props`
- **Functional Components**: Use function declarations (not arrow functions for components)
- **React Hooks**: Only use hooks from react package

```typescript
// ✅ Good
interface KPICardProps {
  label: string;
  value: string;
  helperText: string;
  variant: 'income' | 'outcome' | 'profit';
}

export function KPICard({ label, value, helperText, variant }: KPICardProps) {
  return (
    <Card>
      {/* component code */}
    </Card>
  );
}

// ❌ Bad
export const KPICard = ({ label, value, helperText, variant }) => {
  // missing type definitions
};
```

### Naming Conventions
- **Files**: kebab-case (e.g., `income-outcome-chart.tsx`)
- **Components**: PascalCase (e.g., `export function KPICard`)
- **Props interfaces**: Component name + "Props" (e.g., `KPICardProps`)
- **Constants**: UPPER_SNAKE_CASE if top-level, camelCase if local
- **Functions**: camelCase (e.g., `computeKPIs`, `formatCurrency`)
- **Types/Interfaces**: PascalCase (e.g., `FinancialMovement`, `MonthlyDataPoint`)

## Component Development

### File Organization
- One component per file (unless small related sub-components)
- Imports grouped: React → external packages → local imports
- Component function at end of file
- Interfaces/types at top of file

```typescript
// Order of imports
import React, { useEffect, useState } from "react";
import { Chart } from "recharts";
import { type FinancialMovement } from "@/lib/financial-types";
import { Card } from "@/components/ui/card";
```

### Props Handling
- Destructure all props in function signature
- Use optional props with `?` modifier: `loading?: boolean`
- Provide sensible defaults in component logic, not destructuring
- Never mutate props

```typescript
// ✅ Good
interface KPICardProps {
  label: string;
  value: string;
  loading?: boolean;
}

export function KPICard({ label, value, loading = false }: KPICardProps) {
  if (loading) {
    return <Skeleton />;
  }
  return <div>{value}</div>;
}
```

### State Management
- Use `useState` for local component state
- Lift state up only when shared between siblings
- Initialize state with proper typing: `useState<Type>(initialValue)`
- Use `useEffect` for side effects (data fetching, etc.)

```typescript
const [metrics, setMetrics] = useState<KPIMetrics | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
```

### Data Fetching
- Fetch in `useEffect` on component mount
- Always handle errors with try-catch or .catch()
- Always clean up loading/error state
- Use async functions within useEffect (don't mark useEffect as async)

```typescript
// ✅ Good
useEffect(() => {
  fetchFinancialData()
    .then((data) => setMetrics(computeKPIs(data)))
    .catch(() => setError("Failed to load"))
    .finally(() => setLoading(false));
}, []);
```

## Styling Rules

### Tailwind CSS Usage
- Primary styling method: Tailwind utility classes
- No CSS files for component styling (keep in JSX)
- Use `clsx()` for conditional classes
- Use `cn()` utility for complex class composition

```typescript
// ✅ Good
<div className="flex gap-4 p-6 hover:border-border transition-colors">

// ✅ Good with conditionals
import { clsx } from "clsx";
<div className={clsx("flex gap-4", isLoading && "opacity-50")}>

// ✅ Good with cn utility
import { cn } from "@/lib/utils";
<Card className={cn("border-border/60", variant === "highlight" && "border-accent")}>
```

### Responsive Design
- Use Tailwind breakpoints: `sm:`, `md:`, `lg:`, `xl:`
- Mobile-first approach: Base styles for mobile, add breakpoint variants
- Grid layout: `grid-cols-1` base, `xl:grid-cols-2` for larger screens

```typescript
// ✅ Good - mobile first
<section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
  <Chart data={data} />
  <Chart data={data} />
</section>
```

### Dark Mode
- Dashboard runs in dark mode by default: `dark` class on `<main>`
- Use Tailwind dark mode utilities: `dark:` prefix
- Color scheme via CSS custom properties: `var(--income-badge)`

```typescript
<main className="dark min-h-screen bg-background text-foreground">
  <div className="bg-background text-foreground">
```

### Custom Properties (CSS Variables)
- Brand colors use CSS custom properties
- Income colors: `--income-badge`, `--income-badge-fg`
- Outcome colors: `--outcome-badge`, `--outcome-badge-fg`
- Profit colors: `--profit-badge`, `--profit-badge-fg`
- Access via `className="text-[var(--income-badge-fg)]"`

## Error Handling

### API Errors
- Always catch fetch errors
- Display user-friendly error messages (not technical details)
- Avoid exposing sensitive information in error messages

```typescript
// ✅ Good
.catch(() => {
  setError("No se pudo cargar la información financiera. Revisa la API de backend.");
})

// ❌ Bad
.catch((e) => {
  setError(`Error: ${e.message} at ${e.stack}`);
})
```

### Fallback Values
- Provide sensible defaults for missing data
- Use optional chaining: `data?.value`
- Use nullish coalescing: `value ?? defaultValue`

## Testing Standards

### Test File Naming
- Test files: `<filename>.test.ts` or `<filename>.test.tsx`
- Same directory as source file
- Use Vitest for all tests

### Test Structure
- One `describe()` block per function/component
- Multiple `it()` or `test()` blocks for scenarios
- Arrange-Act-Assert pattern

```typescript
describe('computeKPIs', () => {
  it('should calculate profit correctly', () => {
    // Arrange
    const movements = [
      { amount: 100, operation_type: 'income' },
      { amount: 30, operation_type: 'outcome' }
    ];
    
    // Act
    const result = computeKPIs(movements);
    
    // Assert
    expect(result.profit).toBe(70);
  });
});
```

### Coverage Expectations
- Utility functions: 100% coverage
- Component visual tests: Focused on logic, not rendering
- Edge cases: Zero values, empty arrays, null states

## Code Comments

### When to Comment
- Complex algorithms or non-obvious logic
- Business rules that aren't self-evident
- Workarounds for browser quirks or library limitations

### No Comments Needed For
- Self-documenting code (good function/variable names)
- Obvious operations (array operations, simple calculations)
- Type signatures (types document the contract)

```typescript
// ✅ Good - no comment needed, code is clear
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

// ✅ Good - comment explains non-obvious behavior
// ISO week calculation needed for week-based grouping
const iso_week = movement.create_date.isocalendar()[1];
```

## Imports & Exports

### Import Organization
1. React imports first
2. External package imports
3. Type imports: `import type { Type } from "module"`
4. Local absolute imports: `import { Component } from "@/components"`
5. Local relative imports: `import { util } from "./utils"`

```typescript
import { useEffect, useState } from "react";
import { LineChart } from "recharts";
import type { MonthlyDataPoint } from "@/lib/financial-types";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "./utils";
```

### Path Aliases
- `@/` resolves to `frontend/src/`
- Use for all local imports (consistency)

## Performance

### Unnecessary Renders
- Don't create new objects in render: Extract to component level or useMemo
- Don't create arrow functions in JSX: Extract to component level
- Use memoization for expensive calculations

```typescript
// ✅ Good - formatter is stable
const formatter = (value: number) => formatCurrency(value);

// ❌ Bad - new function every render
<Component formatter={(v) => formatCurrency(v)} />
```

### Large Lists
- If rendering many items (>100), consider virtualization
- Group data before rendering large datasets

## Accessibility

### HTML Semantics
- Use semantic HTML: `<main>`, `<section>`, `<article>`
- Use `<button>` for clickable elements, not `<div onClick>`
- Use `<a>` for navigation

### ARIA Attributes
- Add `aria-label` to chart sections
- Describe regions with `aria-label` on sections
- Keep labels concise and descriptive

```typescript
<section aria-label="Key performance indicators">
  <KPIRow metrics={metrics} loading={loading} />
</section>
```

### Visual Hierarchy
- Use heading levels semantically: `h1` → `h2` → `h3`
- Maintain color contrast ratios (WCAG AA minimum)
- Don't rely on color alone to convey information

## Linting & Formatting

### ESLint Rules
- Configuration in `eslint.config.js`
- Run before commits: `npm run lint`
- Fix automatically where possible: `eslint --fix`
- No unused variables or imports

### Pre-commit Checklist
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds (TypeScript compilation)
- [ ] `npm run test` passes
- [ ] Types are strict (no `any`)
- [ ] Props interfaces defined
- [ ] Components have loading/error states
- [ ] Component is accessible (semantic HTML, ARIA labels)

## Common Patterns

### Conditional Rendering
```typescript
// ✅ Good
{error ? <ErrorBanner message={error} /> : null}

// ✅ Good with component
{loading && <Skeleton />}

// ❌ Bad
{error && <ErrorBanner message={error} />}  {/* fails if error is falsy but rendered */}
```

### Optional Props
```typescript
// ✅ Good
interface Props {
  required: string;
  optional?: boolean;
}

// ❌ Bad
interface Props {
  required: string;
  optional: boolean | undefined;
}
```

## File Size Guidelines
- Components: Keep under 300 lines
- Break into smaller components if larger
- Utility files: Group related functions
- One logical feature per file
