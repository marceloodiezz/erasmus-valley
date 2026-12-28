class NPCMovementManager {

    constructor(scene) {
        this.scene = scene;

        this.patrols = [];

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

            moving: false,

            oneWay: false,

            arrived: false
        });
    }

    // =====================================
    // ENVIAR UN NPC A UN DESTINO
    // =====================================

    sendTo(id, points, speed = 150) {

        const patrol = this.patrols.find(
            item => item.id === id
        );

        if (!patrol || points.length === 0) {
            return false;
        }

        this.stopPatrol(patrol);

        // Sustituir su recorrido habitual.
        patrol.points = points.map(
            point => ({ ...point })
        );

        patrol.currentPoint = 0;

        patrol.speed = speed;

        // No esperar entre los puntos de la ruta.
        patrol.remainingWait = 0;

        patrol.oneWay = true;

        patrol.arrived = false;

        return true;
    }

    // =====================================
    // CONSULTAR SI UN NPC HA LLEGADO
    // =====================================

    hasArrived(id) {

        const patrol = this.patrols.find(
            item => item.id === id
        );

        return patrol?.arrived === true;
    }

    // =====================================
    // ACTUALIZAR MOVIMIENTO
    // =====================================

    update(delta) {

        const blocked =
            SceneUtils.isGameplayBlocked(this.scene);

        this.patrols.forEach(patrol => {

            const npc = patrol.npc;

            // Sincronizar la interacción con el sprite.
            this.scene.interactionManager.moveInteraction(
                patrol.id,
                npc.sprite.x,
                npc.sprite.y
            );

            // Detenerse durante diálogos y minijuegos.
            if (blocked) {
                this.stopPatrol(patrol);
                return;
            }

            // No volver a caminar al llegar al destino.
            if (patrol.arrived) {
                return;
            }

            // Los recorridos normales se interrumpen
            // cuando Amanda se acerca.
            //
            // Los desplazamientos urgentes continúan.
            if (
                !patrol.oneWay &&
                this.isPlayerNearby(npc)
            ) {
                this.stopPatrol(patrol);
                return;
            }

            // Esperar antes de continuar el recorrido.
            if (patrol.remainingWait > 0) {

                patrol.remainingWait -= delta;

                return;
            }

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

            // Desplazamiento hacia un destino final.
            if (patrol.oneWay) {

                const lastPoint =
                    patrol.currentPoint ===
                    patrol.points.length - 1;

                if (lastPoint) {
                    patrol.arrived = true;

                    npc.setFacing("down");

                    return;
                }

                // Continuar sin esperar.
                patrol.currentPoint++;

                return;
            }

            // Recorrido cíclico habitual.
            patrol.currentPoint =
                (patrol.currentPoint + 1) %
                patrol.points.length;

            patrol.remainingWait = patrol.waitTime;

            return;
        }

        // Evitar sobrepasar el punto de destino.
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