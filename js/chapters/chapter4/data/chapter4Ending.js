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
            "Cuatro capítulos completados. " +
            "Nuevos amigos, unos cuantos viajes, " +
            "una cartera menos y muchas historias por contar. " +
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
            speaker: "Amanda",

            text: "Tengo que avisar a Miguel de que ya he llegado."
        },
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

            text: "Sí. Por suerte, no ha pasado nada más."
        }
    ];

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

                    text: "Bueno, ahora a disfrutar de las vacaciones. Ya queda un día menos para volver a vernos."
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

                text: "Me alegro. Disfruta mucho de estos días en casa."
            });
    }

    // =====================================
    // EL SECRETO DE LA CARTERA
    // =====================================

    if (
        decisions.chapter4_wallet_lost &&
        decisions.chapter4_wallet_secret
    ) {

        lines.push(
            {
                speaker: "Miguel (mensaje)",

                text: "Por cierto, ¿qué tal lo de la cartera?"
            },
            {
                speaker: "Amanda (mensaje)",

                text: "Mis padres no saben nada."
            },
            {
                speaker: "Miguel (mensaje)",

                text: "Jajajaja. Vale, sigue siendo nuestro secreto."
            },
            {
                speaker: "Amanda (mensaje)",

                text: "Exactamente."
            }
        );
    }

    lines.push(
        {
            speaker: "Miguel (mensaje)",

            text: "¡Feliz Navidad!"
        },
        {
            speaker: "Amanda (mensaje)",

            text: "¡Feliz Navidad, Miguel!"
        },
        {
            speaker: "Amanda",

            text: "Bueno, ahora sí que estoy oficialmente de vacaciones."
        },
        {
            speaker: "Marcelo",

            text: "Algo tendrás que estudiar, que en Italia mucho mucho no hiciste..."
        },
        {
            speaker: "Amanda",

            text: "Déjame disfrutar un poco de las vacaciones, anda."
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

    const inventory = saveData.inventory ?? [];

    const lines = [];

    // =====================================
    // CAPÍTULO 1 — RUMBO A SALERNO
    // =====================================

    switch (decisions.learning_agreement) {

        case "responsable":

            lines.push({
                speaker: "Marcelo",

                text: "Todo empezó aquí, intentando organizar las asignaturas del Learning Agreement."
            });

            break;

        case "improvisar":

            lines.push({
                speaker: "Marcelo",

                text: "Todo empezó aquí, cuando tenías que preparar el Learning Agreement y acabaste mirando viajes."
            });

            break;

        default:

            lines.push({
                speaker: "Marcelo",

                text: "Todo empezó con una maleta, un Learning Agreement y un vuelo rumbo a Italia."
            });
    }

    // Recuerdo de la comida asturiana.
    if (inventory.includes("asturianFood")) {

        lines.push(
            {
                speaker: "Marcelo",

                text: "Y aquellos cinco kilos de comida asturiana que intentaste meter en la maleta."
            },
            {
                speaker: "Amanda",

                text: "Pues bien que me sirvieron."
            }
        );
    }

    // =====================================
    // CAPÍTULO 2 — PRIMEROS DÍAS
    // =====================================

    const physicsScore =
        decisions.chapter2_physics_score;

    if (physicsScore === 3) {

        lines.push(
            {
                speaker: "Marcelo",

                text: "También conseguiste un tres de tres en tu primera clase de Física."
            },
            {
                speaker: "Amanda",

                text: "Para que luego digas que no estudio."
            }
        );

    } else if (Number.isInteger(physicsScore)) {

        lines.push(
            {
                speaker: "Marcelo",

                text: "Y sobreviviste a tu primera clase de Física. Los resultados podrían haber sido mejores, pero sobreviviste."
            },
            {
                speaker: "Amanda",

                text: "Lo importante es participar."
            }
        );
    }

    lines.push(
        {
            speaker: "Marcelo",

            text: "Poco a poco, Salerno dejó de ser un sitio desconocido."
        },
        {
            speaker: "Amanda",

            text: "Y conocí a gente increíble."
        },
        {
            speaker: "Marcelo",

            text: "Lara, Deva, Pablo, Miguel... y mucha más gente que estará con ganas de volver otra vez."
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

        .map(id =>
            TripManager.getDestination(id)?.name
        )

        .filter(Boolean);

    if (destinations.length > 0) {

        lines.push(
            {
                speaker: "Marcelo",

                text: `También hubo tiempo para viajar: ${destinations.join(", ")}.`
            },
            {
                speaker: "Amanda",

                text: "Y todavía me quedan un montón de sitios pendientes."
            }
        );
    }

    // Recuerdos de Amalfi.
    if (completedTrips.includes("amalfi")) {

        const returnResult =
            decisions.chapter3_amalfi_return_result;

        switch (returnResult?.mode) {

            case "bus":

                lines.push({
                    speaker: "Marcelo",

                    text: "Afortunadamente, aquella vez en Amalfi conseguisteis llegar al último autobús."
                });

                break;

            case "alternative":

                lines.push({
                    speaker: "Marcelo",

                    text: "Aunque la próxima vez en Amalfi estaría bien no perder el autobús de vuelta."
                });

                break;

            case "borrowed":

                lines.push({
                    speaker: "Marcelo",

                    text: "Espero que te acuerdes de aquel dinero que te prestaron en Amalfi."
                });

                break;
        }
    }

    // =====================================
    // CAPÍTULO 4 — OPERACIÓN NAVIDAD
    // =====================================

    if (decisions.chapter4_university_completed) {

        lines.push({
            speaker: "Marcelo",

            text: "Y, contra todo pronóstico, llegaste a Navidad con todas las entregas universitarias resueltas."
        });
    }

    if (decisions.chapter4_wallet_lost) {

        lines.push(
            {
                speaker: "Marcelo",

                text: "Eso sí, vuelves a Asturias con una cartera menos."
            },
            {
                speaker: "Amanda",

                text: "No me lo recuerdes."
            },
            {
                speaker: "Marcelo",

                text: "Dos carteras compradas en Tromsø. Una desapareció en Valencia y la otra se quedó en Italia."
            },
            {
                speaker: "Amanda",

                text: "No me vuelvo a comprar otra igual."
            }
        );

        if (decisions.chapter4_wallet_secret) {

            lines.push(
                {
                    speaker: "Marcelo",

                    text: "Y tus padres siguen sin saber absolutamente nada de todo esto."
                },
                {
                    speaker: "Amanda",

                    text: "Y así tiene que seguir siendo."
                }
            );
        }
    }

    // =====================================
    // EL CONTADOR
    // =====================================

    if (
        decisions.chapter4_miguel_goodbye_completed
    ) {

        lines.push(
            {
                speaker: "Marcelo",

                text: "En cuanto al Contador, creo que podemos darlo por bastante recuperado."
            },
            {
                speaker: "Amanda",

                text: "No voy a comentar nada al respecto."
            }
        );
    }

    // =====================================
    // REFLEXIÓN FINAL
    // =====================================

    lines.push(
        {
            speaker: "Marcelo",

            text: "Amanda vuelve a su habitación después de vivir unos meses llenos de historias, aventuras y nuevas experiencias."
        },
        {
            speaker: "Amanda",

            text: "Y pensar que todavía me queda mucho Erasmus por delante."
        },
        {
            speaker: "Marcelo",

            text: "Exactamente. El erasmus no acaba aquí, aunque el juego sí (o puede que tampoco)."
        }
    );

    return lines;
}