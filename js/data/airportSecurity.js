const airportSecurityData = {

    // =====================================
    // INTRODUCCIÓN
    // =====================================

    intro: [
        {
            speaker: "Personal de seguridad",
            text: "Buenos días. Coloca tus pertenencias correctamente antes de pasar el control."
        },
        {
            speaker: "Amanda",
            text: "¿Otra vez tengo que sacar todas mis cosas?"
        },
        {
            speaker: "Marcelo",
            text: "Tranquila, son solo seis objetos. Seguro que esta vez no pasa nada."
        }
    ],

    // =====================================
    // INSTRUCCIONES
    // =====================================

    title: "Control de seguridad",

    instructions:
        "Decide qué hacer con cada objeto antes de pasar por el escáner.",

    actions: [
        {
            id: "tray",
            name: "Colocar en la bandeja"
        },
        {
            id: "keep",
            name: "Dejar en la mochila / mantener a mano"
        },
        {
            id: "discard",
            name: "Desechar o vaciar"
        }
    ],

    // =====================================
    // OBJETOS
    // =====================================

    items: [
        {
            id: "laptop",
            name: "Portátil",
            description: "El portátil de Amanda",
            correctAction: "tray"
        },
        {
            id: "phone",
            name: "Móvil",
            description: "Imprescindible para sobrevivir al Erasmus",
            correctAction: "tray"
        },
        {
            id: "keys",
            name: "Llaves",
            description: "Las llaves de casa",
            correctAction: "tray"
        },
        {
            id: "water",
            name: "Botella de agua",
            description: "Una botella de 1 litro",
            correctAction: "discard"
        },
        {
            id: "documents",
            name: "Documentación",
            description: "DNI y tarjeta de embarque",
            correctAction: "keep"
        },
        {
            id: "plush",
            name: "Peluche",
            description: "Un compañero de viaje",
            correctAction: "keep"
        }
    ],

    // =====================================
    // RESULTADOS
    // =====================================

    incomplete:
        "Todavía tienes objetos sin preparar.",

    incorrect: [
        {
            speaker: "Personal de seguridad",
            text: "Hay algunas cosas que no están bien colocadas. Revísalas antes de continuar."
        },
        {
            speaker: "Amanda",
            text: "De verdad, solo quiero llegar al avión..."
        }
    ],

    success: [
        {
            speaker: "Personal de seguridad",
            text: "Todo correcto. Ya puedes pasar."
        },
        {
            speaker: "Amanda",
            text: "Uf, por fin. Un obstáculo menos."
        },
        {
            speaker: "Marcelo",
            text: "Amanda ha conseguido pasar el control sin que le confisquen media maleta. Milagroso."
        }
    ],

    alreadyCompleted: {
        speaker: "Amanda",
        text: "Ya he pasado el control de seguridad. Ahora toca encontrar mi puerta de embarque."
    }
};