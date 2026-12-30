const chapter4UniversityTexts = {

    noticeBoard: {
        action: "Consultar",

        speaker: "Tablón de anuncios",

        text: "Último día de entregas antes de las vacaciones de Navidad."
    },

    blackboard: {
        action: "Examinar",

        speaker: "Amanda",

        text: "Espero no volver a ver una fórmula hasta enero."
    },

    commonRoomSofa: {
        action: "Examinar",

        speaker: "Marcelo",

        text: "El verdadero templo del descanso universitario."
    },

    professor: {
        action: "Hablar"
    },

    exit: {
        action: "Salir"
    }
};

// =====================================
// INTERACCIONES DE LA UNIVERSIDAD
// =====================================

const chapter4UniversityInteractions =
    universityInteractions

        .filter(interaction =>
            interaction.id !== "deva" &&
            interaction.id !== "pablo"
        )

        .map(({ lines, ...interaction }) => ({
            ...interaction,

            ...chapter4UniversityTexts[
                interaction.id
            ],

            hitbox: interaction.hitbox
                ? { ...interaction.hitbox }
                : null
        }));