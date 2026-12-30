// =====================================
// DESPEDIDA DE LOS AMIGOS
// =====================================

function createChapter4FriendsGoodbye(saveData) {

    const decisions = saveData?.decisions ?? {};

    const lines = [
        {
            speaker: "Lara",
            text: "¡Amanda! ¿Ya has terminado todo?"
        },
        {
            speaker: "Amanda",
            text: "Sí. Por fin estoy de vacaciones."
        },
        {
            speaker: "Deva",
            text: "Parece mentira que ya estemos en Navidad."
        },
        {
            speaker: "Amanda",
            text: "Ahora hasta me da un poco de pena marcharme."
        },
        {
            speaker: "Pablo",
            text: "Anda, que en enero estamos todos aquí otra vez."
        }
    ];

    // =====================================
    // RECUERDOS DEL VIAJE
    // =====================================

    const budget =
        decisions.chapter3_amalfi_budget;

    if (budget?.choices?.food === "picnic") {

        lines.push(
            {
                speaker: "Pablo",
                text: "Y acuérdate de traer más comida de Asturias."
            },
            {
                speaker: "Amanda",
                text: "Jajajaja. Algo os traeré."
            }
        );
    }

    // =====================================
    // DESPEDIDA DEL GRUPO
    // =====================================

    lines.push(
        {
            speaker: "Lara",
            text: "Disfruta mucho de tu gente. ¡Feliz Navidad!"
        },
        {
            speaker: "Deva",
            text: "¡Nos vemos en enero!"
        },
        {
            speaker: "Amanda",
            text: "Os voy a echar de menos."
        },
        {
            speaker: "Miguel",
            text: "Bueno, de mí todavía no te despidas. Te acompaño al aeropuerto."
        },
        {
            speaker: "Amanda",
            text: "¡Anda! Muchas gracias."
        },
        {
            speaker: "Miguel",
            text: "Tú prepara la maleta y avísame cuando estés lista."
        },
        {
            speaker: "Amanda",
            text: "Perfecto. ¡Feliz Navidad a todos!"
        }
    );

    return lines;
}