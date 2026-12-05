import type {
  BusinessType,
  Category,
  OperationType,
} from '../src/lib/financial-types'
import type { DateRangeQuery } from './api-types'

/** Date filters are optional on these endpoints; they are inclusive in backend filtering. */
export type DateRangeParams = DateRangeQuery

/** Exact optional query parameters for GET /api/metrics/alerts. */
export interface AlertsParams extends DateRangeParams {
  /** API default 0.3; OpenAPI enforces only >= 0 (no maximum). */
  threshold?: number
  /** API default 'month'. */
  group_by?: GroupBy
  business_type?: BusinessType
}

/** Exact optional query parameters for GET /api/metrics/categories/top. */
export interface TopCategoriesParams extends DateRangeParams {
  /** API default 'outcome'. */
  operation_type?: OperationType
  /** API default 5; inclusive bounds 1..20. */
  limit?: number
  business_type?: BusinessType
}

/** Exact query parameters for GET /api/metrics/comparison. Dates are required by OpenAPI. */
export interface ComparisonParams {
  start_date: string
  end_date: string
  business_type?: BusinessType
}

/** Exact optional filters accepted for GET /api/metrics/b2b and /api/metrics/b2c. */
export interface BusinessMovementsParams extends DateRangeParams {
  category?: Category
  operation_type?: OperationType
}

/** API enum used for grouped summaries and alerts. */
export type GroupBy = 'day' | 'week' | 'month'

/** Date fields in the /api/metrics/facets response; the endpoint has no parameters. */
export interface DateRangeFacets {
  min_date: string
  max_date: string
}

/**
 * The PM requests a three-previous-period moving average, but there is no
 * corresponding API parameter. OpenAPI only defines threshold and group_by;
 * backend implementation computes baseline_average across all earlier grouped
 * periods in the filtered data.
 */
export const ALERT_BASELINE_CONTRACT_NOTE =
  'No three-period window parameter exists; baseline_average covers all prior periods.'
