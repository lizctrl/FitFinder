# Cierre técnico R1/R2 y preparación R3

14 de diciembre de 2026 · desde la revisión `7f35ebe` · sin publicar. R7 permanece como último paso de preparación contigo; no se solicita ahora. No cambia código de aplicación, esquemas, dependencias fijadas o datos personales.

## Puerta única y alcances

Instalar con Node 22 y `npm ci`; después:

```sh
npm run validate:release
```

Requiere Node 22 estable y un candidato Git limpio e identificado. Reutiliza: `review:check` antes/después, `npm ls --all`, auditoría, lógica, build con TypeScript, recursos, E2E y rendimiento. Verifica todos los archivos del build, manifiesto, referencias, contenido/bytes/SHA-256 y versión/política del worker offline. Compara huella de artefactos antes/después de los navegadores y de fuentes antes/después de toda la puerta, incluyendo nuevos archivos no ignorados. Verifica que HEAD no cambie durante la ejecución. Un fallo detiene la ejecución y el resultado no se convierte en aprobación parcial.

Se guardan commit, versiones, comandos, resultados y hashes en `validation-results/release/`, ignorado por Git. Los logs son evidencia técnica local; CI los conservará como artefacto durante siete días cuando este workflow se publique con autorización. No contienen respaldos de usuario ni constituyen aprobación humana. La huella de fuentes excluye solo imágenes/PDF de docs regenerados por QA; no excluye código o recursos públicos. Los E2E regeneran capturas históricas de docs: conservarlas como evidencia de ejecución o restaurarlas desde el candidato si el árbol estaba inicialmente limpio; no restaurar archivos de trabajo del usuario indiscriminadamente.

```sh
npm run validate:build
```

Comparte controles hasta recursos/integridad y vigencia final; **excluye E2E/rendimiento y no acredita por sí solo el cierre de publicación**. Es el comando local preparado para el build de Vercel, con su `npm ci` existente. Admite un checkout de hosting sin `.git`, marca la procedencia de SHA de entorno como no verificada y no lo confunde con la puerta completa. Rechaza Node distinto de 22 y reemplaza un recibo previo por un fallo de preflight, evitando conservar una aprobación antigua como resultado del intento nuevo.

El workflow de GitHub conserva una instalación y una instalación de navegadores, y llama una vez a `validate:release`. Se retiran las invocaciones individuales duplicadas. No se modifica el workflow remoto ni se dispara una ejecución. Vercel solo cambia en el archivo local de configuración; la promoción remota sigue siendo un asunto separado.

## Entorno e instalación

Se descargó temporalmente el binario oficial darwin-arm64 Node **22.24.0**, npm **10.9.9**, sin cambiar Node global. Archivo: `node-v22.24.0-darwin-arm64.tar.gz`; SHA-256 verificado contra SHASUMS256.txt oficial: `3c50870c74752340f1413be9b5005f1b1d71dbbe8e1a890a9425568614a75b5b`.

La instalación real `npm ci --no-audit --no-fund`, con caché temporal y registro oficial, instaló 42 paquetes; el lockfile permanece sin cambios. La auditoría se ejecuta por separado dentro de la puerta, sin `audit fix` ni actualizaciones. La primera comprobación bajo Node 22 pasó 296 unidades, build y auditoría con cero vulnerabilidades conocidas reportadas. Los números de la puerta completa deben tomarse de su recibo del candidato exacto, no de esa comprobación preliminar ni de Node 25.

Los seis casos nuevos verifican rechazo de runtime, separación de alcances, parada tras fallo, huella determinista, archivos ausentes/alterados/agregados, dependencias/rutas/symlinks inseguros y metadatos/política offline inconsistentes. Se conserva el recurso existente `glúteos.svg`: el verificador admite nombres Unicode seguros, sin renombrarlo ni alterar la identidad gráfica.

## R3: consulta inicial histórica, anterior al ajuste autorizado

- `git ls-remote`: main remoto **817cd52ef6b9c9e1632e07034a7e0c7918b6c490**.
- API GitHub: última [Actions 48866305167](https://github.com/lizctrl/FitFinder/actions/runs/48866305167), completed/success para ese mismo commit. Protección de rama: HTTP 403, no verificable con ese acceso; no equivale a ausencia de protección.
- Vercel autenticado, consulta de Overview y ajustes: [producción GpG9UjsuVVu6mKKf9zMSPs5Qvfeq](https://vercel.com/virtual-buddy/fit-finder/GpG9UjsuVVu6mKKf9zMSPs5Qvfeq), Ready, main **817cd52**, alias fit-finder-coral.vercel.app.
- Producción existente: Node **22.x**, build `npm test && npm run build`, instalación `npm ci`.
- Ajustes actuales de proyecto: Node **26.x**, Vite, salida dist, comandos de instalación/build automáticos y ningún Deployment Check configurado. La diferencia Node 22/26 aparece explícitamente en Production Overrides. No se presupone la precedencia efectiva de opciones de un despliegue futuro: verificar y alinear Node 22 antes de publicar.
- No se pulsó Save, Deploy, Rollback, Add Checks ni controles de contratación. No se inspeccionaron valores de entorno, no se activó IA y no se modificó GitHub o Vercel.

Evidencia mínima: [GitHub](technical-release/github-readonly.json) y [Vercel](technical-release/vercel-readonly.json). No se guardan credenciales. La autenticación existente se usó solo para consultas autorizadas. El candidato local no está desplegado y un run verde anterior no valida sus cambios.

## R3: ajuste autorizado y controles preparados — 14 de diciembre

La propietaria autorizó alinear Node y preparar los controles, manteniendo la prohibición de publicar. Se guardó **Node 22.x** en el proyecto y se importó el check GitHub **`validate`** existente, para **Production**, con comportamiento **Blocking**. Vercel confirmó ambos guardados; tras recargar se conservaron. Se verificó, sin cambiar, rama `main` y Auto-assign Custom Production Domains activado. Producción sigue Ready en `GpG9UjsuVVu6mKKf9zMSPs5Qvfeq`, commit `817cd52`. [Evidencia del ajuste](technical-release/vercel-r3-settings.json). El JSON anterior de solo lectura conserva el estado previo, no el actual.

Se reutiliza el job `validate` de `.github/workflows/checks.yml`, que ejecuta la puerta consolidada y sube sus evidencias. No se renombra, no se agregan checks nativos duplicados ni acciones, tokens, servicios o costos. El workflow usa `push` a main y `pull_request`, sin `repository_dispatch`: la [documentación oficial de Vercel](https://vercel.com/docs/deployment-checks#github-checks) permite depender directamente del check, sin notificador adicional. El workflow local consolidado aún no está en remoto.

**Preparado, no demostrado de extremo a extremo:** no se creó un despliegue para probar espera/fallo/éxito. No se cambió la asignación automática existente: cuando un despliegue futuro autorizado cumpla todos los requisitos, Vercel puede asignar automáticamente el dominio. Un push a main puede iniciar ese proceso; sigue prohibido ahora. El check no constituye una aprobación humana adicional. Force Promote puede eludir controles: no usarlo para resolver fallos. La protección de rama GitHub sigue no verificada (403 previo); no se amplían permisos.

### Aceptación de promoción para una publicación futura autorizada

- Fijar SHA exacto, ejecutar `validate:release` con Node 22 sobre árbol limpio y conservar recibo/huellas; comprobar main sin forzar ramas. Un recibo anterior no acredita otro commit.
- Antes de cualquier push autorizado, volver a comprobar Node 22, check `validate` bloqueante para Production y asignación de dominios. No renombrar el job ni reutilizar su nombre en otro workflow.
- En el despliegue autorizado, exigir el mismo SHA en Actions, artefactos y Vercel; comprobar Node real y `validate:build` en logs. Verificar que el check figura requerido y que el alias no se mueve mientras está pendiente/fallido. Si ya terminó el check antes del build, registrar esa secuencia sin afirmar que se observó un bloqueo pendiente.
- Para demostrar fallo/bloqueo sin poner el dominio real en riesgo, preparar posteriormente un proyecto/entorno aislado autorizado, sin secretos ni datos humanos; un fallo local no demuestra bloqueo remoto. No provocar ahora un despliegue fallido en producción.
- Exigir éxito completo, sin skip/cancel/neutral como sustituto de validación. Si el proveedor acepta un estado no satisfactorio o no recibe el check, detener la publicación y corregir el control; no forzar promoción. Verificar posteriormente alias, CSP, offline y circuito sintético con el procedimiento siguiente.
- Conservar evidencia del SHA, run, deployment, versiones, estado del check, alias y comprobaciones; respaldos privados separados de evidencias técnicas. Hosting y datos conservan planes de recuperación distintos.

## Procedimiento preparado de publicación y recuperación — no ejecutado

1. Fijar candidato exacto y resultado completo Node 22 del mismo SHA, lock y huellas. Consultar de nuevo main y producción al autorizar: estos datos pueden cambiar. No forzar ramas.
2. Revalidar los ajustes ya guardados: Node 22.x y check GitHub `validate` bloqueante para Production. Demostrar el ciclo real según la aceptación anterior al publicar con autorización; la puerta de build no suple E2E/rendimiento.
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

## Resultados ejecutados y candidato final

La primera puerta completa pasó sobre **`59b896085db98135e6a4e19a5f52c02b4949cf3e`**, bajo Node 22.24.0 / npm 10.9.9: **296 unidades correctas, 497 E2E correctos, 1 omitido y 6 muestras de rendimiento correctas**. Auditoría sin vulnerabilidades conocidas reportadas; TypeScript, build, recursos, revisión antes/después y huella de 163 archivos correctos. La omisión de WebKit es la confirmación nativa beforeunload dependiente del anfitrión; el evento se comprueba por separado. No se retoma VoiceOver o un iPhone físico.

Evidencia archivada: [primera puerta](technical-release/first-full-gate.json), [163 artefactos y hashes](technical-release/first-artifacts.json), [entorno/instalación](technical-release/node22-runtime.json), [build de hosting sin Git](technical-release/hosting-build.json). La copia temporal sin Git ejecutó realmente npm ci desde caché y validate:build; no se conectó con Vercel ni se confundió su SHA de entorno con una aprobación de release.

Después de esa ejecución se endurece además el control de identidad de HEAD y archivos no ignorados, con sus pruebas. **El candidato final limpio se vuelve a validar completo**: su recibo exacto queda en `validation-results/release/report.json`, con logs por fase y `artifacts.json`. Son evidencias locales actuales, ignoradas por Git, disponibles para la propietaria y subidas por CI solo en una ejecución remota futura autorizada. El SHA de ese recibo debe coincidir con HEAD; no reutilizar el recibo de 59b8960 para otro commit aunque el código de producto no cambie.

Presupuestos Node 22 comprobados: **JS 49.747/50.000 bytes gzip, CSS 21.942/22.000**. No se aumentan. Los valores gzip difieren de las mediciones históricas de Node 25: no se mezclan. Offline: 125 recursos, 2.766.143 bytes, versión `196c17cf1f64e92a`; huella global `d83de2b0549928c51adafb57ba686aff3f7c574cb6991156b50d5c8ee8763e94`. Hashes detectan cambios; no son firma digital ni auditoría de seguridad independiente.

## Estado R1–R8 y decisión

| Riesgo | Estado al cierre técnico | Condición restante |
| --- | --- | --- |
| R1 | Validación local real Node 22 ejecutada; candidato final sujeto a su recibo exacto | Repetir puerta al cambiar candidato/entorno; CI Linux remoto no ejecutado sin publicación |
| R2 | Puerta consolidada preparada y comprobada localmente, incluidos fallos de integridad y runtime | CI/configuración nueva aún no publicados; promoción remota no queda protegida solo por este commit |
| R3 | Node 22.x guardado; check GitHub `validate` bloqueante para Production guardado y persistente; sin despliegue | Demostrar ciclo real de promoción y mismo SHA/Node al publicar con autorización; protección GitHub no verificada |
| R4 | Material preparado; **140 áreas profesionales siguen pendientes** | Designar revisor acreditado, dictamen y correcciones verificadas |
| R5 | Propuestas de canal/incidentes/evidencias preparadas, no operativas | Asignar responsable y aprobar/activar canal y política antes de beta |
| R6 | Límites conservados | Sin VoiceOver; pruebas físicas aplazadas solo con nueva autorización |
| R7 | **Pendiente, último paso de preparación contigo** | No se solicita ni agenda ahora |
| R8 | Diferido | Beta/valor y decisiones independientes antes de Cloud, pagos o expansión |

No existe una autorización de publicación en esta tarea. El máximo alcance local queda preparado para aprobación; no se espera a que se produzcan comprobaciones futuras. Siguiente acción recomendada: completar responsables/revisión de R4/R5 y conservar R3 preparado hasta autorizar la comprobación del despliegue real, manteniendo R7 al final.

## Ensayo local entre versiones reales — 15 de diciembre

**Resultado: 16 fases aprobadas (8 en Chromium escritorio y 8 en WebKit móvil emulado), Node 22.24.0.** Se compiló desde `git archive` cada SHA: anterior `817cd52ef6b9c9e1632e07034a7e0c7918b6c490` y candidato `d8601dca05f534295dd8f77370936b87918f0c2e`. La copia anterior genera exactamente el worker observado en producción: versión `7f9c9461991e9387`, SHA256 `5ede2bc0775f0fb19999f14137d7a426d831b500112bf1dac9e4e3d90bbcac3f`, 105 recursos. El candidato genera versión `196c17cf1f64e92a`, 125 recursos. No se alteraron los identificadores del worker para fingir otra versión.

[Informe y versiones de navegador](technical-release/version-rehearsal/report.json) · [build anterior](technical-release/version-rehearsal/previous-build.log) · [build candidato](technical-release/version-rehearsal/candidate-build.log) · [harness reutilizable](../scripts/rehearse-versions.mjs).

| Fase por navegador | Resultado observado |
| --- | --- |
| Versión anterior y preparación offline | Respaldo exacto de tres sesiones sintéticas: agregada antigua, segundos de plancha y repeticiones por cada lado; favoritos y rutina con grupo/fecha preservados |
| Actualización con Live preparado | El worker nuevo espera; la interfaz deshabilita actualizar; las cuatro claves observadas permanecen idénticas |
| Activación del candidato tras cancelar Live | Cambio explícito de worker; claves idénticas, respaldo equivalente y recarga realmente atendida por service worker sin red |
| Escritura con candidato | Guardado parcial real desde UI: una serie de 8 repeticiones a 10 kg; cuatro sesiones en total; las tres originales permanecen exactas |
| Reversión al build anterior | La versión anterior conserva las cuatro claves, exporta las cuatro sesiones y Progress muestra cuatro también tras recarga offline |
| Escritura después de revertir y segunda actualización | Favorito nuevo escrito con la versión anterior sin cambiar training; nueva actualización conserva ambas colecciones |
| Restauración del respaldo nuevo | Contexto vacío separado, app anterior: importa y vuelve a exportar exactamente las cuatro sesiones, rutinas y favoritos del archivo |
| Restauración del respaldo previo | Otro contexto vacío separado, app anterior: recupera sus tres sesiones; no contiene la cuarta creada después |

**Conclusión acotada:** para estos dos builds y datos, la reversión de código no borró registros nuevos ni restauró el estado de los datos anterior. Una copia anterior solo recupera lo que contenía: conservar también el respaldo nuevo antes de una recuperación. Las importaciones en un navegador existente combinan según reglas y no se ensayaron como sustitución destructiva de datos. No se restaura ni descarga nada personal.

Capturas reales de estos contextos sintéticos, no producción ni iPhone físico: [candidato escritorio](technical-release/version-rehearsal/chromium-desktop-updated.png), [candidato móvil](technical-release/version-rehearsal/webkit-mobile-updated.png), [reversión escritorio](technical-release/version-rehearsal/chromium-desktop-reverted.png), [reversión móvil y cuatro sesiones](technical-release/version-rehearsal/webkit-mobile-reverted.png).

### Reproducir sin un perfil personal

Preparar dos carpetas temporales `previous/` y `candidate/` a partir de `git archive` de los SHA anteriores. Cada carpeta requiere sus fuentes y `dist/` generado con Node 22 y `npm run build`. Crear en la carpeta padre `versions.json` con las propiedades `previous` y `candidate` y sus SHA completos. Esta ejecución reutilizó mediante symlink los node_modules ya instalados: ambos lockfiles tienen el mismo hash, registrado en el informe; no se declara otra instalación limpia de dependencias. La instalación reproducible de R1 tiene su evidencia separada.

Desde la raíz del repositorio, con Node 22 activo:

```sh
node scripts/rehearse-versions.mjs /private/tmp/fitfinder-version-rehearsal
```

El harness abre un servidor solo en `127.0.0.1` y un puerto asignado por el sistema, inicia procesos Chromium/WebKit y contextos vacíos (zona America/Costa_Rica), crea únicamente fixtures sintéticos y cierra procesos/servidor. No recibe un origen remoto ni un directorio de perfil personal. Guarda reportes, respaldos sintéticos y capturas en `validation-results/version-rehearsal/`, ignorado por Git. Los SHA del manifiesto identifican las copias declaradas; preparar archivos desde los commits exactos es responsabilidad del paso de archivado, no una atestación de procedencia automática del harness.

### Límites que siguen abiertos

- Servidor estático de ensayo con no-store; no reproduce Vercel/CDN, CSP, Deployment Checks o cambios del alias. Se retuvieron ambos conjuntos de assets inmutables con hash para pestañas precedentes; no se verificó ausencia de esos assets tras un despliegue real.
- No prueba todos los historiales, formatos futuros, cuotas, corrupción, journal pendiente ni todos los estados de cronómetro. No certifica downgrade universal ni compatibilidad entre versiones arbitrarias.
- No hay escrituras simultáneas de pestañas de distintas versiones: las ventanas antiguas deben cerrarse según el runbook antes de operar. No se eluden Web Locks.
- WebKit emulado no acredita iPhone físico, gestos, lector de pantalla o instalación PWA. R6 conserva exclusiones; no se inició R7.
- El primer intento del harness exportó estado de memoria anterior a la siembra del fixture. Se corrigió el propio ensayo para recargar tras la siembra; no hubo defecto de producto demostrado ni cambio de app. La ejecución final tiene las ocho fases aprobadas por navegador.

No se modifican `src`, `public`, dependencias, esquemas o datos personales. Esta etapa añade únicamente herramienta de QA y evidencia/documentación. No se repitió la puerta completa: su recibo para d8601dc sigue siendo evidencia histórica exacta, no aprobación del nuevo commit de QA/documentos. R3 avanza con un ensayo local adicional y **sigue pendiente de validación del despliegue real autorizado**. Correo y suplencia permanecen pendientes; R7 sigue al final.
