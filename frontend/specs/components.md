# Especificación de componentes de dashboard

**Estado:** propuesta de UX/arquitectura; todavía no implementada. Esta especificación distingue requisitos acordados por el Product Manager (PM), comportamiento confirmado del contrato API e incompatibilidades de implementación. No presupone que las capacidades de API ya estén expuestas en el dashboard.

## Convenciones compartidas

- Mantener la composición actual de `App.tsx` y los componentes en `frontend/src/components/dashboard/`. Proponer componentes funcionales pequeños, sin trasladar acceso a API a componentes visuales.
- Seguir patrones existentes: `Card`/`CardHeader`/`CardContent`, `Skeleton`, clases Tailwind, etiquetas accesibles y props de datos/estado explícitas. Los gráficos existentes reciben datos tipados y `loading`.
- Los tipos propuestos viven en `frontend/specs/api-types.ts` y `param-types.ts`; son especificaciones y no están aún dentro de `src/`. En una futura implementación se decidirá si mover/exportar tipos de runtime compartidos desde `src/lib`.
- `start_date` y `end_date` se representan como `string` con formato de fecha API `YYYY-MM-DD`; los inputs deben producir fechas válidas. El backend filtra ambas cotas inclusivamente, pero el contrato no exige que estén dentro de facets ni que inicio sea anterior o igual a fin. La validación indicada abajo se realiza en frontend y bloquea solicitudes inválidas.

---

## 1. Filtro de rango de fechas

### Componentes y ubicación propuesta

- `frontend/src/components/dashboard/date-range-filter.tsx` — formulario controlado con dos inputs de fecha y acciones aplicar/restablecer.
- Integración futura en `frontend/src/App.tsx`, junto al encabezado (`DashboardHeader`) y antes de KPIs/gráficos. Actualizar también el texto de período del encabezado para mostrar el rango aplicado, no un rango fijo.

### Usuario e interacción

- El usuario introduce una fecha inicial y/o final opcionales (`YYYY-MM-DD`), aplica el rango y ve todos los paneles recalculados/cargados para esas fechas.
- Restablecer elimina ambas cotas y vuelve al conjunto completo disponible.
- Mostrar el rango global permitido derivado de `MetricsFacetsResponse.min_date` / `max_date` como límites/ayuda y límites efectivos de los inputs. El endpoint `/api/metrics/facets` no recibe parámetros: no recalcula facets para una selección.
- **PM:** el mismo filtro debe aplicarse a todos los datos del dashboard. **API actual:** endpoints de movimientos, resumen, alertas y categorías principales aceptan fechas; facets no. La cobertura integral depende de que el cliente propague el rango a cada consulta, incluidas consultas futuras.

### Props y tipos

```ts
interface DateRangeFilterProps {
  value: DateRangeParams
  facets: DateRangeFacets | null
  loading?: boolean
  error?: string | null
  onApply: (range: DateRangeParams) => void
  onReset: () => void
}
```

Usar `DateRangeParams` (`start_date?`, `end_date?`) y `DateRangeFacets` (`min_date`, `max_date`). Facets devuelve también otras dimensiones (`operation_types`, `business_types`, `categories`) en `MetricsFacetsResponse`; los dos campos de fecha son los pertinentes para el filtro.

### Estados

- **Carga:** deshabilitar entradas/acciones mientras se cargan facets; usar `Skeleton` en la ayuda si corresponde.
- **Error:** mensaje accesible para error al cargar facets o error al actualizar paneles; permitir reintentar/restablecer según estado. No ocultar silenciosamente datos obsoletos.
- **Vacío:** fechas vacías significan sin filtro, no conjunto vacío. Si la consulta válida produce cero movimientos, cada sección de datos mostrará su propio estado sin resultados.

### Validaciones y límites

- Validar formato/fecha real y rechazar fechas fuera del intervalo inclusivo `min_date`–`max_date`, así como `start_date > end_date`, en UI. Una fecha aislada es válida; ambas son opcionales. Estas restricciones las impone la experiencia frontend acordada, no el esquema API.
- No enviar solicitud con filtros inválidos: bloquear `onApply`/la actualización de datos y mostrar el error de validación junto al campo correspondiente. No enviar valores vacíos como fechas.
- Al aplicar/resetear, todas las vistas dependientes deben compartir el mismo rango; evitar filtros parciales o desincronizados.

### Criterios de aceptación verificables

1. Con solo fecha inicial, solo se envía `start_date`; con solo final, solo `end_date`; sin fechas no se envían parámetros.
2. La UI presenta y usa `min_date` y `max_date` globales de facets; el endpoint facets no se consulta con rango.
3. Una fecha inválida, fuera de límites, o un rango invertido se señala antes de aplicar y ninguna solicitud de datos se envía.
4. Cada fecha es opcional de forma independiente; los valores no informados se omiten de parámetros.
5. Aplicar un rango válido afecta KPIs, gráficos y secciones nuevas; restablecer quita ambas fechas.
6. El rango reflejado en encabezado coincide con el usado en todas las consultas.

---

## 2. Tabla de alertas de anomalías

### Componentes y ubicación propuesta

- `frontend/src/components/dashboard/anomaly-alerts.tsx` — tarjeta y tabla semántica, con presentación de estados.
- Opcional: extraer el contenido tabular a `anomaly-alerts-table.tsx` solo si el tamaño/complejidad lo justifica; no existe aún un componente de tabla UI en `src/components/ui/`.
- Ubicar en `App.tsx` como sección posterior a KPIs/gráficos, conservando el diseño de tarjetas existente.

### Usuario e interacción

- Tabla con columnas: período (`period`), gasto (`outcome_total`), baseline móvil de los tres períodos previos e incremento (`increase_ratio` mostrado como porcentaje; `0.3` se presenta como `30 %`, manteniendo el valor decimal en el intercambio API).
- **PM (decisiones tomadas):** mantener una media móvil de los tres períodos anteriores; generar alertas solo cuando existan tres períodos previos con datos; validar en frontend un umbral entre `0.01` y `1.0` inclusive, default `0.3`; respetar fechas y mostrar estado vacío.
- **API actual:** `GET /api/metrics/alerts` devuelve `MetricsAlert[]`; parámetros opcionales `threshold` (default `0.3`, mínimo OpenAPI `0`, sin máximo declarado), `group_by` (`day | week | month`, default `month`), fechas y `business_type`. La implementación promedia todos los períodos anteriores que existan en el resumen filtrado; no garantiza ventana móvil de tres períodos. Alertas se generan solo con baseline positivo y aumento estrictamente mayor que el threshold. La lista vacía es `[]`, sin campo especial de estado vacío.
- **Incompatibilidad y adaptación futura requerida:** el backend deberá adaptarse para que `/api/metrics/alerts` calcule el baseline como media aritmética de exactamente los tres períodos anteriores al actual, dentro del mismo `group_by`, rango y `business_type`; no se calculará ese baseline en frontend ni se presentará la lógica histórica actual como si cumpliera. Solo generar alerta si cada uno de los tres períodos anteriores tiene datos; con menos de tres períodos previos disponibles, omitir la alerta. Esta semántica aún no está implementada en el backend actual.
- El control usa `AlertsParams`, pero valida el rango de producto `0.01 <= threshold <= 1.0` antes de enviar. Esto es una restricción frontend acordada por PM, no una restricción del contrato actual. Mantener `0.3` como default.

### Props y tipos

```ts
interface AnomalyAlertsProps {
  alerts: MetricsAlert[]
  params: AlertsParams
  loading?: boolean
  error?: string | null
  onParamsChange?: (params: AlertsParams) => void
  onRetry?: () => void
}
```

`MetricsAlert` contiene exactamente `period`, `outcome_total`, `baseline_average` e `increase_ratio`, todos requeridos según `api-types.ts`. `alerts` conserva la forma de respuesta API. La adaptación futura del backend mantiene esos nombres y campos: `baseline_average` pasará a tener la semántica acordada de tres períodos, e `increase_ratio` seguirá numérico/decimal (por ejemplo `0.3`), no una cadena porcentual. No se agregan propiedades de respuesta; la presentación lo formatea como porcentaje sin alterar el valor. `AlertsParams` expone filtros opcionales y `GroupBy` permitido.

### Estados

- **Carga:** tarjeta con título y filas/skeleton; evitar mostrar cero alertas antes de tener respuesta.
- **Error:** mensaje visible y acción de reintento si la consulta falla.
- **Vacío:** mensaje explícito cuando la respuesta adaptada no contiene alertas, diferenciado de carga/error.
- **Con datos:** mostrar valores de API tras la adaptación backend; formatear `increase_ratio` multiplicándolo por 100 para visualización (p. ej., `0.3` → `30 %`) y conservar decimal para parámetros/datos. La API debe excluir las alertas sin tres períodos previos.

### Validaciones y límites

- El `threshold` debe ser finito y estar entre `0.01` y `1.0` inclusive en frontend, default `0.3`. El contrato API solo impone `>= 0` sin máximo; por tanto, el rango más estrecho es validación de producto/frontend, no del servidor.
- `group_by` solo puede ser `day`, `week` o `month`; respetar default `month` cuando el cliente omita parámetro.
- El `increase_ratio` del DTO se conserva como `number`; su representación visible es `ratio * 100` seguido del símbolo `%`, sin convertirlo en una cadena para peticiones ni modificar la respuesta.
- Solo incluir alertas que cumplan las condiciones devueltas por la API adaptada: tres períodos anteriores con datos y baseline positivo; no sintetizar filas para períodos omitidos.

### Criterios de aceptación verificables

1. Carga, error, lista vacía y lista poblada son estados distinguibles y accesibles.
2. La respuesta conserva exactamente los cuatro campos reales de `MetricsAlert`; `baseline_average` se calcula en backend con los tres períodos previos completos y `increase_ratio` sigue siendo number decimal.
3. El frontend acepta exactamente `0.01` y `1.0`, rechaza valores fuera del intervalo y aplica `0.3` por defecto; esta validación no se atribuye al OpenAPI.
4. Con datos de prueba conocidos, `baseline_average` equivale a la media de exactamente los tres períodos inmediatamente anteriores, excluyendo el actual; si alguno de esos períodos carece de datos, la API no emite alerta.
5. `increase_ratio=0.3` se muestra como `30 %`, mientras el valor API permanece `0.3`.
6. No se genera ni muestra alerta cuando hay menos de tres períodos previos con datos; una respuesta vacía produce estado vacío sin fila artificial.
7. Un error de la consulta se muestra con acción de reintento y no se confunde con una lista vacía.

---

## 3. Vista comparativa B2B vs. B2C

### Componentes y ubicación propuesta

- `frontend/src/components/dashboard/business-comparison.tsx` — sección contenedora y coordinación de datos por grupo.
- `frontend/src/components/dashboard/business-category-table.tsx` — tabla reutilizable para cada segmento, si se requiere mantener tablas paralelas.
- `frontend/src/components/dashboard/business-income-chart.tsx` — gráfico comparativo de ingresos totales; puede seguir las convenciones de Recharts de los charts actuales.
- Integrar en `App.tsx` después de filtros y antes o después de alertas según jerarquía de producto; mantener una misma selección de fechas/categorías compartida.

### Usuario e interacción

- **PM (decisión tomada):** dos tablas paralelas con hasta cinco categorías con ingresos por grupo, importe y porcentaje de cada categoría sobre el total de ingresos de su grupo; gráfico comparativo de ingresos totales; filtro de fechas y categorías. Si hay menos de cinco categorías disponibles, mostrar solo esas, sin filas inventadas.
- **API actual:** `/api/metrics/categories/top` permite filtrar `operation_type=income`, `limit=5`, fechas y un único `business_type` por petición; devuelve `category`, `operation_type`, `total_amount`. No devuelve porcentaje ni comparación dual. `/api/metrics` devuelve movimientos con `amount`, `operation_type`, `business_type`, etc.; la decisión de producto es derivar sumas y porcentajes en frontend a partir de esos datos. `/api/metrics/facets` devuelve categorías globales, no top categorías por período/grupo.
- **Decisión de cálculo:** hacer los cálculos en frontend usando datos reales de API. Las tablas se alimentan con una solicitud por segmento a `/api/metrics/categories/top`, enviando `operation_type=income`, `limit=5`, fechas y `business_type=B2B` o `B2C`. Calcular el total de ingresos de cada grupo desde movimientos de `/api/metrics` filtrados por fechas, `operation_type='income'` y grupo. Calcular share de categoría como `total_amount / ingresosTotalesDelGrupo * 100`, no sobre suma del top cinco. Los totales del gráfico son esos mismos ingresos por grupo.
- Si el total de ingresos del grupo es cero, representar porcentaje como no disponible (`—`) y evitar división por cero, NaN o Infinity. No inventar campos de respuesta: totales y porcentajes son valores derivados de cliente separados de `TopCategoryItem` y `FinancialMovement`.
- Las categorías principales se obtienen mediante `/categories/top`; `facets.categories` solo es la lista global y no reemplaza la clasificación top. Ese endpoint no acepta parámetro `category`: si el usuario selecciona categorías, aplicar la selección en la presentación a las categorías retornadas, sin añadir un filtro inexistente a la petición ni falsear que la API devolvió cinco adicionales. El denominador de ingresos permanece como total de todo el grupo según la decisión PM.

### Props y tipos

```ts
interface BusinessComparisonProps {
  dateRange: DateRangeParams
  categories: Category[]
  facets: MetricsFacetsResponse | null
  b2bTopCategories: TopCategoryItem[]
  b2cTopCategories: TopCategoryItem[]
  movements: BusinessComparisonMovement[]
  loading: { b2bTop: boolean; b2cTop: boolean; movements: boolean }
  errors: { b2bTop?: string | null; b2cTop?: string | null; movements?: string | null }
  onCategoryChange: (categories: Category[]) => void
  onRetry: (source: 'b2bTop' | 'b2cTop' | 'movements') => void
}
```

Los tipos API existentes son `TopCategoryItem`, `BusinessComparisonMovement` (alias de `FinancialMovement`) y `MetricsFacetsResponse`; los filtros usan `DateRangeParams`, `TopCategoriesParams` y `BusinessType`. Se separan estado/error/reintento por origen para poder conservar partes funcionales. Totales y porcentajes visualizados son valores derivados, no propiedades de las respuestas. Si se tipan explícitamente los derivados, definir tipos de vista separados (por ejemplo `{ category, totalAmount, share: number | null }`) en implementación; no llamarlos DTO API ni ampliar `TopCategoryItem`.

### Estados

- **Carga:** skeletons por tabla y gráfico, siguiendo los charts actuales.
- **Error/parcial:** mantener visible cada sección con datos válidos. Mostrar mensaje de error y acción de reintento en la tabla/segmento cuya consulta top falle; si falla la carga de movimientos, las tablas top que funcionen pueden seguir visibles, pero los totales y porcentajes no disponibles deben indicarse. No mostrar el gráfico comparativo si los datos de ingresos de ambos grupos están incompletos; mostrar en su lugar el estado/error correspondiente con reintento.
- **Vacío:** estados separados para ningún ingreso por segmento y para filtro sin resultados; no asumir que una categoría ausente representa importe cero si la respuesta top simplemente la omite.
- **Datos parciales:** mostrar la tabla del segmento disponible aunque falle el otro; indicar y permitir reintentar la sección afectada. No representar gráfico comparativo con solo uno de los grupos.

### Validaciones y límites

- Solo incluir categorías de ingreso (`operation_type='income'`) y `business_type` de grupo (`B2B`/`B2C`). `limit` debe ser entero `1..20`; enviar `limit=5` explícitamente (API default general es `5`, pero operación default es `outcome`, así que enviar también `income`). Renderizar entre cero y cinco categorías devueltas por grupo; si hay menos de cinco, no completar la tabla con opciones o ceros inventados.
- Compartir rango y selección de categoría en la presentación. El filtro de categoría no se envía a `/api/metrics/categories/top` porque no forma parte de su contrato; el rango sí se comparte en todas las fuentes. El límite `min_date`/`max_date` procede de facets globales.
- Para calcular share, usar importe de categoría de `TopCategoryItem.total_amount` y denominador de todos los movimientos de ingreso del mismo grupo y rango, no solo categorías top ni seleccionadas. Manejar denominador cero como no disponible, sin NaN/Infinity. Los datos de ambas fuentes deben corresponder a las mismas fechas y segmento.
- Mantener moneda y porcentaje formateados coherentemente con `formatCurrency`/`formatPercent`; estas funciones reflejan patrones existentes, no contrato de API.

### Criterios de aceptación verificables

1. Se presentan claramente B2B y B2C con hasta cinco categorías de ingreso disponibles por grupo; cada llamada top envía explícitamente `operation_type=income`, `limit=5`, fechas y el segmento correspondiente. Si la respuesta trae menos de cinco, solo aparecen esas categorías.
2. Las tablas exponen categoría e importe de `TopCategoryItem`; los porcentajes usan total de ingresos de todos los movimientos del grupo, y el gráfico usa los totales de ingresos calculados desde los movimientos. Ninguno se presenta como campo API.
3. Ingresos y porcentajes usan idéntico rango en los dos segmentos y solo movimientos con `operation_type='income'`. El filtro de categoría de la UI no altera el denominador definido como todos los ingresos del grupo.
4. Cuando el total de ingresos del grupo es cero, share se presenta no disponible y no produce infinito/NaN ni división por cero.
5. Un fallo de una consulta top no oculta la tabla del otro grupo: la sección fallida presenta error y reintento. Si fallan o faltan datos de movimientos de uno de los grupos, no se muestra el gráfico comparativo incompleto; sí se mantienen las secciones de tabla que funcionen.
6. Carga, error y ausencia real de resultados son explícitos y distintos; una respuesta con menos de cinco categorías no se rellena artificialmente.

---

## Decisiones cerradas / incompatibilidades restantes

1. **Media de alertas (incompatibilidad y adaptación futura):** contrato actual: `MetricsAlert.baseline_average` es numérico; implementación actual: baseline con todos los períodos anteriores. Requisito acordado: backend debe adaptar la lógica para usar exactamente los tres períodos previos con datos y omitir alertas si no existen los tres. No se deriva en frontend. Se mantienen nombres y tipos de respuesta, sin nuevas propiedades.
2. **Umbral:** el frontend valida `0.01`–`1.0` inclusive, default `0.3`. El contrato del servidor solo impone mínimo `0` y no tiene máximo: la limitación más estricta es de producto, no de API.
3. **Comparativa:** totales y shares no forman parte de respuestas API. El frontend los deriva de movimientos reales; el share usa total de ingresos del grupo completo, no solo top cinco. Total cero produce share no disponible.
4. **Top categorías:** se solicitan con `/api/metrics/categories/top`, `operation_type=income`, `limit=5` y filtro de segmento; mostrar solo las categorías disponibles hasta cinco.
5. **Fallos:** mantener datos de secciones que funcionen, exponer error/reintento en las que fallen, y no mostrar gráfico comparativo si sus dos series de ingresos están incompletas.
6. **Detalles de implementación (no decisiones de producto abiertas):** elegir formato del componente de fecha y mensajes/localización de validación. El contrato no restringe rango ni orden, por lo que frontend bloquea fechas fuera de `min_date`/`max_date` e inicio posterior al final. Los tipos de `frontend/specs/*.ts` siguen siendo especificación, fuera de `src`, y su ubicación final puede decidirse al implementar. La regla de períodos faltantes ya está definida: cada uno de los tres períodos previos debe tener datos.

## Alcance

Este documento define comportamiento y criterios para una implementación futura. No crea componentes React ni llamadas a API, y no afirma que estas funcionalidades estén disponibles en la interfaz actual.
