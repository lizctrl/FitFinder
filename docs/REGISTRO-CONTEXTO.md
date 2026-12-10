# Registro con contexto

Estado: publicado y verificado el 9 de diciembre de 2026 en `687e7da`. [GitHub Actions #19](https://github.com/lizctrl/FitFinder/actions/runs/48426474029) aprobado (validate: 2 min 47 s), Vercel Production Ready con el mismo commit y dominio principal comprobado. Seis flujos reales en producción aprobados en Chromium/WebKit con almacenamiento de prueba aislado: copia/deshacer/confirmación, persistencia, borradores, corrección/deshacer y 320 px. No se modificaron datos personales. Progress ya está publicado en `b7b857e`, con [CI #18 aprobado](https://github.com/lizctrl/FitFinder/actions/runs/48423232673) y [Vercel Ready/Current](https://vercel.com/virtual-buddy/fit-finder/J9NdBfjD7Yo9pGGuwgN2N8dvt8qb).

## Flujo

Mi espacio → Registrar sesión → elegir una rutina o grupo guardado. Cada ejercicio muestra «Tu última vez» con fecha, series, repeticiones y carga. «Últimas sesiones» permite consultar hasta tres registros anteriores. «Usar últimos valores» copia únicamente esos tres valores al formulario; «Deshacer copia» recupera el borrador anterior y devuelve el foco al botón de copiar. Editar un valor o cambiar la fecha cierra esa opción de deshacer.

Los ejercicios siguen sin marcar y la fecha y duración no cambian. Solo «Confirmar registro» guarda una sesión, después de revisar qué ejercicios se completaron. Las referencias se actualizan tras importar, corregir y deshacer registros, conservando los valores que se estén editando.

## Criterios

- Se compara la fecha civil `YYYY-MM-DD`, sin convertirla a hora local.
- Se excluyen sesiones en la fecha elegida y posteriores: los datos no tienen hora para ordenar entrenamientos del mismo día.
- Se ordena por fecha descendente. En empates se usa el orden inverso de almacenamiento, sin afirmar un orden horario.
- Solo se usan sesiones válidas del catálogo. No se calculan recomendaciones ni se infieren cargas faltantes.
- Cero y fracciones se conservan exactamente. El campo de carga acepta los decimales que admite el almacenamiento existente.
- No hay claves nuevas, migraciones ni cambios de formato. Las rutinas y grupos no se modifican al copiar.
- La copia solo persiste al confirmar un entrenamiento; su deshacer es temporal durante la visita. No modifica sesiones existentes.

## Validación

83/83 pruebas de lógica y recursos, 44/44 recorridos E2E en Chromium de escritorio y WebKit móvil emulado, 6/6 cargas de laboratorio, compilación TypeScript/Vite y presupuestos correctos. La suite completa de interfaz terminó en 17,8 s, sin reintentos.

Los nuevos casos verifican límites de fecha, febrero bisiesto, cambio de año, historial vacío o corrupto, empates, carga cero/fraccionaria, copia, deshacer, teclado, confirmación explícita, conservación del plan, persistencia tras recarga, conservación del borrador entre vistas y actualización tras corregir/deshacer.

Revisión visual en navegador integrado, escritorio y 320 px: sin desbordamiento horizontal. Sin VoiceOver ni nuevas pruebas físicas de teclado virtual, rotación o pinza.

JS inicial gzip: 42.808/50.000 bytes. CSS inicial gzip: 19.508/22.000 bytes. Recursos locales observados: 484.747 bytes escritorio y 923.835 móvil; ambos bajo 1 MB. Son mediciones de laboratorio locales, no de campo.

## Capturas reales

Capturas del formulario con datos sintéticos en contextos aislados. No se añadieron sesiones de prueba a producción.

![Referencia de escritorio](progress/record-context-chromium-desktop.png)

![Referencia móvil emulada](progress/record-context-webkit-mobile.png)

Para regenerar: `FITFINDER_CAPTURE=1 npx playwright test e2e/record-context.spec.ts` después de compilar.

## Archivos y límites

`src/assistant/record-context.ts` selecciona las referencias; `src/components/record-reference.ts` presenta consulta, copia y deshacer; `src/components/training-hub.ts` integra y refresca sin reconstruir borradores; `src/styles/progress.css` adapta la tarjeta. Cobertura nueva en `tests/record-context.test.mjs` y `e2e/record-context.spec.ts`.

La referencia corresponde al ejercicio, aunque se haya realizado en otra rutina. No distingue máquinas, variantes ni cargas por lado porque el modelo existente no almacena esas dimensiones. La progresión personalizada automática y la revisión profesional del catálogo continúan pendientes. La advertencia remota de runtime de las acciones v4 se documentó al publicar Progress; actualizar esas acciones es una tarea separada.
