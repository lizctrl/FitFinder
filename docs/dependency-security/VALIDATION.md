# MR-S2 · Resultados de revisión de dependencias

11 de diciembre de 2026 · [Alcance y política](../DEPENDENCY-SECURITY.md).

## Resultados comprobados

| Comprobación | Resultado |
| --- | --- |
| Nuevo comando contra npm oficial | Código 0; 0 vulnerabilidades conocidas en todas las severidades |
| Registro local inaccesible | Código 1 y `ECONNREFUSED`; no se aprueba la verificación |
| Pruebas unitarias existentes | 239/239 |
| TypeScript y compilación | Correctos |
| YAML y orden del paso CI | Válidos; obligatorio tras `npm ci`, sin omisión de error |
| Configuración de Vercel | Auditoría al inicio de `buildCommand`, enlazada con `&&` |
| Recursos | JS inicial gzip 49.958/50.000 bytes; CSS 21.467/22.000 |
| Offline | Sin cambios: 106 recursos, 2.582.178 bytes, versión `3a88d28898b3561a` |
| Paquete de revisión humana | Vigente; decisiones profesionales pendientes |
| Lockfile y versiones | Sin modificaciones |

Evidencias locales:

- [Informe real de npm](npm-audit.json).
- [Inventario y hash del lockfile](inventory.json).
- [Control negativo de registro inaccesible](unavailable-registry.json).

La simulación utiliza `http://127.0.0.1:9` con cero reintentos y un plazo corto, pasando esos argumentos al nuevo comando. Se comprobó su error de conexión y salida no cero; no es una vulnerabilidad real ni un reporte de npm oficial. La primera lectura esperaba un código dentro de un campo JSON que esta versión de npm no incluía; se verificó el error en la salida real combinada y se repitió satisfactoriamente. No se relajó el umbral de auditoría.

La validación del workflow se hizo con un parser YAML local y comprobación de su posición/ausencia de tolerancia al error. La orden de Vercel se inspeccionó como configuración. No se ejecutaron remotamente. No se simularon vulnerabilidades para presentarlas como hallazgos reales.

No se repitió la regresión E2E completa ni las mediciones de rendimiento: no se cambió código del navegador o del dominio, dependencias ni cabeceras; el build y los recursos permanecen iguales. Los 318 casos y seis mediciones de MR-S1 conservan su evidencia histórica y no se cuentan como ejecuciones nuevas de esta entrega.

## Referencia visual

Se abrió Mi espacio en el navegador integrado, origen aislado `http://127.0.0.1:5215/#home`, con cero registros personales. La pantalla se renderiza y conserva su experiencia anterior. No se prepararon o guardaron sesiones ni se visitó el origen de la prueba guiada pendiente. Esta captura de referencia no es evidencia del resultado de npm ni de la ejecución de CI.

![Mi espacio de referencia, sin cambios de interfaz](app-reference.jpg)

## Archivos modificados

- `package.json`: comando `check:security`.
- `.github/workflows/checks.yml`: paso obligatorio de auditoría.
- `vercel.json`: comprobación al inicio de la compilación futura.
- `README.md`: comando nuevo y descripciones de pruebas sin contadores históricos desactualizados.
- `docs/DEPENDENCY-SECURITY.md`, `MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `SECURITY-PRIVACY.md` y esta carpeta: política, estado y evidencia.

## Pendientes

GitHub Actions y Vercel quedan preparados, pendientes de ejecutarse cuando se autorice publicar. No se activan tareas programadas ni se hace push. Los datos existentes y la prueba guiada se conservan; revisión profesional, observación de usuarios y seguridad independiente continúan abiertas. Cero alertas conocidas no equivale a certificación de seguridad.
