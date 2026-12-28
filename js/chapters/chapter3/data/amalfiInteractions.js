// =====================================
// INTRODUCCIÓN DEL VIAJE
// =====================================

const amalfiIntro = {
    lines: [
        {
            speaker: "Marcelo",
            text: "Después de organizar el viaje, Amanda y sus amigos llegan a la Costa Amalfitana."
        },
        {
            speaker: "Amanda",
            text: "Vale, esto sí que es un buen plan."
        },
        {
            speaker: "Marcelo",
            text: "Sol, playa, pizza y absolutamente ninguna intención de estudiar Física."
        },
        {
            speaker: "Amanda",
            text: "Por fin."
        },
        {
            speaker: "Marcelo",
            text: "Antes de empezar a gastar dinero, el grupo tendrá que ponerse de acuerdo sobre qué hacer durante el día."
        }
    ]
};

// =====================================
// INTERACCIONES DEL ESCENARIO
// =====================================

const amalfiInteractions = [
    {
        id: "lara",
        name: "Lara",

        x: 175, y: 385,

        promptX: 175,
        promptY: 305,

        hitbox: {
            x: 175,
            y: 355,
            width: 64,
            height: 85
        },

        action: "Hablar",
        speaker: "Lara",
        text: "¡Qué ganas tenía de un día de playa!"
    },
    {
        id: "deva",
        name: "Deva",

        x: 335, y: 385,

        promptX: 335,
        promptY: 305,

        hitbox: {
            x: 335,
            y: 355,
            width: 64,
            height: 85
        },

        action: "Hablar",
        speaker: "Deva",
        text: "Tenemos que hacernos una foto todos juntos."
    },
    {
        id: "pablo",
        name: "Pablo",

        x: 520, y: 385,

        promptX: 520,
        promptY: 305,

        hitbox: {
            x: 520,
            y: 355,
            width: 64,
            height: 85
        },

        action: "Hablar",
        speaker: "Pablo",
        text: "Luego tenemos que buscar algún sitio para comer."
    },
    {
        id: "miguel",
        name: "Miguel",

        x: 735, y: 115,

        promptX: 735,
        promptY: 35,

        hitbox: {
            x: 735,
            y: 85,
            width: 64,
            height: 85
        },

        action: "Hablar",
        speaker: "Miguel",
        text: "¡Vaya vistas, eh!"
    },
    {
        id: "pizzeria",
        name: "Pizzería",

        x: 185, y: 172,

        promptX: 185,
        promptY: 80,

        hitbox: {
            x: 185,
            y: 142,
            width: 44,
            height: 66
        },

        action: "Organizar plan",

        speaker: "Amanda",
        text: "Aquí podríamos organizar lo que vamos a hacer durante el día."
    },
    {
        id: "busStop",
        name: "Parada de autobús",

        x: 130, y: 305,

        promptX: 130,
        promptY: 230,

        hitbox: {
            x: 130,
            y: 277,
            width: 156,
            height: 58
        },

        action: "Regresar"
    }
];