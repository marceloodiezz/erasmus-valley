class RoomLearningAgreementController {

    constructor(scene) {
        this.scene = scene;

        // Crear el minijuego del Learning Agreement.
        this.learningAgreement = new LearningAgreementManager({

            onDecision: (key, value) => {
                this.saveDecision(key, value);
            },

            onComplete: () => {
                this.complete();
            },

            onClose: (completed) => {
                this.handleClose(completed);
            }
        });
    }

    // =====================================
    // GUARDAR DECISIONES
    // =====================================

    saveDecision(key, value) {
        // Registrar las asignaturas Erasmus elegidas.
        this.scene.decisions[key] = value;
        this.scene.saveProgress();
    }

    // =====================================
    // INTERACTUAR CON EL PORTÁTIL
    // =====================================

    interact(interaction) {
        // El Learning Agreement ya está completado.
        if (!ObjectiveManager.isCurrent("learningAgreement")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "El Learning Agreement ya está aprobado. Un problema menos antes de irme."
            });

            return;
        }

        // Amanda ya decidió organizar las asignaturas.
        // Puede volver directamente al minijuego.
        if (
            this.scene.decisions.learning_agreement ===
            "responsable"
        ) {
            this.learningAgreement.open();
            return;
        }

        // Si eligió mirar los vuelos, podrá volver
        // a tomar la decisión cuando quiera.
        this.scene.dialog.open(interaction, () => {

            // Abrir el minijuego únicamente si eligió
            // organizar las asignaturas.
            if (
                this.scene.decisions.learning_agreement ===
                "responsable"
            ) {
                this.learningAgreement.open();
            }
        });
    }

    // =====================================
    // COMPLETAR LEARNING AGREEMENT
    // =====================================

    complete() {
        // Completar el objetivo.
        ObjectiveManager.complete("learningAgreement");

        // Guardar posición y decisiones.
        this.scene.saveProgress();

        // Crear el checkpoint para la maleta.
        if (ObjectiveManager.isCurrent("packingSuitcase")) {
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

        // Conversación tras aprobar el documento.
        this.scene.dialog.open({
            lines: [
                {
                    speaker: "Marcelo",
                    text: learningAgreementData.completion.narrator
                },
                {
                    speaker: "Amanda",
                    text: learningAgreementData.completion.amanda
                }
            ]
        });
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.learningAgreement.destroy();
    }
}