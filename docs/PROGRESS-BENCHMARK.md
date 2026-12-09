# FitFinder Progress — benchmark visual

Investigación realizada el 9 de diciembre de 2026. Se consultaron fuentes oficiales y se inspeccionaron capturas de interfaz publicadas por sus propietarios mediante el navegador. No se instalaron las aplicaciones, no se abrieron cuentas y no se copiaron fotografías, iconos o componentes de terceros al producto.

## Referencias y adaptación

| Referencia | Evidencia consultada | Patrón aprovechable en FitFinder |
| --- | --- | --- |
| Hevy | Su [explicación de distribución muscular](https://www.hevyapp.com/features/training-chart/) documenta filtros de período, comparación anterior y resúmenes. La [captura oficial inspeccionada](https://www.hevyapp.com/wp-content/uploads/muscle-distribution-featured-image.png) muestra selector temporal superior, radar con dos series y cuatro tarjetas compactas. | Un único período visible para toda la experiencia; cuatro cifras dominantes y comparación explícita. Para siete grupos y pantallas pequeñas, barras etiquetadas resultan más legibles que un radar. |
| Strong | El [detalle por ejercicio](https://help.strongapp.io/article/237-about-exercise-detail) separa historial, gráficos y récords. Sus [widgets de perfil](https://help.strongapp.io/article/239-profile-widgets) permiten priorizar métricas. La [captura oficial inspeccionada](https://d33v4339jhl8k0.cloudfront.net/docs/assets/57baea42c697917de37cf9d3/images/602215c01f25b9041bebcd44/file-S3YgvwwcMU.jpg) muestra selección de widgets mediante una lista simple. | Mantener el historial y su corrección; añadir una vista analítica relacionada, con selector de ejercicio, sin repetir el registro de entrenamientos ni imponer una pantalla de configuración. |
| Fitbod | [Your Workout Report](https://help.fitbod.me/hc/en-us/articles/16436302450711-Your-Workout-Report) describe rangos temporales, tarjetas y comparaciones con el período anterior. La [captura oficial inspeccionada](https://help.fitbod.me/hc/article_attachments/16436314775191) muestra una tarjeta oscura con cifra destacada, filtro segmentado y línea de evolución. | Usar superficies oscuras, unidades claras y una línea protagonista por ejercicio. Adoptar su jerarquía visual, sin trasladar su puntuación propietaria de fuerza o sus estimaciones de recuperación. |
| Apple Fitness | La [guía oficial del resumen de actividad](https://support.apple.com/en-gb/guide/iphone/iph4c34a8a95/27/ios/27) conecta resumen, calendario, sesiones, tendencias y premios. La [captura oficial inspeccionada](https://ipcdn-web.apple.com/assets/v2/web/1954be9f-50ff-487d-b998-a2dc47ef8afa) muestra fondo negro, acentos lima y categorías con acceso progresivo al detalle. | Presentar primero una lectura personal del período, después sus gráficos y sus datos. Aprovechar el calendario como entrada al detalle del día. No reproducir anillos de calorías, pasos u objetivos que FitFinder no registra. |
| Gymshark Training | La [página oficial de App Store consultada](https://apps.apple.com/us/app/gymshark-training-and-fitness/id1139151320) devolvió que la página no se encuentra. El [antiguo artículo oficial](https://www.gymshark.com/blog/article/the-gymshark-training-app-for-ios-and-android) redirigió a la categoría Fitness; su contenido indexado describe gráficos de mejores marcas y la pestaña Progress. | Referencia histórica para dar protagonismo a las marcas personales y al lenguaje deportivo. No se afirma disponibilidad actual, ni se presenta una captura histórica como interfaz vigente. La inspección visual directa actual de esa app quedó limitada por su indisponibilidad. |
| Nike Training Club | La [presentación oficial de NTC](https://www.nike.com/ntc-app) organiza entrenamiento mediante títulos editoriales, fotografías y acciones principales. La [imagen oficial inspeccionada](https://static.nike.com/a/images/f_auto/dpr_1.0%2Ccs_srgb/w_1824%2Cc_limit/3b4d83fd-131a-43cc-bf8e-b1f754b5c2a6/nike-training-club-app-home-workouts.jpg) combina una ficha oscura, metadatos breves y un botón dominante. Otra [página oficial regional](https://www.nike.com/hr/ntc-app) documenta hitos, frecuencia y rachas. | Crear una cabecera deportiva con tipografía expresiva y mensajes breves; celebrar actividad realmente registrada, sin confeti permanente, logros ficticios ni un aspecto de administración empresarial. |

## Dirección propuesta para FitFinder

La experiencia parte de los tokens actuales: grafito `#0C0E12`, superficies `#161A20`, texto `#F5F7FA` y lima `#BDFB45`, con Manrope y DM Sans. Lucide y las ilustraciones existentes siguen siendo la identidad. Los gráficos deben construirse con SVG y HTML ligeros, sin incorporar una biblioteca grande para seis vistas sencillas.

| Área | Decisión de diseño | Comportamiento y alternativa accesible |
| --- | --- | --- |
| Entrada a Progress | Cabecera editorial integrada con Mi espacio; acceso próximo a la agenda y al historial. | Navegación con nombre claro y foco visible; conservar los flujos de edición existentes. |
| Período | Control compacto con 7 días, 30 días, 90 días y Todo. | Estado seleccionado explícito; un filtro compartido evita cifras incompatibles entre tarjetas. Mostrar fechas de inicio y fin. |
| Cifras principales | Sesiones realizadas, días activos, series y volumen registrado. Tipografía numérica grande y unidades discretas. | El cero debe distinguirse de «sin datos». No convertir cero de la base anterior en un porcentaje infinito. |
| Evolución de cargas | Línea con puntos, selector de ejercicio y lectura del punto activo. | Fecha, valor y unidad visibles; interacción por foco y toque, no solo hover. Tabla de datos como alternativa. |
| Volumen semanal | Barras con línea base cero y etiquetas por semana; comparación anterior separada y rotulada. | Si el período empieza o termina a mitad de semana, indicar cobertura parcial. Ofrecer cifras exactas además de alturas. |
| Distribución muscular | Barras horizontales por grupo, orden estable, total y porcentaje de series. | Texto y longitud acompañan el color. No confundir reparto de series con activación, crecimiento o recuperación. |
| Actividad | Calendario compacto con intensidad por sesiones registradas y leyenda visible. | Cada fecha expone día y número de sesiones; el detalle responde también a teclado. La ausencia de registros no demuestra inactividad física. |
| Récords | Tarjeta de mejor carga registrada y línea escalonada de nuevos máximos. | Mostrar fecha y contexto de series/repeticiones. Un empate no es un récord nuevo; una corrección puede retirar una marca. |
| Estados vacíos | Explicación breve y una acción útil para registrar o revisar entrenamientos. | No dibujar líneas de ejemplo ni porcentajes predeterminados como si fueran datos propios. |
| Movimiento | Transiciones suaves y discretas sobre estados y superficies. | Respetar movimiento reducido; evitar animaciones que cambien la posición del foco o impidan leer cifras. |

## Límites de los datos disponibles

FitFinder conserva una fecha civil, duración y nombre de sesión, con una prescripción agregada por ejercicio: series, repeticiones y carga. No dispone de cada serie individual, esfuerzo, peso corporal efectivo, sensores, calorías, frecuencia cardíaca ni hora del entrenamiento. Por ello:

- El volumen puede calcularse como `series × repeticiones × carga registrada`, con unidad kg·rep. Es volumen externo registrado, no trabajo mecánico ni gasto energético.
- Las repeticiones acumuladas corresponden a `series × repeticiones`; los ejercicios isométricos no cuentan con un campo de duración específico y no deben convertirse a tiempo ni intensidad.
- Un máximo de carga es una marca del registro del ejercicio, no una medición de fuerza, 1RM o una recomendación de progresión.
- La distribución debe usar el grupo principal del catálogo una vez por ejercicio. Repartir o duplicar todas sus series entre músculos secundarios inflaría el total.
- La agenda indica intención; las sesiones realizadas indican actividad registrada. No inferir cumplimiento a partir de que coincidan una fecha o un nombre.
- Correcciones y deshacer deben recalcular todas las vistas desde las sesiones actuales. No mantener récords o totales derivados en otro almacenamiento que pueda quedar desactualizado.

La propuesta reutiliza la agenda, el historial, las correcciones y el esquema de datos existentes. Las referencias aportan patrones de lectura y jerarquía; la implementación debe conservar la identidad y los límites verificables de FitFinder.
