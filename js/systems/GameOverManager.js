class GameOverManager {

    static MESSAGES = {
        learningAgreement: {
            comment: "El coordinador Erasmus ha rechazado tu última neurona.",
            checkpoint: "Learning Agreement"
        },

        packingSuitcase: {
            comment: "Has intentado meter toda Asturias en una maleta de 20 kilos.",
            checkpoint: "Preparar la maleta"
        },

        airportCheckIn: {
            comment: "Has conseguido perder los papeles antes de subir al avión.",
            checkpoint: "Facturación"
        },

        airportSecurity: {
            comment: "Tu Erasmus ha terminado antes de pasar el control de seguridad.",
            checkpoint: "Aeropuerto"
        },

        boardingGate: {
            comment: "Has perdido el vuelo. Literalmente.",
            checkpoint: "Aeropuerto"
        },

        completeTrip: {
            comment: "Lo que iba a ser una escapada tranquila ha terminado en otra crisis Erasmus.",
            checkpoint: "Inicio del viaje"
        },

        finishUniversityTasks: {
            comment: "Amanda ha agotado sus últimas neuronas intentando entregar los trabajos antes de Navidad.",
            checkpoint: "Últimas entregas universitarias"
        },

        packReturnSuitcase: {
            comment: "Amanda ha conseguido convertir las vacaciones de Navidad en una mudanza internacional.",
            checkpoint: "Preparar la maleta de vuelta"
        },

        resolveWalletIncident: {
            comment: "Amanda ha perdido dos carteras de Tromsø y la última neurona que le quedaba.",
            checkpoint: "Incidente de la cartera"
        }
    };

    constructor({ game, navigation, touchControls }) {
        this.game = game;
        this.navigation = navigation;
        this.touchControls = touchControls;

        // Pantalla de derrota.
        this.element = document.getElementById("game-over");
        this.commentElement = document.getElementById("game-over-comment");
        this.checkpointElement = document.getElementById(
            "game-over-checkpoint-name"
        );
        this.retryButton = document.getElementById("game-over-retry");

        // Elementos generales de la interfaz.
        this.mainMenu = document.getElementById("main-menu");
        this.chapterIntro = document.getElementById("chapter-intro");
        this.backMenuButton = document.getElementById("back-menu");
        this.touchControlsElement = document.getElementById("touch-controls");

        // Eventos.
        this.handleGameOver = () => this.show();
        this.handleRetry = () => this.retry();

        window.addEventListener(
            "erasmus-over",
            this.handleGameOver
        );

        this.retryButton.addEventListener(
            "click",
            this.handleRetry
        );
    }

    // =====================================
    // MOSTRAR ERASMUS OVER
    // =====================================

    show() {
        // Evitar mostrar la derrota dos veces.
        if (this.isOpen()) {
            return;
        }

        const objective = ObjectiveManager.getCurrent();

        const message = GameOverManager.MESSAGES[objective] ?? {
            comment: "Amanda necesita unas vacaciones de su Erasmus.",
            checkpoint: "Último punto de control"
        };

        // Preparar los mensajes.
        this.commentElement.textContent = message.comment;
        this.checkpointElement.textContent = message.checkpoint;

        // Detener el movimiento y pausar la escena activa.
        const scene = SceneRegistry.getActiveScene(this.game);

        if (scene) {
            scene.player?.resetMovement();
            scene.dialog?.suspend();
            scene.scene.pause();
        }

        // Ocultar las demás pantallas.
        this.touchControls.reset();
        this.touchControlsElement.classList.add("hidden");

        this.backMenuButton.classList.add("hidden");
        this.mainMenu.classList.add("hidden");
        this.chapterIntro.classList.add("hidden");

        HUDManager.hide();

        // Mostrar Erasmus Over.
        this.element.classList.remove("hidden");
    }

    // =====================================
    // REINTENTAR DESDE EL CHECKPOINT
    // =====================================

    retry() {
        this.retryButton.blur();

        const saveData = CheckpointManager.restore();

        if (!saveData) {
            alert("No se ha podido recuperar el punto de control.");
            return;
        }

        // Ocultar Erasmus Over y el menú.
        this.close();
        this.mainMenu.classList.add("hidden");
        this.chapterIntro.classList.add("hidden");

        // Recuperar los controles.
        this.backMenuButton.classList.remove("hidden");

        this.touchControls.reset();
        this.touchControlsElement.classList.remove("hidden");

        // Reiniciar el escenario desde el checkpoint.
        const sceneKey = SceneRegistry.getSavedSceneKey(saveData);

        this.navigation.start(sceneKey, { saveData });

        HUDManager.show();
        HUDManager.refresh();
    }

    // =====================================
    // ESTADO
    // =====================================

    isOpen() {
        return !this.element.classList.contains("hidden");
    }

    // =====================================
    // CERRAR PANTALLA
    // =====================================

    close() {
        this.element.classList.add("hidden");
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        window.removeEventListener(
            "erasmus-over",
            this.handleGameOver
        );

        this.retryButton.removeEventListener(
            "click",
            this.handleRetry
        );

        this.close();
    }
}