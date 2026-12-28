const amalfiReturn = {

    duration: 25,

    extraTime: 5,

    alternativeCost: 10,

    // Zona de encuentro en la parada.
    meetingArea: {
        x: 30,
        y: 305,
        width: 240,
        height: 70
    },

    rewards: {
        success: 5,
        alternative: -5,
        borrowed: -15
    },

    friends: [
        "lara",
        "deva",
        "pablo",
        "miguel"
    ],

    // Recorridos hasta la parada del autobús.
    routes: {

        lara: [
            { x: 175, y: 315 },
            { x: 85, y: 315 }
        ],

        deva: [
            { x: 335, y: 315 },
            { x: 130, y: 315 }
        ],

        pablo: [
            { x: 520, y: 315 },
            { x: 175, y: 315 }
        ],

        miguel: [
            { x: 735, y: 85 },
            { x: 735, y: 315 },
            { x: 220, y: 315 }
        ]
    }
};