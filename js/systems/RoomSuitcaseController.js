class RoomSuitcaseController {

    constructor(scene) {
        this.scene = scene;

        // Crear el minijuego de la maleta.
        this.suitcase = new SuitcaseManager({

            onComplete: (result) => {
                this.complete(result);
            },

            onClose: (completed) => {
                this.handleClose(completed);
            }
        });
    }

    // =====================================
    // INTERACTUAR CON LA MALETA
    // =====================================

    interact() {
        // Primero debe completar el papeleo.
        if (ObjectiveManager.isCurrent("learningAgreement")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Antes de preparar la maleta debería terminar el Learning Agreement. Una cosa cada vez..."
            });

            return;
        }

        // La maleta ya está preparada.
        if (!ObjectiveManager.isCurrent("packingSuitcase")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "La maleta ya está preparada. Espero no haberme olvidado nada."
            });

            return;
        }

        // Primera interacción con la maleta.
        if (!this.scene.decisions.suitcase_started) {

            this.scene.dialog.open({
                lines: [
                    {
                        speaker: "Amanda",
                        text: "Vale, el Learning Agreement ya está. Ahora toca preparar la maleta."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Tienes un límite de 20 kilos. Lo difícil va a ser convencerte de que no necesitas llevarte toda Asturias."
                    },
                    {
                        speaker: "Amanda",
                        text: "A ver qué consigo meter..."
                    }
                ]
            }, () => {

                // Recordar que ya se mostró la introducción.
                this.scene.decisions.suitcase_started = true;
                this.scene.saveProgress();

                // Abrir el minijuego.
                this.suitcase.open();
            });

            return;
        }

        // En siguientes interacciones, abrir directamente.
        this.suitcase.open();
    }

    // =====================================
    // COMPLETAR LA MALETA
    // =====================================

    complete(result) {
        // Guardar el equipaje definitivo.
        SaveManager.save({
            inventory: [...result.items]
        });

        // Avanzar al objetivo del aeropuerto.
        ObjectiveManager.complete("packingSuitcase");

        // Conservar la posición y las decisiones.
        this.scene.saveProgress();

        // Crear el checkpoint tras preparar la maleta.
        if (ObjectiveManager.isCurrent("airportCheckIn")) {
            CheckpointManager.capture();
        }

        HUDManager.refresh();
    }

    // =====================================
    // CERRAR MINIJUEGO
    // =====================================

    handleClose(completed) {
        // Si abandona antes de terminar, vuelve a explorar.
        if (!completed) {
            return;
        }

        // Conversación al terminar la misión.
        this.scene.dialog.open({
            lines: [
                {
                    speaker: "Marcelo",
                    text: suitcaseData.completion.narrator
                },
                {
                    speaker: "Amanda",
                    text: suitcaseData.completion.amanda
                },
                {
                    speaker: "Amanda",
                    text: "¡Ya está todo! Ahora tengo que salir por la puerta para ir al aeropuerto."
                }
            ]
        });
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.suitcase.destroy();
    }
}