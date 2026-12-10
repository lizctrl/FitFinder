# Body Intelligence — investigación visual y criterios de diseño

Revisión de fuentes públicas realizada el 9 de diciembre de 2026. Se investigaron las siete aplicaciones solicitadas mediante páginas oficiales de producto, ayuda y materiales visuales publicados por sus propietarios. No se abrieron cuentas ni se probaron versiones autenticadas de esas aplicaciones. Las capturas comerciales sirven como referencia de patrones; no se copiaron a los recursos de FitFinder. El registro con contexto se publicó y validó antes de comenzar esta etapa local.

## Referencias y decisiones

| Referencia | Evidencia pública consultada | Patrón útil para FitFinder |
| --- | --- | --- |
| Fitbod | La documentación de [Body y Muscle Recovery](https://help.fitbod.me/hc/en-us/sections/360012732693-App-Features) describe vistas frontal/posterior, selección del grupo y consulta de su historial. Su [explicación del mapa de recuperación](https://fitbod.me/blog/muscle-recovery/) parte de estimaciones basadas en entrenamientos registrados. | Dar protagonismo al cuerpo y mantener un camino directo desde la región a su contexto. FitFinder utiliza actividad registrada; no traslada porcentajes ni colores de recuperación a sus datos. |
| MuscleWiki | Su [biblioteca interactiva](https://musclewiki.com/) presenta el cuerpo como punto de entrada. La [documentación oficial de API](https://api.musclewiki.com/documentation) separa orientación frontal/posterior, tema, equipamiento y músculos principales/secundarios/terciarios. | Seleccionar una región debe conducir a ejercicios reales, con filtros de equipamiento visibles. La taxonomía de una API ajena no se importa ni se atribuye a la biblioteca local. |
| Hevy | La [distribución muscular](https://www.hevyapp.com/features/training-chart/) relaciona diagrama corporal, series por grupo, períodos y comparación. Sus [capturas oficiales y explicación de estadísticas](https://help.hevyapp.com/hc/en-us/articles/35702030346903-Hevy-Statistics-Explained-Track-Your-Training-Progress-and-Muscle-Growth) muestran un mapa semanal y una distribución con cifras complementarias. | Mantener el período visible y acompañar el color con series, sesiones y proporciones legibles. La lista numérica permite comparar con precisión sin depender de un gráfico radial. |
| StrengthLog | La [página oficial](https://www.strengthlog.com/) muestra capturas de estadísticas y Muscles Worked, con objetivos semanales por grupo. Su [directorio de ejercicios](https://www.strengthlog.com/exercise-directory/) y [presentación visual del detalle](https://www.strengthlog.com/workout-log-with-exercise-instructions/) relacionan demostración, mapa frontal/posterior, músculos e instrucciones. | El mapa debe compartir vocabulario y rutas con el catálogo. Separar visualmente el resumen de actividad del detalle de ejercicio; conservar las instrucciones y el historial existentes. |
| JEFIT | [BodyMap](https://www.jefit.com/features/bodymap) presenta la distribución de una sesión, permite seleccionar una región y añadir ejercicios, y distingue ese enfoque de la recuperación. Su [guía de análisis](https://www.jefit.com/blog/jefit-training-analysis-guide) conecta varias visualizaciones al mismo registro. | Una región seleccionada debe ofrecer acciones útiles hacia ejercicios y planificación. Las cifras de todos los modos deben derivar de los mismos registros y recalcular tras corregir o deshacer. No se imita su desglose anatómico más detallado con datos que FitFinder no tiene. |
| Nike Training Club | La [explicación oficial de NTC](https://www.nike.com/help/a/ntc-info/app) presenta clases, demostraciones y sesiones tipo pizarra con propósito, series y repeticiones claros. La [página de producto](https://www.nike.com/hu/en/ntc-app) utiliza fotografía deportiva, títulos directos y énfasis en el entrenamiento. | Composición editorial deportiva, pocas acciones principales y lenguaje de movimiento. No convertir el mapa en una pantalla administrativa saturada de tarjetas. Estas fuentes no se utilizan como evidencia de un mapa anatómico interactivo de NTC. |
| Apple Fitness | La [guía oficial del resumen de Fitness](https://support.apple.com/en-afri/guide/iphone/iph4c34a8a95/ios) documenta tarjetas de métricas, acceso al día, sesiones y tendencias, y muestra el resumen con anillos y cifras dominantes. | Una lectura principal clara, contexto temporal y acceso al detalle. No importar calorías, anillos de objetivos ni tendencias fisiológicas sin datos equivalentes. Esta referencia aporta jerarquía visual, no una taxonomía muscular. |

Las capturas públicas de Hevy combinan cuerpo o distribución con cifras de series y comparación; las de StrengthLog muestran frente/espalda juntos y listas explícitas de músculos. Se revisó ese material visual mediante fuentes de imágenes enlazadas desde sus páginas oficiales. No se afirma haber auditado todas las pantallas actuales de cada aplicación. La disponibilidad y las funciones pueden variar por plataforma, versión, país o suscripción; el benchmark no promete equivalencia comercial.

## Traducción a la identidad de FitFinder

1. **Cuerpo como navegación.** Silueta original con segmentos musculares reconocibles, frente y espalda, regiones seleccionables y detalle contiguo. La lista de grupos permanece como control equivalente.
2. **Tres preguntas distintas.** Explorar responde qué ejercicios hay; Actividad muscular muestra cantidades registradas; Distribución compara la proporción de series entre grupos. Un cambio de modo cambia la interpretación y la leyenda, no los datos de origen.
3. **Grafito y lima.** Fondo oscuro, anatomía neutra con separaciones limpias y acento lima para selección/actividad. La selección debe distinguirse del nivel de actividad mediante contorno y estado textual.
4. **Color acompañado de números.** Cada modo debe declarar su unidad y escala. Las regiones con cero registros no se etiquetan como recuperadas ni como músculos no entrenados.
5. **Detalle útil y compacto.** Región, contexto anatómico, resumen real y acceso a ejercicios, historial y planificación. Evitar bordes anidados y explicaciones repetidas.
6. **Interacción predecible.** Botones visibles para cambiar orientación y modo; selección con teclado, foco perceptible y equivalentes táctiles amplios. No depender del gesto de giro, del hover ni del color.
7. **Móvil desde 320 px.** Cuerpo y detalle se apilan conservando las mismas acciones; controles y textos pueden envolver sin ampliar la página. Movimiento discreto y respeto a movimiento reducido/colores forzados.

## Correspondencia con los datos existentes

La biblioteca tiene veinte ejercicios, siete valores de `muscleGroup` y una lista textual `primaryMuscles`. No hay un campo de músculos secundarios ni porcentajes de participación. Además, ambos campos no son equivalentes: Sentadilla pertenece al grupo Piernas y menciona Cuádriceps/Glúteos; Flexiones pertenece a Pecho y menciona Pectoral mayor/Tríceps.

Para mantener coherencia con FitFinder Progress, las series y el volumen se atribuyen una sola vez al `muscleGroup` del ejercicio. Los nombres de `primaryMuscles` pueden aportar contexto descriptivo; no se reclasifican como secundarios ni se utilizan para duplicar series entre regiones. La distribución regional no equivale a una medición de activación de cada músculo.

La clasificación amplia tampoco justifica colorear estructuras profundas como si fueran mediciones individuales: Core reúne distintos músculos y Piernas reúne muslos y pantorrillas. El dibujo puede mejorar su segmentación artística, pero debe declarar el alcance por grupos y conservar un recuento único por grupo. Una futura clasificación más detallada requerirá revisión profesional del catálogo y una métrica explícita.

Solo las sesiones realizadas contribuyen a la actividad. Rutinas, grupos y agenda representan planes; no se mezclan con trabajo completado. «Menor actividad registrada» describe únicamente el historial guardado, nunca ausencia real de entrenamiento. Los períodos usan fechas civiles y deben mantenerse coherentes tras editar, deshacer o importar registros.

## Recursos y licencias

El SVG de Body Intelligence se dibuja en código propio de FitFinder. No se extrajeron ni incorporaron siluetas, trazados, fotografías o capturas de las aplicaciones investigadas. Se reutiliza el sistema de iconos ya instalado; no se añade una biblioteca gráfica externa ni un servicio remoto.

Se revisaron los [términos de MuscleWiki](https://musclewiki.com/terms): su sección de copyright excluye expresamente la redistribución de ilustraciones frontal/posterior de la portada y de sus recursos de imagen sin permiso previo. La [API](https://api.musclewiki.com/documentation) ofrece derechos comerciales en planes de pago; eso no concede permiso para copiar los SVG de la web. No se contrató ni integró esa API.

Las páginas de las otras marcas no se tratan como colecciones de recursos abiertos. Sus capturas y nombres permanecen como referencias enlazadas, sin redistribuir sus archivos ni reproducir literalmente su interfaz. La implementación original evita una dependencia de esas licencias; no constituye una revisión jurídica general de las marcas.

## Límites de la investigación

Este documento compara patrones publicados y su adecuación a los datos disponibles. No certifica precisión clínica del dibujo, estimaciones de recuperación ni efectos de un ejercicio. Las observaciones anatómicas mantienen el alcance del catálogo existente; su revisión profesional sigue pendiente. Las pruebas y capturas reales de FitFinder antes/después se documentan en la entrega de Body Intelligence, separadas de estas referencias comerciales.
