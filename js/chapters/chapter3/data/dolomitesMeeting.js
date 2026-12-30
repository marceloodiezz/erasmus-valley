const dolomitesMeeting = {

    // =====================================
    // CONFIGURACIÓN DE LA REUNIÓN
    // =====================================

    speed: 115,

    arrivalDistance: 75,

    center: {
        x: 835,
        y: 215
    },

    // =====================================
    // RECORRIDOS DE LOS AMIGOS
    // =====================================

    routes: {

        // Lara: desde el lago.
        lara: [

            { x: 515, y: 376 },

            { x: 515, y: 220 },

            { x: 735, y: 205 }
        ],

        // Deva: desde el sendero inferior.
        deva: [

            { x: 490, y: 235 },

            { x: 690, y: 235 }
        ],

        // Pablo: atravesar el puente.
        pablo: [

            { x: 455, y: 300 },

            { x: 455, y: 220 },

            { x: 790, y: 220 },

            { x: 790, y: 260 }
        ],

        // Miguel: desde el mirador.
        miguel: [

            { x: 480, y: 210 },

            { x: 890, y: 210 }
        ]
    }
};