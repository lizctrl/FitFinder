# MR-S1 · Protección del navegador antes de beta

11 de diciembre de 2026 · base local `7c13dcc` · sin publicar. Mitigación local del riesgo S6 de [Seguridad y privacidad](SECURITY-PRIVACY.md).

## Diagnóstico y decisión

El repositorio configuraba cabeceras para los workers, pero no una política general de contenido, marcos, referencia o permisos del navegador. Esta observación describe la configuración del repositorio: no es una medición de las cabeceras de producción ni una declaración de vulnerabilidad explotada.

Se añade una política **activa** en `vercel.json` y se usa exactamente esa misma política en `vite preview`. Así las pruebas de navegador ejercitan los bloqueos reales, no solo la existencia de texto en un archivo. No se ha desplegado ni contratado un servicio. No hay una pantalla o sello de «seguridad certificada».

## Configuración preparada

| Cabecera | Alcance de esta entrega |
| --- | --- |
| Content-Security-Policy | JavaScript y conexiones del mismo origen; sin scripts inline, manejadores inline o eval permitidos. Sin objetos incrustados ni marcos; base URI bloqueada. Workers y manifest del mismo origen. |
| X-Content-Type-Options | `nosniff`; se mantienen los tipos de respuesta del servidor. |
| Referrer-Policy | `no-referrer`, sin enviar Referer al navegar/cargar recursos. |
| X-Frame-Options | `DENY`, complementa la prohibición de ancestros de CSP. |
| Permissions-Policy | Cámara, micrófono y geolocalización deshabilitados donde el navegador lo admite; no son necesarios en la experiencia actual. No solicita permisos nuevos. |

Se conservan las cabeceras de caché y alcance de los workers. No se añade HSTS/preload propio ni aislamiento entre orígenes; no se atribuyen configuraciones del alojamiento que no se hayan comprobado.

### Compatibilidad deliberada

- En la entrega MR-S1 Google Fonts conservaba los dos orígenes externos existentes. MR-S3 los elimina de la CSP y aloja las mismas familias localmente; ver [tipografía local](LOCAL-TYPOGRAPHY.md). La alternativa del dispositivo sigue disponible.
- Imágenes del mismo origen y formatos `data:`/`blob:` permiten los recursos existentes. No se permite JavaScript desde esos esquemas.
- Los estilos inline siguen permitidos por `style-src` para los gráficos y estilos dinámicos actuales. Es una excepción de CSS, no de JavaScript; debe revisarse si se cambia el sistema de gráficos.
- La llamada opcional de IA sigue pasando por `/api/workout` del mismo origen. No se permite conectar directamente desde el navegador a cualquier proveedor. No se prueba ni activa un modelo remoto real.
- La exportación PDF utiliza el flujo actual de descarga; no hay visor PDF en iframe dentro de la app.
- `npm run dev` conserva su configuración de desarrollo/HMR. La política de despliegue se prueba sobre la compilación mediante `vite preview`, no se declara aplicada al servidor de desarrollo.

## Continuidad sin conexión

La versión del paquete offline ahora incluye la configuración de cabeceras además del contenido y plantilla del worker. Un cambio de cabeceras produce un worker/cache nuevo aunque el HTML no cambie: evita que la misma versión conserve indefinidamente la respuesta HTML con la política anterior.

Se mantiene la actualización explícita y sus bloqueos por sesión activa/restauración/otras pestañas. Una descarga anterior no adquiere retroactivamente las cabeceras: debe recibir la nueva versión y actualizar/recargar cuando sea seguro. La prueba offline verifica las cabeceras de una respuesta realmente servida después de desconectar y recargar.

No se borra ningún dato personal, se migra almacenamiento ni se alteran formatos de respaldo. Las cachés siguen conteniendo solo archivos estáticos. No se añade endpoint de reportes, telemetría ni envío de muestras de infracciones; la evidencia se conserva localmente.

## Fuentes y criterio

Fuentes oficiales consultadas el 11 de diciembre de 2026:

- [MDN: Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy): directivas, restricciones de scripts, excepción de estilos y política de workers. Se emplea como referencia técnica, no como aprobación de la aplicación.
- [MDN: frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors): el control de ancestros requiere cabecera, no se sustituye por meta en HTML.
- [MDN: X-Content-Type-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options), [Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy) y [Permissions-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy): alcance y soporte de los controles complementarios.
- [Vercel: Security Headers](https://vercel.com/docs/cdn-security/security-headers): política como defensa adicional y necesidad de comprobar compatibilidad entre navegadores.

CSP no sustituye validación de datos, codificación segura, revisión de dependencias, autenticación o auditoría independiente. La lista del mismo origen tampoco garantiza que todo código servido desde él sea confiable. No se declara eliminada toda posibilidad de XSS ni cumplimiento legal.

## Criterios y pendientes

[Resultados, cabeceras reales locales y capturas](browser-security/VALIDATION.md). Aceptación local: bloqueos de scripts/conexiones/marcos comprobados en ambos motores, app legítima sin infracciones en el recorrido de prueba, PDF/respaldo/Live/Progress/offline conservados en regresión, datos sintéticos aislados y presupuestos sin aumentar.

Pendiente tras una futura autorización de publicación: verificar las cabeceras efectivas de HTML, recursos, workers y API en Vercel, comprobar CDN y transición desde una descarga anterior; repetir smoke de PDF/offline/Live. No marcar S6 cerrado en producción antes de hacerlo. La prueba guiada permanece pendiente por petición de la usuaria; revisión profesional, observación humana completa y pruebas físicas omitidas siguen abiertas. Sin VoiceOver, publicación, push ni costos externos.
