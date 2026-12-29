class Chapter4ApartmentController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // CONSULTAR PENDIENTES
    // =====================================

    interactWithDesk(interaction) {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {
            this.scene.dialog.open(interaction);
            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Por fin tengo todos los asuntos de la universidad resueltos."
        });
    }

    // =====================================
    // INTERACTUAR CON LA MALETA
    // =====================================

    interactWithSuitcase(interaction) {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            ) ||
            ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Todavía tengo cosas pendientes antes de preparar la maleta."
            });

            return;
        }

        this.scene.dialog.open(interaction);
    }

    // =====================================
    // SALIR DEL APARTAMENTO
    // =====================================

    interactWithExit() {
        this.leaveApartment();
    }

    // =====================================
    // TRANSICIÓN A LA CALLE
    // =====================================

    leaveApartment() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "StreetScene",
            {
                x: 126,
                y: 225
            }
        );
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {
            desk: interaction => {
                this.interactWithDesk(interaction);
            },

            suitcase: interaction => {
                this.interactWithSuitcase(interaction);
            },

            exit: () => {
                this.interactWithExit();
            }
        };
    }
}