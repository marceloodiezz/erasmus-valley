class AirportScene extends Phaser.Scene {

    constructor() {
        super("AirportScene");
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
            "airport-map",
            "assets/maps/chapter1/airport.png"
        );
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        this.mapWidth = SceneUtils.MAP_WIDTH;
        this.mapHeight = SceneUtils.MAP_HEIGHT;

        // Límites del escenario.
        this.physics.world.setBounds(
            0, 0,
            this.mapWidth,
            this.mapHeight
        );

        // Mostrar el mapa.
        this.add.image(
            0, 0, "airport-map"
        ).setOrigin(0);

        // Crear las colisiones.
        this.obstacles = this.physics.add.staticGroup();
        this.createCollisions();

        // =====================================
        // PROTAGONISTA
        // =====================================

        const savedPlayer = this.startData.saveData?.player;

        const startX = savedPlayer?.x ?? 480;
        const startY = savedPlayer?.y ?? 465;

        this.player = new Player(
            this,
            startX,
            startY
        );

        this.player.resetMovement();

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // =====================================
        // CÁMARA
        // =====================================

        this.cameras.main.setBackgroundColor("#172c30");

        this.resizeCamera();

        this.scale.on("resize", this.resizeCamera, this);

        // =====================================
        // DIÁLOGOS
        // =====================================

        // Compatibilidad con InteractionManager.
        this.roomWidth = this.mapWidth;
        this.roomHeight = this.mapHeight;

        this.dialog = new DialogManager();

        // =====================================
        // CONTROLADORES DE MISIONES
        // =====================================

        // Facturación.
        this.checkInController = new AirportCheckInController(this);
        this.checkIn = this.checkInController.checkIn;

        // Control de seguridad.
        this.securityController = new AirportSecurityController(this);
        this.security = this.securityController.security;

        // Panel de vuelos y embarque.
        this.boardingController = new AirportBoardingController(this);
        this.board = this.boardingController.board;

        // =====================================
        // FINAL DEL CAPÍTULO 1
        // =====================================

        this.endingActive = false;

        this.endingController = new Chapter1EndingController(this);

        // Referencias utilizadas por SceneUtils.
        this.chapterJourney = this.endingController.journey;
        this.chapterComplete = this.endingController.completion;

        // =====================================
        // INTERFACES BLOQUEANTES
        // =====================================

        this.modalManagers = [
            this.checkIn,
            this.security,
            this.board,
            this.chapterJourney,
            this.chapterComplete
        ];

        // Recuperar el final de una partida guardada.
        this.time.delayedCall(0, () => {
            if (this.scene.isActive()) {
                this.resumeChapter1Ending();
            }
        });

        // =====================================
        // INTERACCIONES
        // =====================================

        const interactionHandlers = {
            checkIn: () => {
                this.checkInController.interact();
            },

            security: () => {
                this.securityController.interact();
            },

            flightBoard: () => {
                this.boardingController.interactWithBoard();
            },

            gateA1: () => {
                this.boardingController.interactWithGate("A1");
            },

            gateA2: () => {
                this.boardingController.interactWithGate("A2");
            },

            gateA3: () => {
                this.boardingController.interactWithGate("A3");
            }
        };

        this.interactionManager = new InteractionManager(
            this,
            this.player,
            airportInteractions,
            this.dialog,
            interactionHandlers
        );

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on("pause", this.handlePause, this);

        // Guardar al entrar al aeropuerto.
        this.saveProgress();

        // Guardar al recargar o cerrar la página.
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
            this.scale.off("resize", this.resizeCamera, this);
            this.events.off("pause", this.handlePause, this);

            window.removeEventListener(
                "pagehide",
                this.handlePageHide
            );

            this.checkInController.destroy();
            this.securityController.destroy();
            this.boardingController.destroy();
            this.endingController.destroy();

            this.interactionManager.destroy();
            this.dialog.destroy();
        });
    }

    // =====================================
    // COLISIONES DEL AEROPUERTO
    // =====================================

    createCollisions() {
        // Paredes exteriores.
        this.addObstacle(0, 0, 960, 78);
        this.addObstacle(0, 0, 40, 576);
        this.addObstacle(920, 0, 40, 576);

        // Pared inferior: entrada libre.
        this.addObstacle(0, 530, 430, 46);
        this.addObstacle(530, 530, 430, 46);

        // Zona de facturación.
        this.addObstacle(176, 100, 225, 102);
        this.addObstacle(70, 251, 302, 110);
        this.addObstacle(100, 407, 250, 12);

        // Control de seguridad.
        this.addObstacle(535, 151, 95, 65);
        this.addObstacle(665, 151, 95, 65);
        this.addObstacle(795, 151, 95, 65);

        this.addObstacle(552, 250, 95, 100);
        this.addObstacle(678, 250, 88, 100);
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
    // PAUSA
    // =====================================

    handlePause() {
        this.player.resetMovement();

        // Cerrar las interfaces del aeropuerto.
        this.checkIn.close(false);
        this.security.close();
        this.board.close(false);

        // Limpiar las interacciones.
        this.interactionManager.reset();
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

    // =====================================
    // GUARDADO DE PARTIDA
    // =====================================

    saveProgress() {
        return SaveManager.save({
            scene: "AirportScene",
            player: {
                x: this.player.sprite.x,
                y: this.player.sprite.y
            }
        });
    }

    // =====================================
    // INICIAR FINAL DEL CAPÍTULO 1
    // =====================================

    startChapter1Ending() {
        this.endingController.start();
    }

    // =====================================
    // RECUPERAR FINAL DEL CAPÍTULO 1
    // =====================================

    resumeChapter1Ending() {
        return this.endingController.resume();
    }

    // =====================================
    // REANUDAR DESDE EL MENÚ
    // =====================================

    resumeAfterMenu() {
        this.resumeChapter1Ending();
    }

    // =====================================
    // CÁMARA
    // =====================================

    resizeCamera() {
        SceneUtils.resizeCamera(
            this,
            this.mapWidth,
            this.mapHeight
        );
    }
}