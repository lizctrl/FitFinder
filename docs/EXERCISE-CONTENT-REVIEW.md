# Contenido y primera sesión — MR3.1

Nota posterior: [MR3.2](DURATION-PER-SET.md) implementa el registro explícito de segundos. Este documento conserva el diagnóstico de MR3.1; su pendiente de duración se resolvió con ese alcance, sin cerrar la revisión profesional.

11 de diciembre de 2026. Entrega local; sin publicación. Revisión editorial y de coherencia funcional, **no aprobación de técnica, anatomía ni programa por un profesional de fitness**. No hay participantes observados ni resultados de activación medidos.

## Hallazgos y cambios operativos

La preparación manual precargaba 3 × 12 y 60 s sin explicar su origen. Ahora identifica esos valores como editables, sin prescripción personalizada. La primera visita a Live sin sesiones muestra preparar → entrenar → revisar/confirmar; la preparación se presenta antes de repetir historial. No obliga a crear perfil ni rutina, no añade una demostración ficticia y no guarda un indicador de onboarding. Al existir un registro confirmado, desaparece la guía; al borrar todo el historial puede reaparecer.

Preparar y revisar no añaden progreso. Solo confirmar añade las series completadas; los campos editables siguen siendo los existentes. Antes de empezar se explica la unidad de carga y 0 kg como ausencia de carga externa registrada, no peso corporal. El enlace a respaldo funciona sin abandonar silenciosamente una sesión activa. Se mantienen cancelación, recuperación, corrección y controles de escritura entre pestañas.

## Inventario revisado

Inspección textual del catálogo completo en `src/data/exercises.ts`, sus fichas y su relación con el registro. «Sin cambio» significa conservar contenido, no certificarlo. Las ilustraciones se conservan y **no se han aprobado anatómicamente**. Dificultad y grupo principal no son evaluación individual ni mapa exhaustivo de músculos.

| ID / ejercicio | Hallazgo editorial / decisión | Revisión humana pendiente |
| --- | --- | --- |
| ex-01 Sentadilla | Sin cambio; postura y recorrido generales | Adaptaciones, profundidad e imagen |
| ex-02 Peso muerto rumano | Sin cambio; bisagra descrita, no rango individual | Técnica, carga e imagen |
| ex-03 Zancadas | Alterna lados; conteo por lado no tipado | Convención de conteo y estabilidad |
| ex-04 Elevación de talones | Apoyo estable ya explícito | Recorrido e imagen |
| ex-05 Puente de glúteos | Sin cambio; control lumbar explícito | Técnica e imagen |
| ex-06 Hip thrust | Banco estable y barra acolchada ya explícitos; filtro solo representa barra | Equipamiento adicional y técnica |
| ex-07 Abducción | Banda y posición de pie descritas; conteo lateral no tipado | Variante, conteo e imagen |
| ex-08 Flexiones | Variante de rodillas ya presente | Nivel y adaptación de la variante |
| ex-09 Press de banca | Ahora explicita banco estable, soportes y ayuda competente | Configuración, técnica e imagen |
| ex-10 Aperturas | Sustituye «arco amplio» por recorrido cómodo/controlado; banco estable explícito | Rango y técnica |
| ex-11 Remo | Banco estable explícito; unilateral | Conteo y técnica |
| ex-12 Dominadas | Aclara barra fija frente a barra de pesas sin cambiar taxonomía ni IDs | Separar equipo con compatibilidad; técnica |
| ex-13 Jalón | Sin cambio; ajuste de apoyos existente | Máquina, recorrido y postura |
| ex-14 Curl | Sin cambio; evita balanceo | Variante bilateral/alternada e imagen |
| ex-15 Extensión tríceps | Sin cambio; variante sobre cabeza explícita | Rango, carga e imagen |
| ex-16 Press hombros | Sin cambio; apoyo/postura no individualizados | Variante y técnica |
| ex-17 Elevaciones laterales | Sin cambio; carga ligera y control existentes | Rango y técnica |
| ex-18 Plancha | Ficha y Live explican que segundos por serie no están soportados | Duración tipada, imagen y técnica |
| ex-19 Dead bug | Alternancia explícita, conteo por lado no tipado | Conteo, rango e imagen |
| ex-20 Plancha lateral | Mismo límite temporal visible en ficha y Live | Duración por lado, imagen y técnica |

## Fuentes y alcance de uso

[Mayo Clinic: técnica con pesas](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842) y [colección de técnica](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/strength-training/art-20046031), consultadas el 11 de diciembre de 2026. Respaldan los recordatorios generales de calentamiento, respiración, detenerse ante dolor y aprendizaje con ayuda cualificada. No constituyen validación de nuestras 20 fichas, imágenes, valores precargados ni programas. No se copian ilustraciones ni se afirma colaboración institucional.

## Criterios y límites de cierre

Comprobación automática nueva: preparación sin registro, revisión sin registro, guardado de solo una serie realizada, persistencia tras recarga, guía retirada cuando existe historia y límite isométrico visible en ficha/Live. Se mantiene la suite existente de edición/deshacer, fechas, importación y concurrencia. Capturas reales locales y resultados en `first-session/`.

**MR3 no se cierra:** falta revisión profesional identificada de fichas/imágenes y observación con usuarios. La aplicación aún no soporta duración tipada por serie: no se renombran repeticiones como segundos, no se migra historia y no se infiere volumen de notas. Anotar una duración sirve solo como texto; el usuario debe evitar completar repeticiones ficticias. Antes de beta se necesita modelo temporal compatible en editor, Live, historial, PDF, respaldo y analítica, o una decisión de alcance explícita. Tampoco se resuelve aún el conteo unilateral ni el inventario de equipo secundario. No se inventan resultados de activación ≥80% o comprensión 100%.

Sin VoiceOver. Sin repetir pruebas físicas de teclado, rotación o pinza omitidas por la usuaria. WebKit móvil es emulación, no una prueba física de iPhone. Sin Cloud, servicios de pago, telemetría ni publicación.

## Nota posterior — MR3.6

[Equipamiento de variantes](EQUIPMENT-READINESS.md) resuelve localmente la confusión de barra fija y el inventario secundario de banco/soportes en propuestas, conservando este diagnóstico histórico. No aprueba técnica ni ilustraciones. Duración está implementada desde MR3.2; conteo unilateral y revisión profesional continúan pendientes.

## Nota posterior — MR3.7

[Conteo por lado](REPETITIONS-BY-SIDE.md) añade una declaración explícita en Zancadas, Abducción, Remo y Dead bug, sin reinterpretar datos existentes. Resuelve el soporte operativo de modalidad; la definición profesional de ciclo alterno, revisión de técnica/imágenes y observación de usuarios siguen abiertas.

## MR3.10 — Paquete vigente para revisión profesional

El [paquete generado](review-kit/README.md) reproduce el catálogo actual y sus convenciones con huella de fuentes y siete áreas por ejercicio. Sustituye la recopilación manual como material de trabajo, no los dictámenes profesionales pendientes. Ninguna ficha ha recibido aprobación humana en esta etapa.

## MR3.12 — Revisión editorial/visual posterior

El [inventario actualizado de las 20 fichas](EXERCISE-CONTENT-REVIEW-MR3.12.md) registra las aclaraciones, fuentes y pendientes actuales. Este documento conserva el diagnóstico histórico de MR3.1; sus notas sobre segundos, material o lados no sustituyen las implementaciones posteriores. La revisión editorial nueva tampoco acredita aprobación profesional.
