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
            speaker: "Marcelo",

            text: "Busca el vuelo ER2027 en el panel de salidas."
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
        {
            speaker: "Marcelo",

            text: "Pues ahora solo queda encontrar la puerta correcta."
        }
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
            speaker: "Marcelo",
            text: "Después de todo lo ocurrido, Amanda llega finalmente al control de seguridad."
        },
        {
            speaker: "Amanda",
            text: "Por favor, que no haya ningún problema más."
        },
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
            speaker: "Marcelo",
            text: "Sorprendentemente, Amanda ha conseguido pasar el control de seguridad sin protagonizar otro incidente."
        },
        {
            speaker: "Amanda",
            text: "No sabes cuánto agradezco tener este pasaporte."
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
            text: "Aquí tienes.",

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
            text: "Después de varios meses en Italia, ha llegado el momento de volver a Asturias."
        },
        {
            speaker: "Marcelo",
            text: "Amanda vuelve con nuevos amigos, muchas historias que contar y alguna que otra que será mejor no contar."
        },
        {
            speaker: "Amanda",
            text: "Sobre todo lo de la cartera."
        },
        {
            speaker: "Marcelo",
            text: "Y así termina la primera parte de su aventura Erasmus."
        }
    ]
};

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
            text: "Sí. Después de todo el espectáculo de la cartera, por fin."
        },
        {
            speaker: "Miguel",
            text: "Al menos tienes una buena historia para contar."
        },
        {
            speaker: "Amanda",
            text: "Una historia que no va a salir de este aeropuerto."
        },
        {
            speaker: "Miguel",
            text: "Prometido."
        },
        {
            speaker: "Amanda",
            text: "Muchas gracias por acompañarme hasta aquí. Y por ayudarme con todo."
        }
    ];

    // =====================================
    // RESULTADO DEL INCIDENTE
    // =====================================

    if (
        decisions.chapter4_wallet_result?.mode ===
        "assisted"
    ) {

        lines.push(
            {
                speaker: "Miguel",
                text: "Para eso estamos. Tampoco iba a dejar que perdieras el avión."
            },
            {
                speaker: "Amanda",
                text: "Menos mal que viniste conmigo."
            }
        );
    }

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
                },
                {
                    speaker: "Miguel",
                    text: "Ya, pero no es lo mismo."
                }
            );

            break;

        case "tease":

            lines.push(
                {
                    speaker: "Miguel",
                    text: "Bueno, ¿y ahora quién me va a aguantar hasta enero?"
                },
                {
                    speaker: "Amanda",
                    text: "No sé. Aprovecha para descansar de mí."
                },
                {
                    speaker: "Miguel",
                    text: "Tampoco hace falta exagerar."
                }
            );

            break;

        default:

            lines.push(
                {
                    speaker: "Miguel",
                    text: "Ya verás como pasan rápido las vacaciones."
                },
                {
                    speaker: "Amanda",
                    text: "Sí. En nada estamos otra vez en Salerno."
                }
            );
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
                text: "No te olvides de que tenemos un viaje que organizar en enero."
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
            text: "Y pensar que Amanda empezó este Erasmus sin imaginar todo lo que iba a pasar."
        },
        {
            speaker: "Marcelo",
            text: "El Contador ha dado completamente la vuelta. Miguel termina el año con una cantidad considerable de puntos a su favor."
        },
        {
            speaker: "Amanda",
            text: "Bueno, tampoco hace falta llevar la cuenta de todo."
        },
        {
            speaker: "Marcelo",
            text: "Eso es discutible."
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