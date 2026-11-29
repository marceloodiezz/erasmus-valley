class RoomScene extends Phaser.Scene {

    constructor() {
        super("RoomScene");
    }

    init(data = {}) {
        this.startData = data;
    }

    preload() {
        const path = "assets/sprites/";

        this.load.spritesheet(
            "amy-down",
            path + "Amanda_walk_Forward_64x64.png",
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet(
            "amy-up",
            path + "Amanda_walk_Up_64x64.png",
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet(
            "amy-left",
            path + "Amanda_walk_Left_64x64.png",
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.spritesheet(
            "amy-right",
            path + "Amanda_walk_Right_64x64.png",
            { frameWidth: 64, frameHeight: 64 }
        );

        this.load.image(
            "amy-room",
            "assets/maps/room_amanda.png"
        );
    }

    create() {
        this.roomWidth = 960;
        this.roomHeight = 576;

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

        // Minijuego del Learning Agreement.
        this.learningAgreement = new LearningAgreementManager({

            onDecision: (key, value) => {
                // Registrar las asignaturas Erasmus elegidas.
                this.decisions[key] = value;
                this.saveProgress();
            },

            onComplete: () => {
                // Completar el Learning Agreement.
                ObjectiveManager.complete("learningAgreement");

                // Guardar la posición y las decisiones actuales.
                this.saveProgress();

                // Crear el checkpoint para la maleta.
                if (ObjectiveManager.isCurrent("packingSuitcase")) {
                    CheckpointManager.capture();
                }

                HUDManager.refresh();
            },

            onClose: (completed) => {
                // Si abandona antes de terminar, vuelve a explorar.
                if (!completed) {
                    return;
                }

                // Conversación tras aprobar el documento.
                this.dialog.open({
                    lines: [
                        {
                            speaker: "Marcelo",
                            text: learningAgreementData.completion.narrator
                        },
                        {
                            speaker: "Amanda",
                            text: learningAgreementData.completion.amanda
                        }
                    ]
                });
            }
        });

        // Minijuego de preparar la maleta.
        this.suitcase = new SuitcaseManager({

            onComplete: (result) => {
                // Guardar el equipaje definitivo.
                SaveManager.save({
                    inventory: [...result.items]
                });

                // Avanzar al objetivo del aeropuerto.
                ObjectiveManager.complete("packingSuitcase");

                // Conservar la posición y las decisiones.
                this.saveProgress();

                // Crear el checkpoint tras preparar la maleta.
                if (ObjectiveManager.isCurrent("airportCheckIn")) {
                    CheckpointManager.capture();
                }

                HUDManager.refresh();
            },

            onClose: (completed) => {
                // Si abandona la maleta, vuelve a explorar.
                if (!completed) {
                    return;
                }

                // Conversación al terminar la misión.
                this.dialog.open({
                    lines: [
                        {
                            speaker: "Marcelo",
                            text: suitcaseData.completion.narrator
                        },
                        {
                            speaker: "Amanda",
                            text: suitcaseData.completion.amanda
                        },
                        {
                            speaker: "Amanda",
                            text: "¡Ya está todo! Ahora tengo que salir por la puerta para ir al aeropuerto."
                        }
                    ]
                });
            }
        });

        // Sistema de interacciones.
        this.interactionManager = new InteractionManager(
            this,
            this.player,
            roomInteractions,
            this.dialog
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

            this.learningAgreement.destroy();
            this.suitcase.destroy();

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
    // INTERACCIÓN CON EL PORTÁTIL
    // =====================================

    interactWithDesk(interaction) {

        // El Learning Agreement ya está completado.
        if (!ObjectiveManager.isCurrent("learningAgreement")) {
            this.dialog.open({
                speaker: "Amanda",
                text: "El Learning Agreement ya está aprobado. Un problema menos antes de irme."
            });

            return;
        }

        // Amanda ya decidió organizar las asignaturas.
        // Puede volver directamente al minijuego.
        if (this.decisions.learning_agreement === "responsable") {
            this.learningAgreement.open();
            return;
        }

        // Si eligió mirar los vuelos, podrá volver
        // a tomar la decisión cuando quiera.
        this.dialog.open(interaction, () => {

            // Solo abrir el minijuego si eligió
            // organizar las asignaturas.
            if (this.decisions.learning_agreement === "responsable") {
                this.learningAgreement.open();
            }
        });
    }

    // =====================================
    // INTERACCIÓN CON LA MALETA
    // =====================================

    interactWithSuitcase() {

        // Todavía falta completar el papeleo.
        if (ObjectiveManager.isCurrent("learningAgreement")) {
            this.dialog.open({
                speaker: "Amanda",
                text: "Antes de preparar la maleta debería terminar el Learning Agreement. Una cosa cada vez..."
            });

            return;
        }

        // La maleta ya está preparada.
        if (!ObjectiveManager.isCurrent("packingSuitcase")) {
            this.dialog.open({
                speaker: "Amanda",
                text: "La maleta ya está preparada. Espero no haberme olvidado nada."
            });

            return;
        }

        // Primera interacción con la maleta.
        if (!this.decisions.suitcase_started) {

            this.dialog.open({
                lines: [
                    {
                        speaker: "Amanda",
                        text: "Vale, el Learning Agreement ya está. Ahora toca preparar la maleta."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Tienes un límite de 20 kilos. Lo difícil va a ser convencerte de que no necesitas llevarte toda Asturias."
                    },
                    {
                        speaker: "Amanda",
                        text: "A ver qué consigo meter..."
                    }
                ]
            }, () => {

                // Recordar que ya se mostró la introducción.
                this.decisions.suitcase_started = true;
                this.saveProgress();

                // Abrir el minijuego.
                this.suitcase.open();
            });

            return;
        }

        // En siguientes interacciones, abrir directamente.
        this.suitcase.open();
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
        const zone = this.add.zone(x, y, width, height);

        this.physics.add.existing(zone, true);
        this.obstacles.add(zone);

        return zone;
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
        const width = this.scale.width;
        const height = this.scale.height;

        if (width <= 0 || height <= 0) {
            return;
        }

        const camera = this.cameras.main;

        camera.setViewport(0, 0, width, height);

        camera.setZoom(
            Math.min(
                width / this.roomWidth,
                height / this.roomHeight
            )
        );

        camera.centerOn(
            this.roomWidth / 2,
            this.roomHeight / 2
        );
    }

    // =====================================
    // ACTUALIZACIÓN
    // =====================================

    update() {
        if (
            this.dialog.isOpen() ||
            this.learningAgreement.isOpen() ||
            this.suitcase.isOpen()
        ) {
            this.player.resetMovement();
            return;
        }

        this.player.update();
        this.interactionManager.update();
    }
}