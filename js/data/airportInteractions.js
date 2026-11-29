/*
 * Interacciones — Aeropuerto
 *
 * Coordenadas correspondientes al mapa
 * airport.png de 960 × 576 píxeles.
 */

const airportInteractions = [

    // =====================================
    // PANEL DE VUELOS
    // =====================================

    {
        id: "flightBoard",
        name: "Panel de vuelos",

        x: 290, y: 215,
        promptX: 290, promptY: 105,

        hitbox: {
            x: 290,
            y: 150,
            width: 225,
            height: 102
        },

        action: "Consultar",

        lines: [
            {
                speaker: "Amanda",
                text: "A ver si encuentro mi vuelo..."
            },
            {
                speaker: "Marcelo",
                text: "Destino: Salerno, Italia. Parece que esta vez el Erasmus va en serio."
            },
            {
                speaker: "Amanda",
                text: "Perfecto. Ahora solo tengo que conseguir llegar al avión."
            }
        ]
    },

    // =====================================
    // FACTURACIÓN
    // =====================================

    {
        id: "checkIn",
        name: "Facturación",

        x: 220, y: 375,
        promptX: 220, promptY: 245,

        hitbox: {
            x: 220,
            y: 305,
            width: 300,
            height: 110
        },

        action: "Hablar",

        lines: [
            {
                speaker: "Personal de facturación",
                text: "Buenos días. ¿Destino?"
            },
            {
                speaker: "Amanda",
                text: "Salerno. Me voy de Erasmus."
            },
            {
                speaker: "Personal de facturación",
                text: "Muy bien. Espero que haya conseguido meter todo en una sola maleta."
            },
            {
                speaker: "Marcelo",
                text: "Lo que ha pasado preparando esa maleta es mejor no contarlo."
            }
        ]
    },

    // =====================================
    // CONTROL DE SEGURIDAD
    // =====================================

    {
        id: "security",
        name: "Seguridad",

        x: 655, y: 370,
        promptX: 655, promptY: 240,

        hitbox: {
            x: 655,
            y: 300,
            width: 220,
            height: 100
        },

        action: "Acceder",

        lines: [
            {
                speaker: "Marcelo",
                text: "Ha llegado el momento de superar el control de seguridad."
            },
            {
                speaker: "Amanda",
                text: "Por favor, que no me hagan abrir la maleta otra vez..."
            },
            {
                speaker: "Marcelo",
                text: "Tendrás que colocar tus pertenencias en las bandejas. ¿Qué podría salir mal?"
            }
        ]
    },

    // =====================================
    // PUERTAS DE EMBARQUE
    // =====================================

    {
        id: "gateA1",
        name: "Puerta A1",

        x: 580, y: 135,
        promptX: 580, promptY: 55,

        hitbox: {
            x: 580,
            y: 80,
            width: 70,
            height: 90
        },

        action: "Examinar",

        speaker: "Marcelo",
        text: "Puerta A1. Antes de embarcar, tendrás que superar el control de seguridad."
    },

    {
        id: "gateA2",
        name: "Puerta A2",

        x: 710, y: 135,
        promptX: 710, promptY: 55,

        hitbox: {
            x: 710,
            y: 80,
            width: 70,
            height: 90
        },

        action: "Examinar",

        speaker: "Marcelo",
        text: "Puerta A2. No parece buena idea intentar embarcar sin pasar por seguridad."
    },

    {
        id: "gateA3",
        name: "Puerta A3",

        x: 840, y: 135,
        promptX: 840, promptY: 55,

        hitbox: {
            x: 840,
            y: 80,
            width: 70,
            height: 90
        },

        action: "Examinar",

        speaker: "Marcelo",
        text: "Puerta A3. Primero el control de seguridad, después el embarque."
    },

    // =====================================
    // ENTRADA DEL AEROPUERTO
    // =====================================

    {
        id: "entrance",
        name: "Entrada",

        x: 480, y: 520,
        promptX: 480, promptY: 490,

        hitbox: {
            x: 480,
            y: 550,
            width: 95,
            height: 45
        },

        action: "Examinar",

        speaker: "Amanda",
        text: "Ya estoy en el aeropuerto. Creo que todavía no me hago a la idea de que me voy a Italia."
    }
];