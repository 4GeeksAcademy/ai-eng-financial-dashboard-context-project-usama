# Entrega y verificación: fase 1

## Producto y servicios

El proyecto es un panel de métricas financieras de demostración. Consta de dos servicios definidos en [Docker Compose](../docker-compose.yml):

- **Frontend**: React y TypeScript con Vite, Tailwind y Recharts. Consulta los movimientos y muestra cuatro indicadores y dos gráficos mensuales ([App.tsx](../frontend/src/App.tsx), [package.json](../frontend/package.json)).
- **Backend**: FastAPI con Uvicorn. Genera 360 movimientos simulados y ofrece endpoints de filtros, resúmenes, categorías, comparaciones y alertas; no hay una base de datos configurada ([routes.py](../backend/app/routes.py), [requirements.txt](../backend/requirements.txt)).

El panel consulta los datos al cargar. Los filtros, comparaciones y alertas existen en la API, pero no tienen controles en el panel. El encabezado muestra un período fijo, que no necesariamente coincide con los datos.

## Ejecución y comprobación

Con Docker y Docker Compose disponibles, desde la raíz del repositorio:

```bash
docker compose up --build
```

Con los servicios en ejecución, desde otra terminal del mismo entorno:

```bash
curl -f http://localhost:8000/health
curl -f http://localhost:5173/api/metrics
docker compose exec frontend npm run test
docker compose exec backend pytest
```

La primera petición debe devolver `{"status":"ok"}`; la segunda, una lista JSON de movimientos a través del proxy del frontend. En el navegador, comprobar que aparecen cuatro indicadores y dos gráficos sin el mensaje de error. Las pruebas ejercitan utilidades del frontend y endpoints del backend; no sustituyen esa comprobación visual ([tests frontend](../frontend/src/lib/financial-utils.test.ts), [tests backend](../backend/tests/test_routes.py)).

El proxy `/api` apunta a `http://backend:8000`, nombre de servicio de Compose ([vite.config.ts](../frontend/vite.config.ts)). Fuera de la red de Compose ese nombre puede no resolverse; se necesita un backend accesible mediante `VITE_API_BASE_URL` o una configuración de proxy apropiada ([App.tsx](../frontend/src/App.tsx)).

## Resultado de la comprobación

- Docker Compose `v5.6.1` y Docker Engine `29.9.2-2` estaban disponibles. `docker compose up --build -d` construyó y arrancó los servicios `frontend` y `backend`.
- Compose publicó `5173`, `8000` y `5678` en el entorno. El frontend respondió HTTP 200 en `http://localhost:5173/`; el backend respondió HTTP 200 y `{"status":"ok"}` en `http://localhost:8000/health`. La documentación de la API respondió HTTP 200 en `http://localhost:8000/docs`.
- `http://localhost:5173/api/metrics` devolvió 360 movimientos a través del proxy. Esto comprueba la respuesta HTTP y el proxy, no el renderizado visual del panel.
- Las pruebas pasaron: frontend 5/5 y backend 15/15. El backend emitió una advertencia de depreciación de Starlette sobre el uso de `httpx` con `starlette.testclient`.
- En este Codespace, las direcciones reenviadas son `https://bug-free-succotash-g46gvpw6g7pjf94v5-5173.app.github.dev/` y `https://bug-free-succotash-g46gvpw6g7pjf94v5-8000.app.github.dev/health`. Ambas respondieron HTTP 302 a `curl`, sin seguir redirecciones; el acceso autenticado y el renderizado en navegador no se verificaron. No había navegador ni Playwright disponibles para la comprobación visual.

## URLs y puertos

| Uso | Dirección o puerto documentado en el entorno de ejecución | Fuente |
| --- | --- | --- |
| Frontend | `http://localhost:5173` | [README.es.md](../README.es.md), [docker-compose.yml](../docker-compose.yml) |
| API | `http://localhost:8000`; salud en `/health` | [docker-compose.yml](../docker-compose.yml), [routes.py](../backend/app/routes.py) |
| Documentación de la API | `http://localhost:8000/docs` | [README.es.md](../README.es.md) |
| Depuración backend | Puerto `5678` de debugpy; no es una URL web | [docker-compose.yml](../docker-compose.yml), [Dockerfile backend](../backend/Dockerfile) |

En Codespaces, `localhost` en la terminal se refiere al entorno remoto, no necesariamente al navegador del equipo local. Para abrir el panel o la documentación de la API desde el navegador, usar la dirección correspondiente al puerto `5173` o `8000` que muestre la pestaña **Puertos** de VS Code/Codespaces. Estas URLs reenviadas dependen del Codespace y de la visibilidad del puerto: el repositorio no fija ninguna URL concreta. El puerto `5678` es para depuración y no necesita abrirse en el navegador.

## Afirmaciones contrastadas

Las filas ❌ recogen afirmaciones anteriores y su corrección, no describen el estado actual de los documentos corregidos.

| Estado | Afirmación y resultado | Evidencia |
| --- | --- | --- |
| ✅ | La API genera 360 movimientos simulados, 30 por cada uno de 12 meses. | [routes.py](../backend/app/routes.py) |
| ✅ | El panel obtiene `/api/metrics` y calcula los KPI y datos mensuales en el cliente. | [App.tsx](../frontend/src/App.tsx), [financial-utils.ts](../frontend/src/lib/financial-utils.ts) |
| ✅ | Compose publica los puertos 5173, 8000 y 5678. | [docker-compose.yml](../docker-compose.yml) |
| ❌ | «El panel se actualiza en tiempo real»: la petición se hace al montar, sin actualización periódica. | [App.tsx](../frontend/src/App.tsx) |
| ❌ | «Las credenciales CORS están desactivadas»: se configura `allow_credentials=True` junto con orígenes `*`. | [main.py](../backend/app/main.py) |
| ❌ | «Las alertas usan una ventana deslizante»: se compara con el promedio de todos los períodos anteriores. | [routes.py](../backend/app/routes.py) |
| ❌ | «La semilla siempre produce los mismos datos»: las fechas también dependen de la fecha actual y se usa estado aleatorio global. | [routes.py](../backend/app/routes.py) |
| ❌ | «El período mostrado corresponde a los datos»: el encabezado siempre indica `2024 - Full Year`. | [App.tsx](../frontend/src/App.tsx), [routes.py](../backend/app/routes.py) |
| ❌ | «TypeScript usa modo estricto»: hay comprobaciones específicas, pero `strict` no está habilitado. | [tsconfig.app.json](../frontend/tsconfig.app.json) |
| ✅ | El arranque con Compose, las respuestas HTTP locales y las pruebas de frontend y backend se comprobaron en este entorno. | Resultados en «Resultado de la comprobación»; configuración en [docker-compose.yml](../docker-compose.yml) y [package.json](../frontend/package.json). |
| ❓ | El acceso autenticado a las URLs reenviadas y el renderizado visual del panel no se comprobaron. | Las peticiones a las URLs reenviadas respondieron HTTP 302 sin seguir redirecciones. |
| ❓ | La cobertura medida y la preparación para producción no se han verificado. | [package.json](../frontend/package.json), [requirements.txt](../backend/requirements.txt) |

La revisión anterior y otras correcciones se recogen en [verification.md](../verification.md) y en el [estado actual del proyecto](../memory-bank/PROJECT_OVERVIEW.md#estado-actual-del-proyecto).