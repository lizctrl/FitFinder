# Beta privada — validar el circuito completo

> **Corte consolidado del 14 de diciembre de 2026:** [revisión de lanzamiento](RELEASE-READINESS.md), sobre producto local `530c99d`, sin publicar. Distingue evidencia técnica, pendientes humanos y estado remoto no verificado. Por decisión de la propietaria, la prueba guiada personal queda como último paso de preparación contigo; no se solicita ni inicia ahora. Los apartados anteriores conservan su contexto histórico.

Plan de preparación comercial, 10 de diciembre de 2026. No autoriza publicación, contratación, rastreo ni invitaciones. La existencia de un dominio público no equivale a un lanzamiento comercial validado.

## Hipótesis y alcance

Validar con adultos que ya organizan su entrenamiento de fuerza si FitFinder permite preparar una sesión, realizarla, guardarla, entender su progreso y volver a entrenar con menos fricción. La beta inicial debe ser pequeña, acompañada y de uso voluntario. No dirigirla a rehabilitación, menores o prescripción clínica. La selección final de público y posicionamiento se gobierna en [estrategia](PRODUCT-STRATEGY.md).

El producto operativo actual es web, con persistencia por navegador/origen, catálogo limitado y capacidades offline explícitas; no es una cuenta sincronizada ni una app móvil nativa. La biblioteca y las propuestas locales no han recibido revisión profesional documentada. La beta debe comunicar estos límites antes de almacenar un historial que el participante considere irremplazable.

## Puertas de entrada y responsables

| Puerta | Evidencia necesaria | Responsable propuesto |
| --- | --- | --- |
| Datos | Guardar/recargar, corrupción, cuota, conflicto entre pestañas, exportar/restaurar y corrección/deshacer reproducibles; límites visibles | Ingeniería + QA |
| Contenido | Inventario de los 20 ejercicios, técnica, equipos, músculos, ilustraciones y prescripciones revisado; problemas críticos retirados/corregidos | Profesional de fitness acreditado, por designar |
| Uso | Circuito completo observado sin ayuda indebida; ningún bloqueo en guardar/reanudar/cancelar | Producto + QA |
| Accesibilidad | Teclado, foco, reflujo, contraste/colores forzados y alternativas de mapa/arrastre; pendientes documentados | Diseño + QA |
| Privacidad | Aviso comprensible, exportación/borrado, alcance del alojamiento/proveedor opcional y canal de contacto | Responsable del producto; revisión especializada según mercados |
| Operación | Responsable de incidencias, instrucciones de respaldo, rollback y verificación del despliegue definido | Ingeniería + producto |

Son roles pendientes de asignación humana, no contrataciones realizadas ni revisiones simuladas. Los resultados de esta etapa se enlazan desde [Market Readiness](MARKET-READINESS.md); no convertir las puertas de aceptación en resultados aprobados sin evidencia.

## Fases y decisión

1. **Alfa interna:** datos sintéticos y pruebas locales. Revisión integrada con capturas reales; conservar funcionalidades actuales. No introducir pagos, comunidad o integraciones.
2. **Beta acompañada:** propuesta de 5–8 participantes adultos con experiencia básica; sesiones observadas con consentimiento. Enseñar ubicación de respaldo y carácter local antes de empezar. Usar los mismos 3–5 escenarios y registrar asistencia recibida. Sin fecha de lanzamiento comprometida.
3. **Uso longitudinal:** propuesta de 2–4 semanas con 15–25 participantes solo después de cerrar bloqueos; observar entrenamientos repetidos y restauración a contexto nuevo. Son tamaños de cohorte propuestos, no personas reclutadas ni inferencia estadística.
4. **Decisión:** continuar, ajustar o detener según evidencia. Comercialización requiere además resolver expectativas de portabilidad/sincronización, revisión profesional y soporte; beta satisfactoria por sí sola no prueba disposición a pagar.

No enviar invitaciones, añadir SDK analítico ni publicar cambios sin autorización. Si no hay participantes disponibles, registrar el bloqueo y completar pruebas internas sin inventar validación de mercado.

## Escenarios observables

- Primera visita: encontrar un ejercicio, comprender la ilustración y crear grupo en una rutina sin explicación del moderador.
- Preparación: iniciar Live desde grupo; distinguir plan de entrenamiento realizado; revisar valores antes de empezar.
- Sesión: registrar series con cargas distintas, pausa/recuperación, sustitución y finalización explícita; verificar historial tras recargar.
- Regreso: localizar sesión, corregir un valor, cancelar y deshacer; comprobar Progress y comparación coherentes; repetir sin copiar esfuerzo/notas ni completados.
- Datos: exportar copia integral, cancelar una restauración y restaurar a navegador/contexto nuevo; explicar qué incluye el archivo y qué ocurre al borrar datos del navegador.
- Incidente: simular cuota/corrupción/conflicto con datos de prueba, comprender el mensaje y recuperar sin perder silenciosamente sesiones.
- Sin conexión: preparar descarga explícita, entrenar y reabrir la app sin red en entorno controlado; no prometer notificación de fondo.

No usar VoiceOver. Las pruebas físicas de teclado virtual, rotación y pinza están omitidas expresamente y se conservan como pendientes aceptados para esta ronda; WebKit emulado no las sustituye. Cualquier ampliación de pruebas físicas requiere un nuevo acuerdo explícito.

## Métricas y umbrales propuestos

Hoy se desconocen usuarios activos, conversión, retención y disposición a pagar. No hay medición de campo demostrada. Recoger inicialmente una ficha manual seudónima con consentimiento, sin notas clínicas ni copias de historiales personales innecesarias; definir acceso y eliminación antes de usarla.

| Indicador | Definición | Criterio propuesto para decidir |
| --- | --- | --- |
| Activación | Participantes que guardan primera sesión real / participantes que intentan el circuito | ≥80% sin intervención del moderador; investigar todos los fallos |
| Tiempo hasta sesión preparada | Minutos desde primera visita hasta revisión lista para comenzar; separar pausas ajenas | Mediana ≤5 min; hipótesis a ajustar tras primera cohorte |
| Guardado fiable | Sesiones confirmadas recuperables tras recarga / confirmaciones observadas | 100%; cualquier pérdida silenciosa bloquea expansión |
| Restauración | Participantes capaces de exportar/restaurar copia sin asistencia / intentos | ≥90%; ningún archivo válido pierde detalles |
| Retorno | Activados que registran sesión en segunda semana / activados con dos semanas observables | ≥50%; señal exploratoria, no benchmark demostrado |
| Fricción | Errores, ayuda, abandonos y dudas por escenario | Cero bloqueo crítico; causas y correcciones registradas |
| Comprensión | Participantes que explican almacenamiento local y ausencia de sincronización | 100% antes de pedir uso sostenido |
| Valor | Respuesta abierta sobre qué reemplaza y qué impediría recomendar/pagar | Temas repetidos y evidencia cualitativa, no promedio ficticio |

Los umbrales son decisiones iniciales del equipo, no cifras observadas ni estándares del sector. Con cohortes pequeñas comunicar numerador/denominador y testimonios autorizados; no porcentajes aislados que aparenten precisión.

## Incidentes, soporte y salida

Clasificar pérdida/corrupción o exposición de datos como crítica; detener expansión y documentar reproducción, versión afectada y recuperación. No solicitar el JSON personal completo por defecto: preferir reproducción sintética y datos mínimos redactados. Definir un canal de contacto operado por una persona antes de invitar participantes; hoy no se acredita soporte contratado.

Cada entrega conserva commit, resultados de pruebas, capturas, limitaciones y decisión de publicación. Nunca anunciar una mejora local como publicada. La salida de beta exige ausencia de bloqueos críticos abiertos, resultados del circuito repetido, revisión de contenido firmada, límites de datos aceptados por usuarios y plan comercial/privacy/soporte viable. Véanse [seguridad](SECURITY-PRIVACY.md), [roadmap](MASTER-ROADMAP.md) y [modelo de negocio](BUSINESS-MODEL.md).

## Preparación local MR3.10

El [paquete de revisión y observación](review-kit/README.md) convierte los gates anteriores en 20 fichas actuales, 140 áreas profesionales pendientes y formularios vacíos para el circuito. `npm run review:check` verifica vigencia técnica, no aprobación humana. Sin participantes, responsables asignados ni métricas obtenidas; conservar copias de resultados fuera del repositorio público. No se han enviado invitaciones ni publicado cambios.

## Circuito local MR3.11 para observar

[La entrada simplificada](FIRST-SESSION-SIMPLIFIED.md) permite comenzar desde Mi espacio sin perfil/rutina y elegir movimientos mediante búsqueda, conservando seleccionados entre filtros. Observar si la persona distingue preparar, comenzar y confirmar el realizado. Esta mejora aún no está publicada ni fue evaluada por participantes; no cambia los umbrales o el consentimiento anteriores.


### MR-S5 — Informe técnico mínimo para incidencias (local, 14 de diciembre de 2026)

[Revisión y descarga sin copiar entrenamientos](SUPPORT-DIAGNOSTICS.md): estados permitidos de edición/compatibilidad/lectura/guardado, sin contenido de colecciones, URLs, credenciales o envío automático. Cancelar/Escape, descarga exacta de la revisión, consulta y offline preparado; Live no inspeccionado se identifica como desconocido. No es respaldo ni certificación de integridad. Aporta preparación técnica de S7/G1; responsable, canal operado y políticas de adjuntos siguen pendientes. Datos existentes conservados, sin publicación, prueba guiada y gates humanos abiertos.


## Entrega preparada de R4/R5 y orden de R7

[Inventario de 20 fichas, matriz canónica de 140 áreas, aceptación y propuestas de operación](PROFESSIONAL-HANDOFF.md). Las plantillas siguen vacías y pendientes; no hay canal creado, contratos o participantes invitados. [R1/R2 y preparación R3](TECHNICAL-RELEASE-GATE.md) son cierre técnico local, no aprobación de beta. La prueba personal de la propietaria permanece al final de la preparación; no se solicita ahora.
