const streetInteractions = [
    {
        id: "apartment",
        name: "Piso de Amanda",

        x: 126, y: 200,

        promptX: 126,
        promptY: 120,

        hitbox: {
            x: 126,
            y: 160,
            width: 44,
            height: 66
        },

        action: "Entrar"
    },
    {
        id: "neighbor",
        name: "Vecino",

        x: 540, y: 248,

        promptX: 540,
        promptY: 168,

        hitbox: {
            x: 540,
            y: 218,
            width: 64,
            height: 85
        },

        action: "Hablar",

        lines: [
            {
                speaker: "Amanda",
                text: "Scusi..."
            },
            {
                speaker: "Vecino",
                text: "Buongiorno! Dimmi pure."
            },
            {
                speaker: "Amanda",
                text: "¿Cómo le pregunto para llegar a la universidad?",

                decisionId: "chapter2_neighbor_language",

                choices: [
                    {
                        id: "italian",
                        text: "Scusi, come posso arrivare all'università?",
                        speaker: "Vecino",
                        response: "Ah, l'università! Certo!"
                    },
                    {
                        id: "spanish",
                        text: "Perdona, ¿sabes cómo llegar a la universidad?",
                        speaker: "Vecino",
                        response: "Università? Sì, sì!"
                    }
                ]
            },
            {
                speaker: "Vecino",
                text: "Devi prendere l'autobus per l'università. La fermata è dall'altra parte della strada."
            },
            {
                speaker: "Amanda",
                text: "Grazie mille!"
            }
        ]
    },
    {
        id: "busStop",
        name: "Parada de autobús",

        x: 620, y: 380,

        promptX: 620,
        promptY: 325,

        hitbox: {
            x: 620,
            y: 395,
            width: 140,
            height: 65
        },

        action: "Consultar autobuses",

        lines: [
            {
                speaker: "Marcelo",
                text: "Amanda consulta los destinos de los próximos autobuses."
            },
            {
                speaker: "Amanda",
                text: "A ver, ¿cuál tengo que coger?",

                decisionId: "chapter2_bus_destination",

                choices: [
                    {
                        id: "center",
                        text: "Salerno Centro",
                        speaker: "Amanda",
                        response: "Este va hacia el centro. No es el que necesito."
                    },
                    {
                        id: "university",
                        text: "Università",
                        speaker: "Amanda",
                        response: "¡Este es el mío! Vamos allá."
                    },
                    {
                        id: "station",
                        text: "Stazione Centrale",
                        speaker: "Amanda",
                        response: "Este va hacia la estación de tren. Mejor cojo otro."
                    }
                ]
            }
        ]
    }
];