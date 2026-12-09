# Optimización de ilustraciones

Etapa local del 9 de diciembre de 2026, después del cierre del alcance de accesibilidad. Teclado virtual, rotación y pinza quedaron omitidos por decisión de la usuaria; no se presentan como aprobados.

## Cambio implementado

Las veinte ilustraciones conservan sus PNG originales. Se generaron derivados WebP con calidad 85 y anchos de 160, 480, 960 y 1536 píxeles, sin alterar composición ni proporción. La app utiliza picture, source, srcset y sizes para elegir el recurso según espacio y densidad de pantalla. El PNG permanece en img como alternativa para navegadores sin soporte WebP.

Se integró en portada, categorías, tarjetas, detalle, biblioteca lateral, miniaturas de rutinas y resultados del asistente. Se conservan textos alternativos, tamaños, carga diferida y prioridad alta de la portada. El PDF sigue leyendo las rutas PNG originales; su código y el contrato del catálogo no se cambiaron.

## Tamaño de los archivos

| Colección de veinte imágenes | Bytes | MB decimales |
| --- | ---: | ---: |
| Originales PNG | 30 589 142 | 30,59 |
| WebP 160 px | 43 980 | 0,044 |
| WebP 480 px | 195 390 | 0,195 |
| WebP 960 px | 542 946 | 0,543 |
| WebP 1536 px | 1 331 556 | 1,332 |

La variante de máxima resolución reduce los bytes de la colección un 95,6 %. Las cuatro variantes juntas añaden 2 113 872 bytes al repositorio. Mantener los originales hace crecer el despliegue en disco, mientras que picture permite descargar derivados más pequeños durante la navegación. El navegador no necesita descargar los cuatro tamaños; puede reutilizar uno mayor ya presente en caché.

Estos valores comparan archivos, no tiempos de carga, LCP ni velocidad real en el iPhone. El detalle por ejercicio se conserva en illustration-sizes.json.

## Verificación

- Pasaron 60 pruebas y la compilación de producción TypeScript/Vite.
- Las pruebas nuevas comprueban todos los archivos anunciados por srcset, cabeceras WebP, anchuras, proporciones y menor tamaño que el original. Comprueban además que recursos ajenos a esta colección no reciban variantes inventadas.
- Se inspeccionaron las ilustraciones de catálogo y detalle en escritorio y el catálogo a 320 px CSS. El documento móvil mantuvo 300 px de ancho y contenido, sin desbordamiento horizontal de página.
- El navegador eligió recursos WebP en portada, tarjetas, categorías, detalle, resultados del asistente, biblioteca y una rutina temporal poblada. Los resultados del asistente cargaron correctamente. La rutina temporal se retiró al terminar.
- En una ejecución de la compilación desde un origen local nuevo (127.0.0.1:5191), el registro del servidor mostró 41 solicitudes WebP y ninguna solicitud PNG durante el recorrido de catálogo, detalle, asistente y rutina. El único 404 registrado fue favicon.ico. No se presenta esta ejecución como un benchmark de red.
- Se restauró el viewport del navegador, se cerraron las pestañas temporales y se detuvo el servidor de verificación.

El respaldo PNG se mantiene mediante marcado nativo; no se ejecutó un navegador antiguo sin WebP. La exportación PDF no cambió y no se repitió su revisión visual en esta etapa. La optimización se publicó posteriormente con el commit c9d52945ec0ff8605781f08086d69785d947cf0b. Vercel confirmó Production Ready en ChyHqADTh8zRhoBzMFfhq13gDNro; se comprobaron en el dominio público la portada y el detalle con sentadilla-v1-1536.webp y la miniatura con sentadilla-v1-160.webp. No se midió velocidad en un dispositivo físico.

## Regeneración

Ejecutar `python3 scripts/optimize-illustrations.py` con `cwebp` disponible. La herramienta escribe las variantes y el informe de tamaños. No forma parte de npm build: los recursos generados se incluyen en el repositorio y la compilación normal no necesita Python ni cwebp.

Si se añade una ilustración al catálogo, generar sus cuatro variantes y ejecutar npm test antes de publicar. Las pruebas detectan rutas anunciadas sin archivo correspondiente.
