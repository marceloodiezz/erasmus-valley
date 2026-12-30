class AmalfiScene extends Phaser.Scene {

    constructor() {
        super("AmalfiScene");
    }

    init(data = {}) {
        this.startData = data;
    }

    // =====================================
    // CARGA DE RECURSOS
    // =====================================

    preload() {
        Player.preload(this);

        this.load.image(
            "amalfi-map",
            "assets/maps/chapter3/amalfi.png"
        );

        NPC.preload(this, "Lara");
        NPC.preload(this, "Deva");
        NPC.preload(this, "Pablo");
        NPC.preload(this, "Miguel");
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        this.roomWidth = SceneUtils.MAP_WIDTH;
        this.roomHeight = SceneUtils.MAP_HEIGHT;

        // Límites del escenario.
        this.physics.world.setBounds(
            0, 0,
            this.roomWidth,
            this.roomHeight
        );

        // Mostrar el mapa.
        this.add.image(
            0, 0, "amalfi-map"
        ).setOrigin(0);

        // Colisiones.
        this.obstacles = this.physics.add.staticGroup();
        this.createCollisions();

        // =====================================
        // PROTAGONISTA
        // =====================================

        const savedPlayer = this.startData.saveData?.player;

        this.player = new Player(
            this,
            savedPlayer?.x ?? 130,
            savedPlayer?.y ?? 312
        );

        this.player.resetMovement();

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // =====================================
        // PERSONAJES NO JUGABLES
        // =====================================

        this.createFriends();

        // =====================================
        // CÁMARA
        // =====================================

        this.cameras.main.setBackgroundColor("#559da8");

        this.resizeCamera();

        this.scale.on("resize", this.resizeCamera, this);

        // =====================================
        // DIÁLOGOS
        // =====================================

        this.dialog = new DialogManager((id, value) => {
            this.saveProgress({ [id]: value });
        });

        // =====================================
        // CONTROLADORES DE MISIONES
        // =====================================

        this.amalfiController = new AmalfiController(this);

        // =====================================
        // INTERFACES BLOQUEANTES
        // =====================================

        this.modalManagers = [
            this.amalfiController.budget
        ];

        // =====================================
        // INTERACCIONES
        // =====================================

        const interactions = amalfiInteractions.map(
            interaction => ({
                ...interaction,

                hitbox: interaction.hitbox
                    ? { ...interaction.hitbox }
                    : null
            })
        );

        this.interactionManager = new InteractionManager(
            this,
            this.player,
            interactions,
            this.dialog,
            this.amalfiController.getHandlers()
        );

        // =====================================
        // MOVIMIENTO DE LOS NPC
        // =====================================

        this.createNPCMovement();

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on("pause", this.handlePause, this);

        // Guardar al entrar en la Costa Amalfitana.
        const saved = this.saveProgress();

        // Crear el checkpoint inicial del viaje.
        if (saved) {
            this.createTripCheckpoint();
        }

        // Guardar al cerrar o recargar la página.
        this.handlePageHide = () => {
            const menu = document.getElementById("main-menu");

            if (
                this.scene.isActive() &&
                menu?.classList.contains("hidden")
            ) {
                this.amalfiController.returnManager.persist();

                this.saveProgress();
            }
        };

        window.addEventListener(
            "pagehide",
            this.handlePageHide
        );

        // =====================================
        // LIMPIEZA
        // =====================================

        this.events.once("shutdown", () => {
            this.scale.off(
                "resize",
                this.resizeCamera,
                this
            );

            this.events.off(
                "pause",
                this.handlePause,
                this
            );

            window.removeEventListener(
                "pagehide",
                this.handlePageHide
            );

            this.amalfiController.destroy();

            this.interactionManager.destroy();
            this.dialog.destroy();
        });

        // =====================================
        // INTRODUCCIÓN
        // =====================================

        this.amalfiController.showIntroduction();
        this.amalfiController.returnManager.restore();
    }

    // =====================================
    // CREACIÓN DE LOS AMIGOS
    // =====================================

    createFriends() {
        this.lara = new NPC(
            this,
            "Lara",
            175,
            355,
            "down"
        );

        this.deva = new NPC(
            this,
            "Deva",
            335,
            355,
            "down"
        );

        this.pablo = new NPC(
            this,
            "Pablo",
            520,
            355,
            "down"
        );

        this.miguel = new NPC(
            this,
            "Miguel",
            735,
            85,
            "down"
        );

        const friends = [
            this.lara,
            this.deva,
            this.pablo,
            this.miguel
        ];

        friends.forEach(friend => {
            this.physics.add.collider(
                this.player.sprite,
                friend.sprite
            );

            this.physics.add.collider(
                friend.sprite,
                this.obstacles
            );
        });
    }

    // =====================================
    // MOVIMIENTO DE LOS NPC
    // =====================================

    createNPCMovement() {
        this.npcMovement = new NPCMovementManager(this);

        amalfiPatrols.forEach(patrol => {

            const npc = this[patrol.id];

            this.npcMovement.addPatrol(
                patrol.id,
                npc,
                patrol.points,
                {
                    speed: patrol.speed,
                    waitTime: patrol.waitTime,
                    initialWait: patrol.initialWait
                }
            );
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {
        // Edificios.
        this.addObstacle(12, 0, 110, 172);
        this.addObstacle(132, 0, 110, 172);
        this.addObstacle(252, 0, 110, 172);
        this.addObstacle(372, 0, 110, 172);

        // Mesas exteriores de la pizzería.
        this.addObstacle(136, 170, 42, 15);
        this.addObstacle(202, 170, 42, 15);

        // Paredes del mirador.
        this.addObstacle(532, 10, 408, 10);
        this.addObstacle(532, 10, 10, 155);
        this.addObstacle(930, 10, 10, 155);

        // Barandillas del mirador.
        // Mantener libre el acceso central.
        this.addObstacle(532, 154, 152, 32);
        this.addObstacle(788, 154, 152, 32);

        // Bancos del mirador.
        this.addObstacle(606, 34, 70, 24);
        this.addObstacle(798, 34, 70, 24);

        // Macetas del mirador.
        this.addObstacle(553, 56, 27, 24);
        this.addObstacle(888, 56, 27, 24);

        // Marquesina del autobús.
        this.addObstacle(52, 248, 156, 58);

        // Señal de autobús.
        this.addObstacle(232, 274, 8, 30);

        // Bancos del paseo marítimo.
        this.addObstacle(296, 252, 72, 26);
        this.addObstacle(496, 252, 72, 26);
        this.addObstacle(586, 252, 72, 26);
        this.addObstacle(796, 252, 72, 26);

        // Bases de las sombrillas.
        this.addObstacle(103, 383, 14, 14);
        this.addObstacle(271, 383, 14, 14);
        this.addObstacle(439, 383, 14, 14);
        this.addObstacle(607, 383, 14, 14);
        this.addObstacle(775, 383, 14, 14);

        // Límite del mar.
        this.addObstacle(0, 487, 960, 89);
    }

    // =====================================
    // CREACIÓN DE OBSTÁCULOS
    // =====================================

    addObstacle(x, y, width, height) {
        return SceneUtils.addObstacleFromTopLeft(
            this,
            x,
            y,
            width,
            height
        );
    }

    // =====================================
    // CHECKPOINT DEL VIAJE
    // =====================================

    createTripCheckpoint() {

        const checkpoint =
            CheckpointManager.load();

        // No sustituir el checkpoint al recargar.
        if (
            checkpoint?.chapter === 3 &&

            checkpoint.scene === "AmalfiScene" &&

            checkpoint.objective === "completeTrip" &&

            checkpoint.decisions?.chapter3_selected_trip
                === "amalfi"
        ) {

            return true;
        }

        return CheckpointManager.capture();
    }

    // =====================================
    // GUARDADO
    // =====================================

    saveProgress(decisions = {}) {
        return SaveManager.save({
            scene: "AmalfiScene",

            player: {
                x: this.player.sprite.x,
                y: this.player.sprite.y
            },

            decisions
        });
    }

    // =====================================
    // PAUSA
    // =====================================

    handlePause() {
        this.player.resetMovement();

        this.npcMovement.stopAll();

        this.amalfiController.budget.close();

        this.amalfiController.returnManager.persist();

        this.interactionManager.reset(false);
    }

    // =====================================
    // CÁMARA
    // =====================================

    resizeCamera() {
        SceneUtils.resizeCamera(
            this,
            this.roomWidth,
            this.roomHeight
        );
    }

    // =====================================
    // ACTUALIZACIÓN
    // =====================================

    update(time, delta) {

        // Movimiento de los personajes.
        this.npcMovement.update(delta);

        // Temporizador del último autobús.
        this.amalfiController.returnManager.update(delta);

        if (SceneUtils.isGameplayBlocked(this)) {
            this.player.resetMovement();
            return;
        }

        this.player.update();
        this.interactionManager.update();
    }
}