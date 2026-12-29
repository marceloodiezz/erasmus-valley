class Chapter4StreetController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // REGRESAR AL APARTAMENTO
    // =====================================

    enterApartment() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "ApartmentScene",
            {
                x: 807,
                y: 485
            }
        );
    }

    // =====================================
    // COGER EL AUTOBÚS
    // =====================================

    interactWithBus() {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.scene.dialog.open({
                lines: [
                    {
                        speaker: "Amanda",
                        text: "Venga, último viaje a la universidad antes de Navidad."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Esperemos que también sea el último trámite académico del año."
                    }
                ]

            }, () => {
                this.travelToUniversity();
            });

            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Ya no tengo nada pendiente en la universidad."
        });
    }

    // =====================================
    // VIAJAR A LA UNIVERSIDAD
    // =====================================

    travelToUniversity() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "UniversityScene",
            {
                x: 480,
                y: 475
            }
        );
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriends(interaction) {

        const friend = this.scene[interaction.id];

        friend?.facePlayer(this.scene.player);

        // Todavía quedan entregas pendientes.
        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.interactBeforeUniversity(interaction);

            return;
        }

        // Despedida del grupo.
        if (
            ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {

            if (interaction.id === "miguel") {

                this.scene.dialog.open({
                    speaker: "Miguel",
                    text: "Despídete primero de los demás. Tú y yo todavía tenemos un rato."
                });

                return;
            }

            this.showFriendsGoodbye();

            return;
        }

        // Interacciones posteriores a la despedida.
        this.interactAfterGoodbye(interaction);
    }

    // =====================================
    // ANTES DE TERMINAR LA UNIVERSIDAD
    // =====================================

    interactBeforeUniversity(interaction) {

        const responses = {
            lara: "¡Amanda! Acaba lo de la universidad y luego nos vemos.",

            deva: "Cuanto antes termines las entregas, antes podrás irte de vacaciones.",

            pablo: "¿Todavía tienes cosas de Física pendientes? Mucho ánimo.",

            miguel: "Anda, termina eso y luego nos vemos. Que ya casi estás de vacaciones."
        };

        this.scene.dialog.open({
            speaker: interaction.name,

            text: responses[interaction.id]
        });
    }

    // =====================================
    // DESPEDIDA DE LOS AMIGOS
    // =====================================

    showFriendsGoodbye() {

        if (
            !ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            ) ||
            this.scene.dialog.isOpen()
        ) {
            return;
        }

        // Todos los amigos miran hacia Amanda.
        const friends = [
            this.scene.lara,
            this.scene.deva,
            this.scene.pablo,
            this.scene.miguel
        ];

        friends.forEach(friend => {
            friend?.facePlayer(this.scene.player);
        });

        const saveData = SaveManager.load();

        // Generar los diálogos según el progreso.
        const lines =
            createChapter4FriendsGoodbye(saveData);

        this.scene.dialog.open({
            lines

        }, () => {
            this.completeFriendsGoodbye();
        });
    }

    // =====================================
    // COMPLETAR DESPEDIDA
    // =====================================

    completeFriendsGoodbye() {

        // Evitar completar dos veces el objetivo.
        if (
            !ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {
            return false;
        }

        // Registrar la despedida y avanzar
        // al siguiente objetivo conjuntamente.
        const completed = ObjectiveManager.complete(
            "sayGoodbyeToFriends",

            {
                decisions: {
                    chapter4_friends_goodbye_completed: true,

                    chapter4_miguel_airport_offer: true
                }
            }
        );

        if (!completed) {

            alert(
                "No se pudo guardar la despedida."
            );

            return false;
        }

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // DESPUÉS DE LA DESPEDIDA
    // =====================================

    interactAfterGoodbye(interaction) {

        if (interaction.id === "miguel") {

            if (
                ObjectiveManager.isCurrent(
                    "packReturnSuitcase"
                )
            ) {

                this.scene.dialog.open({
                    speaker: "Miguel",
                    text: "Ve a preparar la maleta tranquilamente. Yo te espero."
                });

                return;
            }

            if (
                ObjectiveManager.isCurrent(
                    "meetMiguelForAirport"
                )
            ) {

                // El acompañamiento al aeropuerto
                // se implementará en el bloque 13.5.
                this.scene.dialog.open({
                    speaker: "Miguel",
                    text: "¿Ya tienes todo preparado? Pues vamos pensando en salir."
                });

                return;
            }

            this.scene.dialog.open({
                speaker: "Miguel",
                text: "Ya queda menos para Navidad."
            });

            return;
        }

        const responses = {
            lara: "¡Disfruta mucho de las vacaciones!",

            deva: "¡Feliz Navidad! Nos vemos en enero.",

            pablo: "¡Buen viaje! A la vuelta organizamos otra escapada."
        };

        this.scene.dialog.open({
            speaker: interaction.name,

            text: responses[interaction.id]
        });
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {
            apartment: () => {
                this.enterApartment();
            },

            busStop: () => {
                this.interactWithBus();
            },

            lara: interaction => {
                this.interactWithFriends(interaction);
            },

            deva: interaction => {
                this.interactWithFriends(interaction);
            },

            pablo: interaction => {
                this.interactWithFriends(interaction);
            },

            miguel: interaction => {
                this.interactWithFriends(interaction);
            }
        };
    }
}