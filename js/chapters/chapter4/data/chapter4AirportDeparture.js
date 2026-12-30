const chapter4AirportDeparture = {

    // =====================================
    // INFORMACIÓN DEL VUELO
    // =====================================

    flight: {

        number: "ER2027",

        destination: "Asturias",

        time: "16:30",

        gateId: "gateA2",

        gateName: "A2",

        status: "A TIEMPO"
    },

    // =====================================
    // PANEL DE VUELOS
    // =====================================

    airportName: "AEROPUERTO · ITALIA",

    get hint() {
        return `Busca el vuelo ${this.flight.number} con destino ${this.flight.destination}`;
    },

    get flights() {

        return [

            {
                number: "IB321",
                destination: "Madrid",
                time: "15:15",
                gate: "A1",
                status: "EMBARCANDO"
            },
            {
                number: "AF614",
                destination: "París",
                time: "15:40",
                gate: "B2",
                status: "A TIEMPO"
            },
            {
                number: "AZ702",
                destination: "Roma",
                time: "16:05",
                gate: "C1",
                status: "RETRASADO"
            },

            // Vuelo de Amanda.
            {
                number: this.flight.number,

                destination: this.flight.destination,

                time: this.flight.time,

                gate: this.flight.gateName,

                status: this.flight.status
            },

            {
                number: "BA410",
                destination: "Londres",
                time: "16:45",
                gate: "B1",
                status: "A TIEMPO"
            },
            {
                number: "AZ508",
                destination: "Milán",
                time: "17:10",
                gate: "A3",
                status: "A TIEMPO"
            },
            {
                number: "TP415",
                destination: "Lisboa",
                time: "17:25",
                gate: "C2",
                status: "A TIEMPO"
            },
            {
                number: "LH290",
                destination: "Berlín",
                time: "17:50",
                gate: "B3",
                status: "A TIEMPO"
            },
            {
                number: "VY602",
                destination: "Barcelona",
                time: "18:15",
                gate: "C3",
                status: "A TIEMPO"
            },
            {
                number: "SN304",
                destination: "Bruselas",
                time: "18:40",
                gate: "D1",
                status: "A TIEMPO"
            }
        ];
    },

    // =====================================
    // CONVERSACIONES DEL PANEL
    // =====================================

    boardIntro: [
        {
            speaker: "Amanda",

            text: "A ver, tengo que encontrar mi vuelo de vuelta a Asturias."
        },
        {
            speaker: "Amanda",

            text: "Por favor, que no haya ningún cambio de última hora."
        }
    ],

    boardComplete: [
        {
            speaker: "Amanda",

            text: "¡Ahí está! Parece que el vuelo sale a tiempo."
        },
    ],

    boardNotReady: {
        speaker: "Amanda",

        text: "Primero tengo que resolver lo de la cartera y terminar la facturación."
    },

    // =====================================
    // LLEGADA A ASTURIAS
    // =====================================

    arrival: {

        scene: "HomecomingScene",

        player: {
            x: 480,
            y: 445
        }
    },

    // =====================================
    // CONTROL DE SEGURIDAD
    // =====================================

    securityLines: [
        {
            speaker: "Personal de seguridad",
            text: "Il passaporto, per favore."
        },
        {
            speaker: "Amanda",
            text: "Ecco qua.",

            image: {
                src: chapter4WalletIncident.assets.passport,
                alt: "Pasaporte de Amanda"
            }
        },
        {
            speaker: "Personal de seguridad",
            text: "Perfetto. Buon viaggio!"
        },
        {
            speaker: "Amanda",
            text: "¡Listo! Ahora a buscar mi vuelo."
        }
    ],

    // =====================================
    // EMBARQUE
    // =====================================

    boardingLines: [
        {
            speaker: "Personal de embarque",
            text: "Buongiorno! Carta d'imbarco e passaporto, per favore."
        },
        {
            speaker: "Amanda",
            text: "Ecco qua.",

            image: {
                src: chapter4WalletIncident.assets.passport,
                alt: "Pasaporte de Amanda"
            }
        },
        {
            speaker: "Personal de embarque",
            text: "Grazie. Buon Natale!"
        },
        {
            speaker: "Amanda",
            text: "Grazie mille!"
        },
        {
            speaker: "Marcelo",
            text: "Después de varios meses en Italia, toca volver a casa."
        }
    ]
};

// =====================================
// DESPEDIDA DE MIGUEL
// =====================================

// =====================================
// DESPEDIDA DE MIGUEL
// =====================================

function createChapter4MiguelGoodbye(
    decisions = {}
) {

    const lines = [
        {
            speaker: "Miguel",
            text: "Bueno... Parece que ahora sí que te tienes que ir."
        },
        {
            speaker: "Amanda",
            text: "Muchas gracias por acompañarme hasta aquí. Y por todo."
        },
        {
            speaker: "Miguel",
            text: "No hay de qué, mujer."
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
                    speaker: "Miguel",
                    text: "Se me van a hacer un poco largas estas vacaciones."
                },
                {
                    speaker: "Amanda",
                    text: "Bueno, tampoco voy a estar fuera tanto tiempo."
                }
            );

            break;

        case "tease":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "¿Y ahora quién me va a aguantar hasta enero?"
                },
                {
                    speaker: "Amanda",
                    text: "Aprovecha para descansar de mí."
                }
            );

            break;

        default:

            lines.push({
                speaker: "Miguel",
                text: "En nada estamos todos otra vez en Salerno."
            });
    }

    // =====================================
    // PLANES PENDIENTES
    // =====================================

    switch (
        decisions.chapter3_miguel_future_plan
    ) {

        case "dinner":

            lines.push({
                speaker: "Miguel",
                text: "Y cuando vuelvas, tenemos esa cena pendiente."
            });

            break;

        case "trip":

            lines.push({
                speaker: "Miguel",
                text: "No te olvides del viaje que tenemos que organizar en enero."
            });

            break;

        case "movie":

            lines.push({
                speaker: "Miguel",
                text: "A ver si cuando vuelvas conseguimos terminar alguna película."
            });

            break;
    }

    // =====================================
    // DECISIÓN DE DESPEDIDA
    // =====================================

    lines.push(
        {
            speaker: "Miguel",
            text: "Bueno, avísame cuando llegues."
        },
        {
            speaker: "Amanda",
            text: "¿Cómo me despido?",

            decisionId:
                "chapter4_miguel_goodbye_response",

            choices: [
                {
                    id: "affectionate",
                    text: "Te voy a echar de menos.",
                    speaker: "Miguel",
                    response: "Yo también. Nos vemos muy pronto."
                },
                {
                    id: "tease",
                    text: "No te acostumbres a estar sin mí.",
                    speaker: "Miguel",
                    response: "Tranquila, no creo que me dé tiempo."
                },
                {
                    id: "friendly",
                    text: "Cuídate mucho y disfruta de las vacaciones.",
                    speaker: "Miguel",
                    response: "Igualmente. Que pases una buena Navidad."
                }
            ]
        },
        {
            speaker: "Marcelo",
            text: "Vuelves habiéndole dado la vuelta al Contador. Muchos puntos ganados gracias a Miguel."
        },
        {
            speaker: "Amanda",
            text: "Jajajaja. No voy a comentar nada."
        },
        {
            speaker: "Miguel",
            text: "Buen viaje, Amanda."
        },
        {
            speaker: "Amanda",
            text: "Hasta enero."
        }
    );

    return lines;
}