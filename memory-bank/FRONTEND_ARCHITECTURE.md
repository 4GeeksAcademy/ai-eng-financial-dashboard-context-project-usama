# Frontend Architecture & Components

## Frontend Stack Overview
- **Framework**: React 19 (TypeScript)
- **Build**: Vite 8.0.4
- **Styling**: Tailwind CSS 4.2.2
- **Charts**: Recharts 3.8.1
- **Icons**: Lucide React
- **Testing**: Vitest 4.1.4
- **Package Manager**: npm

## Frontend Architecture

### Entry Point
- `main.tsx`: React DOM render into `#root` element
- `App.tsx`: Main application component, handles data fetching and state management

### Component Hierarchy

```
App (Root)
├── DashboardHeader (displays period)
├── KPIRow (displays KPI metrics)
│   ├── KPICard (income)
│   ├── KPICard (outcome)
│   ├── KPICard (profit)
│   └── KPICard (profit percent)
├── IncomeOutcomeChart (line chart showing trends)
└── ProfitPercentChart (line chart showing profit %)
```

### Component Details

#### `App.tsx` (Main Application)
- **Purpose**: Orchestrates data fetching, state management, and layout
- **State**:
  - `metrics`: KPIMetrics | null
  - `monthlyData`: MonthlyDataPoint[]
  - `loading`: boolean
  - `error`: string | null
- **Data Flow**:
  1. On mount, fetches `/api/metrics` via `fetchFinancialData()`
  2. Passes fetched movements to `computeKPIs()` and `computeMonthlyData()`
  3. Updates state and renders dashboard
- **Error Handling**: Displays user-friendly error message if fetch fails
- **API Base URL**: Uses `VITE_API_BASE_URL` env var or empty string (uses proxy)

#### `DashboardHeader` Component
- **Props**: `period?: string`
- **Purpose**: Displays title and period information at the top
- **Current limitation**: `App` passes the fixed label `2024 - Full Year`, not a period derived from the API data
- **Styling**: Responsive heading with appropriate spacing

#### `KPIRow` Component
- **Props**:
  - `metrics: KPIMetrics | null`
  - `loading: boolean`
- **Purpose**: Layout container for KPI cards in responsive grid
- **Renders**: 4 KPICard components (income, outcome, profit, profitPercent)

#### `KPICard` Component
- **Props**:
  - `label`: string (e.g., "Total Income")
  - `value`: string (formatted currency or percentage)
  - `helperText`: string (additional context)
  - `icon`: LucideIcon (Lucide icon component)
  - `variant`: 'income' | 'outcome' | 'profit' | 'profitPercent'
  - `loading`: boolean (optional)
- **Features**:
  - Conditional rendering: Shows skeleton while loading
  - Variant-based styling: Different colors/badges per type
  - Uses CSS custom properties for theming
- **Styling Details**:
  - `--income-badge`: Income color scheme
  - `--outcome-badge`: Outcome color scheme
  - `--profit-badge`: Profit color scheme

#### `IncomeOutcomeChart` Component
- **Props**:
  - `data: MonthlyDataPoint[]`
  - `loading: boolean`
- **Purpose**: Renders line chart showing income and outcome trends over time
- **Chart Type**: Recharts LineChart with two lines (income, outcome)
- **Features**:
  - Custom tooltip that formats values as currency
  - X-axis: Month labels
  - Y-axis: Amount values
  - Legend for income/outcome distinction
- **Customization**: Colors and formatting via utility functions

#### `ProfitPercentChart` Component
- **Props**:
  - `data: MonthlyDataPoint[]`
  - `loading: boolean`
- **Purpose**: Renders line chart showing profit percentage trend
- **Chart Type**: Recharts LineChart with single line (profitPercent)
- **Features**:
  - Shows profitPercent metric over months
  - Tooltip displays percentage value
  - Percentage formatting

### UI Component Library

#### `Card` Component
- **Purpose**: Reusable card container
- **Props**:
  - `CardContent`: Main content wrapper
  - `CardHeader`: Optional header section
  - `CardTitle`: Card title
  - `CardDescription`: Card description
- **Styling**: Border, padding, hover effects
- **Used By**: KPICard, Chart cards

#### `Skeleton` Component
- **Purpose**: Loading placeholder (accessibility + UX)
- **Used for**: KPI cards while loading, chart areas while loading
- **Styling**: Animated pulse effect

### Utility Functions (`lib/`)

#### `financial-utils.ts`
Key utility functions for data processing:

**`computeKPIs(movements: FinancialMovement[]): KPIMetrics`**
- Separates income and outcome
- Calculates profit (income - outcome)
- Calculates profit percent: `(profit / income) * 100`
- Returns KPIMetrics object

**`computeMonthlyData(movements: FinancialMovement[]): MonthlyDataPoint[]`**
- Groups movements by year-month
- Aggregates income/outcome totals per month
- Calculates profit and profit percent
- Returns sorted array of MonthlyDataPoint

**`formatCurrency(value: number): string`**
- Uses Intl.NumberFormat with USD locale
- Formats with 0 decimal places
- Returns formatted string (e.g., "$1,000")

**`formatPercent(value: number): string`**
- Formats number with 1 decimal place
- Appends "%" symbol
- Returns formatted string (e.g., "12.5%")

**Helper Functions:**
- `toYearMonthKey(date)`: Converts date to "YYYY-MM" format
- `formatMonthYearLabel(key)`: Converts "YYYY-MM" to "Mon YYYY" locale format

#### `financial-types.ts`
TypeScript type definitions:

```typescript
type OperationType = 'income' | 'outcome'
type Category = 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'
type BusinessType = 'B2B' | 'B2C'

interface FinancialMovement {
  create_date: string    // ISO date
  amount: number
  operation_type: OperationType
  category: Category
  business_type: BusinessType
}

interface KPIMetrics {
  totalIncome: number
  totalOutcome: number
  profit: number
  profitPercent: number
}

interface MonthlyDataPoint {
  month: string
  income: number
  outcome: number
  profitPercent: number
}
```

#### `utils.ts`
- **Purpose**: General utilities
- **Main Function**: `cn()` - Combines Tailwind classes with clsx and tailwind-merge

### Styling System

#### Tailwind Configuration
- **CSS Framework**: Tailwind CSS 4.2.2 with Vite integration
- **Custom Properties**: CSS variables for theming
- **Dark Mode**: Enabled by default (class-based, `dark:` prefix)
- **Responsive Breakpoints**: sm, md, lg, xl

#### CSS Structure (`index.css`)
- Tailwind directives
- Custom CSS variables for financial colors
- Brand color scheme variables

#### Component Styling Patterns
- **Utility Classes**: Primary method (e.g., `flex`, `gap-4`, `p-6`)
- **Responsive Classes**: Built-in (e.g., `grid-cols-1 xl:grid-cols-2`)
- **Class Composition**: Using `clsx()` and `tailwind-merge`
- **Hover/Interactive**: States defined in Tailwind (e.g., `hover:border-border`)

## Data Flow

### On Application Load
```
App Component Mount
  ↓
useEffect Hook Triggered
  ↓
fetch(/api/metrics)
  ↓
Compute KPIs (computeKPIs)
Compute Monthly Data (computeMonthlyData)
  ↓
Update state (metrics, monthlyData)
  ↓
Render Components with Data
```

### Component Rendering
```
App
  ├─ DashboardHeader (period text)
  ├─ Error Boundary (if error)
  ├─ KPIRow (metrics data)
  │  └─ 4× KPICard (with loading skeletons)
  └─ Charts Grid
     ├─ IncomeOutcomeChart (monthlyData)
     └─ ProfitPercentChart (monthlyData)
```

## Testing

### Test Files
- `financial-utils.test.ts`: Tests for utility functions
- Uses Vitest for running and coverage

### Test Coverage Areas
- KPI computation correctness
- Monthly data aggregation
- Currency/percentage formatting
- Zero income handling
- No component tests or coverage threshold are configured

## Development Patterns

### Adding a New Chart
1. Create new component file: `src/components/dashboard/<name>-chart.tsx`
2. Define Props interface extending base chart props
3. Import Recharts components and financial types
4. Implement chart using monthlyData or filtered movements
5. Add loading state with Skeleton
6. Import and place in App.tsx layout

### Adding a New KPI Card
1. Extend KPIMetrics interface with new field
2. Update computeKPIs() to calculate new field
3. Add KPICard instance in KPIRow with appropriate icon and styling
4. Update variant styling if needed

### Styling a Component
1. Use Tailwind utility classes first
2. Use CSS custom properties for brand colors
3. Use `cn()` for conditional class composition
4. Test responsive behavior with browser dev tools

## Browser Environment

### Environment Variables
- `VITE_API_BASE_URL`: Optional backend base URL (defaults to empty string, uses proxy)
- Loaded from `.env` files (`.env`, `.env.local`, etc.)
- Vite-specific: Prefix with `VITE_` to expose to browser

### API Proxy Configuration (vite.config.ts)
```
/api/* → http://backend:8000/*
```
- Changes origin to avoid CORS issues
- Local development: browser sends requests to `http://localhost:5173/api`
- Vite dev server proxies to `http://backend:8000`
- `backend` is the Compose service name; outside Compose, configure a reachable API base URL or change the proxy target

## Accessibility Considerations
- Semantic HTML: `<main>`, `<section>` elements
- ARIA Labels: `aria-label` on chart sections
- Keyboard Navigation: Supported through native browser behavior
- Color Contrast: Dark theme is configured; contrast has not been verified here
- Skip Links: Can be added if needed
