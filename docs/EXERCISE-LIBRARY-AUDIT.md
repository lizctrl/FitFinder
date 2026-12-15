# Exercise Library Pro — auditoría de catálogo

15 de diciembre de 2026. Solo fuentes del repositorio; sin datos personales ni revisión profesional. Catálogo inicial y final de esta subfase: **20 ejercicios**, IDs `ex-01` a `ex-20` conservados. No se agregan variantes para forzar150.

| Grupo principal | Ejercicios |
| --- | ---: |
| Piernas | 4 |
| Glúteos | 3 |
| Pecho | 3 |
| Espalda | 3 |
| Brazos | 2 |
| Hombros | 2 |
| Core | 3 |

| Equipamiento principal | Ejercicios |
| --- | ---: |
| Peso corporal | 8 |
| Mancuernas | 7 |
| Barra de pesas (valor legado Barra) | 2 |
| Banda elástica | 1 |
| Barra fija | 1 |
| Máquina | 1 |

Banco y soportes de seguridad también existen como equipamiento adicional; no deben contarse como otros ejercicios. Dificultad:12 principiantes,7 intermedios,1 avanzado.

## Modelo y búsqueda

`src/data/exercises.ts` conserva el literal original: nombre español, descripción, grupo, músculos principales, instrucciones, equipo y adicional, dificultad, imagen y alt/notas. `exercise-metadata.ts` añade por ID traducción editorial inglesa, alias, patrón, tipo, medición y lateralidad operativas ya existentes, fecha editorial y estado pendiente. No se infieren músculos secundarios: `null` significa desconocidos. Las fuentes profesionales verificadas están vacías; `editorialSource` apunta al registro local y **no acredita anatomía**. Patrón/tipo y traducciones son clasificación provisional de la variante que ya existe, no dictamen profesional.

Buscador y asistente local consideran inglés/alias además del español, sin cambiar los IDs resultantes. El filtro opcional por patrón combina con equipo/grupo/dificultad; los consumidores anteriores siguen siendo válidos. La selección visual no debe intervenir en estos filtros o prescripciones.

## Recursos, revisión y expansión

20 ilustraciones originales IA femeninas, PNG y derivados WebP; procedencia/prompts en ILUSTRACIONES-ANATOMICAS.md. Sin imágenes de terceros incorporadas ni evidencia de certificación anatómica. El paquete existente genera siete áreas por ficha,140 pendientes. Mantener pendiente hasta evidencia humana; la propietaria rechazó contratar un profesional, lo que no convierte el contenido en aprobado.

Faltan fuentes profesionales específicas verificadas para enriquecer técnica, errores, secundarios y alternativas con criterios seguros. Las referencias visuales aportadas no conceden licencia de reutilización. Un inventario de nuevos recursos debe registrar origen, versión, ejercicio/modelo, licencia aplicable y revisión, sin asumir que “generado” equivale a “certificado”.

Siguiente ampliación: lotes pequeños con IDs nuevos estables y fuente identificada, diferenciando variantes reales. Antes de150: extraer medición/lateralidad hardcodeadas de helpers de training/assistant; separar datos/recursos pesados del arranque; paginar renderizado; decidir descarga offline selectiva. Los stores ya reciben conjuntos de IDs permitidos y no requieren renumerar historia. R7 permanece último; no publicación.
