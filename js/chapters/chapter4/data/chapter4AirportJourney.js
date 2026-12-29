const chapter4AirportJourney = {

    // =====================================
    // ACOMPAÑAMIENTO POR SALERNO
    // =====================================

    escort: {

        speed: 110,

        // Distancia máxima antes de esperar a Amanda.
        maxDistance: 135,

        // Distancia para iniciar la conversación final.
        arrivalDistance: 32,

        // Recorrido hasta la parada.
        points: [
            { x: 590, y: 232 },
            { x: 470, y: 232 },
            { x: 470, y: 405 },
            { x: 630, y: 405 },
            { x: 630, y: 425 }
        ]
    },

    // =====================================
    // LLEGADA AL AEROPUERTO
    // =====================================

    arrival: {

        scene: "ReturnAirportScene",

        player: {
            x: 480,
            y: 470
        },

        miguel: {
            x: 550,
            y: 410
        }
    },

    // =====================================
    // FINAL DEL RECORRIDO
    // =====================================

    departureLines: [
        {
            speaker: "Miguel",
            text: "Bueno, ¿lista para volver a Asturias?"
        },
        {
            speaker: "Amanda",
            text: "Supongo que sí."
        },
        {
            speaker: "Miguel",
            text: "Venga, que todavía nos queda un rato juntos."
        },
        {
            speaker: "Marcelo",
            text: "Amanda y Miguel emprenden el viaje hacia el aeropuerto."
        }
    ]
};

// =====================================
// CONVERSACIÓN ANTES DEL VIAJE
// =====================================

function createChapter4AirportJourneyDialogue(
    decisions = {}
) {

    const lines = [
        {
            speaker: "Miguel",
            text: "¡Hombre! ¿Ya tienes todo preparado?"
        },
        {
            speaker: "Amanda",
            text: "Sí. Me ha costado, pero he conseguido cerrar la maleta."
        },
        {
            speaker: "Miguel",
            text: "¿Seguro que no te olvidas de nada?"
        },
        {
            speaker: "Amanda",
            text: "Creo que no. Tengo todo controlado."
        },
        {
            speaker: "Marcelo",
            text: "La confianza de Amanda siempre ha sido admirable."
        },
        {
            speaker: "Amanda",
            text: "No empieces."
        }
    ];

    // =====================================
    // RECORDAR LA CONVERSACIÓN DE AMALFI
    // =====================================

    switch (
        decisions.chapter3_miguel_mirador_response
    ) {

        case "flirt":

            lines.push(
                {
                    speaker: "Amanda",
                    text: "Gracias por acompañarme. Así se hace un poco menos aburrido el viaje."
                },
                {
                    speaker: "Miguel",
                    text: "¿Solo un poco?"
                },
                {
                    speaker: "Amanda",
                    text: "Bueno, bastante."
                }
            );

            break;

        case "tease":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "Menos mal que tienes quién te acompañe."
                },
                {
                    speaker: "Amanda",
                    text: "Tampoco te vengas arriba."
                },
                {
                    speaker: "Miguel",
                    text: "Qué mala eres."
                }
            );

            break;

        default:

            lines.push(
                {
                    speaker: "Amanda",
                    text: "Muchas gracias por acompañarme hasta el aeropuerto."
                },
                {
                    speaker: "Miguel",
                    text: "No hay de qué, mujer."
                }
            );
    }

    // =====================================
    // RECORDAR LOS PLANES PENDIENTES
    // =====================================

    switch (decisions.chapter3_miguel_future_plan) {

        case "dinner":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "Que sepas que todavía tenemos una cena pendiente."
                },
                {
                    speaker: "Amanda",
                    text: "Para cuando vuelva."
                }
            );

            break;

        case "trip":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "En enero tendremos que organizar ese viaje pendiente."
                },
                {
                    speaker: "Amanda",
                    text: "Eso seguro."
                }
            );

            break;

        case "movie":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "Nos queda alguna película pendiente, ¿no?"
                },
                {
                    speaker: "Amanda",
                    text: "Unas cuantas."
                },
                {
                    speaker: "Marcelo",
                    text: "A ver si la próxima consiguen verla entera."
                }
            );

            break;
    }

    lines.push(
        {
            speaker: "Miguel",
            text: "Venga, vamos tirando."
        },
        {
            speaker: "Amanda",
            text: "Vamos."
        }
    );

    return lines;
}