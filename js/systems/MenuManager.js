class MenuManager {

    constructor({ game, navigation, touchControls, onGameOver }) {
        this.game = game;
        this.navigation = navigation;
        this.touchControls = touchControls;
        this.onGameOver = onGameOver;

        // Elementos del menú.
        this.mainMenu = document.getElementById("main-menu");
        this.newGameButton = document.getElementById("new-game");
        this.continueGameButton = document.getElementById("continue-game");
        this.backMenuButton = document.getElementById("back-menu");

        // Presentación del capítulo.
        this.chapterIntro = document.getElementById("chapter-intro");
        this.chapterTitle = document.getElementById("chapter-title");
        this.chapterSubtitle = document.getElementById("chapter-subtitle");
        this.chapterStartButton = document.getElementById("chapter-start");

        // Controles táctiles.
        this.touchControlsElement = document.getElementById("touch-controls");

        // Eventos.
        this.handleNewGame = () => this.newGame();
        this.handleStartChapter = () => this.startChapter();
        this.handleContinueGame = () => this.continueGame();
        this.handleBackToMenu = () => this.backToMenu();

        this.newGameButton.addEventListener("click", this.handleNewGame);
        this.chapterStartButton.addEventListener("click", this.handleStartChapter);
        this.continueGameButton.addEventListener("click", this.handleContinueGame);
        this.backMenuButton.addEventListener("click", this.handleBackToMenu);

        this.refreshContinueButton();
    }

    // =====================================
    // ACTUALIZAR BOTÓN CONTINUAR
    // =====================================

    refreshContinueButton() {

        const saveData = SaveManager.load();

        this.continueGameButton.disabled =
            !SaveManager.hasSave();

        const gameCompleted =

            saveData?.chapter === 4 &&

            saveData.decisions?.game_completed === true;

        this.continueGameButton.textContent =

            gameCompleted

                ? "Ver final"

                : "Continuar partida";
    }

    // =====================================
    // NUEVA PARTIDA
    // =====================================

    newGame() {
        this.newGameButton.blur();

        // Detener cualquier escena anterior.
        this.navigation.stopAll();

        // Preparar la presentación del capítulo 1.
        this.chapterTitle.textContent = chapter1Intro.title;
        this.chapterSubtitle.textContent = chapter1Intro.subtitle;

        // Mostrar la introducción.
        this.chapterIntro.classList.remove("hidden");
        this.mainMenu.classList.add("hidden");

        // Ocultar los controles.
        this.backMenuButton.classList.add("hidden");

        this.touchControls.reset();
        this.touchControlsElement.classList.add("hidden");

        HUDManager.hide();
    }

    // =====================================
    // COMENZAR CAPÍTULO 1
    // =====================================

    startChapter() {
        this.chapterStartButton.blur();

        // Crear una partida nueva.
        SaveManager.clear();

        const created = SaveManager.save(
            SaveManager.createDefault()
        );

        if (!created) {
            alert("No se pudo crear la partida.");
            return;
        }

        // Crear el checkpoint inicial.
        CheckpointManager.clear();
        CheckpointManager.capture();

        // Ocultar la introducción.
        this.chapterIntro.classList.add("hidden");

        // Recuperar los controles.
        this.backMenuButton.classList.remove("hidden");

        this.touchControls.reset();
        this.touchControlsElement.classList.remove("hidden");

        // Iniciar la habitación de Amanda.
        this.navigation.start("RoomScene", {
            newGame: true,
            showIntro: true
        });

        HUDManager.show();
    }

    // =====================================
    // CONTINUAR PARTIDA
    // =====================================

    continueGame() {
        this.continueGameButton.blur();

        const saveData = SaveManager.load();

        if (!saveData) {
            this.refreshContinueButton();
            return;
        }

        // Comprobar Erasmus Over.
        if (saveData.mentalHealth <= 0) {
            this.mainMenu.classList.add("hidden");
            this.onGameOver();
            return;
        }

        // Recuperar la escena guardada.
        const {
            sceneKey,
            resumedPausedScene
        } = this.navigation.resumeSaved(saveData);

        // Restaurar la interfaz.
        this.mainMenu.classList.add("hidden");
        this.chapterIntro.classList.add("hidden");

        this.backMenuButton.classList.remove("hidden");

        this.touchControls.reset();
        this.touchControlsElement.classList.remove("hidden");

        HUDManager.show();
        HUDManager.refresh();

        // Recuperar el estado específico de una escena pausada.
        if (resumedPausedScene) {
            const scene = this.game.scene.getScene(sceneKey);

            scene.resumeAfterMenu?.();
        }
    }

    // =====================================
    // VOLVER AL MENÚ
    // =====================================

    backToMenu() {
        this.backMenuButton.blur();

        // Guardar y pausar el escenario actual.
        this.navigation.pauseActive();

        // Ocultar los controles del juego.
        HUDManager.hide();

        this.touchControls.reset();
        this.touchControlsElement.classList.add("hidden");

        // Mostrar el menú principal.
        this.mainMenu.classList.remove("hidden");
        this.backMenuButton.classList.add("hidden");

        this.refreshContinueButton();
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.newGameButton.removeEventListener(
            "click",
            this.handleNewGame
        );

        this.chapterStartButton.removeEventListener(
            "click",
            this.handleStartChapter
        );

        this.continueGameButton.removeEventListener(
            "click",
            this.handleContinueGame
        );

        this.backMenuButton.removeEventListener(
            "click",
            this.handleBackToMenu
        );
    }
}