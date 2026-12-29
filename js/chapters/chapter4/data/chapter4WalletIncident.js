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

            text: "Después del viaje desde Salerno, Amanda y Miguel llegan finalmente al aeropuerto."
        },
        {
            speaker: "Amanda",

            text: "Bueno, parece que hemos llegado con tiempo."
        },
        {
            speaker: "Miguel",

            text: "¿Tienes todo a mano?"
        },
        {
            speaker: "Amanda",

            text: "Sí. Voy a facturar y así nos quitamos eso de encima."
        },
        {
            speaker: "Marcelo",

            text: "Hasta ahora, sorprendentemente, todo ha salido bien."
        }
    ],

    // =====================================
    // DESPUÉS DEL DESCUBRIMIENTO
    // =====================================

    pendingLines: [
        {
            speaker: "Miguel",

            text: "Vamos con calma. Lo importante ahora es que puedas coger el vuelo."
        },
        {
            speaker: "Amanda",

            text: "Vale. Tengo que organizarme y resolver esto."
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

            text: "Amanda busca la cartera entre sus pertenencias."
        },
        {
            speaker: "Amanda",

            text: "Un momento..."
        },
        {
            speaker: "Miguel",

            text: "¿Qué pasa?"
        },
        {
            speaker: "Amanda",

            text: "No encuentro la cartera."
        },
        {
            speaker: "Miguel",

            text: "¿Has mirado bien?"
        },
        {
            speaker: "Amanda",

            text: "Sí. Juraría que la llevaba encima cuando salimos del piso."
        },
        {
            speaker: "Marcelo",

            text: "Tras revisar sus cosas, Amanda empieza a asumir que ha perdido la cartera durante el trayecto.",

            image: {
                src: assets.wallet,

                alt: "Cartera perdida de Tromsø",

                missing: true
            }
        },
        {
            speaker: "Amanda",

            text: "Joder. Tenía el DNI y las tarjetas dentro."
        },
        {
            speaker: "Miguel",

            text: "¿La cartera que me habías enseñado?"
        },
        {
            speaker: "Amanda",

            text: "Sí. La de Tromsø."
        },
        {
            speaker: "Marcelo",

            text: "Segunda cartera de Tromsø. La primera desapareció en Valencia y esta ha decidido quedarse en Italia."
        },
        {
            speaker: "Amanda",

            text: "No me lo puedo creer. Encima era exactamente igual a la primera."
        },
        {
            speaker: "Miguel",

            text: "Bueno, tranquila. ¿No llevabas también el pasaporte?"
        },
        {
            speaker: "Amanda",

            text: "¡Es verdad! El pasaporte lo llevo aparte.",

            image: {
                src: assets.passport,

                alt: "Pasaporte de Amanda"
            }
        },
        {
            speaker: "Marcelo",

            text: "Por una vez, llevar documentación de sobra ha resultado ser una gran decisión."
        },
        {
            speaker: "Amanda",

            text: "Menos mal. Si no, menudo panorama."
        },
        {
            speaker: "Miguel",

            text: "Venga, primero vamos a solucionar lo del vuelo. Después pensamos en la cartera."
        },
        {
            speaker: "Amanda",

            text: "Y mis padres no se pueden enterar de esto."
        },
        {
            speaker: "Miguel",

            text: "Vale, vale. Será nuestro pequeño secreto."
        },
        {
            speaker: "Marcelo",

            text: "Un pequeño contratiempo navideño que, por el momento, no saldrá de aquí."
        }
    ];
}