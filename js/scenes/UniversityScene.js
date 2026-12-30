class UniversityScene extends Phaser.Scene {

    constructor() {
        super("UniversityScene");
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
            "university-map",
            "assets/maps/chapter2/university.png"
        );

        NPC.preload(this, "Profesor");
        NPC.preload(this, "Deva");
        NPC.preload(this, "Pablo");
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        this.chapter = SaveManager.load()?.chapter ?? 2;

        const friendsAtStreet =
            [3, 4].includes(this.chapter) ||
            [
                "firstPlan",
                "chapter2Completed"
            ].includes(ObjectiveManager.getCurrent());

        this.roomWidth = SceneUtils.MAP_WIDTH;
        this.roomHeight = SceneUtils.MAP_HEIGHT;

        this.physics.world.setBounds(
            0, 0,
            this.roomWidth,
            this.roomHeight
        );

        // Mostrar el mapa.
        this.add.image(
            0, 0, "university-map"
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
            savedPlayer?.x ?? 480,
            savedPlayer?.y ?? 475
        );

        this.player.resetMovement();

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // =====================================
        // PERSONAJES NO JUGABLES
        // =====================================

        // Profesor.
        this.professor = new NPC(
            this,
            "Profesor",
            390,
            145,
            "down"
        );

        this.physics.add.collider(
            this.player.sprite,
            this.professor.sprite
        );

        if (!friendsAtStreet) {
            // Deva.
            this.deva = new NPC(
                this,
                "Deva",
                705,
                282,
                "down"
            );

            // Pablo.
            this.pablo = new NPC(
                this,
                "Pablo",
                785,
                282,
                "down"
            );

            this.physics.add.collider(
                this.player.sprite,
                this.deva.sprite
            );

            this.physics.add.collider(
                this.player.sprite,
                this.pablo.sprite
            );
        }

        // =====================================
        // CÁMARA
        // =====================================

        this.cameras.main.setBackgroundColor("#172c30");

        this.resizeCamera();

        this.scale.on("resize", this.resizeCamera, this);

        // =====================================
        // DIÁLOGOS
        // =====================================

        this.dialog = new DialogManager((id, value) => {
            this.saveProgress({ [id]: value });
        });

        this.modalManagers = [];

        // =====================================
        // CONTROLADORES DE MISIONES
        // =====================================

        if (this.chapter === 4) {
            this.universityController =
                new Chapter4UniversityController(this);

            this.modalManagers = [
                this.universityController.tasks
            ];
        } else {
            this.universityController =
                new UniversityController(this);

            this.universityController.checkClassroom();
            this.universityController.checkPhysicsClass();
            this.universityController.checkFriends();
        }

        // =====================================
        // INTERACCIONES
        // =====================================

        let interactions;
        if (this.chapter === 4) {
            interactions = chapter4UniversityInteractions;
        } else {
            interactions = friendsAtStreet

                ? universityInteractions.filter(
                    interaction =>
                        interaction.id !== "deva" &&
                        interaction.id !== "pablo"
                )

                : universityInteractions;
        }

        this.interactionManager = new InteractionManager(
            this,
            this.player,
            interactions,
            this.dialog,
            this.universityController.getHandlers()
        );

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on("pause", this.handlePause, this);

        this.saveProgress();

        this.handlePageHide = () => {
            const menu = document.getElementById("main-menu");

            if (
                this.scene.isActive() &&
                menu?.classList.contains("hidden")
            ) {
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

            this.universityController.destroy?.();
            this.interactionManager.destroy();
            this.dialog.destroy();
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {
        // Paredes exteriores.
        this.addObstacle(0, 0, 960, 88);
        this.addObstacle(0, 88, 54, 426);
        this.addObstacle(906, 88, 54, 426);
        this.addObstacle(0, 514, 960, 62);

        // Separación entre aula y sala común.
        this.addObstacle(566, 88, 20, 260);

        // Paredes del pasillo.
        // Se mantienen libres las dos puertas.
        this.addObstacle(54, 348, 198, 44);
        this.addObstacle(344, 348, 384, 44);
        this.addObstacle(820, 348, 86, 44);

        // Pizarra.
        this.addObstacle(164, 88, 296, 48);

        // Mesa del profesor.
        this.addObstacle(258, 150, 108, 42);

        // Primera fila de mesas.
        this.addObstacle(92, 198, 104, 40);
        this.addObstacle(246, 198, 104, 40);
        this.addObstacle(400, 198, 104, 40);

        // Segunda fila de mesas.
        this.addObstacle(92, 272, 104, 40);
        this.addObstacle(246, 272, 104, 40);
        this.addObstacle(400, 272, 104, 40);

        // Sofás de la sala común.
        this.addObstacle(610, 108, 116, 48);
        this.addObstacle(766, 108, 116, 48);

        // Mesa de la sala común.
        this.addObstacle(686, 206, 116, 62);

        // Sillas de la sala común.
        this.addObstacle(635, 216, 34, 36);
        this.addObstacle(818, 216, 34, 36);

        // Tablón de anuncios.
        this.addObstacle(76, 394, 132, 52);

        // Mesa del pasillo.
        this.addObstacle(796, 434, 92, 56);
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
    // GUARDADO
    // =====================================

    saveProgress(decisions = {}) {
        return SaveManager.save({
            scene: "UniversityScene",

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
        this.universityController?.tasks?.close();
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

    update() {
        if (SceneUtils.isGameplayBlocked(this)) {
            this.player.resetMovement();
            return;
        }

        this.player.update();
        this.interactionManager.update();
    }
}