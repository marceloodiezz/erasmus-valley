const universityFriendsDialogue = [
    {
        speaker: "Deva",
        text: "¡Amanda! ¿Qué tal la primera clase?"
    },
    {
        speaker: "Amanda",
        text: "Bueno, he sobrevivido. Algo es algo."
    },
    {
        speaker: "Deva",
        text: "Mira, te presento a Pablo."
    },
    {
        speaker: "Pablo",
        text: "¡Hola! Encantado."
    },
    {
        speaker: "Amanda",
        text: "¡Igualmente!"
    },
    {
        speaker: "Pablo",
        text: "Oye, ¿os apetece ir a tomar algo después de clase?"
    },
    {
        speaker: "Deva",
        text: "Por mí perfecto. Podemos avisar también a Lara."
    },
    {
        speaker: "Amanda",
        text: "Sí, vamos. Después de la clase de hoy me lo he ganado."
    },
    {
        speaker: "Pablo",
        text: "Pues quedamos luego en Salerno."
    },
    {
        speaker: "Deva",
        text: "¡Nos vemos luego!"
    }
];

const universityInteractions = [
    {
        id: "noticeBoard",
        name: "Tablón de anuncios",

        x: 142, y: 446,

        promptX: 142,
        promptY: 382,

        hitbox: {
            x: 142,
            y: 420,
            width: 132,
            height: 52
        },

        action: "Consultar",

        lines: [
            {
                speaker: "Marcelo",
                text: "Amanda consulta el tablón de anuncios de la universidad."
            },
            {
                speaker: "Tablón de anuncios",
                text: "Orario delle lezioni - Fisica - Aula 1."
            },
            {
                speaker: "Amanda",
                text: "Vale, Física en el aula 1. Es la de la izquierda."
            },
            {
                speaker: "Amanda",
                text: "A ver qué tal la primera clase."
            }
        ]
    },
    {
        id: "blackboard",
        name: "Pizarra",

        x: 312, y: 140,

        promptX: 312,
        promptY: 82,

        hitbox: {
            x: 312,
            y: 112,
            width: 296,
            height: 48
        },

        action: "Examinar",

        speaker: "Amanda",
        text: "Espero que hoy no llenemos toda la pizarra de ecuaciones."
    },
    {
        id: "commonRoomSofa",
        name: "Sofá",

        x: 668, y: 156,

        promptX: 668,
        promptY: 100,

        hitbox: {
            x: 668,
            y: 132,
            width: 116,
            height: 48
        },

        action: "Examinar",

        speaker: "Amanda",
        text: "Ya sé dónde voy a pasar los descansos entre clases."
    },
    {
        id: "professor",
        name: "Profesor",

        x: 390, y: 175,

        promptX: 390,
        promptY: 95,

        hitbox: {
            x: 390,
            y: 145,
            width: 64,
            height: 85
        },

        action: "Hablar",

        lines: [
            {
                speaker: "Profesor",
                text: "Buongiorno! Sei una nuova studentessa?"
            },
            {
                speaker: "Amanda",
                text: "Sì, sono Amanda. Sono qui per l'Erasmus."
            },
            {
                speaker: "Profesor",
                text: "Benvenuta! Iniziamo con qualche domanda di fisica."
            },

            // =====================================
            // PREGUNTA 1
            // =====================================

            {
                speaker: "Profesor",
                text: "Una forza di 12 N agisce su un corpo di massa 3 kg. Qual è la sua accelerazione?",

                decisionId: "chapter2_physics_q1",

                choices: [
                    {
                        id: "wrong1",
                        text: "36 m/s²",
                        speaker: "Profesor",
                        response: "No. Devi dividere la forza per la massa."
                    },
                    {
                        id: "correct",
                        text: "4 m/s²",
                        speaker: "Profesor",
                        response: "Esatto! La seconda legge di Newton."
                    },
                    {
                        id: "wrong2",
                        text: "9 m/s²",
                        speaker: "Profesor",
                        response: "Non proprio. Il risultato corretto è 4 m/s²."
                    }
                ]
            },

            // =====================================
            // PREGUNTA 2
            // =====================================

            {
                speaker: "Profesor",
                text: "Se una forza è perpendicolare allo spostamento, quanto lavoro compie?",

                decisionId: "chapter2_physics_q2",

                choices: [
                    {
                        id: "correct",
                        text: "Zero",
                        speaker: "Profesor",
                        response: "Corretto! Il coseno di 90 gradi è zero."
                    },
                    {
                        id: "wrong1",
                        text: "Il lavoro è massimo.",
                        speaker: "Profesor",
                        response: "No. Il lavoro è massimo quando forza e spostamento hanno la stessa direzione."
                    },
                    {
                        id: "wrong2",
                        text: "Dipende dalla massa.",
                        speaker: "Profesor",
                        response: "No. In questo caso il lavoro è nullo."
                    }
                ]
            },

            // =====================================
            // PREGUNTA 3
            // =====================================

            {
                speaker: "Profesor",
                text: "Durante la caduta libera, trascurando la resistenza dell'aria, quale grandezza si conserva?",

                decisionId: "chapter2_physics_q3",

                choices: [
                    {
                        id: "wrong1",
                        text: "La velocità",
                        speaker: "Profesor",
                        response: "No. La velocità aumenta durante la caduta."
                    },
                    {
                        id: "wrong2",
                        text: "L'energia potenziale",
                        speaker: "Profesor",
                        response: "No. L'energia potenziale diminuisce."
                    },
                    {
                        id: "correct",
                        text: "L'energia meccanica",
                        speaker: "Profesor",
                        response: "Esatto! La somma dell'energia cinetica e potenziale si conserva."
                    }
                ]
            },

            // =====================================
            // FINAL DE LA CLASE
            // =====================================

            {
                speaker: "Profesor",
                text: "Bene, per oggi abbiamo finito. Ci vediamo alla prossima lezione!"
            },
            {
                speaker: "Amanda",
                text: "Grazie, professore. Arrivederci!"
            },
            {
                speaker: "Marcelo",
                text: "Primera clase de Física en Italia completada."
            }
        ]
    },
    {
        id: "deva",
        name: "Deva",

        x: 705, y: 312,

        promptX: 705,
        promptY: 232,

        hitbox: {
            x: 705,
            y: 282,
            width: 64,
            height: 85
        },

        action: "Hablar",
        lines: universityFriendsDialogue
    },
    {
        id: "pablo",
        name: "Pablo",

        x: 785, y: 312,

        promptX: 785,
        promptY: 232,

        hitbox: {
            x: 785,
            y: 282,
            width: 64,
            height: 85
        },

        action: "Hablar",
        lines: universityFriendsDialogue
    },
    {
        id: "exit",
        name: "Salida de la universidad",

        x: 480, y: 520,

        promptX: 480,
        promptY: 505,

        hitbox: {
            x: 480,
            y: 550,
            width: 98,
            height: 50
        },

        action: "Salir"
    }
];