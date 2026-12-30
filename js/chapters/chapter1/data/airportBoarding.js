const airportBoardingData = {

    airportName: "AEROPUERTO DE ASTURIAS",
    hint: "Busca tu vuelo con destino Salerno",

    flightNumber: "ER2026",
    correctGate: "A2",

    flights: [
        { number: "IB104", destination: "Madrid",     time: "11:45", gate: "A1", status: "EMBARCANDO" },
        { number: "ER2026", destination: "Salerno",   time: "12:40", gate: "A2", status: "A TIEMPO" },
        { number: "KL308", destination: "Ámsterdam",  time: "13:05", gate: "A3", status: "A TIEMPO" },
        { number: "LH412", destination: "Fráncfort",  time: "13:20", gate: "B1", status: "ÚLTIMA LLAMADA" },
        { number: "AF223", destination: "París",      time: "13:35", gate: "B2", status: "A TIEMPO" },
        { number: "TP118", destination: "Lisboa",     time: "13:50", gate: "B4", status: "RETRASADO" },
        { number: "AZ901", destination: "Roma",       time: "14:05", gate: "C1", status: "A TIEMPO" },
        { number: "BA552", destination: "Londres",    time: "14:20", gate: "C3", status: "EMBARCANDO" },
        { number: "LX771", destination: "Zúrich",     time: "14:40", gate: "C4", status: "A TIEMPO" },
        { number: "OS620", destination: "Viena",      time: "15:00", gate: "D2", status: "A TIEMPO" }
    ],

    boardIntro: [
        {
            speaker: "Amanda",
            text: "Vale, ya he pasado seguridad. Ahora tengo que encontrar la puerta."
        },
        {
            speaker: "Marcelo",
            text: "Busca el vuelo ER2026 con destino Salerno. Y fíjate bien, que te conozco."
        }
    ],

    boardComplete: [
        {
            speaker: "Amanda",
            text: "¡Ahí está! ER2026, destino Salerno, puerta A2."
        },
        {
            speaker: "Marcelo",
            text: "Perfecto. Ahora toca encontrar la A2 sin acabar en otro país."
        }
    ],

    boardNotReady: {
        speaker: "Amanda",
        text: "Todavía tengo cosas pendientes. Ya miraré mi puerta cuando pase seguridad."
    },

    boardAlreadyChecked: {
        speaker: "Amanda",
        text: "Mi vuelo es el ER2026. Sale de la puerta A2."
    },

    checkBoardFirst: {
        speaker: "Amanda",
        text: "¿Será esta mi puerta? Mejor consulto primero el panel de vuelos."
    },

    wrongGate: {
        A1: [
            {
                speaker: "Personal de embarque",
                text: "Esta es la puerta A1. El vuelo tiene destino Madrid."
            },
            {
                speaker: "Amanda",
                text: "Bueno, Madrid me queda algo más cerca... pero no era el plan."
            }
        ],

        A3: [
            {
                speaker: "Personal de embarque",
                text: "Esta es la puerta A3. El vuelo sale hacia Ámsterdam."
            },
            {
                speaker: "Amanda",
                text: "Que me pierda por Ámsterdam en un viaje Erasmus tiene un pase. Pero todavía no he llegado a Italia."
            }
        ]
    },

    correctGateDialog: [
        {
            speaker: "Amanda",
            text: "¡Esta sí! Puerta A2, vuelo ER2026."
        },
        {
            speaker: "Marcelo",
            text: "Enhorabuena. Has conseguido llegar hasta la puerta de embarque correcta."
        },
        {
            speaker: "Amanda",
            text: "Bueno, pues ahora solo queda subirme al avión."
        }
    ],

    boardingIntro: [
        {
            speaker: "Personal de embarque",
            text: "Buenos días. ¿Me enseñas tu tarjeta de embarque?"
        },
        {
            speaker: "Amanda",
            text: "¡Sí! Por fin voy a subirme al avión."
        },
        {
            speaker: "Personal de embarque",
            text: "Vuelo ER2026, destino Salerno. Todo correcto."
        }
    ],

    boardingFarewell: [
        {
            speaker: "Marcelo",
            text: "Learning Agreement aprobado, maleta facturada, seguridad superada y puerta encontrada. Contra todo pronóstico, lo has conseguido."
        },
        {
            speaker: "Amanda",
            text: "¡Que sí, pesado! Que me voy de Erasmus."
        },
        {
            speaker: "Marcelo",
            text: "Pues nada. Despídete de Asturias, que nos vemos en Italia."
        },
        {
            speaker: "Amanda",
            text: "Ciao, Asturias. ¡Salerno, allá voy!"
        }
    ],

    missingBoardingPass: {
        speaker: "Personal de embarque",
        text: "Necesito comprobar tu tarjeta de embarque antes de dejarte pasar."
    },

    alreadyBoarded: {
        speaker: "Marcelo",
        text: "Amanda ya ha embarcado. Su aventura en Italia está a punto de comenzar."
    }
};