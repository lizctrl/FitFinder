# FitFinder — revisión consolidada de lanzamiento

> **15 de diciembre — R4/R5:** [hoja de asignación, entrega al profesional, plantilla de incidencias y ejercicio de escritorio sintético](PROFESSIONAL-HANDOFF.md#hoja-operativa-r4r5--preparación-del-15-de-diciembre) preparados. Sin responsable/revisor/canal activados; las 140 áreas siguen pendientes. R7 permanece al final.
**14 de diciembre de 2026 · revisión local sobre `530c99d`. Sin publicación.**

La aplicación tiene un circuito amplio y funcional para organizar planes, entrenar, registrar lo realizado y consultar progreso. La evidencia técnica es sólida dentro de los escenarios probados. **No hay todavía evidencia suficiente para declarar abierta una beta ni un lanzamiento comercial.** No se pide realizar la prueba guiada ahora: por decisión de la propietaria, será el **último paso de preparación contigo**.

Este informe reúne el estado actual; [MASTER-ROADMAP](MASTER-ROADMAP.md) sigue gobernando prioridades. Los documentos de cada etapa conservan su alcance histórico, sin convertir pruebas automáticas en aceptación humana.

## Actualización de cierre técnico Node 22 (posterior al corte inicial)

[Cierre técnico, puerta reproducible, procedimiento y estado R1–R8](TECHNICAL-RELEASE-GATE.md). Primera ejecución nueva completa sobre `59b8960`: Node 22.24.0, 296 pruebas de lógica, 497 E2E correctas y una omitida, seis muestras de rendimiento. El candidato final se identifica y valida por su recibo local `validation-results/release/report.json`; no se atribuye a producción. Los resultados Node 25 del informe inicial de abajo son históricos y no sustituyen esa evidencia.

R1/R2 cuentan ahora con instalación reproducible, puerta consolidada y control de artefactos. R3 ya tiene consultas remotas reales: main y producción `817cd52`, Actions satisfactorio; La consulta inicial mostró un desajuste Node 26/22 y ausencia de checks. En el paso R3 posterior autorizado, se guardaron Node 22.x y el check GitHub `validate` bloqueante para Production, persistentes tras recarga; [evidencia](technical-release/vercel-r3-settings.json). No hubo publicación: sigue pendiente demostrar el ciclo de promoción, SHA y runtime del despliegue real con autorización. R4/R5 tienen [material de entrega](PROFESSIONAL-HANDOFF.md), sin revisor/canal operado; R6 conserva exclusiones; R7 sigue al final; R8 diferido.

## Decisiones separadas

| Objetivo | Dictamen actual | Qué falta para avanzar |
| --- | --- | --- |
| Continuar preparando localmente | Disponible | Conservar este corte y cerrar los pendientes verificables; no añadir módulos comerciales por defecto |
| Publicar los cambios acumulados | Retenido, sin ejecutar | Autorización nueva; cerrar preparación remota R3 y confirmar recibo del candidato final R1/R2, con verificación/recuperación de despliegue |
| Invitar una beta privada | No aprobada | Contenido revisado, responsables/canal y protocolo de privacidad definidos, alcance de accesibilidad aceptado y prueba guiada final completada; invitaciones autorizadas aparte |
| Cobrar o prometer continuidad entre dispositivos | No preparado | Beta y valor demostrados, Cloud/cuentas/recuperación si se ofrecen, revisión especializada, soporte y costos autorizados |

La prueba guiada aplazada no impide seguir con la preparación técnica o la documentación. Sigue siendo una evidencia humana pendiente para beta; no se omite ni se sustituye por otra prueba automática. Esta revisión no autoriza publicación, invitaciones, grabaciones, contratación, cobros o servicios de IA.

## Qué versión se está revisando

- Fuente local: `530c99dadf8c4d7fbbaf1fedff1cc83915f01457`, árbol limpio al comenzar. Este informe añade después un commit documental, sin cambiar el producto.
- Referencia remota **guardada localmente**: `origin/main` → `817cd52ef6b9c9e1632e07034a7e0c7918b6c490`.
- Diferencia en ese corte: **31 commits**. No se hizo fetch ni consulta de GitHub/Vercel. La referencia guardada no acredita el estado remoto actual.
- La [guía visual de producción](FITFINDER-USER-GUIDE.md) del 11 de diciembre identifica `817cd52`. No se reetiquetan sus capturas como versión local nueva. Los archivos `docs/releases/` contienen actas históricas, no verificaciones de esta revisión.

Inventario completo de commits y evidencia técnica en [validation.json](release-readiness/validation.json). No confundir este candidato local con lo que ve hoy alguien al abrir producción, que **no se verificó en esta revisión**.

## Alcance acumulado, sin duplicar funcionalidades

| Bloque | Commits del corte | Resultado verificable y límite |
| --- | --- | --- |
| Guía, primera sesión y contenido | 4 | Entrada simplificada, técnica/material antes de preparar y aclaraciones editoriales. Sin dictamen profesional |
| Entrenamiento Live | 7 | Referencias previas, revisión/deshacer de cambios, corrección de duración, recuperación de cancelación y reintentos de guardado. Sin prometer alarmas de fondo garantizadas |
| Datos, portabilidad y recuperación | 11 | Copia de canceladas/originales, guardados pendientes por colección, avisos de salida, revisión de importaciones/conflictos, protección de mantenimiento/recarga, exportación y borrado revisados. Conserva límites de navegador y de recuperación |
| Seguridad, privacidad y diagnóstico | 5 | Cabeceras locales, auditoría obligatoria configurada, fuentes locales, lectura del proveedor acotada e informe técnico mínimo. No auditoría independiente ni soporte operado |
| Carga bajo demanda | 1 | Buscador guiado diferido con borrador y modo offline conservados |
| Revisión de propuestas | 3 | Criterios vigentes, cancelación de espera y deshacer de ejercicios. Sin modificar planes guardados por revisar un borrador |

No hay cambios del lockfile respecto a la referencia guardada. Los contratos persistentes de entrenamiento y Live siguen en v1 y el respaldo integral mantiene su formato existente; **esto no es una certificación universal de rollback**. Hay cambios de comportamiento en stores y recuperación que deben verificarse durante un despliegue autorizado. No borrar claves, transformar historiales o reconstruir datos reales para publicar.

## Estado de las capacidades

| Capacidad | Clasificación | Evidencia y límite |
| --- | --- | --- |
| Biblioteca, filtros, favoritos y mapa muscular | Disponible localmente / contenido parcial | 20 ejercicios y siete grupos; ilustraciones e instrucciones sin aprobación profesional firmada |
| Rutinas, grupos, agenda mensual y PDF | Disponible localmente | Planificación flexible, no programas profesionales validados; PDF no forma parte de la descarga offline garantizada |
| Live, series, segundos, cargas y conteo por lado | Disponible localmente | Recuperación/edición y confirmación operativas; el usuario registra lo realizado, no hay detección automática de repeticiones |
| Historial, correcciones, Progress y Body | Disponible localmente | Cálculos basados en registros; no biometría, diagnóstico o recuperación fisiológica medida |
| Respaldo y recuperación | Disponible con límites | Archivos privados, guardas, journal, conflictos y cuotas probados. No cuenta, cifrado de aplicación ni garantía ante pérdida del dispositivo |
| Descarga offline | Disponible con límites | 125 recursos estáticos del build; no respalda datos, no garantiza IA/PDF remotos o avisos con app cerrada |
| Asistente y propuestas | Local disponible; proveedor opcional no verificado en servicio real | Reglas y contrato de red probado con transportes controlados. No AI Coach autónomo ni habilitación remota por esta revisión |
| Accesibilidad | Parcial | Teclado, foco, 320 px, alto contraste y WebKit emulado; no certificación integral ni prueba física completa |
| Cuentas, sincronización, aplicaciones nativas y pagos | Pendientes | No ofrecerlos ni simularlos como disponibles |
| Comprensión, retención y disposición a pagar | No verificadas | Plantillas de observación sin resultados; no usuarios o ingresos inventados |

## Evidencia de la revisión consolidada inicial (histórica; cierre Node 22 arriba)

| Comprobación | Resultado | Procedencia y límite |
| --- | --- | --- |
| Pruebas de lógica | 290 correctas, 0 fallos | Reejecutadas en esta revisión con Node 25.8.1 / npm 11.11.0 |
| TypeScript/Vite y offline | Correctos | Recompilado: 125 recursos, 2.766.143 bytes, versión `196c17cf1f64e92a` |
| Recursos iniciales gzip | JS 49.436/50.000; CSS 21.985/22.000 bytes | Comprobación actual; margen reducido, especialmente CSS. No ampliar límites para añadir más interfaz |
| npm audit completo | 0 vulnerabilidades conocidas reportadas | Consulta nueva al registro oficial, desarrollo incluido. Primer intento sin red falló y no se aprobó; reintento autorizado correcto. No certifica ausencia de vulnerabilidades desconocidas |
| Paquete de revisión | Vigente | Regenerado solo para el orden de preparación actualizado; 140 áreas profesionales pendientes y cero observaciones registradas |
| Suite general de navegador | 497 correctas, 1 omitida, 0 fallos | Evidencia de [MR3.22](proposal-undo/VALIDATION.md), mismo código de producto del corte. No se reejecutó toda la suite en esta revisión documental |
| Rendimiento | 6 muestras correctas | Evidencia de MR3.22, mismo código; laboratorio, no datos de campo. No se repitió sin cambio de producto |
| CI, hosting y producción actuales | No verificados | No se lanzó workflow, push, despliegue o revisión remota |

La omisión es la confirmación nativa `beforeunload` de WebKit dependiente del anfitrión; el evento se comprueba por separado. No es un fallo ignorado de almacenamiento ni una prueba física aprobada. Las capturas reales del corte están en [deshacer](proposal-undo/VALIDATION.md), [cancelación](preparation-cancellation/VALIDATION.md), [contexto](proposal-context/VALIDATION.md) y [diagnóstico](support-diagnostics/VALIDATION.md): no se duplican ni se presentan como capturas nuevas de producción.

Los resultados consolidados y hashes de artefactos están en [validation.json](release-readiness/validation.json); [extractos de comprobaciones actuales](release-readiness/CHECKS.txt). Esta revisión cambia documentación y su paquete de revisión, sin código de aplicación, dependencias, configuración CI/hosting, esquema o datos personales.

## Hallazgos iniciales y criterios de cierre (estado actualizado arriba)

| ID | Prioridad / ámbito | Hallazgo | Cierre verificable | Responsable propuesto, no asignado |
| --- | --- | --- | --- | --- |
| R1 | Antes de una publicación validada | El proyecto y CI declaran Node 22; las comprobaciones de este equipo se ejecutaron con Node 25. No se acredita ejecución de este corte en Node 22 | Validar instalación, auditoría, build, pruebas y recursos con Node 22 o resolver explícitamente la divergencia; conservar evidencia de la revisión exacta | Ingeniería/QA |
| R2 | Antes de una publicación validada | CI incluye E2E/recursos/rendimiento, pero omite `review:check`. Vercel ejecuta auditoría, unidades y build; no declara en su comando recursos/E2E ni espera de Actions | Definir y comprobar una puerta de publicación para la revisión exacta; paquete vigente y límites aprobados. Verificar protección y configuración remotas antes de atribuirles garantías | Ingeniería/producto |
| R3 | Antes/durante publicación autorizada | Producción y estado remoto actuales no inspeccionados; transición desde el build efectivamente desplegado no acreditada aquí | Identificar commit/build real, preparar respaldo privado y plan de reversión; verificar Actions, Vercel, cabeceras y recorrido aislado tras desplegar. Los ensayos locales entre builds sintéticos no acreditan por sí solos la actualización desde el build real | Ingeniería/QA |
| R4 | Bloquea recomendación profesional/beta | 20 fichas × 7 áreas siguen pendientes; revisor no designado | Revisión acreditada de técnica, material, anatomía, dificultad, imagen, conteo y prescripción; corregir bloqueos y repetir los escenarios afectados | Profesional fitness por designar |
| R5 | Bloquea invitaciones/operación | Informe técnico disponible, pero no canal atendido, responsable y política de adjuntos/privacidad acreditados | Definir persona, canal, acceso y conservación/eliminación de evidencias; protocolo de incidente y aviso revisados para el alcance real. No pedir originales personales por defecto | Producto/soporte y asesoría pertinente |
| R6 | Alcance de accesibilidad declarado | Sin VoiceOver; teclado virtual, rotación y pinza físicos omitidos por petición previa | Conservar exclusiones explícitas. Retomar solo con acuerdo nuevo; revisar alcance aceptable antes de hacer afirmaciones de compatibilidad/accesibilidad | Producto/diseño/QA |
| R7 | Último paso de preparación contigo | Prueba guiada personal pendiente; plantillas sin observaciones humanas | Realizarla al final, con datos sintéticos y sin tocar los existentes; registrar comprensión, ayuda, bloqueos y guardado real. No asignar fecha ni pedir ejecución ahora | Propietaria + producto/QA, cuando decida |
| R8 | Después de beta / comercial | Sin Cloud, valor/retorno probado, pagos o continuidad comercial acreditada | Aplicar criterios de [beta](BETA-LAUNCH-PLAN.md) y [negocio](BUSINESS-MODEL.md); autorizar arquitectura, servicios y costos por separado | Producto/ingeniería/negocio |

No se declara que los gates de R2 falten en configuraciones privadas no inspeccionadas: el repositorio no los demuestra. No activar IA pública para probar R3. Los bloqueos humanos no se cierran con otro contador de pruebas.

## Orden de trabajo acordado

1. **Ahora:** consolidación técnica y documental; preservar producto/datos, cerrar evidencias y señalar límites.
2. **Después:** cerrar R1–R3, priorizando la puerta de validación y un entorno Node 22. Preparar la operación de despliegue sin ejecutarla mientras no haya autorización.
3. **Preparación humana/operativa:** resolver R4–R5 y acordar el alcance de R6. No enviar invitaciones, contratar profesionales o retomar pruebas físicas sin acuerdo.
4. **Al final de la preparación contigo:** R7, la prueba guiada personal. No se agenda ni se inicia en esta revisión; las dependencias externas siguen registradas hasta contar con evidencia.
5. **Decisión posterior:** autorización explícita de publicación y, por separado, de beta. Cobro, servicios Cloud y expansión no se habilitan automáticamente.

## Guion de una publicación futura, no ejecutado

- Fijar commit exacto y comprobar árbol/paquete de revisión vigentes, Node 22 y gates técnicos. Revisar si hubo cambios remotos antes de integrar; no forzar ni sobrescribir ramas.
- Respaldar datos de cualquier navegador que se vaya a usar realmente, incluyendo Live aparte si existe. Confirmar archivos privados recuperables en un contexto limpio; conservar originales si hay errores. No insertar fixtures en el origen personal o de producción.
- Registrar el build anterior identificable y preparar reversión. Revertir hosting no restaura datos; una versión vieja puede ignorar guardas o rechazar formatos. No borrar datos ni caché para simular compatibilidad.
- Solo después de autorización: publicar la revisión acordada y verificar Actions/Vercel para ese mismo commit; no confundir un run anterior correcto con el nuevo.
- Comprobar producción en contextos sintéticos separados: catálogo, planificación, preparación/cancelación/deshacer, Live/guardado parcial, historial/Progress y portabilidad. Verificar cabeceras efectivas, fuentes propias y actualización offline con el build anterior real. PDF y proveedor se evalúan según su alcance, sin llamadas pagadas por defecto.
- Ante pérdida silenciosa, corrupción o exposición: detener expansión, preservar evidencias mínimas y la visita; no solicitar JSON privado completo ni aplicar reparaciones improvisadas. Ejecutar una reversión autorizada solo tras valorar compatibilidad y confirmar qué conserva.
- Registrar resultado y limitaciones; actualizar la guía publicada con capturas reales de esa versión. Sin esa evidencia, no anunciarla como publicada o lista comercialmente.

**Actualización:** la puerta Node 22 está implementada y comprobada localmente en el cierre enlazado arriba. La siguiente decisión es resolver la configuración/promoción remota de R3 con autorización y los responsables de R4/R5. La prueba guiada permanece al final.
