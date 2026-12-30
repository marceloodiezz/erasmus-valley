const config = {
    type: Phaser.AUTO,
    parent: "game-container",

    backgroundColor: "#172c30",

    scale: {
        mode: Phaser.Scale.RESIZE,
        width: "100%",
        height: "100%"
    },

    render: {
        pixelArt: true
    },

    // El sonido se gestiona mediante AudioManager tras una interacción real.
    audio: {
        noAudio: true
    },

    physics: {
        default: "arcade",
        arcade: {
            debug: false
        }
    },

    scene: SceneRegistry.getSceneClasses()
};

// =====================================
// INICIALIZACIÓN
// =====================================

const game = new Phaser.Game(config);
const navigation = new GameNavigation(game);
const audioManager = new AudioManager(game);

// =====================================
// ELEMENTOS GENERALES
// =====================================

const mainMenu = document.getElementById("main-menu");
const backMenuButton = document.getElementById("back-menu");
const touchControlsElement = document.getElementById("touch-controls");

// =====================================
// CONTROLES TÁCTILES
// =====================================

const touchControls = new TouchControls((x, y) => {
    const scene = SceneRegistry.getActiveScene(game);

    if (!scene?.player) {
        return;
    }

    if (SceneUtils.isGameplayBlocked(scene)) {
        return;
    }

    scene.player.setTouchDirection(x, y);
});

// Reiniciar el joystick al comenzar una interacción.
const handleInteractionOpen = () => {
    touchControls.reset();
};

game.events.on(
    "interaction-open",
    handleInteractionOpen
);

// =====================================
// GESTIÓN DE ERASMUS OVER
// =====================================

const gameOverManager = new GameOverManager({
    game,
    navigation,
    touchControls
});

// =====================================
// GESTIÓN DEL MENÚ
// =====================================

const menuManager = new MenuManager({
    game,
    navigation,
    touchControls,
    onGameOver: () => gameOverManager.show()
});

// =====================================
// TRANSICIÓN AL AEROPUERTO
// =====================================

const handleTravelToAirport = () => {
    navigation.start("AirportScene");

    touchControls.reset();

    touchControlsElement.classList.remove("hidden");
    backMenuButton.classList.remove("hidden");

    HUDManager.show();
    HUDManager.refresh();
};

game.events.on(
    "travel-to-airport",
    handleTravelToAirport
);

// =====================================
// TRANSICIONES ENTRE CAPÍTULOS
// =====================================

const handleStartNextChapter = (sceneKey, saveData) => {
    navigation.start(sceneKey, { saveData });

    touchControls.reset();

    touchControlsElement.classList.remove("hidden");
    backMenuButton.classList.remove("hidden");

    HUDManager.show();
    HUDManager.refresh();
};

game.events.on(
    "start-next-chapter",
    handleStartNextChapter
);

// =====================================
// TRANSICIONES ENTRE ESCENARIOS
// =====================================

const handleTravelToScene = (sceneKey, position) => {

    // Guardar el escenario y la posición de destino.
    const saved = SaveManager.save({
        scene: sceneKey,

        player: {
            x: position.x,
            y: position.y
        }
    });

    if (!saved) {
        alert("No se pudo guardar el cambio de escenario.");
        return;
    }

    // Iniciar el nuevo escenario.
    navigation.start(sceneKey, {
        saveData: SaveManager.load()
    });

    // Recuperar los controles.
    touchControls.reset();

    touchControlsElement.classList.remove("hidden");
    backMenuButton.classList.remove("hidden");

    HUDManager.show();
    HUDManager.refresh();
};

game.events.on(
    "travel-to-scene",
    handleTravelToScene
);

// =====================================
// CONTROLES DEL NAVEGADOR
// =====================================

// Evitar que las flechas y el espacio
// desplacen la página durante el juego.
const handleBrowserKeyDown = (event) => {
    const blockedKeys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        " "
    ];

    if (
        mainMenu.classList.contains("hidden") &&
        blockedKeys.includes(event.key)
    ) {
        event.preventDefault();
    }
};

window.addEventListener(
    "keydown",
    handleBrowserKeyDown
);

// =====================================
// LIMPIEZA GENERAL
// =====================================

game.events.once("destroy", () => {
    game.events.off(
        "interaction-open",
        handleInteractionOpen
    );

    game.events.off(
        "travel-to-airport",
        handleTravelToAirport
    );

    game.events.off(
        "start-next-chapter",
        handleStartNextChapter
    );

    game.events.off(
        "travel-to-scene",
        handleTravelToScene
    );

    window.removeEventListener(
        "keydown",
        handleBrowserKeyDown
    );

    audioManager.destroy();
    menuManager.destroy();
    gameOverManager.destroy();
    touchControls.destroy();
});
