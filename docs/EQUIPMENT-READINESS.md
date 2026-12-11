# MR3.6 — Material claro antes de entrenar

11 de diciembre de 2026 · local, sin publicar · base `7fc5255`.

## Prioridad y diagnóstico

El roadmap mantiene MR3 como siguiente inversión: contenido coherente y una primera sesión comprensible. Tras duración y avisos de planchas, la deuda verificable que puede resolverse sin contratar servicios es la taxonomía de equipamiento. El catálogo confundía la barra fija de dominadas con una barra de pesas. Hip thrust, press de banca, aperturas y remo describían un banco en sus instrucciones, pero las propuestas comprobaban únicamente la resistencia principal. El press de banca tampoco comprobaba sus soportes de seguridad.

Esta etapa conecta catálogo → perfil → propuesta → preparación de Live. No añade otro generador, perfil ni inventario independiente. No certifica técnica, imágenes ni seguridad individual.

## Comportamiento

- Se mantienen los cinco valores originales. `Barra` sigue guardándose con ese valor, con etiqueta visible **Barra de pesas**. Se añaden **Barra fija**, **Banco** y **Soportes de seguridad**.
- Dominadas (`ex-12`) usa barra fija. No cambia su ID, registros, favoritos o pertenencia a planes.
- `additionalEquipment` añade banco a las variantes existentes de hip thrust (`ex-06`), press de banca (`ex-09`), aperturas (`ex-10`) y remo (`ex-11`). Press de banca añade además soportes de seguridad, ya exigidos por sus instrucciones.
- Biblioteca, Finder y Body pueden descubrir ejercicios por material principal o adicional. **Un filtro de banco no significa que solo necesites un banco**: se explica en los filtros y se muestra el material de la variante en la ficha.
- El perfil conserva su selección anterior y permite marcar los nuevos elementos explícitamente. No se infiere que tener mancuernas o barra implique tener banco, soportes o barra fija.
- Las propuestas locales, sus alternativas y el adaptador opcional de IA comprueban todos los elementos requeridos por la variante y el nivel del perfil. Sin perfil no se afirma conocer el material disponible; la propuesta enumera lo que necesita.
- Una propuesta pendiente se comprueba de nuevo al guardar: si el perfil ya no permite su material, se conserva el borrador y se pide preparar otra propuesta o revisar el perfil. No se reemplazan ejercicios automáticamente.
- Live enumera el material de toda la sesión preparada y lo muestra en el ejercicio y las alternativas. Los planes manuales o anteriores siguen disponibles, con sus prescripciones; el perfil no los elimina ni impide registrar lo realizado.

## Datos y compatibilidad

Sin nuevas claves, cambios de versión ni migraciones. Las sesiones siguen referenciando los mismos 20 IDs. Los datos existentes no se reescriben al explorar, preparar una propuesta o cargar la aplicación. No se convierten repeticiones ni segundos; las cargas y el historial conservan su significado.

Los perfiles nuevos y los anteriores se pueden exportar/restaurar en la versión actual con sus selecciones explícitas. Un cliente anterior que no conoce las opciones nuevas puede rechazar ese perfil: no se promete compatibilidad inversa con software antiguo. Antes de una futura publicación sigue aplicando cerrar versiones antiguas, respaldar y validar la transición del escritor exclusivo. El campo legado `Barra` no se convierte en `Barra fija`.

El gateway mantiene autenticación, límites, validación de IDs elegibles y transporte opt-in. Su comprobación de material usa también `additionalEquipment`, y admite el conjunto ampliado de opciones sin aceptar cadenas arbitrarias. Las pruebas usan transporte controlado; no se llamó a un proveedor real, no se enviaron datos ni se generaron costos.

## Criterios de aceptación

1. Barra de pesas no devuelve dominadas; barra fija devuelve dominadas. Banco descubre las cuatro variantes descritas.
2. No proponer remo con banco a un perfil de solo mancuernas. Banco explícito habilita esa variante; press de banca requiere también soportes.
3. Perfil/historial/planes/favoritos anteriores iguales antes y después de consulta y propuesta no guardada.
4. Nuevas selecciones sobreviven exportación/importación y recarga. Cambiar el perfil no permite guardar una propuesta incompatible.
5. Material visible en ficha y preparación de Live; 320 px, teclado, Escape/foco, alto contraste y movimiento reducido conservados.
6. Regresión, presupuestos de recursos y modo offline existentes conservados. Entrega local con evidencia y sin publicar.

## Límites y siguiente prioridad

La clasificación corresponde a las variantes ya descritas; no representa cada accesorio, ajuste, carga, montaje o variante posible. Discos, cierres, acolchado y supervisión se revisan en instrucciones y con ayuda competente. Máquina sigue siendo una categoría general. El texto libre del asistente no sustituye un inventario explícito ni un análisis completo de restricciones: para generar por disponibilidad se usa el perfil.

Continúan pendientes la revisión profesional identificada de las 20 fichas e ilustraciones, el conteo unilateral tipado y la observación de la primera sesión con usuarios. La siguiente deuda técnica es aclarar **qué significa una repetición en movimientos alternos o por lado**, sin convertir silenciosamente registros anteriores. MR3 y la beta no se declaran cerradas. Sin VoiceOver ni repetición de pruebas físicas omitidas.

[Evidencia, capturas y resultados](equipment/VALIDATION.md).
