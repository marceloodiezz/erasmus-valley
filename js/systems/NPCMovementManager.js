class NPCMovementManager {

    constructor(scene) {
        this.scene = scene;

        this.patrols = [];

        // Distancia a la que un NPC deja de caminar.
        this.interactionDistance = 115;
    }

    // =====================================
    // REGISTRAR UN NPC
    // =====================================

    addPatrol(id, npc, points, options = {}) {

        if (!npc || points.length === 0) {
            return;
        }

        this.patrols.push({
            id,
            npc,

            points,

            currentPoint: 0,

            speed: options.speed ?? 40,

            waitTime: options.waitTime ?? 2000,

            remainingWait: options.initialWait ?? 1000,

            moving: false
        });
    }

    // =====================================
    // ACTUALIZAR MOVIMIENTO
    // =====================================

    update(delta) {

        const blocked = SceneUtils.isGameplayBlocked(this.scene);

        this.patrols.forEach(patrol => {

            const npc = patrol.npc;

            // Sincronizar la interacción con el sprite.
            this.scene.interactionManager.moveInteraction(
                patrol.id,
                npc.sprite.x,
                npc.sprite.y
            );

            // No caminar durante diálogos o minijuegos.
            if (blocked || this.isPlayerNearby(npc)) {
                this.stopPatrol(patrol);
                return;
            }

            // Esperar antes de continuar el recorrido.
            if (patrol.remainingWait > 0) {

                patrol.remainingWait -= delta;

                return;
            }

            // Desplazarse hacia el siguiente punto.
            this.moveToPoint(patrol, delta);
        });
    }

    // =====================================
    // DETECTAR A AMANDA
    // =====================================

    isPlayerNearby(npc) {
        const player = this.scene.player;

        if (!player?.sprite?.body || !npc.sprite.body) {
            return false;
        }

        const playerPosition = player.sprite.body.center;

        const npcPosition = npc.sprite.body.center;

        const distance = Math.hypot(
            playerPosition.x - npcPosition.x,
            playerPosition.y - npcPosition.y
        );

        return distance <= this.interactionDistance;
    }

    // =====================================
    // SEGUIR EL RECORRIDO
    // =====================================

    moveToPoint(patrol, delta) {
        const npc = patrol.npc;

        const target = patrol.points[patrol.currentPoint];

        const dx = target.x - npc.sprite.x;
        const dy = target.y - npc.sprite.y;

        const distance = Math.hypot(dx, dy);

        // Se ha alcanzado el punto de destino.
        if (distance <= 4) {

            this.stopPatrol(patrol);

            // Continuar cíclicamente por la ruta.
            patrol.currentPoint =
                (patrol.currentPoint + 1) %
                patrol.points.length;

            patrol.remainingWait = patrol.waitTime;

            return;
        }

        // Reducir la velocidad al acercarse al destino
        // para evitar sobrepasarlo.
        const speed = Math.min(
            patrol.speed,
            distance / Math.max(delta / 1000, 0.001)
        );

        npc.move(dx, dy, speed);

        patrol.moving = true;
    }

    // =====================================
    // DETENER UN NPC
    // =====================================

    stopPatrol(patrol) {
        if (!patrol.moving) {
            return;
        }

        patrol.npc.stop();

        patrol.moving = false;
    }

    // =====================================
    // DETENER TODOS LOS NPC
    // =====================================

    stopAll() {
        this.patrols.forEach(patrol => {
            this.stopPatrol(patrol);
        });
    }
}