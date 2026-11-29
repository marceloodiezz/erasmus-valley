/*
 * Learning Agreement — Capítulo 1
 *
 * Datos del minijuego de convalidaciones.
 *
 * Las correspondencias académicas son orientativas
 * y están simplificadas para el videojuego.
 *
 * Las asignaturas Erasmus son ficticias.
 */

const learningAgreementData = {

    // =====================================
    // CONFIGURACIÓN
    // =====================================

    title: "LEARNING AGREEMENT",

    subtitle: "Universidad de Oviedo → Università di Salerno",

    healthPenalty: 5,

    // =====================================
    // CONVALIDACIONES ACADÉMICAS
    // =====================================

    subjects: [
        {
            id: "quantum",

            name: "Mecánica Cuántica",
            credits: 12,

            question:
                "¿Qué asignatura de Salerno tiene una correspondencia temática más cercana?",

            options: [
                {
                    id: "theoreticalPhysics",
                    text: "Istituzioni di Fisica Teorica"
                },
                {
                    id: "electronicsLab",
                    text: "Laboratorio di Elettronica Analogica e Digitale"
                },
                {
                    id: "computationalPhysics",
                    text: "Fisica Computazionale"
                }
            ],

            correctAnswer: "theoreticalPhysics",

            success:
                "Parece que la física cuántica también existe en Italia. Buen comienzo.",

            error:
                "El coordinador Erasmus acaba de devolver tu solicitud."
        },

        {
            id: "electronics",

            name: "Electrónica",
            credits: 6,

            question:
                "¿Qué asignatura de Salerno tiene una correspondencia temática más cercana?",

            options: [
                {
                    id: "computationalPhysics",
                    text: "Fisica Computazionale"
                },
                {
                    id: "electronicsLab",
                    text: "Laboratorio di Elettronica Analogica e Digitale"
                },
                {
                    id: "theoreticalPhysics",
                    text: "Istituzioni di Fisica Teorica"
                }
            ],

            correctAnswer: "electronicsLab",

            success:
                "Circuitos, cables y componentes. Esto empieza a tener sentido.",

            error:
                "No parece que esa asignatura tenga mucho que ver con la electrónica."
        },

        {
            id: "numericalMethods",

            name: "Métodos Numéricos y sus Aplicaciones a la Física",
            credits: 9,

            question:
                "¿Qué asignatura de Salerno tiene una correspondencia temática más cercana?",

            options: [
                {
                    id: "electronicsLab",
                    text: "Laboratorio di Elettronica Analogica e Digitale"
                },
                {
                    id: "theoreticalPhysics",
                    text: "Istituzioni di Fisica Teorica"
                },
                {
                    id: "computationalPhysics",
                    text: "Fisica Computazionale"
                }
            ],

            correctAnswer: "computationalPhysics",

            success:
                "Una asignatura más resuelta. Mil correos menos que enviar.",

            error:
                "El sistema no reconoce esa equivalencia. Qué sorpresa."
        }
    ],

    // =====================================
    // ASIGNATURAS ERASMUS FICTICIAS
    // =====================================

    erasmusSubjects: [
        {
            id: "spritz",

            name: "Termodinámica del Aperol Spritz",
            italianName: "Termodinamica dello Spritz",
            credits: 6,

            description:
                "Estudio de los cambios de temperatura, la transferencia de calor y la velocidad a la que desaparece un aperitivo durante el Erasmus.",

            accept: {
                text: "Aceptar asignatura",
                response:
                    "Amanda ha decidido ampliar sus conocimientos de termodinámica. Por motivos estrictamente académicos.",
                decision: "accepted"
            },

            reject: {
                text: "Rechazar asignatura",
                response:
                    "Marcelo: ¿Te estás tomando el Erasmus demasiado en serio?",
                decision: "rejected"
            },

            decisionKey: "erasmus_spritz"
        },

        {
            id: "awakening",

            name: "Mecánica de llegar a clase después de salir",
            italianName: "Meccanica del Risveglio Impossibile",
            credits: 9,

            description:
                "Análisis experimental de cuerpos que intentan desplazarse hacia la universidad tras dormir tres horas.",

            accept: {
                text: "Aceptar asignatura",
                response:
                    "Amanda considera que esta materia ofrece excelentes oportunidades para realizar trabajo de campo.",
                decision: "accepted"
            },

            reject: {
                text: "Rechazar asignatura",
                response:
                    "Marcelo: Da igual que no te matricules. Esta la vas a cursar igualmente.",
                decision: "rejected"
            },

            decisionKey: "erasmus_awakening"
        }
    ],

    // =====================================
    // TEXTOS DE FINALIZACIÓN
    // =====================================

    completion: {
        title: "LEARNING AGREEMENT COMPLETADO",

        message:
            "Las asignaturas están seleccionadas y el documento ha sido enviado.",

        narrator:
            "Después de tres correos, dos firmas y una pequeña crisis existencial, el Learning Agreement ha sido aprobado.",

        amanda:
            "Perfecto. Ahora solo me queda preparar la maleta."
    }
};