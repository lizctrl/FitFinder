import type { Exercise } from '../types/exercise';

export const exercises: Exercise[] = [
  {
    "id": "ex-01",
    "name": "Sentadilla",
    "muscleGroup": "Piernas",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Cuádriceps",
      "Glúteos"
    ],
    "description": "Un movimiento esencial para trabajar la fuerza del tren inferior.",
    "instructions": [
      "Separa los pies al ancho de los hombros.",
      "Flexiona caderas y rodillas manteniendo los talones apoyados.",
      "Sube de forma controlada hasta volver a la posición inicial."
    ],
    "image": "/images/anatomia/sentadilla-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de sentadilla: una mujer de pie y en posición de sentadilla, con cuádriceps y glúteos resaltados en rojo."
    }
  },
  {
    "id": "ex-02",
    "name": "Peso muerto rumano",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Isquiotibiales",
      "Glúteos"
    ],
    "description": "Entrena la cadena posterior con una bisagra de cadera controlada.",
    "instructions": [
      "Sostén las mancuernas delante de los muslos.",
      "Lleva la cadera atrás con las rodillas ligeramente flexionadas.",
      "Baja las pesas cerca de las piernas solo mientras mantengas la espalda estable; vuelve a erguirte sin buscar tocar el suelo."
    ],
    "image": "/images/anatomia/peso-muerto-rumano-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de peso muerto rumano con mancuernas: posición erguida y bisagra de cadera, con isquiotibiales y glúteos resaltados en rojo."
    }
  },
  {
    "id": "ex-03",
    "name": "Zancadas",
    "muscleGroup": "Piernas",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Cuádriceps",
      "Glúteos"
    ],
    "description": "Desarrolla fuerza y estabilidad con un trabajo unilateral.",
    "instructions": [
      "Da un paso hacia delante desde una postura erguida.",
      "Flexiona ambas rodillas con el tronco estable.",
      "Empuja con la pierna delantera para volver a la postura inicial con control.",
      "Cuenta un avance y regreso como una repetición de la pierna que avanza. Elige el conteo por lado al registrar."
    ],
    "image": "/images/anatomia/zancadas-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de zancadas: posición de pie y paso hacia delante con ambas rodillas flexionadas; cuádriceps y glúteos destacados en rojo."
    }
  },
  {
    "id": "ex-04",
    "name": "Elevación de talones",
    "muscleGroup": "Piernas",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Gemelos",
      "Sóleo"
    ],
    "description": "Trabaja las pantorrillas con un recorrido sencillo y controlado.",
    "instructions": [
      "Colócate de pie junto a un apoyo estable.",
      "Eleva los talones manteniendo el peso sobre el antepié.",
      "Desciende lentamente sin dejarte caer."
    ],
    "image": "/images/anatomia/elevacion-talones-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de elevación de talones: pies apoyados y talones elevados, con gemelos y sóleo destacados en rojo."
    }
  },
  {
    "id": "ex-05",
    "name": "Puente de glúteos",
    "muscleGroup": "Glúteos",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Glúteo mayor"
    ],
    "description": "Activa los glúteos con un movimiento desde el suelo.",
    "instructions": [
      "Túmbate boca arriba con rodillas flexionadas y pies apoyados.",
      "Eleva la cadera contrayendo los glúteos sin arquear la espalda.",
      "Baja de manera controlada."
    ],
    "image": "/images/anatomia/puente-gluteos-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de puente de glúteos: tumbada con rodillas flexionadas y cadera elevada, con glúteos destacados en rojo."
    }
  },
  {
    "id": "ex-06",
    "name": "Hip thrust",
    "muscleGroup": "Glúteos",
    "difficulty": "Intermedio",
    "equipment": "Barra",
    "primaryMuscles": [
      "Glúteo mayor"
    ],
    "description": "Una extensión de cadera con apoyo y resistencia.",
    "instructions": [
      "Apoya la parte superior de la espalda en un banco estable.",
      "Coloca la barra acolchada sobre la cadera y planta los pies.",
      "Eleva la cadera hasta alinear el tronco y baja lentamente."
    ],
    "image": "/images/anatomia/hip-thrust-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de hip thrust con barra: cadera baja y extensión de cadera con la espalda alta apoyada en un banco, glúteos destacados en rojo."
    },
    "additionalEquipment": [
      "Banco"
    ]
  },
  {
    "id": "ex-07",
    "name": "Abducción de cadera",
    "muscleGroup": "Glúteos",
    "difficulty": "Principiante",
    "equipment": "Banda elástica",
    "primaryMuscles": [
      "Glúteo medio"
    ],
    "description": "Refuerza la musculatura lateral de la cadera.",
    "instructions": [
      "Coloca una banda por encima de las rodillas.",
      "Separa una pierna hacia el lado sin inclinar el tronco.",
      "Regresa despacio antes de repetir con la pierna que vayas a registrar.",
      "Una separación y regreso cuenta como una repetición de la pierna que se mueve. Elige el conteo por lado al registrar."
    ],
    "image": "/images/anatomia/abduccion-cadera-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de abducción de cadera de pie con banda por encima de las rodillas: piernas juntas y una pierna separada lateralmente, glúteo medio destacado en rojo."
    }
  },
  {
    "id": "ex-08",
    "name": "Flexiones",
    "muscleGroup": "Pecho",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Pectoral mayor",
      "Tríceps"
    ],
    "description": "Un clásico para fortalecer el tren superior con tu propio peso.",
    "instructions": [
      "Apoya las manos bajo los hombros y alinea el cuerpo.",
      "Flexiona los codos acercando el pecho al suelo.",
      "Empuja para volver; apoya las rodillas si necesitas una variante más sencilla."
    ],
    "image": "/images/anatomia/flexiones-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de flexiones: plancha con brazos extendidos y posición de descenso, con pecho y tríceps resaltados en rojo."
    }
  },
  {
    "id": "ex-09",
    "name": "Press de banca",
    "muscleGroup": "Pecho",
    "difficulty": "Intermedio",
    "equipment": "Barra",
    "primaryMuscles": [
      "Pectoral mayor",
      "Tríceps"
    ],
    "description": "Empuje horizontal con barra sobre un banco estable.",
    "instructions": [
      "Usa un banco estable, soportes de seguridad y ayuda competente; apoya los pies en el suelo.",
      "Baja la barra hacia el pecho con control y ayuda de un observador.",
      "Empuja hacia arriba manteniendo los hombros estables."
    ],
    "image": "/images/anatomia/press-banca-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración orientativa de press de banca con barra, con pectorales y tríceps en rojo. No muestra soportes de seguridad ni observador.",
      "note": "El dibujo omite los soportes de seguridad y al observador. No muestra un montaje completo."
    },
    "additionalEquipment": [
      "Banco",
      "Soportes de seguridad"
    ]
  },
  {
    "id": "ex-10",
    "name": "Aperturas con mancuernas",
    "muscleGroup": "Pecho",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Pectoral mayor"
    ],
    "description": "Trabaja el pecho con un recorrido cómodo y controlado.",
    "instructions": [
      "Túmbate en un banco estable con las pesas sobre el pecho.",
      "Abre los brazos con los codos ligeramente flexionados.",
      "Junta las pesas de nuevo sin golpear entre sí."
    ],
    "image": "/images/anatomia/aperturas-mancuernas-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de aperturas con mancuernas en banco inclinado: pesas sobre el pecho y brazos abiertos con codos ligeramente flexionados, pectorales en rojo.",
      "note": "La imagen muestra un banco inclinado. Anota la inclinación utilizada al comparar registros."
    },
    "additionalEquipment": [
      "Banco"
    ]
  },
  {
    "id": "ex-11",
    "name": "Remo con mancuerna",
    "muscleGroup": "Espalda",
    "difficulty": "Principiante",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Dorsal ancho",
      "Romboides"
    ],
    "description": "Un tirón unilateral para fortalecer la espalda.",
    "instructions": [
      "Apoya una mano en un banco estable y mantén la espalda estable.",
      "Lleva la mancuerna hacia la cadera con el codo cerca del cuerpo.",
      "Extiende el brazo lentamente hasta volver a la posición inicial.",
      "Un tirón y regreso cuenta como una repetición del brazo que mueve la mancuerna. Elige el conteo por lado al registrar."
    ],
    "image": "/images/anatomia/remo-mancuerna-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de remo con mancuerna con apoyo en banco: brazo extendido y peso hacia la cadera, con dorsal ancho y romboides destacados en rojo."
    },
    "additionalEquipment": [
      "Banco"
    ]
  },
  {
    "id": "ex-12",
    "name": "Dominadas",
    "muscleGroup": "Espalda",
    "difficulty": "Avanzado",
    "equipment": "Barra fija",
    "primaryMuscles": [
      "Dorsal ancho",
      "Bíceps"
    ],
    "description": "Eleva tu cuerpo con un tirón vertical en barra fija, no una barra de pesas.",
    "instructions": [
      "Sujeta una barra fija y estable con las palmas hacia delante.",
      "Tira del cuerpo hacia arriba sin balancearte.",
      "Desciende con control hasta extender los brazos."
    ],
    "image": "/images/anatomia/dominadas-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de dominadas: suspensión con brazos extendidos y posición elevada con barbilla sobre la barra, dorsal ancho y bíceps destacados en rojo."
    }
  },
  {
    "id": "ex-13",
    "name": "Jalón al pecho",
    "muscleGroup": "Espalda",
    "difficulty": "Principiante",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Dorsal ancho"
    ],
    "description": "Una opción de tirón vertical con resistencia ajustable.",
    "instructions": [
      "Ajusta el asiento y fija las piernas bajo los apoyos.",
      "Acerca la barra por delante hacia la parte alta del pecho, sin balancear el tronco.",
      "Devuelve la barra lentamente sin soltar la tensión."
    ],
    "image": "/images/anatomia/jalon-pecho-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de jalón al pecho en máquina: brazos elevados y barra hacia la parte superior del pecho, dorsal ancho destacado en rojo."
    }
  },
  {
    "id": "ex-14",
    "name": "Curl de bíceps",
    "muscleGroup": "Brazos",
    "difficulty": "Principiante",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Bíceps"
    ],
    "description": "Flexión simultánea de ambos codos con mancuernas, como muestra la ilustración.",
    "instructions": [
      "Sostén las pesas a los lados con las palmas hacia delante.",
      "Flexiona los codos sin balancear el cuerpo.",
      "Baja ambas pesas lentamente. Una subida y bajada de ambos brazos a la vez cuenta como una repetición de esta variante."
    ],
    "image": "/images/anatomia/curl-biceps-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de curl de bíceps con mancuernas: brazos extendidos y codos flexionados, bíceps destacados en rojo."
    }
  },
  {
    "id": "ex-15",
    "name": "Extensión de tríceps",
    "muscleGroup": "Brazos",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Tríceps"
    ],
    "description": "Fortalece la parte posterior de los brazos.",
    "instructions": [
      "Sujeta una mancuerna con ambas manos sobre la cabeza.",
      "Flexiona los codos llevando la pesa detrás de la cabeza.",
      "Extiende los brazos sin arquear la espalda."
    ],
    "image": "/images/anatomia/extension-triceps-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de extensión de tríceps sobre la cabeza: brazos extendidos y peso detrás de la cabeza con los codos flexionados, tríceps destacados en rojo."
    }
  },
  {
    "id": "ex-16",
    "name": "Press de hombros",
    "muscleGroup": "Hombros",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Deltoides",
      "Tríceps"
    ],
    "description": "Empuje vertical con mancuernas en la variante de pie mostrada en la ilustración.",
    "instructions": [
      "Coloca las pesas a la altura de los hombros.",
      "Empuja hacia arriba manteniendo el abdomen activo.",
      "Desciende de forma controlada."
    ],
    "image": "/images/anatomia/press-hombros-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de press de hombros con mancuernas: pesas a la altura de los hombros y brazos elevados, deltoides y tríceps destacados en rojo."
    }
  },
  {
    "id": "ex-17",
    "name": "Elevaciones laterales",
    "muscleGroup": "Hombros",
    "difficulty": "Principiante",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Deltoides lateral"
    ],
    "description": "Trabaja los hombros con una carga ligera.",
    "instructions": [
      "Sostén las pesas junto al cuerpo con los codos suaves.",
      "Eleva los brazos hacia los lados hasta la altura de los hombros.",
      "Baja lentamente sin encoger los hombros."
    ],
    "image": "/images/anatomia/elevaciones-laterales-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de elevaciones laterales con mancuernas: brazos junto al cuerpo y elevados a los lados hasta los hombros, deltoides laterales destacados en rojo."
    }
  },
  {
    "id": "ex-18",
    "name": "Plancha",
    "muscleGroup": "Core",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Recto abdominal",
      "Transverso abdominal"
    ],
    "description": "Posición isométrica: registra la duración de cada serie en segundos.",
    "instructions": [
      "Apoya los antebrazos con los codos bajo los hombros.",
      "Extiende las piernas y mantén el cuerpo alineado.",
      "Respira de forma continua sin dejar caer la cadera."
    ],
    "image": "/images/anatomia/plancha-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de plancha sobre antebrazos desde dos ángulos, con el cuerpo alineado y la musculatura abdominal destacada en rojo."
    }
  },
  {
    "id": "ex-19",
    "name": "Dead bug",
    "muscleGroup": "Core",
    "difficulty": "Principiante",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Transverso abdominal"
    ],
    "description": "Practica el control del tronco moviendo extremidades opuestas.",
    "instructions": [
      "Túmbate boca arriba con brazos elevados y rodillas a 90 grados.",
      "Extiende un brazo y la pierna contraria solo hasta donde puedas mantener el tronco estable, sin arquear la zona lumbar.",
      "Vuelve al centro con control antes de alternar los lados.",
      "Una extensión y regreso de brazo y pierna opuestos cuenta como una repetición, no dos. Anota si identificas el lado por el brazo o por la pierna."
    ],
    "image": "/images/anatomia/dead-bug-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de dead bug: tumbada con brazos elevados y piernas a noventa grados, y extensión de brazo y pierna opuestos, abdomen destacado en rojo."
    }
  },
  {
    "id": "ex-20",
    "name": "Plancha lateral",
    "muscleGroup": "Core",
    "difficulty": "Intermedio",
    "equipment": "Peso corporal",
    "primaryMuscles": [
      "Oblicuos"
    ],
    "description": "Posición isométrica lateral: registra segundos por serie y anota el lado realizado.",
    "instructions": [
      "Apoya un antebrazo bajo el hombro y coloca los pies de lado.",
      "Eleva la cadera manteniendo el cuerpo alineado.",
      "Mantén la postura respirando. Registra cada lado por separado en segundos y anota cuál hiciste; no se duplican tiempos automáticamente."
    ],
    "image": "/images/anatomia/plancha-lateral-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de plancha lateral desde dos ángulos, con apoyo en antebrazo y pies y la cadera elevada, oblicuos destacados en rojo."
    }
  },
  {
    "id": "ex-21",
    "name": "Sentadilla goblet con mancuerna",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Cuádriceps",
      "Glúteos",
      "Aductores"
    ],
    "description": "Sentadilla con una mancuerna sostenida frente al pecho.",
    "instructions": [
      "Sujeta una mancuerna con ambas manos junto al pecho y apoya los pies de forma estable.",
      "Flexiona caderas y rodillas hasta una profundidad que puedas controlar, manteniendo la carga cerca del tronco.",
      "Vuelve a la postura erguida con control y conserva el apoyo de los pies."
    ],
    "image": "/images/anatomia/sentadilla-goblet-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración anatómica de sentadilla goblet con una mancuerna vertical junto al pecho: de pie y en sentadilla, con cuádriceps, glúteos y aductores resaltados en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-22",
    "name": "Prensa de piernas",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Cuádriceps",
      "Glúteos",
      "Aductores"
    ],
    "description": "Empuje bilateral de la plataforma de una prensa de piernas.",
    "instructions": [
      "Ajusta el asiento y apoya ambos pies en la plataforma con la espalda y la pelvis apoyadas.",
      "Libera la máquina según sus instrucciones y flexiona las piernas dentro de un recorrido controlable.",
      "Empuja la plataforma para extender las piernas sin un bloqueo brusco de las rodillas."
    ],
    "image": "/images/anatomia/prensa-piernas-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de prensa de piernas inclinada: piernas flexionadas y extendidas con los pies sobre la plataforma y la espalda apoyada; cuádriceps y glúteos en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-23",
    "name": "Extensión de rodillas en máquina",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Cuádriceps"
    ],
    "description": "Extensión de ambas rodillas desde el asiento de una máquina específica.",
    "instructions": [
      "Ajusta asiento y rodillo para alinear las rodillas con el eje de la máquina.",
      "Extiende las rodillas de forma controlada manteniendo el tronco apoyado.",
      "Baja el rodillo sin dejar caer la carga."
    ],
    "image": "/images/anatomia/extension-rodillas-maquina-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de extensión de rodillas en máquina: sentada con piernas flexionadas y extendidas contra el rodillo anterior de las espinillas; cuádriceps en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-24",
    "name": "Curl femoral tumbado",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Isquiotibiales"
    ],
    "description": "Flexión de rodillas tumbado boca abajo en una máquina de curl femoral.",
    "instructions": [
      "Ajusta la máquina y coloca el rodillo sobre la parte baja de las piernas, por encima de los talones.",
      "Flexiona ambas rodillas manteniendo la pelvis apoyada.",
      "Extiende las piernas con control para regresar."
    ],
    "image": "/images/anatomia/curl-femoral-tumbado-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de curl femoral tumbado boca abajo: piernas extendidas y talones elevados contra el rodillo posterior de los tobillos; isquiotibiales en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-25",
    "name": "Curl femoral sentado",
    "muscleGroup": "Piernas",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Isquiotibiales"
    ],
    "description": "Flexión de rodillas sentado, con los muslos sujetos en una máquina específica.",
    "instructions": [
      "Ajusta asiento, sujeción de muslos y rodillo de las piernas.",
      "Flexiona ambas rodillas para llevar el rodillo hacia abajo y atrás.",
      "Regresa con control conservando el apoyo del tronco y los muslos."
    ],
    "image": "/images/anatomia/curl-femoral-sentado-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de curl femoral sentado: piernas extendidas y flexionadas hacia abajo con muslos sujetos y rodillo detrás de los tobillos; isquiotibiales en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-26",
    "name": "Remo sentado en polea con agarre estrecho",
    "muscleGroup": "Espalda",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Dorsal ancho",
      "Trapecios",
      "Deltoides posterior"
    ],
    "description": "Tracción horizontal sentada con un agarre estrecho conectado a una polea.",
    "instructions": [
      "Siéntate con los pies apoyados, rodillas ligeramente flexionadas y el agarre sujeto con ambas manos.",
      "Tira del agarre hacia el abdomen manteniendo el tronco estable.",
      "Deja que los brazos se extiendan con control sin soltar la carga."
    ],
    "image": "/images/anatomia/remo-polea-estrecho-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de remo sentado en polea baja con agarre estrecho: brazos extendidos y asa hacia el abdomen, con dorsales, trapecios y deltoides posteriores en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-27",
    "name": "Press de pecho en máquina",
    "muscleGroup": "Pecho",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Pectoral mayor",
      "Deltoides anterior"
    ],
    "description": "Empuje bilateral desde el asiento de una máquina de press de pecho.",
    "instructions": [
      "Ajusta el asiento para situar los agarres a la altura del pecho y apoya la espalda.",
      "Empuja los agarres hacia delante manteniendo el control del tronco.",
      "Vuelve al inicio sin dejar caer la carga."
    ],
    "image": "/images/anatomia/press-pecho-maquina-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de press de pecho en máquina: sentada con las asas cerca del pecho y empujadas hacia delante, espalda apoyada; pectorales y deltoides anteriores en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-28",
    "name": "Elevación lateral en máquina",
    "muscleGroup": "Hombros",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Deltoides lateral"
    ],
    "description": "Elevación lateral de ambos brazos con los apoyos de una máquina específica.",
    "instructions": [
      "Ajusta el asiento y coloca los brazos en los apoyos de la máquina.",
      "Eleva los brazos lateralmente hasta el recorrido que puedas controlar.",
      "Baja lentamente sin rebotes."
    ],
    "image": "/images/anatomia/elevacion-lateral-maquina-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de elevación lateral en máquina: brazos junto al tronco y elevados lateralmente contra almohadillas de codos; deltoides laterales en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-29",
    "name": "Curl martillo con mancuernas",
    "muscleGroup": "Brazos",
    "difficulty": "Intermedio",
    "equipment": "Mancuernas",
    "primaryMuscles": [
      "Bíceps"
    ],
    "description": "Flexión de codos con agarre neutro; esta ficha registra ambos brazos simultáneamente.",
    "instructions": [
      "Sujeta una mancuerna en cada mano con las palmas mirando hacia el cuerpo.",
      "Flexiona ambos codos a la vez, manteniendo los brazos cerca del tronco.",
      "Baja las mancuernas de forma controlada sin girar el agarre.",
      "Una flexión simultánea cuenta una repetición. En esta variante registra como carga externa la suma de las dos mancuernas."
    ],
    "image": "/images/anatomia/curl-martillo-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de curl martillo simultáneo con dos mancuernas: brazos extendidos y codos flexionados con agarre neutro, bíceps y zona externa de los antebrazos en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  },
  {
    "id": "ex-30",
    "name": "Extensión de tríceps en polea con barra",
    "muscleGroup": "Brazos",
    "difficulty": "Intermedio",
    "equipment": "Máquina",
    "primaryMuscles": [
      "Tríceps"
    ],
    "description": "Extensión de ambos codos con una barra conectada a una polea alta.",
    "instructions": [
      "Sujeta la barra de la polea alta y sitúa los brazos cerca del tronco.",
      "Extiende ambos codos para empujar la barra hacia abajo sin balancear el cuerpo.",
      "Permite que los codos se flexionen con control para volver."
    ],
    "image": "/images/anatomia/triceps-polea-barra-v1.png",
    "illustration": {
      "kind": "anatomical",
      "alt": "Ilustración de extensión de tríceps en polea alta con barra recta: codos flexionados y extendidos junto al tronco, con tríceps resaltados en rojo.",
      "responsiveWidths": [
        160,
        480,
        960
      ]
    }
  }
];
