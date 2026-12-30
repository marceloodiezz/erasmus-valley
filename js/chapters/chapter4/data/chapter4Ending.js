const chapter4Ending = {

    chapter: 4,

    title: "Operación Navidad",

    // =====================================
    // VIDEOJUEGO COMPLETADO
    // =====================================

    completion: {

        heading: "¡ERASMUS SUPERADO!",

        title: "Operación Navidad",

        description:
            "Cuatro capítulos completados y todavía " +
            "muchas aventuras por vivir. " +
            "¡Feliz Navidad, Amanda!",

        healthLabel: "Salud mental restante",

        button: "Volver al menú"
    }
};

// =====================================
// CONVERSACIÓN CON MIGUEL
// =====================================

function createChapter4HomeMessage(
    decisions = {}
) {

    const lines = [
        {
            speaker: "Amanda (mensaje)",
            text: "¡Ya estoy en casa!"
        },
        {
            speaker: "Miguel (mensaje)",
            text: "¡Bien! ¿Todo bien con el vuelo?"
        },
        {
            speaker: "Amanda (mensaje)",
            text: "Sí, todo bien."
        }
    ];

    // =====================================
    // EL SECRETO DE LA CARTERA
    // =====================================

    if (
        decisions.chapter4_wallet_lost &&
        decisions.chapter4_wallet_secret
    ) {

        lines.push(
            {
                speaker: "Amanda (mensaje)",
                text: "Y mis padres no se han enterado de nada jajajaja."
            },
            {
                speaker: "Miguel (mensaje)",
                text: "Jajajajaja. Perfecto."
            }
        );
    }

    // =====================================
    // RECORDAR LA DESPEDIDA
    // =====================================

    switch (
        decisions.chapter4_miguel_goodbye_response
    ) {

        case "affectionate":

            lines.push(
                {
                    speaker: "Miguel (mensaje)",
                    text: "Disfruta mucho. Ya queda un día menos para vernos."
                },
                {
                    speaker: "Amanda (mensaje)",
                    text: "Eso es."
                }
            );

            break;

        case "tease":

            lines.push(
                {
                    speaker: "Miguel (mensaje)",
                    text: "¿Ya me echas de menos?"
                },
                {
                    speaker: "Amanda (mensaje)",
                    text: "Pero si acabo de llegar."
                }
            );

            break;

        default:

            lines.push({
                speaker: "Miguel (mensaje)",
                text: "Me alegro. Disfruta mucho de las vacaciones."
            });
    }

    lines.push(
        {
            speaker: "Miguel (mensaje)",
            text: "¡Feliz Navidad!"
        },
        {
            speaker: "Amanda (mensaje)",
            text: "¡Feliz Navidad, Miguel!"
        }
    );

    return lines;
}

// =====================================
// RECUERDOS DEL ERASMUS
// =====================================

function createChapter4EndingDialogue(
    saveData = {}
) {

    const decisions = saveData.decisions ?? {};

    const lines = [
        {
            speaker: "Marcelo",
            text: "Y aquí estamos otra vez, en la misma habitación donde empezaba esta historia."
        }
    ];

    // =====================================
    // CAPÍTULO 1 — RUMBO A SALERNO
    // =====================================

    switch (decisions.learning_agreement) {

        case "responsable":

            lines.push({
                speaker: "Marcelo",
                text: "Todo empezó intentando organizar las asignaturas del Learning Agreement."
            });

            break;

        case "improvisar":

            lines.push({
                speaker: "Marcelo",
                text: "Todo empezó preparando el Learning Agreement. Aunque acabaste mirando viajes."
            });

            break;

        default:

            lines.push({
                speaker: "Marcelo",
                text: "Todo empezó con una maleta y un vuelo rumbo a Italia."
            });
    }

    // =====================================
    // CAPÍTULO 2 — PRIMEROS DÍAS
    // =====================================

    lines.push(
        {
            speaker: "Marcelo",
            text: "Al principio no conocías la ciudad y ahora tienes tu propio grupo de amigos en Salerno."
        },
        {
            speaker: "Amanda",
            text: "La verdad es que he tenido mucha suerte."
        }
    );

    // =====================================
    // CAPÍTULO 3 — EUROTRIP
    // =====================================

    const completedTrips = Array.isArray(
        decisions.chapter3_completed_trips
    )
        ? decisions.chapter3_completed_trips
        : [];

    const destinations = completedTrips

        .map(id => {

            const destination =
                TripManager.getDestination(id);

            if (!destination) {
                return null;
            }

            switch (id) {

                case "amalfi":
                    return "la Costa Amalfitana";

                case "dolomites":
                    return "los Dolomitas";

                default:
                    return destination.name;
            }
        })

        .filter(Boolean);

    if (destinations.length > 0) {
        const destinationNames =
            new Intl.ListFormat("es", {

                style: "long",
                type: "conjunction"

            }).format(destinations);

        lines.push(
            {
                speaker: "Marcelo",
                text: `Y también has tenido tiempo de conocer ${destinationNames}.`
            },
            {
                speaker: "Amanda",
                text: "Y todavía me quedan un montón de sitios pendientes."
            }
        );
    }

    // =====================================
    // FINAL DE LA HISTORIA
    // =====================================

    lines.push(
        {
            speaker: "Marcelo",
            text: "Bueno, después de todo esto, parece que te mereces unas vacaciones."
        },
        {
            speaker: "Amanda",
            text: "¡Por fin dices algo sensato!"
        },
        {
            speaker: "Marcelo",
            text: "Disfruta mucho de lo que te queda de Erasmus."
        },
        {
            speaker: "Marcelo",
            text: "El Erasmus no acaba aquí, aunque el juego sí. O puede que tampoco..."
        },
        {
            speaker: "Marcelo",
            text: "¡Feliz Navidad, Amy!"
        }
    );

    return lines;
}