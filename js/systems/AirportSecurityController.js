class AirportSecurityController {

    constructor(scene) {
        this.scene = scene;

        // Configuraciones incorrectas de este intento.
        this.wrongAttempts = new Set();

        // Crear el minijuego de seguridad.
        this.security = new AirportSecurityManager({
            onSubmit: (selections) => {
                this.validate(selections);
            }
        });
    }

    // =====================================
    // INTERACTUAR CON SEGURIDAD
    // =====================================

    interact() {
        // Primero debe completar la facturación.
        if (ObjectiveManager.isCurrent("airportCheckIn")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Primero tengo que facturar la maleta. Como se me olvide, me veo pagando otro billete."
            });

            return;
        }

        // El control de seguridad ya está completado
        // o todavía no corresponde realizarlo.
        if (!ObjectiveManager.isCurrent("airportSecurity")) {
            this.scene.dialog.open(
                airportSecurityData.alreadyCompleted
            );

            return;
        }

        // Conversación previa al control.
        this.scene.dialog.open({
            lines: airportSecurityData.intro
        }, () => {
            // Reiniciar los errores del nuevo intento.
            this.wrongAttempts.clear();

            this.security.open();
        });
    }

    // =====================================
    // VALIDAR LAS SELECCIONES
    // =====================================

    validate(selections) {
        if (!ObjectiveManager.isCurrent("airportSecurity")) {
            return;
        }

        // Buscar objetos colocados incorrectamente.
        const errors = airportSecurityData.items.filter(
            item => selections[item.id] !== item.correctAction
        );

        if (errors.length > 0) {
            this.handleIncorrectSelection(selections);
            return;
        }

        this.complete();
    }

    // =====================================
    // CONFIGURACIÓN INCORRECTA
    // =====================================

    handleIncorrectSelection(selections) {
        // Identificar la configuración completa.
        const attemptKey = airportSecurityData.items
            .map(item => `${item.id}:${selections[item.id]}`)
            .join("|");

        // Penalizar cada configuración distinta una sola vez.
        if (!this.wrongAttempts.has(attemptKey)) {
            this.wrongAttempts.add(attemptKey);

            MentalHealthManager.change(-5);
            HUDManager.refresh();
        }

        // Comprobar Erasmus Over.
        if (SaveManager.load()?.mentalHealth <= 0) {
            this.security.close();
            return;
        }

        this.security.setFeedback(
            airportSecurityData.incorrect[0].text,
            "error"
        );
    }

    // =====================================
    // COMPLETAR EL CONTROL
    // =====================================

    complete() {
        this.security.close();

        this.scene.dialog.open({
            lines: airportSecurityData.success
        }, () => {
            // Completar el objetivo.
            ObjectiveManager.complete("airportSecurity");

            this.scene.saveProgress();

            // Crear el checkpoint para buscar la puerta.
            if (ObjectiveManager.isCurrent("boardingGate")) {
                CheckpointManager.capture();
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.security.destroy();
        this.wrongAttempts.clear();
    }
}