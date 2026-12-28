class GameNavigation {

    constructor(game) {
        this.game = game;
    }

    // =====================================
    // INICIAR UNA ESCENA
    // =====================================

    start(sceneKey, data = {}) {
        SceneRegistry.stopAll(this.game);

        this.game.scene.start(sceneKey, data);
    }

    // =====================================
    // DETENER TODAS LAS ESCENAS
    // =====================================

    stopAll() {
        SceneRegistry.stopAll(this.game);
    }

    // =====================================
    // PAUSAR LA ESCENA ACTIVA
    // =====================================

    pauseActive() {
        const scene = SceneRegistry.getActiveScene(this.game);

        if (!scene) {
            return null;
        }

        scene.saveProgress();
        scene.player?.resetMovement();
        scene.dialog?.suspend();
        scene.scene.pause();

        return scene;
    }

    // =====================================
    // CONTINUAR PARTIDA
    // =====================================

    resumeSaved(saveData) {
        const sceneKey = SceneRegistry.getSavedSceneKey(
            saveData
        );

        const currentScene = SceneRegistry.getCurrentScene(
            this.game
        );

        // Recuperar una escena que ya estaba pausada.
        if (
            currentScene &&
            currentScene.scene.key === sceneKey &&
            currentScene.scene.isPaused()
        ) {
            currentScene.scene.resume();
            currentScene.dialog?.resume();

            return {
                sceneKey,
                resumedPausedScene: true
            };
        }

        // Si no existe una escena pausada compatible,
        // crearla desde los datos guardados.
        this.start(sceneKey, { saveData });

        return {
            sceneKey,
            resumedPausedScene: false
        };
    }
}