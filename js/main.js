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

    scene: [RoomScene, AirportScene]
};

const game = new Phaser.Game(config);

// =====================================
// ESCENA ACTUAL
// =====================================

const playableScenes = [
    "RoomScene",
    "AirportScene"
];

function getActiveGameScene() {
    for (const key of playableScenes) {
        const scene = game.scene.getScene(key);

        if (scene.scene.isActive()) {
            return scene;
        }
    }

    return null;
}

function getCurrentGameScene() {
    for (const key of playableScenes) {
        const scene = game.scene.getScene(key);

        if (
            scene.scene.isActive() ||
            scene.scene.isPaused()
        ) {
            return scene;
        }
    }

    return null;
}

function getSavedSceneKey(saveData) {
    return playableScenes.includes(saveData?.scene)
        ? saveData.scene
        : "RoomScene";
}

// =====================================
// ELEMENTOS DEL MENÚ
// =====================================

const mainMenu = document.getElementById("main-menu");
const newGameButton = document.getElementById("new-game");
const continueGameButton = document.getElementById("continue-game");
const backMenuButton = document.getElementById("back-menu");
const touchControlsElement = document.getElementById("touch-controls");

// Presentación del capítulo.
const chapterIntroElement = document.getElementById("chapter-intro");
const chapterTitleElement = document.getElementById("chapter-title");
const chapterSubtitleElement = document.getElementById("chapter-subtitle");
const chapterStartButton = document.getElementById("chapter-start");

// =====================================
// PANTALLA ERASMUS OVER
// =====================================

const gameOverElement = document.getElementById("game-over");

const gameOverComment = document.getElementById(
    "game-over-comment"
);

const gameOverCheckpointName = document.getElementById(
    "game-over-checkpoint-name"
);

const gameOverRetryButton = document.getElementById(
    "game-over-retry"
);

// Mensajes según el objetivo actual.
const gameOverMessages = {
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
    }
};

function showGameOver() {

    // Evitar mostrar la derrota dos veces.
    if (!gameOverElement.classList.contains("hidden")) {
        return;
    }

    // Obtener el objetivo actual.
    const objective = ObjectiveManager.getCurrent();

    const message = gameOverMessages[objective] ?? {
        comment: "Amanda necesita unas vacaciones de su Erasmus.",
        checkpoint: "Último punto de control"
    };

    // Preparar los textos de la pantalla.
    gameOverComment.textContent = message.comment;
    gameOverCheckpointName.textContent = message.checkpoint;

    // Detener el escenario y las interacciones.
    const scene = getActiveGameScene();

    if (scene) {
        // Detener el movimiento de Amanda.
        scene.player?.resetMovement();

        // Pausar la escena actual.
        scene.scene.pause();
    }

    // Desactivar el joystick.
    touchControls.reset();
    touchControlsElement.classList.add("hidden");

    // Ocultar la navegación del juego.
    backMenuButton.classList.add("hidden");

    // Mantener ocultos los demás paneles principales.
    mainMenu.classList.add("hidden");
    chapterIntroElement.classList.add("hidden");

    // Ocultar el HUD.
    HUDManager.hide();

    // Mostrar la pantalla de derrota.
    gameOverElement.classList.remove("hidden");
}

// Mostrar Erasmus Over cuando se agota la salud mental.
window.addEventListener("erasmus-over", showGameOver);

// =====================================
// REINTENTAR DESDE EL CHECKPOINT
// =====================================

gameOverRetryButton.addEventListener("click", () => {
    gameOverRetryButton.blur();

    // Recuperar el último punto de control.
    const saveData = CheckpointManager.restore();

    if (!saveData) {
        alert("No se ha podido recuperar el punto de control.");
        return;
    }

    // Detener cualquier escena anterior,
    // incluso si estaba pausada.
    for (const key of playableScenes) {
        game.scene.stop(key);
    }

    // Ocultar la pantalla de derrota y el menú.
    gameOverElement.classList.add("hidden");
    mainMenu.classList.add("hidden");
    chapterIntroElement.classList.add("hidden");

    // Recuperar los controles.
    backMenuButton.classList.remove("hidden");

    touchControls.reset();
    touchControlsElement.classList.remove("hidden");

    // Recuperar la escena del checkpoint.
    const sceneKey = getSavedSceneKey(saveData);

    game.scene.start(sceneKey, {
        saveData
    });

    // Recuperar el HUD.
    HUDManager.show();
    HUDManager.refresh();
});

const touchControls = new TouchControls((x, y) => {
    const scene = getActiveGameScene();

    if (!scene?.player) {
        return;
    }

    // No permitir movimiento durante diálogos,
    // minijuegos o secuencias narrativas.
    if (
        scene.endingActive ||
        scene.dialog?.isOpen() ||
        scene.learningAgreement?.isOpen() ||
        scene.suitcase?.isOpen() ||
        scene.checkIn?.isOpen() ||
        scene.security?.isOpen() ||
        scene.board?.isOpen() ||
        scene.chapterJourney?.isOpen() ||
        scene.chapterComplete?.isOpen()
    ) {
        return;
    }

    scene.player.setTouchDirection(x, y);
});

// Las escenas pueden avisar cuando comienza una interacción.
game.events.on("interaction-open", () => {
    touchControls.reset();
});

// =====================================
// TRANSICIÓN AL AEROPUERTO
// =====================================

game.events.on("travel-to-airport", () => {

    // Detener la habitación.
    game.scene.stop("RoomScene");

    // Reiniciar el joystick.
    touchControls.reset();

    // Iniciar el aeropuerto.
    // AirportScene guardará la nueva escena al crearse.
    game.scene.start("AirportScene");

    // Recuperar los controles generales.
    touchControlsElement.classList.remove("hidden");
    backMenuButton.classList.remove("hidden");

    // Actualizar el HUD.
    HUDManager.show();
    HUDManager.refresh();
});

// Actualizar el botón Continuar.
function refreshContinueButton() {
    continueGameButton.disabled = !SaveManager.hasSave();
}

// Comprobar si existe una partida guardada.
refreshContinueButton();

// =====================================
// NUEVA PARTIDA
// =====================================

newGameButton.addEventListener("click", () => {
    newGameButton.blur();

    // Detener la escena anterior, si existe.
    for (const key of playableScenes) {
        game.scene.stop(key);
    }

    // Preparar los textos del capítulo.
    chapterTitleElement.textContent = chapter1Intro.title;
    chapterSubtitleElement.textContent = chapter1Intro.subtitle;

    // Mostrar la presentación.
    chapterIntroElement.classList.remove("hidden");
    mainMenu.classList.add("hidden");

    // Ocultar los controles durante la presentación.
    backMenuButton.classList.add("hidden");

    touchControls.reset();
    touchControlsElement.classList.add("hidden");

    HUDManager.hide();
});

// =====================================
// COMENZAR CAPÍTULO 1
// =====================================

chapterStartButton.addEventListener("click", () => {
    chapterStartButton.blur();

    // Crear una nueva partida desde cero.
    SaveManager.clear();

    const created = SaveManager.save(
        SaveManager.createDefault()
    );

    if (!created) {
        alert("No se pudo crear la partida.");
        return;
    }

    // Eliminar checkpoints de partidas anteriores.
    CheckpointManager.clear();

    // Crear el primer checkpoint del capítulo.
    CheckpointManager.capture();

    // Ocultar la presentación.
    chapterIntroElement.classList.add("hidden");

    // Mostrar la interfaz del juego.
    backMenuButton.classList.remove("hidden");

    touchControls.reset();
    touchControlsElement.classList.remove("hidden");

    // Iniciar la habitación y su conversación inicial.
    game.scene.start("RoomScene", {
        newGame: true,
        showIntro: true
    });

    HUDManager.show();
});

// =====================================
// CONTINUAR PARTIDA
// =====================================

continueGameButton.addEventListener("click", () => {
    continueGameButton.blur();

    const saveData = SaveManager.load();

    if (!saveData) {
        refreshContinueButton();
        return;
    }

    // =====================================
    // COMPROBAR ERASMUS OVER
    // =====================================

    if (saveData.mentalHealth <= 0) {
        mainMenu.classList.add("hidden");
        showGameOver();
        return;
    }

    // =====================================
    // RECUPERAR ESCENARIO
    // =====================================

    const sceneKey = getSavedSceneKey(saveData);
    const currentScene = getCurrentGameScene();

    let resumedPausedScene = false;

    if (
        currentScene &&
        currentScene.scene.key === sceneKey &&
        currentScene.scene.isPaused()
    ) {

        // Reanudar la escena existente.
        currentScene.scene.resume();

        resumedPausedScene = true;

    } else {

        // Detener cualquier escenario anterior.
        for (const key of playableScenes) {
            game.scene.stop(key);
        }

        // Recuperar la escena guardada.
        game.scene.start(sceneKey, {
            saveData
        });
    }

    // =====================================
    // RESTAURAR INTERFAZ
    // =====================================

    mainMenu.classList.add("hidden");
    chapterIntroElement.classList.add("hidden");

    backMenuButton.classList.remove("hidden");

    touchControls.reset();
    touchControlsElement.classList.remove("hidden");

    HUDManager.show();
    HUDManager.refresh();

    // =====================================
    // RECUPERAR FINAL DEL CAPÍTULO 1
    // =====================================

    // Cuando Phaser reanuda una escena pausada,
    // no vuelve a ejecutar su método create().
    //
    // Por eso recuperamos aquí la secuencia final
    // si Amanda ya ha embarcado.

    if (
        resumedPausedScene &&
        sceneKey === "AirportScene"
    ) {

        const airport = game.scene.getScene(
            "AirportScene"
        );

        airport.resumeChapter1Ending();
    }

    // Cuando la escena se crea desde cero,
    // AirportScene.create() se encarga de
    // recuperar la secuencia final.
});

// =====================================
// VOLVER AL MENÚ
// =====================================

backMenuButton.addEventListener("click", () => {
    backMenuButton.blur();

    // Obtener la escena en la que está Amanda.
    const scene = getActiveGameScene();

    if (scene) {
        // Guardar el progreso y la posición.
        scene.saveProgress();

        // Detener el movimiento antes de pausar.
        scene.player.resetMovement();

        // Pausar el escenario actual.
        scene.scene.pause();
    }

    // Ocultar la interfaz del juego.
    HUDManager.hide();

    touchControls.reset();
    touchControlsElement.classList.add("hidden");

    // Mostrar el menú principal.
    mainMenu.classList.remove("hidden");
    backMenuButton.classList.add("hidden");

    // Actualizar el botón Continuar.
    refreshContinueButton();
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