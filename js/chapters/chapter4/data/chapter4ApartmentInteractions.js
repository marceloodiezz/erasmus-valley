// =====================================
// DIÁLOGOS DEL APARTAMENTO EN NAVIDAD
// =====================================

const chapter4ApartmentTexts = {

    bed: {
        action: "Examinar",

        speaker: "Amanda",

        text: "No voy a echar nada de menos esta cama. Aunque igual sí su compañía."
    },

    desk: {
        action: "Consultar pendientes",

        speaker: "Amanda",

        text: "Todavía tengo unas entregas pendientes en la universidad. Mejor dejarlo todo hecho antes de Navidad."
    },

    suitcase: {
        action: "Preparar maleta",

        speaker: "Amanda",

        text: "Otra vez toca hacer la maleta. A ver si esta vez consigo cerrarla sin sentarme encima."
    },

    fridge: {
        action: "Examinar",

        speaker: "Amanda",

        text: "Tengo que acordarme de no dejar nada que se pueda estropear mientras estoy en Asturias."
    },

    sofa: {
        action: "Examinar",

        speaker: "Marcelo",

        text: "Testigo de conversaciones, películas y alguna que otra tarde poco productiva."
    },

    television: {
        action: "Examinar",

        speaker: "Amanda",

        text: "Todavía me quedan unas cuantas películas pendientes en Letterboxd."
    },

    exit: {
        action: "Salir"
    }
};

// =====================================
// INTERACCIONES DEL CAPÍTULO 4
// =====================================

const chapter4ApartmentInteractions = apartmentInteractions

    // Los amigos estarán en las calles de Salerno.
    .filter(interaction => interaction.id !== "lara")

    // Reutilizar posiciones y zonas de interacción,
    // eliminando los diálogos antiguos.
    .map(({ lines, ...interaction }) => ({
        ...interaction,

        ...chapter4ApartmentTexts[interaction.id],

        hitbox: interaction.hitbox
            ? { ...interaction.hitbox }
            : null
    }));