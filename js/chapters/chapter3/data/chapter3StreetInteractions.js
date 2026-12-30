// =====================================
// PRIMER ENCUENTRO CON MIGUEL
// =====================================

const chapter3MeetingDialogue = [
    {
        speaker: "Lara",
        text: "¡Amanda! Por fin llegas."
    },
    {
        speaker: "Deva",
        text: "Mira, este es Miguel. También está de Erasmus aquí."
    },
    {
        speaker: "Miguel",
        text: "¡Buenas, encantado!"
    },
    {
        speaker: "Amanda",
        text: "¡Igualmente! ¿De dónde eres?"
    },
    {
        speaker: "Miguel",
        text: "De Sevilla. ¿Y tú?"
    },
    {
        speaker: "Amanda",
        text: "De Asturias."
    },
    {
        speaker: "Marcelo",
        text: "Una asturiana y un sevillano. Y si no, siempre queda el amigo asturiano..."
    },
    {
        speaker: "Amanda",
        text: "Déjate de tonterías. A mí, si acaso, me interesa conocer a algún italiano."
    },
    {
        speaker: "Pablo",
        text: "Oye, ¿y si organizamos algún viaje entre todos?"
    },
    {
        speaker: "Miguel",
        text: "Yo me apunto."
    },
    {
        speaker: "Amanda",
        text: "Venga, vamos a mirar destinos."
    }
];

// =====================================
// INTERACCIONES DEL CAPÍTULO 3
// =====================================

const chapter3StreetInteractions = [

    // Reutilizar la entrada del piso y la parada.
    ...streetInteractions
        .filter(interaction =>
            interaction.id === "apartment" ||
            interaction.id === "busStop"
        )
        .map(({ lines, ...interaction }) => interaction),

    // Reutilizar las posiciones de los amigos,
    // pero no sus diálogos del capítulo 2.
    ...streetFriendsInteractions
        .map(({ lines, ...interaction }) => interaction),

    // Miguel.
    {
        id: "miguel",
        name: "Miguel",

        x: 590, y: 250,

        promptX: 590,
        promptY: 170,

        hitbox: {
            x: 590,
            y: 220,
            width: 60,
            height: 85
        },

        action: "Hablar"
    }
];