# Fase 4: contrato de datos del dashboard

**Estado:** consolidación de contratos verificados y requisitos acordados para una implementación futura. Las especificaciones no implican que las tres funcionalidades estén implementadas en la interfaz. Los tipos locales son descripciones TypeScript, no generación automática desde OpenAPI.

## 1. Funcionalidades incluidas

1. **Filtro de fechas:** inicio y fin opcionales, aplicados coherentemente a las consultas del dashboard. El rango global permitido se obtiene de facets. El frontend debe bloquear fechas inválidas, fuera de los límites globales o con inicio posterior al fin.
2. **Alertas de anomalías:** listado por período con gasto, baseline e incremento. La regla de producto requiere la media de exactamente los tres períodos anteriores con datos. La API actual no cumple ese requisito; necesita adaptación del backend. El frontend presenta `increase_ratio` como porcentaje (`0.3` → `30 %`) sin alterar el decimal recibido.
3. **Comparativa B2B/B2C:** tablas con hasta cinco categorías principales de ingreso por grupo, importe y porcentaje sobre todos los ingresos del grupo; gráfico con los ingresos totales de ambos grupos. Las consultas top y los movimientos se obtienen de endpoints distintos; totales y porcentajes se derivan en frontend.

## 2. Endpoints y contrato actual

Los tipos y restricciones siguientes reflejan `/openapi.json` y la implementación revisada. Fechas son parámetros de tipo `date` en OpenAPI, representadas como cadenas `YYYY-MM-DD` en TypeScript. Los filtros de fechas se aplican inclusivamente en backend. La validación de límites globales y orden del rango es adicional, del frontend.

### 2.1 Filtro de fechas

| Endpoint | Parámetros relevantes | Respuesta real |
| --- | --- | --- |
| `GET /api/metrics` | `start_date?: date`, `end_date?: date`, `category?: Category`, `operation_type?: OperationType` | `FinancialMovement[]` |
| `GET /api/metrics/summary` | `group_by?: GroupBy` (default `month`), `start_date?`, `end_date?`, `category?: Category`, `operation_type?: OperationType`, `business_type?: BusinessType` | `{ period: string; income: number; outcome: number; net: number }[]` |
| `GET /api/metrics/alerts` | `threshold?: number` (default `0.3`, mínimo `0`, sin máximo OpenAPI), `group_by?: GroupBy` (default `month`), `start_date?`, `end_date?`, `business_type?: BusinessType` | `MetricsAlert[]` |
| `GET /api/metrics/categories/top` | `operation_type?: OperationType` (default `outcome`), `limit?: integer` (default `5`, mínimo `1`, máximo `20`), `start_date?`, `end_date?`, `business_type?: BusinessType` | `TopCategoryItem[]` |
| `GET /api/metrics/facets` | Sin parámetros | `{ operation_types: OperationType[]; business_types: BusinessType[]; categories: Category[]; min_date: string; max_date: string }` |

`/api/metrics/facets` informa dimensiones y fechas globales; no acepta rango ni recalcula facets según selección. Para que el filtro cubra el dashboard, el cliente debe propagar las fechas a cada consulta aplicable. La API actual no declara restricción `start_date <= end_date` ni obliga a limitar las fechas a los extremos de facets. `/api/metrics/b2b` y `/api/metrics/b2c` también aceptan `start_date?`, `end_date?`, `category?` y `operation_type?`, y devuelven `FinancialMovement[]`; son alternativas segmentadas para movimientos, aunque la propuesta de comparación obtiene totales con `/api/metrics` filtrando por `business_type` en cliente.

### 2.2 Alertas

| Endpoint | Parámetros | Respuesta real |
| --- | --- | --- |
| `GET /api/metrics/alerts` | `threshold?: number` (default `0.3`, `ge=0`); `group_by?: 'day' \| 'week' \| 'month'` (default `month`); `start_date?: date`; `end_date?: date`; `business_type?: 'B2B' \| 'B2C'` | `{ period: string; outcome_total: number; baseline_average: number; increase_ratio: number }[]` |

En la implementación actual, el backend resume los movimientos filtrados y calcula cada baseline a partir de **todos** los períodos anteriores presentes; emite alerta si el baseline es positivo y `(outcome_total - baseline_average) / baseline_average > threshold`. No hay campo especial de estado vacío: cero resultados se representa con `[]`.

**Requisito PM pendiente de backend:** adaptar el cálculo a exactamente los tres períodos anteriores al período evaluado y omitir la alerta si cualquiera de esos tres períodos no tiene datos. No calcular esa media en frontend ni describir la lógica actual como cumplimiento. Deben conservarse los cuatro campos reales de `MetricsAlert`; `baseline_average` tendrá la semántica acordada después de adaptar el backend. `increase_ratio` continúa como número decimal, y su presentación porcentual es responsabilidad de la UI.

### 2.3 Comparativa B2B/B2C

| Endpoint | Parámetros usados | Respuesta real |
| --- | --- | --- |
| `GET /api/metrics/categories/top` | Dos llamadas independientes: `operation_type='income'`, `limit=5`, fechas opcionales y `business_type='B2B'` o `'B2C'` | `{ category: Category; operation_type: OperationType; total_amount: number }[]` |
| `GET /api/metrics` | Fechas opcionales; la respuesta trae todos los grupos y operaciones aplicables | `FinancialMovement[]`; filtrar/totalizar ingresos por grupo en frontend |
| `GET /api/metrics/facets` | Sin parámetros | Categorías globales, junto con dimensiones y fechas indicadas arriba |

`/api/metrics/categories/top` no acepta `category`, no entrega porcentajes ni devuelve ambos grupos juntos. La selección de categoría se aplica a la presentación de las categorías retornadas, sin fingir un filtro de servidor ni solicitar categorías adicionales. El denominador para cada porcentaje es el total de **todos** los ingresos del grupo y rango, obtenido de movimientos, no la suma de las cinco categorías top. El gráfico utiliza esos mismos totales.

### 2.4 Tipos de dominio de movimiento

`FinancialMovement` (definido en `frontend/src/lib/financial-types.ts` y referenciado por los tipos de especificación) contiene estos campos requeridos:

- `create_date: string` (fecha `YYYY-MM-DD` en la respuesta JSON)
- `amount: number`
- `operation_type: 'income' | 'outcome'`
- `category: 'suppliers' | 'sales' | 'operational' | 'administrative' | 'others'`
- `business_type: 'B2B' | 'B2C'`

## 3. Relación entre archivos de tipos y componentes

### `api-types.ts`: formas de respuesta

- `DateRangeQuery`: fechas opcionales compartidas, también base para parámetros.
- `MetricsFacetsResponse`: respuesta global de `/api/metrics/facets`.
- `MetricsAlert`: elemento exacto de respuesta de alertas, cuatro campos requeridos.
- `TopCategoryItem`: elemento exacto de respuesta top categorías.
- `MetricsComparison`: respuesta de `/api/metrics/comparison` (`current_period`, `previous_period`, `delta_abs`, `delta_pct: number | null`). Esta respuesta no es el contrato usado por la comparación B2B/B2C descrita aquí.
- `BusinessComparisonMovement`: alias de `FinancialMovement` para movimientos que alimentan la comparativa.
- `ALERTS_PM_CONTRACT_NOTE`: nota documental de la discrepancia actual de baseline.

El elemento del resumen (`period`, `income`, `outcome`, `net`) se verifica en API, pero no tiene un tipo exportado en `api-types.ts` actualmente. Ningún tipo nuevo de resumen se presupone en este documento.

### `param-types.ts`: parámetros de petición

- `DateRangeParams` alias de `DateRangeQuery`.
- `AlertsParams`: `threshold?`, `group_by?`, fechas y `business_type?`; `GroupBy` limita la agrupación a `day | week | month`.
- `TopCategoriesParams`: `operation_type?`, `limit?`, fechas y `business_type?`.
- `ComparisonParams`: fechas obligatorias y `business_type?`, exclusivo del endpoint `/api/metrics/comparison`.
- `BusinessMovementsParams`: fechas, `category?` y `operation_type?`, para `/api/metrics/b2b` o `/api/metrics/b2c`.
- `DateRangeFacets`: proyección de `min_date` y `max_date` para el filtro; `ALERT_BASELINE_CONTRACT_NOTE` registra que no existe parámetro API para una ventana de tres períodos.

Los tipos literales `Category`, `OperationType` y `BusinessType` se importan desde `src/lib/financial-types.ts`. Los campos opcionales de TypeScript reflejan parámetros opcionales del contrato; la aplicación de límites extra de producto se valida en frontend.

### `components.md`: uso previsto

- `DateRangeFilter` usa `DateRangeParams` y `DateRangeFacets`, recibe facets globales y no consulta datos si el rango es inválido.
- `AnomalyAlerts` consume `MetricsAlert[]` y `AlertsParams`. La forma de respuesta sigue igual tras la adaptación de backend; el control impone el umbral de producto y la vista formatea el ratio. La media de tres períodos se calcula en backend.
- `BusinessComparison` usa dos listas `TopCategoryItem[]`, movimientos `BusinessComparisonMovement[]`, facets y `DateRangeParams`; presenta estados de carga/error por fuente y deriva totales/shares en cliente. Los valores derivados son de vista, no campos de DTO.

## 4. Restricciones, validaciones y casos límite

- **Fechas:** ambas opcionales. Cada fecha introducida debe ser válida y estar dentro del intervalo inclusivo `min_date`–`max_date`; cuando ambas existen, `start_date <= end_date`. No llamar a endpoints de datos si la validación falla; omitir fechas vacías. El backend filtra inclusivamente, pero no aplica por sí mismo las restricciones de rango global/orden acordadas para UI.
- **Umbral:** producto/frontend valida valor finito entre `0.01` y `1.0` inclusive y default `0.3`. OpenAPI actual valida únicamente mínimo `0`, sin máximo; no atribuir la regla más estricta al servidor.
- **Agrupación:** solo `day`, `week`, `month`; default de alertas y resumen `month`.
- **Alertas:** baseline positivo para aplicar la regla de aumento del backend actual; comparación estricta `>` frente al umbral. La regla de ventana de tres períodos y el requisito de datos en cada período requieren adaptación del backend. Sin tres períodos previos, no hay alerta.
- **Ratio de alerta:** el DTO permanece decimal (`0.3`); representación visible `30 %`. No reemplazar el valor numérico por string en datos o parámetros.
- **Categorías top:** enviar explícitamente `operation_type=income` (su default actual es `outcome`) y `limit=5`; el contrato permite entero de 1 a 20. Mostrar cero a cinco resultados disponibles, sin completar filas artificiales.
- **Comparativa:** no dividir por cero. Si ingresos del grupo son cero, share no disponible (`—`). Una categoría omitida en respuesta top no se puede asumir como categoría con importe cero.
- **Categorías seleccionadas:** el endpoint top no acepta `category`; selección visual solo opera sobre lo devuelto. El denominador sigue considerando todos los ingresos del grupo/rango.
- **Errores parciales:** mantener secciones que sí tengan datos; cada fuente fallida tiene error/reintento. No mostrar gráfico comparativo incompleto si los movimientos de cualquiera de los grupos no permiten establecer ambas series.

## 5. Estados y criterios de aceptación

### Estados compartidos

Cada sección debe distinguir **carga**, **error**, **vacío** y **datos**. No presentar carga como cero resultados ni error como vacío. Mostrar skeletons durante la carga; errores accesibles con reintento cuando corresponda; estado vacío explícito ante respuesta válida sin resultados. Para la comparativa, los estados/error/reintento se separan por fuente o grupo y las secciones sanas permanecen visibles.

### Criterios de aceptación por funcionalidad

1. **Fechas:** los valores opcionales se envían solo si están informados y son válidos; valores fuera de facets, fechas inválidas o rango invertido se señalan y bloquean todas las solicitudes afectadas. Facets se carga sin parámetros; el rango aplicado coincide en todas las consultas pertinentes.
2. **Alertas:** la respuesta conserva exactamente `period`, `outcome_total`, `baseline_average`, `increase_ratio`. Tras la adaptación, baseline es la media aritmética de los tres períodos previos con datos; no hay alerta si falta cualquiera. Umbral frontend acepta extremos `0.01` y `1.0`, usa `0.3` por defecto; `increase_ratio=0.3` se ve como `30 %`. Carga, error, `[]` y datos poblados se distinguen.
3. **Comparativa:** se consulta top por separado para B2B y B2C con `income`, `limit=5` y fechas coincidentes. Se muestran solo resultados disponibles; importes provienen de `TopCategoryItem`; shares usan ingresos de todos los movimientos del grupo/rango. El total cero da share no disponible. El gráfico solo se muestra con las dos series completas. Fallos parciales no ocultan el segmento sano; carga, error y ausencia real de datos se distinguen.

## 6. Estado: PM frente a API actual

| Requisito PM | API/backend actual | Estado |
| --- | --- | --- |
| Filtrar el dashboard con fechas válidas dentro de facets y orden correcto | Varias consultas aceptan fechas opcionales e inclusivas; facets globales no acepta filtros; backend no impone límites/orden | Requiere validación y propagación de filtros en frontend; no afirmar cobertura hasta implementar el cliente |
| Media de tres períodos previos, solo con tres períodos con datos | Baseline actual promedia todos los períodos previos disponibles; no garantiza ventana fija | Requiere adaptación de backend. No debe calcularse en frontend ni confundirse con la lógica actual |
| Umbral `0.01`–`1.0`, default `0.3` | API default `0.3`, mínimo `0`, sin máximo declarado | La validación del intervalo PM es frontend; contrato actual es menos restrictivo |
| Mostrar ratio como porcentaje | API devuelve `increase_ratio: number` decimal | UI debe formatear; no es una cadena del contrato |
| Comparación B2B/B2C, totales y shares | Top por segmento existe; movimientos existen; no hay respuesta comparativa con shares/totales | Requiere dos peticiones top y cálculo cliente de totales/shares desde movimientos |
| Hasta cinco categorías de ingreso disponibles | Top permite `operation_type`, `limit` y un `business_type` por petición; sin filtro `category` | Cliente envía explícitamente `income`, `limit=5` por grupo y representa solo disponibles |

**No implementado en esta fase:** UI de los nuevos componentes, orquestación de estas peticiones, validaciones de interacción, cálculos de la comparativa y adaptación de baseline del backend. Este README no afirma que esas capacidades estén expuestas actualmente en el dashboard.

## 7. Coherencia de especificaciones

Este README debe leerse junto con `api-types.ts`, `param-types.ts` y `components.md`. La matriz `verification.md` fue alineada con las decisiones de producto: la ventana de tres períodos, el umbral de producto y los cálculos cliente ya no aparecen como decisiones PM abiertas. Los cuatro documentos coinciden en que la media histórica actual no satisface el requisito y necesita adaptación backend. No hay contradicción entre tipos y respuesta: las interfaces describen el contrato API vigente, mientras la semántica de tres períodos es un cambio futuro de comportamiento que mantiene los mismos campos.
