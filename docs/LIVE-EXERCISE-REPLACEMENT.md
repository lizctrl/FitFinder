# MR3.18 — Sustituir ejercicios con revisión y deshacer

Estado: implementado y validado localmente, sin publicar. Fecha: 2026-12-11.

## Problema y prioridad

Live sustituía un ejercicio inmediatamente desde el selector. Además de reiniciar carga y modalidad, arrastraba esfuerzo y notas del ejercicio anterior. Esta etapa consolida la seguridad del entrenamiento principal antes de añadir nuevas áreas comerciales.

## Uso

1. En un ejercicio sin series completadas, abre «Gestionar este ejercicio».
2. Elige una alternativa y consulta su técnica si lo necesitas.
3. Pulsa «Sustituir ejercicio»: revisa nombre, material y cada serie propuesta.
4. «Conservar ejercicio actual» o Escape cierran sin escribir. «Confirmar sustitución» aplica el cambio.
5. «Deshacer última sustitución» recupera el ejercicio anterior con sus valores originales.

Se conservan cantidad de series, identificadores, tipo y descanso. La nueva alternativa comienza con carga externa 0 kg, sin modalidad por lado, esfuerzo ni notas heredadas. Entre ejercicios por repeticiones se conserva la cantidad sin duplicarla; hacia planchas se proponen 30 segundos; desde duración hacia repeticiones se proponen 12 repeticiones. No son conversiones ni prescripciones individuales. El usuario debe revisar estos valores.

## Integridad y aceptación

- La vista previa no modifica almacenamiento. Si la sesión cambia, exige revisarla otra vez.
- El dominio impide sustituir ejercicios con series completadas o con su cronómetro pendiente.
- Deshacer comparte un único espacio en memoria con la recuperación de eliminaciones. No es una pila: otra modificación, un guardado del cronómetro o recargar lo invalidan.
- Recuperación ligada a sesión y revisión; no sobrescribe ediciones posteriores o de otra pestaña. Lectura sin permisos no escribe. Si falla la cuota, el cambio permanece solo en memoria, el almacenamiento conserva su copia previa y se muestra una advertencia para descargar respaldo antes de cerrar; no se promete persistencia.
- No hay migraciones ni cambios de esquema. Las sesiones, rutinas y favoritos existentes se leen igual; confirmar afecta solo al ejercicio pendiente en Live. El historial y los planes guardados permanecen intactos.

## Límites pendientes

Las alternativas usan el grupo principal del catálogo; no valoran lesiones, técnica ni equivalencia profesional. La revisión del contenido por un profesional y la prueba guiada con la usuaria continúan pendientes. Sin VoiceOver ni pruebas físicas en esta etapa. No se ha publicado ni contratado ningún servicio.

[Resultados y capturas](live-replacement/VALIDATION.md).
