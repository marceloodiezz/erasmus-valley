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
            text: "Sí. Por fin estoy oficialmente de vacaciones."
        },
        {
            speaker: "Deva",
            text: "Parece mentira que ya estemos en Navidad."
        },
        {
            speaker: "Pablo",
            text: "Si hace nada estábamos intentando sobrevivir a las primeras clases."
        },
        {
            speaker: "Amanda",
            text: "Y ahora casi me da pena marcharme."
        },
        {
            speaker: "Marcelo",
            text: "Quién lo iba a decir cuando llegaste a Salerno sin saber ni qué autobús coger."
        }
    ];

    // =====================================
    // RECUERDOS DE LOS VIAJES
    // =====================================

    const completedTrips = Array.isArray(
        decisions.chapter3_completed_trips
    )
        ? decisions.chapter3_completed_trips
        : [];

    const destinations = completedTrips

        .map(id => TripManager.getDestination(id)?.name)

        .filter(Boolean);

    if (destinations.length > 0) {

        lines.push(
            {
                speaker: "Deva",
                text: "Y todos los viajes que hemos hecho..."
            },
            {
                speaker: "Marcelo",
                text: `Destinos visitados: ${destinations.join(", ")}.`
            },
            {
                speaker: "Amanda",
                text: "Y todavía nos quedan un montón de sitios pendientes."
            }
        );
    }

    // =====================================
    // RECUERDOS DE LA COSTA AMALFITANA
    // =====================================

    if (completedTrips.includes("amalfi")) {

        const budget =
            decisions.chapter3_amalfi_budget;

        const returnResult =
            decisions.chapter3_amalfi_return_result;

        // Picnic con comida de Asturias.
        if (budget?.choices?.food === "picnic") {

            lines.push(
                {
                    speaker: "Pablo",
                    text: "Por cierto, en el próximo viaje tienes que volver a traer comida de Asturias."
                },
                {
                    speaker: "Amanda",
                    text: "¿Veis? Esos cinco kilos de la maleta sí que eran necesarios."
                }
            );
        }

        // Recuerdo comprado durante el viaje.
        if (budget?.choices?.extra === "souvenir") {

            lines.push(
                {
                    speaker: "Amanda",
                    text: "Tengo que acordarme de meter en la maleta el recuerdo que compré en Amalfi."
                },
                {
                    speaker: "Lara",
                    text: "Conociéndote, seguro que vuelves con otros cinco."
                }
            );
        }

        // Regreso a Salerno.
        switch (returnResult?.mode) {

            case "bus":

                lines.push(
                    {
                        speaker: "Pablo",
                        text: "Eso sí, para el próximo viaje intentamos no ir tan justos de tiempo."
                    },
                    {
                        speaker: "Amanda",
                        text: "¡Pero llegamos al autobús!"
                    }
                );

                break;

            case "alternative":

                lines.push(
                    {
                        speaker: "Deva",
                        text: "En el próximo viaje podríamos intentar no perder el autobús de vuelta."
                    },
                    {
                        speaker: "Amanda",
                        text: "Bueno, al final conseguimos volver."
                    }
                );

                break;

            case "borrowed":

                lines.push(
                    {
                        speaker: "Pablo",
                        text: "¿Y aquel Bizum del viaje a Amalfi?"
                    },
                    {
                        speaker: "Amanda",
                        text: "¿No podemos dejar los asuntos económicos para después de Navidad?"
                    }
                );

                break;
        }
    }

    // =====================================
    // DESPEDIDA DEL GRUPO
    // =====================================

    lines.push(
        {
            speaker: "Lara",
            text: "Bueno, disfruta mucho de tu gente y de las vacaciones."
        },
        {
            speaker: "Deva",
            text: "¡Y vuelve con ganas de seguir haciendo viajes!"
        },
        {
            speaker: "Pablo",
            text: "En enero empezamos a organizar el siguiente."
        },
        {
            speaker: "Amanda",
            text: "Trato hecho. Os voy a echar de menos."
        },
        {
            speaker: "Miguel",
            text: "Bueno, de mí todavía no te despidas."
        },
        {
            speaker: "Amanda",
            text: "¿Ah, no?"
        },
        {
            speaker: "Miguel",
            text: "Claro que no. Te acompaño al aeropuerto."
        },
        {
            speaker: "Amanda",
            text: "¿En serio?"
        },
        {
            speaker: "Miguel",
            text: "Claro. Tú prepara la maleta y avísame cuando estés lista."
        },
        {
            speaker: "Marcelo",
            text: "Qué servicial es este chico."
        },
        {
            speaker: "Amanda",
            text: "Marcelo..."
        },
        {
            speaker: "Lara",
            text: "¡Feliz Navidad, Amanda! Nos vemos en enero."
        },
        {
            speaker: "Amanda",
            text: "¡Feliz Navidad a todos!"
        },
        {
            speaker: "Marcelo",
            text: "Ahora sí. Toca regresar al apartamento y preparar la maleta."
        }
    );

    return lines;
}