# MR2.3 — Conservar originales de Live ilegible

Fecha: 2026-12-11. Implementación local, sin publicar.

## Problema y prioridad

La descarga de originales conservaba favoritos, rutinas, historial/perfil y journal, pero excluía Live. Una sesión ilegible quedaba protegida contra sobrescritura y tampoco podía exportarse como respaldo válido; faltaba una vía para conservar su texto antes de revisión técnica. Esta etapa cierra ese hueco de integridad sin intentar una reparación automática.

## Uso

1. Si Live no puede leer su sesión, mantiene el bloqueo para preparar otra y muestra «Conservar los originales para revisión».
2. Ese enlace lleva a Datos y respaldo. Abre «Conservar datos originales para recuperación».
3. «Descargar originales» guarda `fitfinder-originales-recuperacion.json` en el dispositivo, sin enviar nada a un servidor.
4. Conserva el archivo privado. Sirve para revisar datos dañados; **no se importa como respaldo normal** ni restaura automáticamente una sesión.

No se debe borrar el almacenamiento ni sustituir originales antes de conservar los archivos disponibles. Si la lectura está bloqueada, se informa que no se creó copia parcial; conservar la visita y respaldos previos. El canal y responsable de soporte comercial siguen pendientes: esta etapa no inventa un servicio de recuperación ni pide enviar el archivo personal por defecto.

## Alcance e integridad

El archivo conserva el texto retornado por `localStorage.getItem` para cinco claves conocidas:

| Clave | Contenido |
| --- | --- |
| `fitfinder.favorites.v1` | Favoritos |
| `fitfinder.routines.v1` | Rutinas, grupos y agenda |
| `fitfinder.training.v1` | Perfil e historial |
| `fitfinder.restore.v1` | Restauración integral pendiente, si existe |
| `fitfinder.live.v1` | Sesión Live, válida, cancelada o ilegible |

Se preservan cadenas exactas, espacios, Unicode y JSON incompleto; ausencia se representa como `null`. No se parsean ni normalizan los valores, no se escribe, no se elimina ni se ejecuta recuperación automática desde este servicio. Una pestaña de consulta puede exportar sin pedir propiedad de edición.

La captura lee las cinco claves y vuelve a comprobarlas. Si observa cambios o falla alguna lectura, no inicia la descarga. Es una comprobación de coherencia observada, **no una transacción atómica ni una instantánea universal del navegador**. Un escritor antiguo, pérdida del dispositivo o limpieza de almacenamiento siguen siendo riesgos. El archivo no incluye cambios que solo existan en memoria, caché offline, historial opcional del asistente, permisos ni archivos descargados anteriormente.

Se conserva el contenedor `fitfinder-recovery` v1 y su uso técnico, añadiendo Live al mapa de claves. No hay migraciones ni cambios en los datos almacenados. Respaldos normales y Live v1 siguen separados y operativos; el importador normal rechaza el archivo de originales.

## Límites pendientes

Conservar texto no garantiza reconstruir su contenido ni recuperar datos ya borrados. Los límites de memoria, acceso a almacenamiento y descarga del dispositivo siguen aplicando. El JSON no cifra las notas o perfil. No se incorporan telemetría, envío a soporte ni herramientas de reparación destructivas. Prueba guiada con la usuaria, revisión profesional y validación física continúan pendientes. Sin VoiceOver ni publicación.

[Validación y capturas](recovery-originals/VALIDATION.md).
