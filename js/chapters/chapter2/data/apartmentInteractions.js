const apartmentInteractions = [
    {
        id: "bed",
        name: "Cama",
        x: 154, y: 215,
        promptX: 154, promptY: 105,
        hitbox: {
            x: 154,
            y: 164,
            width: 154,
            height: 108
        },
        action: "Examinar",
        speaker: "Amanda",
        text: "Mi nueva cama. Creo que vamos a pasar mucho tiempo juntas, con o sin compañía."
    },
    {
        id: "desk",
        name: "Portátil",
        x: 394, y: 195,
        promptX: 394, promptY: 105,
        hitbox: {
            x: 394,
            y: 149,
            width: 151,
            height: 77
        },
        action: "Consultar horario",
        lines: [
            {
                speaker: "Marcelo",
                text: "Amanda abre el portátil para consultar su horario."
            },
            {
                speaker: "Amanda",
                text: "A ver... Física. Hoy es mi primera clase."
            },
            {
                speaker: "Amanda",
                text: "Ahora solo me falta averiguar cómo llegar a la universidad."
            },
            {
                speaker: "Marcelo",
                text: "Pequeños detalles sin importancia."
            }
        ]
    },
    {
        id: "suitcase",
        name: "Maleta",
        x: 116, y: 470,
        promptX: 116, promptY: 430,
        hitbox: {
            x: 116,
            y: 470,
            width: 71,
            height: 61
        },
        action: "Examinar",
        speaker: "Marcelo",
        text: "La famosa maleta que consiguió sobrevivir al aeropuerto."
    },
    {
        id: "fridge",
        name: "Nevera",
        x: 545, y: 210,
        promptX: 535, promptY: 95,
        hitbox: {
            x: 537,
            y: 160,
            width: 56,
            height: 130
        },
        action: "Examinar",
        speaker: "Amanda",
        text: "Tengo que hacer la compra. No puedo sobrevivir a base de pasta... ¿o sí?"
    },
    {
        id: "sofa",
        name: "Sofá",
        x: 608, y: 395,
        promptX: 608, promptY: 310,
        hitbox: {
            x: 608,
            y: 360,
            width: 168,
            height: 76
        },
        action: "Examinar",
        speaker: "Marcelo",
        text: "El lugar perfecto para descansar después de un duro día de Erasmus."
    },
    {
        id: "television",
        name: "Televisión",
        x: 855, y: 407,
        promptX: 875, promptY: 330,
        hitbox: {
            x: 877,
            y: 407,
            width: 45,
            height: 135
        },
        action: "Examinar",
        speaker: "Amanda",
        text: "A ver si conseguimos ver alguna peli y actualizar el Letterboxd."
    },
    {
        id: "lara",
        name: "Lara",
        x: 802, y: 370,
        promptX: 802, promptY: 290,
        hitbox: {
            x: 802,
            y: 340,
            width: 64,
            height: 85
        },
        action: "Hablar",
        lines: [
            {
                speaker: "Lara",
                text: "¿Lista para tu primer día?"
            },
            {
                speaker: "Amanda",
                text: "Sí, bueno... Si consigo llegar a la facultad."
            },
            {
                speaker: "Lara",
                text: "Tienes que coger el autobús. Luego creo que ya está señalizado."
            },
            {
                speaker: "Amanda",
                text: "¿Crees?"
            },
            {
                speaker: "Lara",
                text: "Bueno, si llegas a Nápoles es que te has pasado."
            },
            {
                speaker: "Lara",
                text: "¿Qué tal llevas lo de volver a tener clases de Física?",

                decisionId: "chapter2_class_attitude",

                choices: [
                    {
                        id: "confident",
                        text: "Estoy preparadísima.",
                        speaker: "Lara",
                        response: "Esa es la actitud. A ver cuánto te dura."
                    },
                    {
                        id: "nervous",
                        text: "No voy a entender absolutamente nada.",
                        speaker: "Lara",
                        response: "Tú sonríe y asiente. Seguro que funciona."
                    },
                    {
                        id: "erasmus",
                        text: "He venido de Erasmus, no a estudiar.",
                        speaker: "Lara",
                        response: "Bueno, al menos tienes claras tus prioridades."
                    }
                ]
            },
            {
                speaker: "Lara",
                text: "¡Mucha suerte! Luego me cuentas qué tal."
            }
        ]
    },
    {
        id: "exit",
        name: "Puerta",
        x: 807, y: 520,
        promptX: 807, promptY: 505,
        hitbox: {
            x: 807,
            y: 550,
            width: 98,
            height: 50
        },
        action: "Salir"
    }
];