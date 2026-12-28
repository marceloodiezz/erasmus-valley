class SceneUtils {

    static MAP_WIDTH = 960;
    static MAP_HEIGHT = 576;

    static resizeCamera(scene, mapWidth, mapHeight) {
        const width = scene.scale.width;
        const height = scene.scale.height;

        if (width <= 0 || height <= 0) {
            return;
        }

        const camera = scene.cameras.main;

        camera.setViewport(0, 0, width, height);

        camera.setZoom(
            Math.min(
                width / mapWidth,
                height / mapHeight
            )
        );

        camera.centerOn(
            mapWidth / 2,
            mapHeight / 2
        );
    }

    static addObstacle(scene, x, y, width, height) {
        const zone = scene.add.zone(x, y, width, height);

        scene.physics.add.existing(zone, true);
        scene.obstacles.add(zone);

        return zone;
    }

    static addObstacleFromTopLeft(scene, x, y, width, height) {
        return this.addObstacle(
            scene,
            x + width / 2,
            y + height / 2,
            width,
            height
        );
    }

    // =====================================
    // COMPROBAR INTERFACES ABIERTAS
    // =====================================

    static isModalOpen(scene) {
        const managers = scene.modalManagers ?? [];

        return managers.some(
            manager => manager?.isOpen() === true
        );
    }

    // =====================================
    // BLOQUEAR MOVIMIENTO E INTERACCIONES
    // =====================================

    static isGameplayBlocked(scene) {
        return (
            Boolean(scene.endingActive) ||
            Boolean(scene.dialog?.isOpen()) ||
            this.isModalOpen(scene)
        );
    }
}