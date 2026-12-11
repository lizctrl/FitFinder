# MR3.5 — Validación local de avisos de series

11 de diciembre de 2026 · sin publicar · base `65195f1`.

## Cobertura

- Unitarias: permiso por gesto, opción desactivada por visita, rechazo y ausencia de API, entrega fallida, invalidación asíncrona, fecha límite y tolerancia de 5 s, clic de notificación sin acceso a almacenamiento.
- E2E nuevos en Chromium escritorio y WebKit iPhone 13 emulado: notificación única al cambiar de vista, serie y duración intactas, historial sin actividad nueva, recarga sin reaviso, denegación sin registro, desactivación, documento oculto y suspensión larga simulados. Reflujo a 320 px y foco por teclado del botón fuera del pie fijo.
- En Chromium se registra el worker **real**, comprobando alcance `/series-alerts/`, ausencia de controlador de la app y de caché offline. Su permiso se simula: este entorno devolvió `denied` incluso con la concesión automatizada. En WebKit se comprueba la alternativa nativa sin soporte; no se presenta como entrega nativa móvil.
- Los intentos de mostrar notificaciones se instrumentan. Ocultar el documento y avanzar/saltar el reloj son simulaciones deterministas, no evidencia de ejecución real bajo suspensión del sistema.
- Regresión existente incluye datos anteriores, corrección/deshacer, importación/exportación, duración y cronómetros, recuperación, escritor exclusivo, sin conexión y accesibilidad sin VoiceOver.

## Revisión visual

Navegador integrado, origen local nuevo `http://127.0.0.1:5202/`, sesión sintética «QA · avisos en segundo plano». Preparada sin series completadas ni historial guardado. No se modificó información personal de la instalación publicada ni permisos del sistema del usuario.

[Captura real del navegador integrado](preview-desktop.jpg). Capturas de pruebas aisladas: [Chromium a 320 px, permiso denegado](permission-chromium-desktop.png), [WebKit a 320 px, permiso denegado simulado](permission-webkit-mobile.png). Los textos de permiso en estas últimas están instrumentados; no son capturas de banners de notificación del sistema.

## Limitaciones pendientes

Entrega visible, sonido, vibración, No molestar y suspensión con dispositivos físicos sin validar. No se usó VoiceOver. No se reintrodujeron teclado virtual, rotación ni pinza omitidos por la usuaria. No existe programación autónoma con la app cerrada ni infraestructura Push. iPhone desde pantalla de inicio requiere una validación física futura; no se promete funcionamiento bloqueado. Revisión profesional y beta observada de MR3 siguen pendientes.

Los resultados finales de comandos y el inventario de entrega figuran en el resumen adjunto de esta carpeta.

## Resultados finales

| Comprobación | Resultado |
|---|---|
| `npm test` | 206/206, sin fallos ni omisiones |
| `npm run build` | TypeScript, Vite y generación offline correctos |
| `npm run check:resources` | Todos los presupuestos conservados |
| `npx playwright test` | 238/238, dos motores, sin reintentos ni omisiones; 2,0 min |
| Pruebas de rendimiento | 6/6; 7,1 s; mediciones locales de laboratorio |
| JS/CSS inicial gzip | 49.001 / 21.418 bytes; sin incremento inicial |
| Descarga offline explícita | 102 recursos, 2.560.226 bytes; versión `9e79b38d36876552` |
| `git diff --check` | Correcto |

Sin dependencias, servicios o costos nuevos. Las capturas/PDF de etapas anteriores regenerados por la regresión se conservaron desde HEAD para mantener su evidencia histórica.

## Archivos de implementación y seguimiento

- `src/components/background-series-alert.ts`: permiso, activación, vigencia e invalidación de entrega.
- `src/components/live-workout.ts`: opción accesible, procesamiento en segundo plano y guardas de entrega.
- `public/series-alerts/worker.js`: clic que vuelve a Live, sin lógica de datos.
- `vercel.json`: preparación de encabezado no-cache del nuevo worker para una futura publicación autorizada.
- `tests/background-series-alert.test.mjs` y `e2e/background-series-alert.spec.ts`: pruebas nuevas.
- `docs/BACKGROUND-SERIES-ALERTS.md`, `MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `LIVE-WORKOUT.md`, `SECURITY-PRIVACY.md` y esta carpeta: alcance, límites, resultados y capturas.
