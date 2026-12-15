# Exercise Library Pro — referencias verificadas

Investigación web del 15 de diciembre de 2026. Páginas públicas oficiales y documentación de producto; no recorrido de apps autenticadas ni auditoría de licencias contractual. No se descargaron imágenes, vídeos o bases de datos para redistribuirlos. Cantidades comerciales pueden cambiar y no son objetivos de calidad por sí mismas.

| Referencia | Evidencia pública | Patrón aplicable a FitFinder | Límite observado |
| --- | --- | --- | --- |
| [MuscleWiki](https://musclewiki.com/) | Mapa muscular interactivo y selección visual «Male» en página pública; enlaces a términos y API oficiales | Entrar por anatomía y distinguir preferencia de representación de la identidad del usuario | La extracción pública no acredita todas las variantes ni licencia de reutilización. No usar el API o imágenes sin verificar condiciones y autorización. |
| [Fitbod: ficha de ejercicio](https://help.fitbod.me/hc/en-us/articles/30721437384215-How-to-Navigate-the-Exercise-Details-Screen) | Demostración de vídeo, instrucciones, campos de serie/carga, etiquetas por lado, notas y descanso | Ficha útil mientras entrenas; unidad y modalidad junto al dato | Su ayuda indica vídeos sin soporte offline; FitFinder debe declarar disponibilidad real, sin prometer vídeo descargado. |
| [Hevy: biblioteca](https://www.hevyapp.com/exercises/) | Navegación por músculos y equipamiento; nombres concretos de variantes | Diferenciar variante real de alias; filtro de equipo y acceso directo al registro | No copiar fichas o demostraciones. No se verificó un selector anatómico equivalente en todas sus superficies. |
| [JEFIT: base de ejercicios](https://www.jefit.com/exercises) | Búsqueda, filtros por músculo/equipo y descripción con pasos; equipos incluyen banco, bandas, discos y kettlebell | Facetas separadas y consulta progresiva sin desplegar todo el catálogo | La página consultada mostraba 1.273 resultados; es una observación de interfaz, no conteo auditado de variantes únicas. |
| [StrengthLog: directorio](https://www.strengthlog.com/exercise-directory/) | Directorio de ejercicios y descripciones accesibles también desde su app | Directorio sencillo, nombres encontrables y continuidad con rutinas | Acceso gratuito no implica permiso para redistribuir texto o imágenes. |
| [Strength Training Anatomy, Human Kinetics](https://us.humankinetics.com/products/strength-training-anatomy-4th-edition) | Obra ilustrada de Frédéric Delavier con ejercicios, estiramientos y variaciones | Consistencia de encuadre y relación comprensible entre movimiento y músculos | Referencia editorial protegida: no copiar ilustraciones, trazarlas ni reclamar equivalencia de rigor profesional. |
| [Nike Training Club: ayuda](https://www.nike.com/help/a/ntc-info/app) | Entrenamientos de clase guiados mediante vídeo por entrenadores | Jerarquía visual clara y demostración próxima a la acción | Entrenamiento guiado y biblioteca de movimientos son productos relacionados pero diferentes; no simular producción audiovisual profesional. |
| [Technogym App](https://www.technogym.com/en-US/technogym-app/) | Routines con demostraciones y claves técnicas; modalidades con/sin equipo y programas | Mostrar contexto de material y distinguir ejercicio, rutina y programa | Sus afirmaciones de personalización son comerciales y propias de su servicio; no trasladarlas a las reglas locales de FitFinder. |
| [ExRx: directorio oficial](https://exrx.net/Lists/Directory) | Destino oficial intentado; inaccesible mediante esta herramienta durante esta revisión | Pendiente examinar fichas oficiales antes de adoptar su clasificación detallada | No verificado directamente. No importar datasets que aleguen contener recursos ExRx sin trazabilidad de cada recurso. |

## Decisiones para FitFinder

1. Mantener una taxonomía funcional y los mismos IDs para ambos modelos. La elección visual no cambia cargas, acceso, recomendaciones ni historial.
2. Separar metadatos de contenido, recursos y estado de revisión. Un alias traduce/busca el mismo movimiento; una variante tiene diferencias explícitas y su propio ID estable.
3. Mantener detalle técnico disponible sin convertir cada tarjeta en un formulario. Demostración ausente debe decirlo y conservar una alternativa del mismo ejercicio.
4. Ofrecer nombres españoles, alias ingleses y filtros progresivos; cargar miniaturas bajo demanda. No descargar todos los medios de una futura biblioteca de 150–1000 movimientos al abrir la app.
5. Producir un piloto visual original y señalar origen IA/pendiente de revisión. La apariencia anatómica no acredita exactitud.
6. Registrar por recurso origen, versión, derechos declarados y revisión. Ninguna referencia anterior concede por sí misma una licencia comercial a FitFinder. No se adquirió ninguna licencia ni se activó servicio externo.

## Criterios de aceptación propuestos

Mismo ejercicio/ID/estadísticas al cambiar modelo; búsqueda por alias sin duplicados; recursos solo del movimiento correcto; alternativas ausentes explícitas; selector accesible y sin inferir sexo/género; trabajo offline conforme al alcance descargado; presupuesto inicial sin ampliaciones artificiales; revisión profesional pendiente siempre visible donde corresponda. No se da por ejecutada una revisión profesional ni se reabre la prueba guiada personal.
