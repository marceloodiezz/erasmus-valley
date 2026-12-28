/*
 * Maleta — Capítulo 1
 *
 * Configuración y objetos disponibles
 * para el minijuego de preparar el equipaje.
 *
 * Los pesos están simplificados para el juego.
 */

const suitcaseData = {

    // =====================================
    // CONFIGURACIÓN
    // =====================================

    title: "PREPARA TU MALETA",

    subtitle: "Próximo destino: Salerno, Italia",

    maxWeight: 20,

    healthPenalty: 5,

    // =====================================
    // OBJETOS DISPONIBLES
    // =====================================

    items: [
        {
            id: "documents",
            name: "Documentación",
            weight: 0.2,
            required: true,

            description:
                "DNI, tarjeta sanitaria europea y todos esos papeles que nadie quiere perder.",

            comment:
                "Como olvides el DNI, el Erasmus te va a durar lo mismo que el trayecto hasta el aeropuerto."
        },
        {
            id: "clothes",
            name: "Ropa",
            weight: 8,
            required: true,

            description:
                "Ropa suficiente para sobrevivir varios meses en Italia. En teoría.",

            comment:
                "Ocho kilos de ropa y aun así vas a decir que no tienes nada que ponerte."
        },
        {
            id: "laptop",
            name: "Portátil",
            weight: 2,
            required: true,

            description:
                "Para estudiar Física, entregar trabajos y mirar vuelos baratos.",

            comment:
                "Imprescindible para estudiar. Y para las 37 pestañas que Amanda nunca cierra."
        },
        {
            id: "extraShoes",
            name: "Zapatos adicionales",
            weight: 3,
            required: false,

            description:
                "Un par extra para cada ocasión que Amanda considera absolutamente necesaria.",

            comment:
                "Tres kilos de zapatos. Porque claramente unos no son suficientes."
        },
        {
            id: "physicsBooks",
            name: "Libros de Física",
            weight: 7,
            required: false,

            description:
                "Siete kilos de conocimiento científico. Probablemente podrían haberse descargado en PDF.",

            comment:
                "Amanda se lleva media biblioteca de Física. El optimismo académico no tiene límites."
        },
        {
            id: "plushToys",
            name: "Peluches",
            weight: 4,
            required: false,

            description:
                "Un pequeño pedazo de Asturias para las noches lejos de casa.",

            comment:
                "Puede que ocupen demasiado, pero al menos alguien de Asturias dormirá contigo."
        },
        {
            id: "hairDryer",
            name: "Secador",
            weight: 2,
            required: false,

            description:
                "Un secador que quizá ya exista en el alojamiento de Salerno.",

            comment:
                "Dos kilos de secador para descubrir que en Italia también tienen electricidad."
        },
        {
            id: "asturianFood",
            name: "Comida asturiana",
            weight: 5,
            required: false,

            description:
                "Provisiones de Asturias para sobrevivir a una posible crisis gastronómica.",

            comment:
                "Amanda se va a Italia, el país de la pasta y la pizza, pero necesita llevar comida de Asturias."
        }
    ],

    // =====================================
    // MENSAJES DE VALIDACIÓN
    // =====================================

    validation: {

        missingRequired: {
            message:
                "Todavía faltan objetos imprescindibles en la maleta.",

            narrator:
                "Marcelo: Amanda, hay cosas que no puedes dejar en Asturias. Por mucho que quieras."
        },

        overweight: {
            message:
                "La maleta supera el límite de 20 kg.",

            narrator:
                "Marcelo: Eso no es una maleta, es una mudanza internacional."
        },

        valid: {
            message:
                "La maleta está preparada y cumple todos los requisitos."
        }
    },

    // =====================================
    // TEXTOS DE FINALIZACIÓN
    // =====================================

    completion: {

        title: "MALETA PREPARADA",

        message:
            "Todo listo. La maleta está cerrada y Amanda puede empezar su viaje.",

        narrator:
            "Después de varias decisiones difíciles y alguna crisis con la báscula, Amanda consigue cerrar la maleta.",

        amanda:
            "Vale, creo que ya lo tengo todo. Espero no haberme olvidado nada."
    }
};