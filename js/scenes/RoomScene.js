class RoomScene extends Phaser.Scene {

    constructor() {
        super("RoomScene");
    }

    init(data = {}) {
        this.startData = data;
    }

    preload() {
        // Cargar los sprites de Amanda.
        Player.preload(this);

        // Cargar el mapa de la habitación.
        this.load.image(
            "amy-room",
            "assets/maps/room_amanda.png"
        );
    }

    create() {
        this.roomWidth = SceneUtils.MAP_WIDTH;
        this.roomHeight = SceneUtils.MAP_HEIGHT;

        this.physics.world.setBounds(
            0, 0,
            this.roomWidth,
            this.roomHeight
        );

        // Escenario.
        this.add.image(0, 0, "amy-room").setOrigin(0);

        // Colisiones.
        this.obstacles = this.physics.add.staticGroup();
        this.createCollisions();

        // Protagonista.
        const savedPlayer = this.startData.saveData?.player;

        const startX = savedPlayer?.x ?? 480;
        const startY = savedPlayer?.y ?? 390;

        this.player = new Player(this, startX, startY);

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // Cámara adaptable.
        this.cameras.main.setBackgroundColor("#172c30");
        this.resizeCamera();

        this.scale.on("resize", this.resizeCamera, this);

        // Decisiones tomadas durante la partida.
        this.decisions = {
            ...(this.startData.saveData?.decisions ?? {})
        };

        // Sistema de diálogos.
        this.dialog = new DialogManager((id, value) => {
            this.decisions[id] = value;
            this.saveProgress();
        });

        // =====================================
        // LEARNING AGREEMENT
        // =====================================

        // Controlador de la misión.
        this.learningAgreementController = new RoomLearningAgreementController(this);

        // Mantener el acceso al minijuego para las comprobaciones y el cierre de interfaces.
        this.learningAgreement = this.learningAgreementController.learningAgreement;

        // =====================================
        // MALETA
        // =====================================

        // Controlador de la misión.
        this.suitcaseController = new RoomSuitcaseController(this);

        // Mantener el acceso al minijuego para las comprobaciones y el cierre de interfaces.
        this.suitcase = this.suitcaseController.suitcase;

        // =====================================
        // INTERFACES BLOQUEANTES
        // =====================================

        this.modalManagers = [
            this.learningAgreement,
            this.suitcase
        ];

        // Acciones especiales de la habitación.
        const interactionHandlers = {
            desk: (interaction) => {
                this.learningAgreementController.interact(interaction);
            },

            suitcase: () => {
                this.suitcaseController.interact();
            },

            door: () => {
                this.interactWithDoor();
            }
        };

        // Sistema de interacciones.
        this.interactionManager = new InteractionManager(
            this,
            this.player,
            roomInteractions,
            this.dialog,
            interactionHandlers
        );

        // Gestionar pausa.
        this.events.on("pause", this.handlePause, this);

        // Guardar al cerrar o recargar la página.
        this.handlePageHide = () => {
            const menu = document.getElementById("main-menu");

            if (
                this.scene.isActive() &&
                menu.classList.contains("hidden")
            ) {
                this.saveProgress();
            }
        };

        window.addEventListener(
            "pagehide",
            this.handlePageHide
        );

        // Limpiar los eventos al salir de la escena.
        this.events.once("shutdown", () => {
            this.scale.off("resize", this.resizeCamera, this);
            this.events.off("pause", this.handlePause, this);

            window.removeEventListener(
                "pagehide",
                this.handlePageHide
            );

            this.learningAgreementController.destroy();
            this.suitcaseController.destroy();

            this.interactionManager.destroy();
            this.dialog.destroy();
        });

        // Crear el primer guardado al iniciar una partida nueva.
        if (this.startData.newGame) {
            this.saveProgress();
        }

        // Mostrar la conversación introductoria del capítulo.
        if (this.startData.showIntro) {
            this.player.resetMovement();

            this.dialog.open({
                lines: chapter1Intro.lines
            });
        }
    }

    // =====================================
    // SALIR DE LA HABITACIÓN
    // =====================================

    interactWithDoor() {

        // Todavía falta completar el Learning Agreement.
        if (ObjectiveManager.isCurrent("learningAgreement")) {
            this.dialog.open({
                speaker: "Marcelo",
                text: "¿Ya te quieres ir? Primero termina el Learning Agreement, que te veo capaz de llegar a Italia sin asignaturas."
            });

            return;
        }

        // Todavía falta preparar la maleta.
        if (ObjectiveManager.isCurrent("packingSuitcase")) {
            this.dialog.open({
                speaker: "Amanda",
                text: "Antes de irme debería preparar la maleta. No pienso comprarme toda la ropa otra vez en Italia."
            });

            return;
        }

        // Solo permitir salir cuando toca ir al aeropuerto.
        if (!ObjectiveManager.isCurrent("airportCheckIn")) {
            this.dialog.open({
                speaker: "Amanda",
                text: "Ahora mismo no tengo que ir al aeropuerto."
            });

            return;
        }

        // Las dos misiones están completadas.
        this.dialog.open({
            lines: [
                {
                    speaker: "Amanda",
                    text: "Vale, creo que ya lo tengo todo. El Learning Agreement, la maleta, los documentos..."
                },
                {
                    speaker: "Marcelo",
                    text: "Quién nos iba a decir que llegaríamos a este momento. Amanda preparada para irse de Erasmus."
                },
                {
                    speaker: "Amanda",
                    text: "¡Nos vamos a Salerno!"
                },
                {
                    speaker: "Marcelo",
                    text: "Primera parada: el Aeropuerto de Asturias. Y todavía no hemos pasado por seguridad..."
                }
            ]
        }, () => {

            // Guardar antes de abandonar la habitación.
            this.saveProgress();

            // Solicitar el cambio de escenario.
            this.game.events.emit("travel-to-airport");
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {
        const w = this.roomWidth;
        const h = this.roomHeight;

        // =====================================
        // PAREDES
        // =====================================

        // Pared superior.
        this.addObstacle(w / 2, 40, w, 80);

        // Pared izquierda.
        this.addObstacle(20, h / 2, 40, h);

        // Pared derecha.
        this.addObstacle(w - 20, h / 2, 40, h);

        // Pared inferior, dividida por la puerta.
        this.addObstacle(215, 553, 430, 46);
        this.addObstacle(745, 553, 430, 46);

        // Puerta de salida.
        this.addObstacle(480, 553, 100, 46);

        // =====================================
        // MOBILIARIO
        // =====================================

        // Cama.
        this.addObstacle(210, 187, 150, 110);

        // Mesilla de noche.
        this.addObstacle(350, 155, 60, 60);

        // Escritorio y portátil.
        this.addObstacle(680, 167, 145, 70);

        // Armario.
        this.addObstacle(805, 342, 95, 150);

        // Estantería.
        this.addObstacle(110, 388, 80, 135);

        // Maleta.
        this.addObstacle(690, 440, 60, 50);
    }

    addObstacle(x, y, width, height) {
        return SceneUtils.addObstacle(
            this,
            x,
            y,
            width,
            height
        );
    }

    handlePause() {
        this.player.resetMovement();

        // Ocultar los minijuegos al volver al menú.
        this.learningAgreement.close(false);
        this.suitcase.close(false);

        this.interactionManager.reset();
    }

    // =====================================
    // GUARDADO DE PARTIDA
    // =====================================

    saveProgress() {
        return SaveManager.save({
            scene: "RoomScene",
            player: {
                x: this.player.sprite.x,
                y: this.player.sprite.y
            },
            decisions: this.decisions
        });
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