// =====================================
// INTRODUCCIÓN DEL VIAJE
// =====================================

const dolomitesIntro = {
    lines: [
        {
            speaker: "Marcelo",

            text: "Amanda y sus amigos cambian las calles de Salerno por las montañas de los Dolomitas."
        },
        {
            speaker: "Amanda",

            text: "Qué pasada de sitio."
        },
        {
            speaker: "Marcelo",

            text: "Hoy toca caminar un poco. No todo van a ser terrazas y Aperol."
        },
        {
            speaker: "Amanda",

            text: "Voy a mirar el panel para ver qué sitios podemos visitar."
        }
    ]
};

// =====================================
// CONSULTAR EL PANEL DE RUTAS
// =====================================

const dolomitesRouteDialogue = {
    lines: [
        {
            speaker: "Amanda",

            text: "A ver qué podemos ver por aquí..."
        },
        {
            speaker: "Panel de rutas",

            text: "Lugares de interés: puente de madera, lago alpino y mirador de montaña."
        },
        {
            speaker: "Amanda",

            text: "Podemos recorrer los tres sitios antes de reunirnos en el refugio."
        },
        {
            speaker: "Amanda",

            text: "Voy a sacar una foto en cada lugar. Así tenemos un recuerdo del viaje."
        }
    ]
};

// =====================================
// RECORDAR LOS LUGARES DE INTERÉS
// =====================================

const dolomitesRouteReminder = {
    speaker: "Panel de rutas",

    text: "Puente de madera, lago alpino y mirador de montaña."
};

// =====================================
// LUGARES QUE DEBEN FOTOGRAFIARSE
// =====================================

const dolomitesPhotoSpots = [
    "bridge",
    "lake",
    "viewpoint"
];

// =====================================
// FOTOGRAFÍAS DE LOS DOLOMITAS
// =====================================

const dolomitesPhotoDialogues = {

    bridge: {

        label: "Fotografiar puente",

        lines: [
            {
                speaker: "Amanda",

                text: "Primera candidata para el álbum de los Dolomitas."
            }
        ]
    },

    lake: {

        label: "Fotografiar lago",

        lines: [
            {
                speaker: "Amanda",

                text: "Qué bonito es esto. Seguro que queda genial en la postal."
            }
        ]
    },

    viewpoint: {

        label: "Fotografiar mirador",

        lines: [
            {
                speaker: "Amanda",

                text: "Solo por estas vistas ya ha merecido la pena venir."
            }
        ]
    }
};

// =====================================
// RUTA FOTOGRÁFICA COMPLETADA
// =====================================

const dolomitesPhotosCompleted = [
    {
        speaker: "Amanda",

        text: "¡Listo! Ya tengo las tres fotos."
    },
    {
        speaker: "Amanda",

        text: "Voy a reunirme con los demás en el refugio."
    }
];

// =====================================
// REUNIÓN EN EL REFUGIO
// =====================================

const dolomitesMeetingDialogue = {
    lines: [
        {
            speaker: "Deva",

            text: "Bueno, creo que ya nos merecemos un descanso."
        },
        {
            speaker: "Pablo",

            text: "Por fin alguien dice algo sensato."
        },
        {
            speaker: "Lara",

            text: "Amanda, ¿has sacado muchas fotos?"
        },
        {
            speaker: "Amanda",

            text: "Tengo unas cuantas. Podríamos hacer una postal con ellas."
        },
        {
            speaker: "Miguel",

            text: "Pues venga, a ver cómo queda."
        },
        {
            speaker: "Marcelo",

            text: "Ahora solo queda conseguir que todas las piezas encajen."
        }
    ]
};

// =====================================
// REGRESO A SALERNO
// =====================================

const dolomitesReturnDialogue = {

    lines: [
        {
            speaker: "Amanda",

            text: "¡Listo! Ya tenemos nuestra postal."
        },
        {
            speaker: "Lara",

            text: "Ha quedado bastante bien."
        },
        {
            speaker: "Pablo",

            text: "Bueno, ¿vamos volviendo?"
        },
        {
            speaker: "Deva",

            text: "Sí, que todavía nos queda un buen viaje."
        },
        {
            speaker: "Marcelo",

            text: "Tras un día entre montañas, lagos y fotografías, Amanda y sus amigos regresan a Salerno."
        }
    ]
};