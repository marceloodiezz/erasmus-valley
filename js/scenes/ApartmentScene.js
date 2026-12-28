class ApartmentScene extends Phaser.Scene {

    constructor() {
        super("ApartmentScene");
    }

    init(data = {}) {
        this.startData = data;
    }

    // =====================================
    // CARGA DE RECURSOS
    // =====================================

    preload() {
        Player.preload(this);
        NPC.preload(this, "Lara");

        this.load.image(
            "apartment-map",
            "assets/maps/chapter2/room_amanda_salerno.png"
        );
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        const friendsAtStreet =
            SaveManager.load()?.chapter === 3 ||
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
            0, 0, "apartment-map"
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
            savedPlayer?.x ?? 190,
            savedPlayer?.y ?? 270
        );

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // =====================================
        // COMPAÑERA DE PISO
        // =====================================

        if (!friendsAtStreet) {
            this.lara = new NPC(
                this,
                "Lara",
                802,
                340,
                "down"
            );

            // Colisión entre Amanda y Lara.
            this.physics.add.collider(
                this.player.sprite,
                this.lara.sprite
            );

            // Colisiones de Lara con el mobiliario.
            this.physics.add.collider(
                this.lara.sprite,
                this.obstacles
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

        this.apartmentController = new ApartmentController(this);

        this.apartmentController.checkPreparation();

        // =====================================
        // INTERACCIONES
        // =====================================

        this.interactionManager = new InteractionManager(
            this,
            this.player,

            friendsAtStreet
                ? apartmentInteractions.filter(
                    interaction => interaction.id !== "lara"
                )
                : apartmentInteractions,

            this.dialog,
            this.apartmentController.getHandlers()
        );

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on("pause", this.handlePause, this);

        // Guardar al cerrar o recargar la página.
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

            this.interactionManager.destroy();
            this.dialog.destroy();
        });

        // =====================================
        // INTRODUCCIÓN DEL CAPÍTULO
        // =====================================

        const saveData = SaveManager.load();

        if (
            saveData?.chapter === 2 &&
            !saveData.decisions.chapter2_intro_seen
        ) {
            this.showIntroduction();
        }

        if (
            saveData?.chapter === 3 &&
            !saveData.decisions.chapter3_intro_seen
        ) {
            this.showChapter3Introduction();
        }
    }

    // =====================================
    // INTRODUCCIÓN DEL CAPÍTULO 2
    // =====================================

    showIntroduction() {
        this.player.resetMovement();

        this.dialog.open({
            lines: chapter2Intro.lines
        }, () => {
            this.saveProgress({
                chapter2_intro_seen: true
            });
        });
    }

    // =====================================
    // INTRODUCCIÓN DEL CAPÍTULO 3
    // =====================================

    showChapter3Introduction() {
        this.player.resetMovement();

        this.dialog.open({
            lines: chapter3Intro.lines
        }, () => {
            this.saveProgress({
                chapter3_intro_seen: true
            });
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {
        // Paredes exteriores.
        this.addObstacle(0, 0, 960, 90);
        this.addObstacle(0, 90, 54, 440);
        this.addObstacle(906, 90, 54, 440);
        this.addObstacle(0, 530, 960, 46);

        // Paredes interiores.
        this.addObstacle(482, 90, 22, 284);
        this.addObstacle(482, 450, 22, 80);

        // Separación de la cocina.
        this.addObstacle(504, 264, 171, 36);
        this.addObstacle(756, 264, 150, 36);

        // Habitación.
        this.addObstacle(76, 110, 154, 108);
        this.addObstacle(318, 110, 151, 77);
        this.addObstacle(361, 208, 49, 46);
        this.addObstacle(80, 440, 71, 61);

        // Cocina.
        this.addObstacle(509, 96, 56, 130);
        this.addObstacle(568, 96, 334, 61);
        this.addObstacle(654, 179, 133, 56);
        this.addObstacle(615, 192, 36, 39);
        this.addObstacle(790, 192, 35, 39);

        // Salón.
        this.addObstacle(524, 322, 168, 76);
        this.addObstacle(631, 420, 114, 52);
        this.addObstacle(855, 340, 45, 135);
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
            scene: "ApartmentScene",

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