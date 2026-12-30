const chapter4WalletIncident = {

    // =====================================
    // RECURSOS GRÁFICOS
    // =====================================

    assets: {

        wallet:
            "assets/items/cartera_64x64.png",

        passport:
            "assets/items/pasaporte_64x64.png"
    },

    // =====================================
    // LLEGADA AL AEROPUERTO
    // =====================================

    arrivalLines: [
        {
            speaker: "Marcelo",
            text: "Amanda y Miguel llegan al aeropuerto."
        },
        {
            speaker: "Amanda",
            text: "Bueno, parece que hemos llegado con tiempo."
        },
        {
            speaker: "Miguel",
            text: "Vamos primero a facturación."
        }
    ],

    // =====================================
    // DESPUÉS DEL DESCUBRIMIENTO
    // =====================================

    pendingLines: [
        {
            speaker: "Miguel",
            text: "Vamos con calma. Lo importante ahora es que puedas coger el vuelo."
        }
    ]
};

// =====================================
// DESCUBRIMIENTO DE LA CARTERA
// =====================================

function createChapter4WalletDiscovery() {

    const assets =
        chapter4WalletIncident.assets;

    return [
        {
            speaker: "Personal de facturación",
            text: "Buongiorno! Un documento, per favore."
        },
        {
            speaker: "Amanda",
            text: "Sì, un attimo."
        },
        {
            speaker: "Marcelo",
            text: "Amanda empieza a buscar la cartera entre sus cosas."
        },
        {
            speaker: "Amanda",
            text: "Mierda. No encuentro la cartera."
        },
        {
            speaker: "Miguel",
            text: "¿Has mirado bien?"
        },
        {
            speaker: "Amanda",
            text: "Sí. La tenía cuando salimos del piso. Llevaba dentro el DNI y las tarjetas.",

            image: {
                src: assets.wallet,
                alt: "Cartera perdida de Tromsø",
                missing: true
            }
        },
        {
            speaker: "Marcelo",
            text: "Otra cartera de Tromsø. La primera te la robaron en Valencia y ahora pierdes la que compraste exactamente igual."
        },
        {
            speaker: "Amanda",
            text: "Es que no me lo puedo creer."
        },
        {
            speaker: "Miguel",
            text: "Tranquila, ¿no llevabas el pasaporte aparte?"
        },
        {
            speaker: "Amanda",
            text: "¡Es verdad! Menos mal.",

            image: {
                src: assets.passport,
                alt: "Pasaporte de Amanda"
            }
        },
        {
            speaker: "Miguel",
            text: "Venga, vamos a solucionar lo del vuelo."
        },
        {
            speaker: "Amanda",
            text: "Eso sí, mis padres no se pueden enterar."
        },
        {
            speaker: "Miguel",
            text: "Jajajaja. Tranquila, será nuestro secreto."
        }
    ];
}