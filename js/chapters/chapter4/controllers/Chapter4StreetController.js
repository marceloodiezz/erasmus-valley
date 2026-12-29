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

        // Durante el primer objetivo,
        // Amanda debe ir a la universidad.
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

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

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

            return;
        }

        // Las despedidas se desarrollarán
        // en el siguiente bloque.
        this.scene.dialog.open({
            speaker: interaction.name,

            text: "¡Ya nos queda nada para Navidad!"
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