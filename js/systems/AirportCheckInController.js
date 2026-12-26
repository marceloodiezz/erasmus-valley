class AirportCheckInController {

    constructor(scene) {
        this.scene = scene;

        // Crear el minijuego de facturación.
        this.checkIn = new AirportCheckInManager({
            onMistake: (id, penalty) => {
                this.handleMistake(penalty);
            },

            onComplete: () => {
                this.complete();
            }
        });
    }

    // =====================================
    // PENALIZACIÓN POR DOCUMENTO INCORRECTO
    // =====================================

    handleMistake(penalty) {
        MentalHealthManager.change(-penalty);
        HUDManager.refresh();
    }

    // =====================================
    // INTERACTUAR CON FACTURACIÓN
    // =====================================

    interact() {
        // Facturación ya completada.
        if (!ObjectiveManager.isCurrent("airportCheckIn")) {
            this.scene.dialog.open(
                airportCheckInData.alreadyCompleted
            );

            return;
        }

        // Conversación introductoria.
        this.scene.dialog.open({
            lines: airportCheckInData.intro
        }, () => {
            this.checkIn.open();
        });
    }

    // =====================================
    // COMPLETAR FACTURACIÓN
    // =====================================

    complete() {
        if (!ObjectiveManager.isCurrent("airportCheckIn")) {
            return;
        }

        // Recuperar el equipaje preparado.
        const saveData = SaveManager.load();
        const inventory = saveData?.inventory ?? [];

        if (
            !Array.isArray(inventory) ||
            inventory.length === 0
        ) {
            this.scene.dialog.open({
                speaker: "Trabajadora",
                text: "Parece que no tenemos registrado tu equipaje. Tendremos que revisarlo."
            });

            return;
        }

        // El peso ya se validó al preparar la maleta.
        this.scene.dialog.open({
            lines: [
                ...airportCheckInData.baggage.intro,
                ...airportCheckInData.baggage.accepted,
                ...airportCheckInData.completion
            ]
        }, () => {
            // Registrar la tarjeta de embarque.
            SaveManager.save({
                decisions: {
                    airport_boarding_pass: true
                }
            });

            // Completar el objetivo.
            ObjectiveManager.complete("airportCheckIn");

            this.scene.saveProgress();

            // Crear el checkpoint para seguridad.
            if (ObjectiveManager.isCurrent("airportSecurity")) {
                CheckpointManager.capture();
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.checkIn.destroy();
    }
}