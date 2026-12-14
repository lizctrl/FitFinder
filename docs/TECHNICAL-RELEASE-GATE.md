# Cierre técnico R1/R2 y preparación R3

14 de diciembre de 2026 · desde la revisión `7f35ebe` · sin publicar. R7 permanece como último paso de preparación contigo; no se solicita ahora. No cambia código de aplicación, esquemas, dependencias fijadas o datos personales.

## Puerta única y alcances

Instalar con Node 22 y `npm ci`; después:

```sh
npm run validate:release
```

Requiere Node 22 estable y un candidato Git limpio e identificado. Reutiliza: `review:check` antes/después, `npm ls --all`, auditoría, lógica, build con TypeScript, recursos, E2E y rendimiento. Verifica todos los archivos del build, manifiesto, referencias, contenido/bytes/SHA-256 y versión/política del worker offline. Compara huella de artefactos antes/después de los navegadores y de fuentes antes/después de toda la puerta. Un fallo detiene la ejecución y el resultado no se convierte en aprobación parcial.

Se guardan commit, versiones, comandos, resultados y hashes en `validation-results/release/`, ignorado por Git. Los logs son evidencia técnica local; CI los conservará como artefacto durante siete días cuando este workflow se publique con autorización. No contienen respaldos de usuario ni constituyen aprobación humana. Los E2E regeneran capturas históricas de docs: conservarlas como evidencia de ejecución o restaurarlas desde el candidato si el árbol estaba inicialmente limpio; no restaurar archivos de trabajo del usuario indiscriminadamente.

```sh
npm run validate:build
```

Comparte controles hasta recursos/integridad y vigencia final; **excluye E2E/rendimiento y no acredita por sí solo el cierre de publicación**. Es el comando local preparado para el build de Vercel, con su `npm ci` existente. Admite un checkout de hosting sin `.git`, marca la procedencia de SHA de entorno como no verificada y no lo confunde con la puerta completa. Rechaza Node distinto de 22 y reemplaza un recibo previo por un fallo de preflight, evitando conservar una aprobación antigua como resultado del intento nuevo.

El workflow de GitHub conserva una instalación y una instalación de navegadores, y llama una vez a `validate:release`. Se retiran las invocaciones individuales duplicadas. No se modifica el workflow remoto ni se dispara una ejecución. Vercel solo cambia en el archivo local de configuración; la promoción remota sigue siendo un asunto separado.

## Entorno e instalación

Se descargó temporalmente el binario oficial darwin-arm64 Node **22.24.0**, npm **10.9.9**, sin cambiar Node global. Archivo: `node-v22.24.0-darwin-arm64.tar.gz`; SHA-256 verificado contra SHASUMS256.txt oficial: `3c50870c74752340f1413be9b5005f1b1d71dbbe8e1a890a9425568614a75b5b`.

La instalación real `npm ci --no-audit --no-fund`, con caché temporal y registro oficial, instaló 42 paquetes; el lockfile permanece sin cambios. La auditoría se ejecuta por separado dentro de la puerta, sin `audit fix` ni actualizaciones. La primera comprobación bajo Node 22 pasó 296 unidades, build y auditoría con cero vulnerabilidades conocidas reportadas. Los números de la puerta completa deben tomarse de su recibo del candidato exacto, no de esa comprobación preliminar ni de Node 25.

Los seis casos nuevos verifican rechazo de runtime, separación de alcances, parada tras fallo, huella determinista, archivos ausentes/alterados/agregados, dependencias/rutas/symlinks inseguros y metadatos/política offline inconsistentes. Se conserva el recurso existente `glúteos.svg`: el verificador admite nombres Unicode seguros, sin renombrarlo ni alterar la identidad gráfica.

## R3: estado real consultado, sin mutaciones

- `git ls-remote`: main remoto **817cd52ef6b9c9e1632e07034a7e0c7918b6c490**.
- API GitHub: última [Actions 48866305167](https://github.com/lizctrl/FitFinder/actions/runs/48866305167), completed/success para ese mismo commit. Protección de rama: HTTP 403, no verificable con ese acceso; no equivale a ausencia de protección.
- Vercel autenticado, consulta de Overview y ajustes: [producción GpG9UjsuVVu6mKKf9zMSPs5Qvfeq](https://vercel.com/virtual-buddy/fit-finder/GpG9UjsuVVu6mKKf9zMSPs5Qvfeq), Ready, main **817cd52**, alias fit-finder-coral.vercel.app.
- Producción existente: Node **22.x**, build `npm test && npm run build`, instalación `npm ci`.
- Ajustes actuales de proyecto: Node **26.x**, Vite, salida dist, comandos de instalación/build automáticos y ningún Deployment Check configurado. La diferencia Node 22/26 aparece explícitamente en Production Overrides. No se presupone la precedencia efectiva de opciones de un despliegue futuro: verificar y alinear Node 22 antes de publicar.
- No se pulsó Save, Deploy, Rollback, Add Checks ni controles de contratación. No se inspeccionaron valores de entorno, no se activó IA y no se modificó GitHub o Vercel.

Evidencia mínima: [GitHub](technical-release/github-readonly.json) y [Vercel](technical-release/vercel-readonly.json). No se guardan credenciales. La autenticación existente se usó solo para consultas autorizadas. El candidato local no está desplegado y un run verde anterior no valida sus cambios.

## Procedimiento preparado de publicación y recuperación — no ejecutado

1. Fijar candidato exacto y resultado completo Node 22 del mismo SHA, lock y huellas. Consultar de nuevo main y producción al autorizar: estos datos pueden cambiar. No forzar ramas.
2. Resolver con autorización el desajuste Node del proyecto y definir promoción que espere la validación completa. Hoy Vercel no tiene Deployment Checks; no asumir que un push espera Actions. La puerta de build no suple E2E/rendimiento.
3. Antes de usar un navegador con datos reales, conservar un respaldo privado completo, Live aparte si existe y originales si hay ilegibilidad. Probar restauración con una copia sintética en un contexto nuevo. Esta revisión no descarga ni abre respaldos personales.
4. Conservar identidad del despliegue anterior y acceso a su reversión; la retención de hosting puede limitar disponibilidad. No guardar credenciales con evidencias. No borrar datos/caché para forzar éxito de una actualización.
5. Solo con autorización nueva: publicar revisión acordada y comprobar Actions/Vercel para el mismo SHA. Verificar Node real en logs, comandos, salida, cabeceras y versión offline; registrar diferencias, nunca tratarlas como aprobadas automáticamente.
6. Verificar en contextos sintéticos aislados biblioteca, planificación, preparación/cancelación/deshacer, Live con cierre parcial, historial/Progress y respaldo/restauración. La actualización offline desde el build real anterior requiere una prueba posterior autorizada: un ensayo local de dos builds sintéticos no equivale a ella.
7. Ante pérdida/corrupción/exposición, detener expansión, conservar la visita y evidencias mínimas y evaluar revertir el hosting. **Revertir hosting no restaura datos** ni garantiza compatibilidad con escritos nuevos. Probar lectura/recuperación con copias antes de apuntar una versión vieja a datos reales; no convertir, borrar o restaurar sin autorización específica del propietario.
8. Documentar resultados y pendientes; no invitar beta, habilitar servicios o cobrar por haber completado una puerta técnica.

Los tipos de datos mantienen versiones existentes; los cambios acumulados de stores/recuperación no son una certificación universal de downgrade. La recuperación deberá conservar tanto copia anterior como originales nuevos; una importación combina o preserva según sus reglas, no se presume un reemplazo exacto de todo el navegador.

## Preparación profesional y operación

[Entrega para R4/R5](PROFESSIONAL-HANDOFF.md): inventario de 20 fichas, matriz canónica de 140 áreas, aceptación y observación, propuesta de canal privado, incidentes y conservación/acceso. Sin revisión firmada, canal activado, contratación o recogida de datos humanos.

R6 conserva las exclusiones de VoiceOver y pruebas físicas previamente omitidas; no se retoman. R7 permanece al final. R8 sigue posterior a validación de beta y aprobación independiente de Cloud, pagos y costos.

## Resultado de candidato

Ejecución completa pendiente del primer commit técnico limpio. El recibo de `validation-results/release/report.json` identifica el SHA efectivamente evaluado. Los documentos de cierre se actualizarán con resultados reales, diferenciando el commit técnico y cualquier commit documental posterior. No se anuncia una publicación ni se espera a verificaciones futuras para finalizar esta tarea.
