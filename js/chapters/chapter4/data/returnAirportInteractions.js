// =====================================
// INTERACCIONES DEL AEROPUERTO DE VUELTA
// =====================================

const returnAirportTexts = {

    flightBoard: {
        action: "Consultar"
    },

    checkIn: {

        action: "Facturar",

        // Acceso desde el lado inferior
        // de la barrera de facturación.
        x: 220,

        y: 420
    },

    security: {
        action: "Acceder"
    },

    gateA1: {
        action: "Embarcar",

        y: 185
    },

    gateA2: {
        action: "Embarcar",

        y: 185
    },

    gateA3: {
        action: "Embarcar",

        y: 185
    },

    entrance: {
        action: "Examinar"
    }
};

// =====================================
// REUTILIZAR POSICIONES DEL CAPÍTULO 1
// =====================================

const returnAirportInteractions = [

    ...airportInteractions.map(
        ({ lines, speaker, text, ...interaction }) => ({

            ...interaction,

            ...returnAirportTexts[interaction.id],

            hitbox: interaction.hitbox

                ? { ...interaction.hitbox }

                : null
        })
    ),

    // =====================================
    // MIGUEL
    // =====================================

    {
        id: "miguel",

        name: "Miguel",

        x: chapter4AirportJourney.arrival.miguel.x,

        y: chapter4AirportJourney.arrival.miguel.y + 30,

        promptX:
            chapter4AirportJourney.arrival.miguel.x,

        promptY:
            chapter4AirportJourney.arrival.miguel.y - 50,

        hitbox: {

            x: chapter4AirportJourney.arrival.miguel.x,

            y: chapter4AirportJourney.arrival.miguel.y,

            width: 60,

            height: 85
        },

        action: "Hablar"
    }
];