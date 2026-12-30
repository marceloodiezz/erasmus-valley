function createAmalfiMiguelDialogue(decisions = {}) {

    const lines = [
        {
            speaker: "Miguel",
            text: "Hombre, por fin apareces."
        },
        {
            speaker: "Amanda",
            text: "¿Me estabas esperando?"
        },
        {
            speaker: "Miguel",
            text: "Bueno, tampoco te vengas arriba."
        },
        {
            speaker: "Marcelo",
            text: "Amigos, naturalmente."
        },
        {
            speaker: "Miguel",
            text: "Bonitas vistas, ¿eh? Aunque tampoco está mal la compañía.",

            decisionId: "chapter3_miguel_mirador_response",

            choices: [
                {
                    id: "flirt",
                    text: "La compañía es lo mejor del viaje.",
                    speaker: "Miguel",
                    response: "Mira, mira... Al final me vas a sacar los colores."
                },
                {
                    id: "tease",
                    text: "Bueno, tampoco es para tanto.",
                    speaker: "Miguel",
                    response: "Qué mala eres, de verdad."
                },
                {
                    id: "friendly",
                    text: "Me lo estoy pasando genial con vosotros.",
                    speaker: "Miguel",
                    response: "Pues habrá que repetir estos planes."
                }
            ]
        }
    ];

    // =====================================
    // RECUERDOS DEL CAPÍTULO 2
    // =====================================

    if (decisions.chapter2_physics_score === 3) {
        lines.push(
            {
                speaker: "Amanda",
                text: "Y encima me está yendo bien en Física."
            },
            {
                speaker: "Miguel",
                text: "Encima estudiosa. Lo que me faltaba."
            }
        );

    } else if (
        Number.isInteger(decisions.chapter2_physics_score) &&
        decisions.chapter2_physics_score < 3
    ) {
        lines.push(
            {
                speaker: "Miguel",
                text: "¿Y qué tal llevas las clases?"
            },
            {
                speaker: "Amanda",
                text: "Hoy no me hables de Física."
            }
        );
    }

    // =====================================
    // RECUERDOS DEL LEARNING AGREEMENT
    // =====================================

    if (decisions.erasmus_spritz === "accepted") {
        lines.push(
            {
                speaker: "Amanda",
                text: "Todavía tengo pendientes las prácticas de Termodinámica del Aperol Spritz."
            },
            {
                speaker: "Miguel",
                text: "Yo me sacrifico y te acompaño. Todo sea por la ciencia."
            }
        );
    }

    // =====================================
    // RECUERDOS DEL VIAJE
    // =====================================

    const budget = decisions.chapter3_amalfi_budget;

    if (budget?.choices?.extra === "souvenir") {
        lines.push(
            {
                speaker: "Miguel",
                text: "¿Al final te compraste un recuerdo de Amalfi?"
            },
            {
                speaker: "Amanda",
                text: "Sí, me hacía ilusión."
            }
        );

    } else if (budget?.choices?.extra === "photo") {
        lines.push(
            {
                speaker: "Miguel",
                text: "Luego me tienes que pasar las fotos de hoy."
            },
            {
                speaker: "Amanda",
                text: "Las que salgas bien, si encuentro alguna."
            }
        );
    }

    // =====================================
    // PLANEANDO EL FUTURO
    // =====================================

    lines.push(
        {
            speaker: "Miguel",
            text: "Oye, tenemos que hacer algún otro plan los dos. ¿Qué te apetece?",

            decisionId: "chapter3_miguel_future_plan",

            choices: [
                {
                    id: "dinner",
                    text: "Una cena los dos estaría bien.",
                    speaker: "Miguel",
                    response: "Eso está hecho. Pero el sitio lo eliges tú."
                },
                {
                    id: "trip",
                    text: "Tenemos que hacer otro viaje.",
                    speaker: "Miguel",
                    response: "Venga, ¿cuál será nuestro próximo destino?"
                },
                {
                    id: "movie",
                    text: "Una peli y una tarde tranquila.",
                    speaker: "Miguel",
                    response: "A ver si conseguimos ver la película entera."
                }
            ]
        },
        {
            speaker: "Marcelo",
            text: "Entre una cosa y otra, se les pasa la tarde."
        },
        {
            speaker: "Miguel",
            text: "Hostia, ¿qué hora es?"
        },
        {
            speaker: "Amanda",
            text: "¡El autobús! Voy a mirar a qué hora sale el último."
        }
    );

    return { lines };
}