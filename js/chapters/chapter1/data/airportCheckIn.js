const airportCheckInData = {

    // =====================================
    // INFORMACIÓN DEL VUELO
    // =====================================

    flight: {
        passenger: "Amanda",
        origin: "Asturias",
        destination: "Salerno",
        airline: "Erasmus Airlines",
        flightNumber: "ER2026",
        baggageLimit: 20
    },

    // =====================================
    // INTRODUCCIÓN
    // =====================================

    intro: [
        {
            speaker: "Trabajadora",
            text: "Buenos días. ¿A dónde viajas?"
        },
        {
            speaker: "Amanda",
            text: "A Salerno, en Italia. Me voy de Erasmus."
        },
        {
            speaker: "Trabajadora",
            text: "Muy bien. Necesito que me enseñes tu documentación para facturar la maleta."
        },
        {
            speaker: "Amanda",
            text: "Sí, claro. A ver dónde la he metido..."
        }
    ],

    // =====================================
    // DOCUMENTACIÓN
    // =====================================

    question: "¿Qué documento le enseñas a la trabajadora?",

    documents: [
        {
            id: "studentCard",
            name: "Carné universitario",
            description: "Universidad de Oviedo",
            correct: false,
            penalty: 5,

            response: [
                {
                    speaker: "Trabajadora",
                    text: "Esto acredita que eres estudiante, pero necesito un documento de identidad."
                },
                {
                    speaker: "Amanda",
                    text: "Ya, pero tiene mi foto. Algo es algo, ¿no?"
                }
            ]
        },
        {
            id: "catDNI",
            name: "DNI de Nina Canguel Merlin",
            description: "Una gata muy mona, pero poco oficial",
            correct: false,
            penalty: 5,

            response: [
                {
                    speaker: "Trabajadora",
                    text: "Señorita, esto es un 'DNI' de una gata"
                },
                {
                    speaker: "Amanda",
                    text: "Ya, pero mírela. ¿Cómo no voy a llevarme a Nina conmigo?"
                }
            ]
        },
        {
            id: "dni",
            name: "DNI",
            description: "Documento nacional de identidad",
            correct: true,
            penalty: 0,

            response: [
                {
                    speaker: "Trabajadora",
                    text: "Perfecto, Amanda. Ahora vamos a comprobar tu equipaje."
                },
                {
                    speaker: "Amanda",
                    text: "Menos mal. Por un momento pensé que lo había perdido."
                }
            ]
        },
        {
            id: "learningAgreement",
            name: "Learning Agreement",
            description: "El documento que tanto costó conseguir",
            correct: false,
            penalty: 5,

            response: [
                {
                    speaker: "Trabajadora",
                    text: "Esto es un acuerdo académico, no un documento de identidad."
                },
                {
                    speaker: "Amanda",
                    text: "Con lo que me costó aprobarlo, pensé que serviría para algo más."
                }
            ]
        }
    ],

    // =====================================
    // COMPROBACIÓN DEL EQUIPAJE
    // =====================================

    baggage: {
        intro: [
            {
                speaker: "Trabajadora",
                text: "Vamos a pesar la maleta. El límite es de 20 kilos."
            },
            {
                speaker: "Amanda",
                text: "Como se pase de peso, me quedo aquí."
            }
        ],

        accepted: [
            {
                speaker: "Trabajadora",
                text: "Todo correcto. Tu maleta está dentro del límite permitido."
            },
            {
                speaker: "Amanda",
                text: "No sé cómo lo he conseguido, pero no voy a hacer preguntas."
            }
        ]
    },

    // =====================================
    // TARJETA DE EMBARQUE
    // =====================================

    completion: [
        {
            speaker: "Trabajadora",
            text: "Aquí tienes tu tarjeta de embarque. Ya puedes dirigirte al control de seguridad."
        },
        {
            speaker: "Amanda",
            text: "Perfecto. Una cosa menos de la que preocuparme."
        },
        {
            speaker: "Marcelo",
            text: "Amanda ha conseguido facturar sin perder la maleta. De momento, todo un éxito."
        }
    ],

    // =====================================
    // INTERACCIONES POSTERIORES
    // =====================================

    alreadyCompleted: {
        speaker: "Trabajadora",
        text: "Tu maleta ya está facturada. Puedes continuar hacia el control de seguridad."
    }
};