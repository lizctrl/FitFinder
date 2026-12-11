# Validación técnica local · MR3.10

11 de diciembre de 2026 · base `24a3ca5` · sin publicación.

- `npm test`: **228/228**, cero fallos, omisiones o cancelaciones. Dos casos nuevos cubren escape HTML/CSV, catálogo vacío/duplicado, cobertura de 20 fichas y 140 áreas pendientes, imágenes embebidas, ausencia de script/conexiones externas, observación vacía, generación determinista, integridad de plantillas, manifiesto incompleto y detección de un cambio real del catálogo en una copia temporal aislada.
- `npm run review:build` y `npm run review:check`: correctos. Ninguna aprobación humana inferida; la vigencia falla ante cambios de las fuentes incluidas o edición de las plantillas.
- `npm run build`: TypeScript, Vite y generación offline correctos. **105 recursos / 2.572.828 bytes / versión `7f9c9461991e9387`**, igual que la base. No cambia código en `src/`, modelos, claves de almacenamiento, sesiones o historial. El paquete vive en documentación, fuera de `dist`.
- `npm run check:resources`: correcto. JS inicial gzip **49.741/50.000 bytes**, CSS **21.467/22.000 bytes**; sin nuevas dependencias.
- Navegador integrado real, origen local limitado a esta carpeta: navegación por anclas, 20 artículos y 20 imágenes cargadas. Escritorio y viewport **320 × 740** sin desbordamiento horizontal; inspección visual de tipografía, tarjetas e imagen. Capturas [escritorio](preview-desktop.jpg) y [móvil](preview-mobile.jpg). Viewport restablecido al finalizar.
- `git diff --check`: correcto. No se repitieron E2E/performance de la aplicación: esta etapa no cambia el producto ejecutable. Las comprobaciones presentes son del generador y del paquete; no acreditan pruebas humanas ni físicas.

## Archivos y alcance

Generador `scripts/build-review-kit.mjs`, pruebas `tests/review-kit.test.mjs` y comandos en `package.json`. Nuevo paquete en `docs/review-kit/`: README, HTML portable, matriz profesional CSV, observación CSV vacía, manifiesto y capturas. Enlaces y estado actualizados en MARKET-READINESS, MASTER-ROADMAP, BETA-LAUNCH-PLAN y EXERCISE-CONTENT-REVIEW.

## Límites pendientes

Profesional y responsables de privacidad/soporte sin asignar; ninguna revisión profesional, participante, consentimiento, observación o métrica de beta obtenida. El HTML reproduce contenido actual y no certifica técnica o anatomía; la prescripción requiere además probar las propuestas y valores del producto. La huella no firma decisiones ni cubre todos los archivos de la app. Las plantillas humanas deben copiarse y mantenerse fuera del repositorio público. No se usó VoiceOver; las pruebas físicas omitidas continúan omitidas. MR3 sigue abierto y la siguiente prioridad es organizar la validación humana autorizada.
