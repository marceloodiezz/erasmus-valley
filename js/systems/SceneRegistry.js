class SceneRegistry {

    static SCENES = [
        {
            key: "RoomScene",
            sceneClass: RoomScene
        },
        {
            key: "AirportScene",
            sceneClass: AirportScene
        },
        {
            key: "ApartmentScene",
            sceneClass: ApartmentScene
        },
        {
            key: "StreetScene",
            sceneClass: StreetScene
        },
        {
            key: "UniversityScene",
            sceneClass: UniversityScene
        },
        {
            key: "AmalfiScene",
            sceneClass: AmalfiScene
        },
        {
            key: "DolomitesScene",
            sceneClass: DolomitesScene
        },
        {
            key: "ReturnAirportScene",
            sceneClass: ReturnAirportScene
        },
        {
            key: "HomecomingScene",
            sceneClass: HomecomingScene
        }
    ];

    static getSceneClasses() {
        return this.SCENES.map(scene => scene.sceneClass);
    }

    static getSceneKeys() {
        return this.SCENES.map(scene => scene.key);
    }

    static getActiveScene(game) {
        for (const { key } of this.SCENES) {
            const scene = game.scene.getScene(key);

            if (scene.scene.isActive()) {
                return scene;
            }
        }

        return null;
    }

    static getCurrentScene(game) {
        for (const { key } of this.SCENES) {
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

    static getSavedSceneKey(saveData) {
        const key = saveData?.scene;

        return this.SCENES.some(scene => scene.key === key)
            ? key
            : "RoomScene";
    }

    static stopAll(game) {
        for (const { key } of this.SCENES) {
            game.scene.stop(key);
        }
    }
}