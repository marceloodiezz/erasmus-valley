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

const streetFriendsDialogue = [
    {
        speaker: "Lara",
        text: "¡Amanda! ¿Qué tal el primer día?"
    },
    {
        speaker: "Amanda",
        text: "He sobrevivido a Física. Ya es bastante."
    },
    {
        speaker: "Deva",
        text: "Bueno, ahora toca desconectar un poco."
    },
    {
        speaker: "Amanda",
        text: "Por cierto, Lara, este es Pablo. Lo hemos conocido en la universidad."
    },
    {
        speaker: "Pablo",
        text: "¡Hola, encantado!"
    },
    {
        speaker: "Lara",
        text: "¡Igualmente!"
    },
    {
        speaker: "Pablo",
        text: "Bueno, ¿qué vamos a tomar?"
    },
    {
        speaker: "Amanda",
        text: "Lo que sea, pero tenemos que celebrar que hemos llegado hasta aquí."
    },
    {
        speaker: "Deva",
        text: "Tenemos que empezar a organizar algún viaje también."
    },
    {
        speaker: "Lara",
        text: "Acabamos de llegar y ya estamos pensando en marcharnos."
    },
    {
        speaker: "Amanda",
        text: "Para eso hemos venido, ¿no?"
    },
    {
        speaker: "Marcelo",
        text: "Entre risas, conversaciones y futuros planes, Amanda empieza a sentirse como en casa."
    }
];

const streetFriendsInteractions = [
    {
        id: "lara",
        name: "Lara",

        x: 410, y: 250,

        promptX: 410,
        promptY: 170,

        hitbox: {
            x: 410,
            y: 220,
            width: 60,
            height: 85
        },

        action: "Hablar",
        lines: streetFriendsDialogue
    },
    {
        id: "deva",
        name: "Deva",

        x: 470, y: 250,

        promptX: 470,
        promptY: 170,

        hitbox: {
            x: 470,
            y: 220,
            width: 60,
            height: 85
        },

        action: "Hablar",
        lines: streetFriendsDialogue
    },
    {
        id: "pablo",
        name: "Pablo",

        x: 530, y: 250,

        promptX: 530,
        promptY: 170,

        hitbox: {
            x: 530,
            y: 220,
            width: 60,
            height: 85
        },

        action: "Hablar",
        lines: streetFriendsDialogue
    }
];