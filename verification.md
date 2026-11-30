# Verificación de la documentación

| Afirmación anterior | Corrección | Evidencia |
| --- | --- | --- |
| El panel funciona en tiempo real. | Carga los datos una vez al montar el componente. | [App.tsx](frontend/src/App.tsx) |
| Las credenciales CORS están desactivadas. | `allow_credentials=True`, con orígenes permitidos `*`. | [main.py](backend/app/main.py) |
| Las alertas usan una ventana deslizante. | La referencia es el promedio de todos los períodos anteriores. | [routes.py](backend/app/routes.py) |
| La semilla siempre produce los mismos datos. | Las fechas dependen de la fecha actual y se utiliza estado aleatorio global. | [routes.py](backend/app/routes.py) |
| El reparto B2B/B2C es exactamente 55 %/45 %. | Son probabilidades, no cantidades garantizadas. | [routes.py](backend/app/routes.py) |
| TypeScript usa modo estricto. | Hay comprobaciones específicas, pero `strict` no está habilitado. | [tsconfig.app.json](frontend/tsconfig.app.json) |
| Existe un `ErrorBoundary`. | Se muestra un mensaje condicional ante fallos de carga. | [App.tsx](frontend/src/App.tsx) |
| Hay pruebas de componentes y un objetivo de cobertura configurado. | Hay pruebas de utilidades y soporte para cobertura, sin pruebas de componentes ni umbral configurado. | [financial-utils.test.ts](frontend/src/lib/financial-utils.test.ts), [package.json](frontend/package.json), [vite.config.ts](frontend/vite.config.ts) |
| `limit` pagina las categorías principales. | Limita el número de resultados, sin paginación. | [routes.py](backend/app/routes.py) |
| El encabezado representa el período de los datos. | La etiqueta está fijada en `2024 - Full Year`; las fechas del backend son variables. | [App.tsx](frontend/src/App.tsx), [routes.py](backend/app/routes.py) |

La revisión se basó en el código y la configuración; no se ejecutaron pruebas ni se verificó el despliegue.