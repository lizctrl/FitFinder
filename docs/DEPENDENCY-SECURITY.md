# MR-S2 · Revisión de dependencias antes de validar y compilar

11 de diciembre de 2026 · base local `ac2b4e7` · sin publicar.

## Diagnóstico y mejora

El workflow instalaba con `npm ci` y ejecutaba pruebas, pero no exigía un resultado específico de auditoría de dependencias. La consulta actual al registro oficial de npm devolvió **cero vulnerabilidades conocidas**. No se encontró un motivo para actualizar versiones o modificar el lockfile en esta etapa.

Se añade `npm run check:security`, que ejecuta:

```sh
npm audit --include=dev --audit-level=moderate --registry=https://registry.npmjs.org
```

La configuración de GitHub Actions lo sitúa inmediatamente después de `npm ci`, sin `continue-on-error` ni condición de omisión. La compilación configurada para Vercel empieza por el mismo control, antes de pruebas y build. Ambos cambios están preparados localmente: no se ejecutaron acciones remotas ni despliegues.

## Política operativa

- Auditoría del árbol con dependencias de desarrollo incluidas: las herramientas de compilación también importan.
- Umbral de bloqueo: moderado, alto o crítico. Las alertas bajas/informativas siguen requiriendo evaluación, aunque no bloqueen por este umbral.
- Un error del registro no se interpreta como ausencia de vulnerabilidades: el comando falla y el proceso queda sin aprobación.
- No hay `audit fix`, `--force`, actualización automática de versiones o excepciones silenciosas. Si aparece una alerta, revisar alcance y solución, corregir de forma explícita y volver a validar las funciones afectadas.
- Si el registro no responde, resolver la conectividad o reintentar antes de continuar. No quitar el paso para obtener una compilación aprobada.
- No se añade un calendario, cron, notificación ni servicio de pago. Se usa el flujo existente de push/PR y la futura compilación autorizada.

Según la [documentación oficial de npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/), la consulta envía la descripción de dependencias al registro y el umbral determina el código de salida; no filtra las alertas del informe. Aquí no se envían perfiles, rutinas, historial ni respaldos personales. El resultado depende de la información conocida por el registro en el momento de consultar; no demuestra ausencia de errores, malware o vulnerabilidades desconocidas.

## Evidencia y conservación

[Resultados, inventario y controles](dependency-security/VALIDATION.md). La consulta real terminó con código 0; el registro local deliberadamente inaccesible terminó con código 1 y `ECONNREFUSED`. El lockfile conserva su hash y contenido. El inventario recoge las versiones efectivamente instaladas, no solo los rangos de `package.json`.

La compilación conserva bytes iniciales y versión offline. No cambia el frontend, el dominio, los esquemas, los formatos de datos o las dependencias. No se ejecuta un flujo de usuario con registros reales. La prueba guiada sigue pendiente, sin métricas humanas nuevas.

## Límites y siguiente gate

La validación local usa Node 25.8.1 y npm 11.11.0. `.nvmrc` y GitHub Actions siguen configurados con Node 22; esa ejecución remota debe comprobarse al autorizar un push. No se atribuye a esta etapa una ejecución de GitHub Actions o Vercel que no ocurrió.

Se añade un control del riesgo operativo S7, sin cerrar la revisión de seguridad independiente, la asignación de responsable/canal de incidentes, la revisión profesional fitness o la observación humana. Las cabeceras de MR-S1 siguen pendientes de comprobación efectiva en producción. Sin publicación, costos externos ni VoiceOver.
