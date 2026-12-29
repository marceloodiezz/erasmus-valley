class ReturnAirportScene extends Phaser.Scene {

    constructor() {

        super("ReturnAirportScene");
    }

    init(data = {}) {

        this.startData = data;
    }

    // =====================================
    // CARGA DE RECURSOS
    // =====================================

    preload() {

        Player.preload(this);

        NPC.preload(this, "Miguel");

        this.load.image(
            "return-airport-map",

            "assets/maps/chapter4/airport_christmas.png"
        );
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {

        this.roomWidth = SceneUtils.MAP_WIDTH;

        this.roomHeight = SceneUtils.MAP_HEIGHT;

        this.physics.world.setBounds(
            0,
            0,
            this.roomWidth,
            this.roomHeight
        );

        // Mostrar el aeropuerto.
        this.add.image(
            0,
            0,
            "return-airport-map"
        ).setOrigin(0);

        // Colisiones.
        this.obstacles =
            this.physics.add.staticGroup();

        this.createCollisions();

        // =====================================
        // PROTAGONISTA
        // =====================================

        const savedPlayer =
            this.startData.saveData?.player;

        const arrival =
            chapter4AirportJourney.arrival;

        this.player = new Player(
            this,

            savedPlayer?.x ?? arrival.player.x,

            savedPlayer?.y ?? arrival.player.y
        );

        this.player.resetMovement();

        this.physics.add.collider(
            this.player.sprite,

            this.obstacles
        );

        // =====================================
        // MIGUEL
        // =====================================

        this.miguel = new NPC(
            this,

            "Miguel",

            arrival.miguel.x,

            arrival.miguel.y,

            "down"
        );

        this.physics.add.collider(
            this.player.sprite,

            this.miguel.sprite
        );

        // =====================================
        // CÁMARA
        // =====================================

        this.cameras.main.setBackgroundColor(
            "#172c30"
        );

        this.resizeCamera();

        this.scale.on(
            "resize",

            this.resizeCamera,

            this
        );

        // =====================================
        // DIÁLOGOS
        // =====================================

        this.dialog = new DialogManager(
            (id, value) => {

                this.saveProgress({
                    [id]: value
                });
            }
        );

        this.modalManagers = [];

        // =====================================
        // INTERACCIONES
        // =====================================

        const interactions = [
            {
                id: "miguel",

                name: "Miguel",

                x: arrival.miguel.x,

                y: arrival.miguel.y + 30,

                promptX: arrival.miguel.x,

                promptY: arrival.miguel.y - 50,

                hitbox: {

                    x: arrival.miguel.x,

                    y: arrival.miguel.y,

                    width: 60,

                    height: 85
                },

                action: "Hablar"
            }
        ];

        this.interactionManager =
            new InteractionManager(

                this,

                this.player,

                interactions,

                this.dialog,

                {
                    miguel: () => {

                        this.interactWithMiguel();
                    }
                }
            );

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on(
            "pause",

            this.handlePause,

            this
        );

        this.saveProgress();

        this.handlePageHide = () => {

            const menu =
                document.getElementById("main-menu");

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
    }

    // =====================================
    // HABLAR CON MIGUEL
    // =====================================

    interactWithMiguel() {

        this.miguel.facePlayer(
            this.player
        );

        // Conversación provisional.
        // Se ampliará durante el bloque 13.6.
        this.dialog.open({

            speaker: "Miguel",

            text: "Ya hemos llegado. Vamos a comprobar que tienes todo antes de ir a facturar."
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {

        // Paredes exteriores.
        this.addObstacle(0, 0, 960, 88);
        this.addObstacle(0, 88, 40, 442);
        this.addObstacle(920, 88, 40, 442);
        this.addObstacle(0, 530, 960, 46);

        // Tablón de vuelos.
        this.addObstacle(176, 100, 224, 100);

        // Mostradores de facturación.
        this.addObstacle(70, 251, 302, 110);

        // Barrera de la cola.
        this.addObstacle(100, 385, 250, 24);

        // Puertas y zona de embarque.
        this.addObstacle(532, 152, 364, 64);

        // Controles de seguridad.
        this.addObstacle(552, 245, 80, 110);
        this.addObstacle(678, 245, 80, 110);

        // Árbol de Navidad.
        this.addObstacle(743, 445, 65, 50);

        // Regalos del árbol.
        this.addObstacle(710, 478, 35, 29);
        this.addObstacle(805, 475, 55, 33);

        // Macetas inferiores.
        this.addObstacle(390, 474, 40, 45);
        this.addObstacle(543, 474, 40, 45);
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

            scene: "ReturnAirportScene",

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