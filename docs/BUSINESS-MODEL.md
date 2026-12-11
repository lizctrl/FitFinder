# Modelo de negocio — FitFinder

Estado: **hipótesis de negocio, 10 de diciembre de 2026**. No hay pagos implementados, proveedores contratados, ingresos verificados ni disposición a pagar demostrada. Este plan no autoriza gastos ni publicación. Véanse [benchmark](COMPETITIVE-BENCHMARK.md), [estrategia](PRODUCT-STRATEGY.md), [roadmap](MASTER-ROADMAP.md) y [beta](BETA-LAUNCH-PLAN.md).

## Cliente inicial y trabajo que resuelve

Adultos hispanohablantes que entrenan fuerza con una rutina propia o entregada por su entrenador y necesitan organizar días, registrar series y entender lo realizado. Empezar con un mercado y un idioma reduce soporte y validación; «competir internacionalmente» es una dirección, no disponibilidad comercial ya certificada. No orientar la primera versión a menores, rehabilitación, diagnóstico, atletas con instrumentación avanzada ni prescripción clínica.

La promesa propuesta es convertir una rutina en entrenamiento realizable y un historial confiable, con preparación clara, continuidad y control de los datos. Agenda mensual, grupos, Live Workout y corrección son partes de un mismo servicio. La biblioteca anatómica y los gráficos apoyan ese servicio; no son productos desconectados.

## Secuencia comercial

| Fase | Oferta y relación con usuario | Condición para avanzar |
| --- | --- | --- |
| Beta privada gratuita | Cohorte pequeña invitada, límites explícitos, soporte manual y salida con exportación. Sin tarjeta, anuncios ni venta de datos. | Recorrido completo observado, ausencia de pérdida de datos abierta y señales de repetición sin acompañamiento constante. |
| Validación de valor | Entrevistas y prueba de elección entre alternativas; preguntar por presupuesto y motivos. Una respuesta a encuesta no equivale a compra. | Problema recurrente y preferencia demostrada; hipótesis de precio y costos revisada. |
| FitFinder Pro, posterior | Candidato: conveniencia de sincronización/recuperación y programas revisados, cuando operativos. Mantener acceso/exportación de datos propios y registro básico. | Cloud seguro, revisión profesional, soporte, condiciones locales y facturación/cancelación verificadas; autorización explícita antes de integrar servicios o cobrar. |
| Coach Pro, posterior | Hipótesis de gestión de clientes/programas para entrenadores; producto y permisos separados. | Investigación B2B, roles/aislamiento entre clientes, consentimiento y carga operativa validados. No construir antes del núcleo. |

El freemium es una **opción a validar**, no una decisión irreversible. [Hevy](https://help.hevyapp.com/hc/en-us/articles/33106320824727-Everything-You-Need-to-Know-About-the-Hevy-App-2026-Features-Guide) limita capacidades avanzadas; [Strong](https://www.strong.app/) combina cuenta gratuita y PRO; [Nike](https://www.nike.com/ntc-app) ofrece guía gratuita; [Ladder](https://www.joinladder.com/) vende una experiencia con entrenadores. Estas estructuras prueban diversidad del mercado, no el precio que FitFinder puede cobrar.

## Precio, costos y economía unitaria

**Precio pendiente:** no fijar ni anunciar importe sin investigación del segmento, país, impuestos, moneda y costos de canal. Comparar la propuesta con cuaderno y alternativas gratuitas además de suscripciones. Evitar planes de por vida antes de conocer costos recurrentes.

Preparar presupuesto con cotizaciones reales antes de contratar:

- Infraestructura: base de datos, autenticación, almacenamiento, copia/recuperación, correo transaccional y observabilidad.
- Contenido: revisión de fitness/anatomía, derechos de imagen/vídeo, producción y actualización.
- Operación: soporte, seguridad, privacidad/legal, accesibilidad y dispositivos de prueba.
- Comercial: pagos, comisiones de tienda, impuestos, reembolsos y distribución.
- IA opcional: tokens, llamadas a herramientas, límites por usuario, abuso y evaluación humana. No subvencionar llamadas ilimitadas sin presupuesto.

Medir por cohorte: ingreso neto de impuestos/reembolsos/comisiones; costo variable por usuario activo y por usuario de pago; margen de contribución = ingreso neto menos costos variables. CAC = gasto atribuible de adquisición / nuevos clientes de pago atribuibles; no usar registros gratuitos como denominador. Recuperación de CAC = CAC / contribución mensual positiva por cliente. LTV requiere retención observada; no extrapolar una beta de semanas a años.

## Experimentos y criterios propuestos

Estos umbrales son **objetivos internos iniciales**, no resultados ni benchmarks del sector. Ajustarlos con muestra y contexto; no ocultar intervalos, abandonos ni apoyo del equipo.

1. Seguir las cohortes de [BETA-LAUNCH-PLAN](BETA-LAUNCH-PLAN.md): primero 5–8 participantes acompañados, luego 15–25 durante 2–4 semanas si se cierran bloqueos. Con consentimiento y recopilación mínima, registrar denominadores, dispositivos y asistencia recibida.
2. Activación propuesta: al menos 80% de participantes que inician la tarea preparan y guardan una primera sesión sin intervención. Anotar las causas, no sólo el porcentaje.
3. Retención de valor propuesta: al menos 50% de quienes completan la primera semana registran actividad en semana 4; separar abandono de descanso y duración insuficiente de exposición.
4. Integridad: cero incidentes de pérdida o sobrescritura sin resolver; toda recuperación ensayada con datos sintéticos antes de ampliar cohorte.
5. Preferencia: entrevistas tras dos sesiones; documentar qué sustituye FitFinder y por qué volverían. No confundir satisfacción visual con disposición a pagar.
6. Precio: entrevistas de rango y selección de oferta sin compra ni captura de tarjeta. Un ensayo de pago futuro requiere autorización, producto operativo y condiciones claras.

No enviar eventos ni historial a terceros por defecto. Inicialmente usar observación consentida y conteos manuales mínimos; una plataforma analítica requerirá evaluación de privacidad, presupuesto y autorización. Las métricas del producto no justifican recopilar notas personales o datos completos de entrenamiento.

## Distribución y retención

Primer canal: invitaciones directas y entrenadores colaboradores voluntarios, sin enviar mensajes a terceros desde herramientas sin instrucción explícita. Después de validar utilidad: demostraciones del recorrido completo en español, contenidos originales revisados y referencias voluntarias. No comprar tráfico antes de medir activación y repetición. Retención debe provenir de preparar la siguiente sesión y conservar el historial; aplazar notificaciones, rankings y comunidad hasta justificar su beneficio y controles.

## Riesgos y decisiones pendientes

| Riesgo | Control / evidencia exigida |
| --- | --- |
| Cobrar por una beta con catálogo limitado y contenido sin revisión | Mantener beta acotada; obtener revisión identificada y probar cobertura de las rutinas objetivo. |
| Promesa de respaldo con persistencia local únicamente | Explicar alcance por navegador/dispositivo y exportación; cloud sólo tras recuperación, aislamiento y consentimiento comprobados. |
| Costos de IA/soporte superiores al ingreso | Presupuesto, cuotas, alertas y margen medido antes de habilitar a escala. |
| Confundir atlas/volumen con asesoría fisiológica | Declarar procedencia y límites; sin recuperación estimada o prescripción médica inventada. |
| Expandir países y canales demasiado pronto | Elegir primer mercado con asesoría aplicable, soporte y términos adecuados; no declarar cumplimiento universal. |
| Depender de terceros o comisiones no estudiadas | Cotizar y evaluar portabilidad antes de contratación; ninguna integración pagada autorizada por este documento. |

Decisión de inversión: continuar primero con integridad y facilidad del entrenamiento. La monetización se diseña ahora y se implementa después de demostrar valor y capacidad de operar el servicio.
