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
game.events.on("interaction-open", () => {
    touchControls.reset();
});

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

game.events.on("travel-to-airport", () => {
    navigation.start("AirportScene");

    touchControls.reset();

    touchControlsElement.classList.remove("hidden");
    backMenuButton.classList.remove("hidden");

    HUDManager.show();
    HUDManager.refresh();
});

// =====================================
// CONTROLES DEL NAVEGADOR
// =====================================

// Evitar que las flechas y el espacio
// desplacen la página durante el juego.
window.addEventListener("keydown", (event) => {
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
});