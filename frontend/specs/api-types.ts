import type {
  BusinessType,
  Category,
  FinancialMovement,
  OperationType,
} from '../src/lib/financial-types'

/** Optional date query inputs. The API validates date format; backend filtering is inclusive. */
export interface DateRangeQuery {
  /** Optional, inclusive lower date bound. */
  start_date?: string
  /** Optional, inclusive upper date bound. */
  end_date?: string
}

/** Exact GET /api/metrics/facets response (global facets, no query parameters). */
export interface MetricsFacetsResponse {
  operation_types: OperationType[]
  business_types: BusinessType[]
  categories: Category[]
  min_date: string
  max_date: string
}

/** Exact GET /api/metrics/alerts response item. */
export interface MetricsAlert {
  period: string
  outcome_total: number
  baseline_average: number
  increase_ratio: number
}

/** Exact GET /api/metrics/categories/top response item. */
export interface TopCategoryItem {
  category: Category
  operation_type: OperationType
  total_amount: number
}

/** Exact GET /api/metrics/comparison response. */
export interface MetricsComparison {
  current_period: number
  previous_period: number
  delta_abs: number
  /** Null when previous-period net is zero. */
  delta_pct: number | null
}

/** GET /api/metrics movement response, used to derive B2B/B2C income totals client-side. */
export type BusinessComparisonMovement = FinancialMovement

/**
 * Contract/PM discrepancy: PM requests a moving average of the three preceding
 * periods for anomaly alerts. The implementation's `baseline_average` uses all
 * preceding periods available in the filtered summary; it is not a three-period
 * moving average. OpenAPI specifies the field as a number but does not specify
 * whether the displayed increase is formatted as a percentage.
 * The response has no empty-state field; an empty alert table is represented by [].
 */
export const ALERTS_PM_CONTRACT_NOTE =
  'PM requests a three-period moving average; API baseline_average averages all preceding periods. No three-period window is guaranteed.'
