// =====================================
// PERSONAJES DE LOS DOLOMITAS
// =====================================

const dolomitesFriends = [
    {
        id: "lara",
        name: "Lara",
        x: 546,
        y: 376,
        facing: "left",
        text: "¡Qué bonito es este lago!"
    },
    {
        id: "deva",
        name: "Deva",
        x: 490,
        y: 412,
        facing: "right",
        text: "Tenemos que hacernos unas cuantas fotos."
    },
    {
        id: "pablo",
        name: "Pablo",
        x: 210,
        y: 300,
        facing: "right",
        text: "Espero que no haya que caminar demasiado."
    },
    {
        id: "miguel",
        name: "Miguel",
        x: 480,
        y: 140,
        facing: "down",
        text: "¡Menudas vistas tenemos desde aquí!"
    }
];

// =====================================
// INTERACCIONES DEL ESCENARIO
// =====================================

const dolomitesInteractions = [

    // Personajes.
    ...dolomitesFriends.map(friend => ({
        id: friend.id,

        name: friend.name,

        x: friend.x,
        y: friend.y + 30,

        promptX: friend.x,
        promptY: friend.y - 50,

        hitbox: {
            x: friend.x,
            y: friend.y,
            width: 64,
            height: 85
        },

        action: "Hablar",

        speaker: friend.name,

        text: friend.text
    })),

    // =====================================
    // PANEL DE RUTAS
    // =====================================

    {
        id: "routeBoard",

        name: "Panel de rutas",

        x: 395,
        y: 490,

        promptX: 395,
        promptY: 415,

        hitbox: {
            x: 395,
            y: 450,
            width: 70,
            height: 55
        },

        action: "Consultar",

        speaker: "Amanda",

        text: "Aquí aparecen indicados los lugares de interés de la ruta."
    },

    // =====================================
    // PUENTE
    // =====================================

    {
        id: "bridge",

        name: "Puente de madera",

        x: 340,
        y: 330,

        promptX: 340,
        promptY: 275,

        hitbox: {
            x: 340,
            y: 330,
            width: 135,
            height: 85
        },

        action: "Examinar",

        speaker: "Amanda",

        text: "Un pequeño puente de madera que atraviesa el arroyo."
    },

    // =====================================
    // LAGO
    // =====================================

    {
        id: "lake",

        name: "Lago alpino",

        x: 565,
        y: 420,

        promptX: 690,
        promptY: 320,

        hitbox: {
            x: 735,
            y: 420,
            width: 260,
            height: 175
        },

        action: "Examinar",

        speaker: "Amanda",

        text: "Qué bonito es el color del agua."
    },

    // =====================================
    // MIRADOR
    // =====================================

    {
        id: "viewpoint",

        name: "Mirador",

        x: 480,
        y: 195,

        promptX: 480,
        promptY: 95,

        hitbox: {
            x: 480,
            y: 145,
            width: 150,
            height: 80
        },

        action: "Examinar",

        speaker: "Amanda",

        text: "Desde aquí se ven perfectamente las montañas."
    },

    // =====================================
    // REFUGIO
    // =====================================

    {
        id: "refuge",

        name: "Refugio de montaña",

        x: 835,
        y: 215,

        promptX: 835,
        promptY: 65,

        hitbox: {
            x: 835,
            y: 145,
            width: 145,
            height: 100
        },

        action: "Examinar",

        speaker: "Amanda",

        text: "Un buen sitio para descansar después de la excursión."
    }
];