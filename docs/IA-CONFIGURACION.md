# Pasarela de IA de FitFinder

## Estado

El motor local, el perfil, el editor de propuestas y el registro de sesiones funcionan sin proveedor. La aplicación necesita haber cargado sus recursos para seguir trabajando al perder conexión. No incorpora un service worker para instalarse y arrancar completamente sin red.

La pasarela implementa el protocolo de Chat Completions con respuesta JSON Schema. Está desactivada mientras falte cualquiera de sus variables obligatorias. El proveedor, la cuenta y el modelo deben estar autorizados por el propietario antes de utilizarse. Esta entrega no hizo llamadas a un proveedor de pago. La compatibilidad remota se comprobó con transporte controlado en pruebas. El manejo de respuestas estructuradas sigue el contrato de la [referencia oficial de Chat Completions](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).

## Activación local

1. Usa Node 22 actualizado e instala las dependencias con npm ci.
2. Copia .env.example como .env. Este archivo está excluido de Git.
3. Configura las siguientes variables exclusivamente en el servidor.
4. Ejecuta npm run dev:ai en una terminal y npm run dev en otra.
5. Abre Mi espacio, completa opcionalmente tu perfil y despliega Diseña un entrenamiento.
6. Marca la opción de envío al proveedor e introduce el acceso al servidor. Confirma Preparar entrenamiento.
7. Revisa y edita la propuesta antes de confirmar su guardado.

| Variable | Uso |
| --- | --- |
| AI_ENDPOINT | URL completa HTTPS del endpoint compatible con Chat Completions. Solo se admite HTTP para localhost y 127.0.0.1. |
| AI_MODEL | Modelo habilitado en tu proveedor que soporte JSON Schema estricto y max_completion_tokens. |
| AI_API_KEY | Clave privada del proveedor. Nunca debe llevar prefijo VITE_ ni introducirse en la interfaz. |
| AI_ACCESS_TOKEN | Contraseña de acceso a la pasarela. Usa un valor aleatorio suficientemente largo. Es distinta de la clave del proveedor. |
| AI_ALLOWED_ORIGIN | Origen exacto de la aplicación, incluyendo esquema y puerto. El ejemplo usa http://localhost:5173. |
| AI_PORT | Puerto de desarrollo de la pasarela. El proxy de Vite apunta a 8787. Si cambias el puerto, ajusta también vite.config.mjs. |

La interfaz envía consulta y preferencias únicamente al marcar la opción de proveedor y preparar una propuesta. El servidor transmite el catálogo elegible y solo objetivo, experiencia, equipo, tiempo y preferencia muscular. Las sesiones y el historial de búsquedas no se incluyen. La marca opcional de limitación bloquea la generación.

El acceso a la pasarela queda en el campo de la página durante la visita. No se guarda en localStorage ni se exporta. La clave del proveedor queda en el servidor. No expongas el archivo .env ni sus valores en capturas o registros.

## Herramientas y permisos

Los módulos locales leen únicamente el catálogo y el estado local que reciben. La propuesta remota es información no confiable y se valida antes de mostrarla. Solo se admiten IDs reales, de uno a seis ejercicios sin duplicados, de una a seis series, de una a treinta repeticiones y pausas de cero a trescientos segundos. Se comprueban el equipo, la dificultad y el presupuesto de tiempo del perfil.

El proveedor no puede escribir en el almacenamiento del navegador. La creación del plan se realiza tras la confirmación del usuario mediante saveWorkout, que valida todos los grupos antes de realizar una sola actualización del estado.

El perfil y las sesiones tienen exportación e importación separadas del respaldo histórico de rutinas. La importación conserva el perfil ya guardado y añade sesiones con IDs nuevos. Borrar requiere desplegar la sección de borrado y pulsar la confirmación. No existe sincronización entre dispositivos.

## Límites y errores

La pasarela verifica autorización constante en tiempo y origen antes de llamar al proveedor. Acepta hasta 8 KB por solicitud, dos llamadas concurrentes y diez intentos por minuto por proceso. Cada llamada pide hasta 1200 tokens de salida y tiene un timeout de 15 segundos. El cliente espera hasta 20 segundos y recupera el modo local si no recibe una respuesta válida.

Los registros del servidor contienen ID de solicitud, duración, resultado y consumo reportado de tokens. No guardan la consulta, el acceso al servidor ni la clave del proveedor.

Los límites viven en memoria y se reinician al reiniciar el proceso. En una plataforma con múltiples instancias se necesita un limitador compartido, cuentas individuales y presupuesto diario externo antes de abrir esta función a usuarios generales. El token compartido protege una prueba privada y no reemplaza la autenticación por usuario.

No todas las APIs denominadas compatibles aceptan los mismos parámetros. Verifica el modelo y el esquema con una cuenta autorizada. Los timeouts, rechazos, respuestas truncadas o IDs inventados recuperan el motor local. No se garantizan diagnósticos ni evaluación clínica mediante filtros de palabras.

## Preparación para hosting

api/workout.mjs expone el handler y vercel.json incluye el catálogo usado por el servidor. El despliegue y las variables remotas continúan pendientes de autorización y verificación en staging. La lectura del catálogo utiliza la matriz JSON tipada del archivo fuente actual y está cubierta por las pruebas del servidor. Si ese archivo incorpora expresiones ejecutables, debe cambiarse el lector o adoptarse un catálogo de datos compartido.

Antes de habilitar llamadas públicas, sustituye el acceso compartido por autenticación, valida propiedad en cada futura herramienta de usuario, añade cuotas distribuidas, política de retención y presupuesto del proveedor. Las capacidades futuras Free y Pro deben resolverse en servidor. Esta entrega mantiene todas las funciones existentes disponibles y no activa facturación.
