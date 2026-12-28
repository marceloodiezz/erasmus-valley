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
            text: "Todo el mundo sabe que son amigos. Amigos, naturalmente."
        },
        {
            speaker: "Miguel",
            text: "Está bastante bonito esto, ¿no?"
        },
        {
            speaker: "Amanda",
            text: "La verdad es que sí."
        },
        {
            speaker: "Miguel",
            text: "Aunque tampoco está mal la compañía.",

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
                text: "Entre que me está yendo bien en Física y estos viajes, no me puedo quejar."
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
                text: "Prefiero no hablar de Física durante mis vacaciones."
            },
            {
                speaker: "Miguel",
                text: "Vale, tema prohibido. Entendido."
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
                text: "Además, todavía tengo pendiente hacer prácticas de Termodinámica del Aperol Spritz."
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
                text: "Sí. Habrá que acordarse de estos días cuando volvamos a casa."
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
            text: "Oye, tendremos que hacer algún otro plan antes de que acabe el Erasmus."
        },
        {
            speaker: "Amanda",
            text: "¿Qué clase de plan?"
        },
        {
            speaker: "Miguel",
            text: "No sé, tú dirás.",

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
                    response: "Contigo es peligroso organizar viajes. Siempre acabamos en algún sitio."
                },
                {
                    id: "movie",
                    text: "Una peli y una tarde tranquila.",
                    speaker: "Miguel",
                    response: "Me parece un planazo. A ver si conseguimos ver la película entera."
                }
            ]
        },
        {
            speaker: "Marcelo",
            text: "Amanda y Miguel siguen hablando mientras pasa la tarde."
        },
        {
            speaker: "Miguel",
            text: "Hostia, ¿qué hora es?"
        },
        {
            speaker: "Amanda",
            text: "¿No teníamos que coger un autobús para volver?"
        },
        {
            speaker: "Miguel",
            text: "Sí. Y como lo perdamos, nos veo durmiendo aquí."
        },
        {
            speaker: "Amanda",
            text: "Mierda. Voy a mirar a qué hora sale."
        }
    );

    return { lines };
}