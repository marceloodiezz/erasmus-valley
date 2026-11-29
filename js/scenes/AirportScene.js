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
        // Mapa del aeropuerto.
        this.load.image(
            "airport-map",
            "assets/maps/airport.png"
        );

        // Sprites de Amanda.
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
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        this.mapWidth = 960;
        this.mapHeight = 576;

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

        // Crear las colisiones del aeropuerto.
        this.obstacles = this.physics.add.staticGroup();
        this.createCollisions();

        // =====================================
        // PROTAGONISTA
        // =====================================

        // Posición inicial o posición guardada.
        const savedPlayer = this.startData.saveData?.player;

        const startX = savedPlayer?.x ?? 480;
        const startY = savedPlayer?.y ?? 465;

        this.player = new Player(
            this,
            startX,
            startY
        );

        this.player.resetMovement();

        // Colisiones entre Amanda y el escenario.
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
        // DIÁLOGOS E INTERACCIONES
        // =====================================

        // Compatibilidad con InteractionManager.
        this.roomWidth = this.mapWidth;
        this.roomHeight = this.mapHeight;

        this.dialog = new DialogManager();

        // =====================================
        // MINIJUEGO DE FACTURACIÓN
        // =====================================

        this.checkIn = new AirportCheckInManager({

            onMistake: (id, penalty) => {

                MentalHealthManager.change(-penalty);
                HUDManager.refresh();

                // MentalHealthManager activa Erasmus Over
                // si la salud mental llega a cero.
            },

            onComplete: () => {
                this.completeCheckIn();
            }
        });

        // =====================================
        // MINIJUEGO DE SEGURIDAD
        // =====================================

        this.security = new AirportSecurityManager({

            onSubmit: (selections) => {
                this.validateSecurity(selections);
            }
        });

        // =====================================
        // PANEL DE VUELOS
        // =====================================

        this.board = new AirportBoardManager({
            onClose: () => {
                const saveData = SaveManager.load();

                if (!saveData?.decisions?.airport_board_checked) {
                    SaveManager.save({
                        decisions: {
                            airport_board_checked: true
                        }
                    });

                    this.dialog.open({
                        lines: airportBoardingData.boardComplete
                    }, () => {
                        this.saveProgress();
                    });
                }
            }
        });

        // =====================================
        // FINAL DEL CAPÍTULO 1
        // =====================================

        this.endingActive = false;

        // Transición del viaje.
        this.chapterJourney = new ChapterJourneyManager({
            onContinue: () => {
                this.showChapter1Arrival();
            }
        });

        // Pantalla de capítulo completado.
        this.chapterComplete = new ChapterCompleteManager({
            onMenu: () => {
                this.returnToMenuAfterChapter();
            }
        });

        // =====================================
        // RECUPERAR FINAL DEL CAPÍTULO
        // =====================================

        this.time.delayedCall(0, () => {
            if (this.scene.isActive()) {
                this.resumeChapter1Ending();
            }
        });

        // Sistema de interacciones.
        this.interactionManager = new InteractionManager(
            this,
            this.player,
            airportInteractions,
            this.dialog
        );

        // Gestionar pausa.
        this.events.on("pause", this.handlePause, this);

        // Guardar la llegada al aeropuerto.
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

            this.checkIn.destroy();
            this.security.destroy();
            this.board.destroy();

            this.chapterJourney.destroy();
            this.chapterComplete.destroy();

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

        // =====================================
        // ZONA DE FACTURACIÓN
        // =====================================

        // Panel de vuelos.
        this.addObstacle(176, 100, 225, 102);

        // Mostradores y ordenadores.
        this.addObstacle(70, 251, 302, 110);

        // Barreras de la cola.
        this.addObstacle(100, 407, 250, 12);

        // =====================================
        // CONTROL DE SEGURIDAD
        // =====================================

        // Mostradores superiores.
        this.addObstacle(535, 151, 95, 65);
        this.addObstacle(665, 151, 95, 65);
        this.addObstacle(795, 151, 95, 65);

        // Equipos de inspección.
        this.addObstacle(552, 250, 95, 100);
        this.addObstacle(678, 250, 88, 100);
    }

    // =====================================
    // CREACIÓN DE OBSTÁCULOS
    // =====================================

    addObstacle(x, y, width, height) {

        // Coordenadas de esquina superior izquierda.
        const centerX = x + width / 2;
        const centerY = y + height / 2;

        const zone = this.add.zone(
            centerX,
            centerY,
            width,
            height
        );

        this.physics.add.existing(zone, true);
        this.obstacles.add(zone);

        return zone;
    }

    // =====================================
    // INTERACCIÓN CON FACTURACIÓN
    // =====================================

    interactWithCheckIn() {

        // Facturación ya completada.
        if (!ObjectiveManager.isCurrent("airportCheckIn")) {

            this.dialog.open(
                airportCheckInData.alreadyCompleted
            );

            return;
        }

        // Conversación introductoria.
        this.dialog.open({
            lines: airportCheckInData.intro
        }, () => {

            this.checkIn.open();
        });
    }

    // =====================================
    // COMPLETAR FACTURACIÓN
    // =====================================

    completeCheckIn() {

        if (!ObjectiveManager.isCurrent("airportCheckIn")) {
            return;
        }

        // Recuperar el equipaje preparado.
        const saveData = SaveManager.load();
        const inventory = saveData?.inventory ?? [];

        if (!Array.isArray(inventory) || inventory.length === 0) {

            this.dialog.open({
                speaker: "Trabajadora",
                text: "Parece que no tenemos registrado tu equipaje. Tendremos que revisarlo."
            });

            return;
        }

        // El peso ya se validó en el minijuego de la maleta.
        this.dialog.open({
            lines: [
                ...airportCheckInData.baggage.intro,
                ...airportCheckInData.baggage.accepted,
                ...airportCheckInData.completion
            ]
        }, () => {

            // Registrar la tarjeta de embarque.
            SaveManager.save({
                decisions: {
                    airport_boarding_pass: true
                }
            });

            ObjectiveManager.complete("airportCheckIn");

            this.saveProgress();

            // Checkpoint para el control de seguridad.
            if (ObjectiveManager.isCurrent("airportSecurity")) {
                CheckpointManager.capture();
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // INTERACCIÓN CON SEGURIDAD
    // =====================================

    interactWithSecurity() {

        // Primero debe facturar.
        if (ObjectiveManager.isCurrent("airportCheckIn")) {

            this.dialog.open({
                speaker: "Amanda",
                text: "Primero tengo que facturar la maleta. Como se me olvide, me veo pagando otro billete."
            });

            return;
        }

        // Seguridad ya completada.
        if (!ObjectiveManager.isCurrent("airportSecurity")) {

            this.dialog.open(
                airportSecurityData.alreadyCompleted
            );

            return;
        }

        // Conversación previa al control.
        this.dialog.open({
            lines: airportSecurityData.intro
        }, () => {

            // Reiniciar los errores de este intento.
            this.securityWrongAttempts = new Set();

            this.security.open();
        });
    }

    // =====================================
    // VALIDAR CONTROL DE SEGURIDAD
    // =====================================

    validateSecurity(selections) {

        if (!ObjectiveManager.isCurrent("airportSecurity")) {
            return;
        }

        // Buscar los objetos mal preparados.
        const errors = airportSecurityData.items.filter(
            item => selections[item.id] !== item.correctAction
        );

        // =====================================
        // CONFIGURACIÓN INCORRECTA
        // =====================================

        if (errors.length > 0) {

            // Identificador de la configuración.
            const attemptKey = airportSecurityData.items
                .map(item => `${item.id}:${selections[item.id]}`)
                .join("|");

            // Penalizar cada configuración distinta una sola vez.
            if (!this.securityWrongAttempts.has(attemptKey)) {

                this.securityWrongAttempts.add(attemptKey);

                MentalHealthManager.change(-5);
                HUDManager.refresh();
            }

            // Comprobar Erasmus Over.
            if (SaveManager.load()?.mentalHealth <= 0) {
                this.security.close();
                return;
            }

            this.security.setFeedback(
                airportSecurityData.incorrect[0].text,
                "error"
            );

            return;
        }

        // =====================================
        // CONFIGURACIÓN CORRECTA
        // =====================================

        this.security.close();

        this.dialog.open({
            lines: airportSecurityData.success
        }, () => {

            ObjectiveManager.complete("airportSecurity");

            this.saveProgress();

            // Checkpoint para buscar la puerta.
            if (ObjectiveManager.isCurrent("boardingGate")) {
                CheckpointManager.capture();
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // CONSULTAR PANEL DE VUELOS
    // =====================================

    interactWithFlightBoard() {
        // Todavía no ha superado seguridad.
        if (!ObjectiveManager.isCurrent("boardingGate")) {
            this.dialog.open(
                airportBoardingData.boardNotReady
            );
            return;
        }

        const saveData = SaveManager.load();

        // Si ya lo consultó, volver a mostrar directamente el panel.
        if (saveData?.decisions?.airport_board_checked) {
            this.board.open();
            return;
        }

        // Primera vez: pequeña intro y abrir panel.
        this.dialog.open({
            lines: airportBoardingData.boardIntro
        }, () => {
            this.board.open();
        });
    }

    // =====================================
    // PUERTAS DE EMBARQUE
    // =====================================

    interactWithBoardingGate(gate) {

        // El vuelo ya ha sido embarcado.
        if (SaveManager.load()?.decisions?.airport_boarded) {

            this.dialog.open(
                airportBoardingData.alreadyBoarded
            );

            return;
        }

        // Todavía no ha completado las misiones anteriores.
        if (!ObjectiveManager.isCurrent("boardingGate")) {

            this.dialog.open({
                speaker: "Amanda",
                text: "Antes de buscar mi puerta tengo que terminar los trámites del aeropuerto."
            });

            return;
        }

        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        // Primero debe consultar el panel de vuelos.
        if (!decisions.airport_board_checked) {

            this.dialog.open(
                airportBoardingData.checkBoardFirst
            );

            return;
        }

        // =====================================
        // PUERTA EQUIVOCADA
        // =====================================

        if (gate !== airportBoardingData.correctGate) {

            const previousErrors =
                decisions.airport_wrong_gates ?? [];

            // No penalizar dos veces la misma puerta.
            if (!previousErrors.includes(gate)) {

                SaveManager.save({
                    decisions: {
                        airport_wrong_gates: [
                            ...previousErrors,
                            gate
                        ]
                    }
                });

                MentalHealthManager.change(-5);
                HUDManager.refresh();
            }

            // Erasmus Over.
            if (SaveManager.load()?.mentalHealth <= 0) {
                return;
            }

            this.dialog.open({
                lines: airportBoardingData.wrongGate[gate]
            });

            return;
        }

        // =====================================
        // PUERTA CORRECTA
        // =====================================

        // Ya encontró la puerta A2.
        // La segunda interacción inicia el embarque.
        if (decisions.airport_correct_gate_found) {

            this.boardFlight();

            return;
        }

        // Primera vez que encuentra la puerta correcta.
        this.dialog.open({
            lines: airportBoardingData.correctGateDialog
        }, () => {

            SaveManager.save({
                decisions: {
                    airport_correct_gate_found: true
                }
            });

            this.saveProgress();
        });
    }

    // =====================================
    // EMBARCAR EN EL AVIÓN
    // =====================================

    boardFlight() {
        if (!ObjectiveManager.isCurrent("boardingGate")) {
            return;
        }

        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        // Comprobar que encontró la puerta A2.
        if (!decisions.airport_correct_gate_found) {
            return;
        }

        // Comprobar la tarjeta de embarque.
        if (!decisions.airport_boarding_pass) {

            this.dialog.open(
                airportBoardingData.missingBoardingPass
            );

            return;
        }

        // Conversación final del aeropuerto.
        this.dialog.open({
            lines: [
                ...airportBoardingData.boardingIntro,
                ...airportBoardingData.boardingFarewell
            ]
        }, () => {

            // Registrar el embarque.
            SaveManager.save({
                decisions: {
                    airport_boarded: true,
                    chapter1_ending_stage: "journey"
                }
            });

            // Terminar las misiones del capítulo.
            ObjectiveManager.complete("boardingGate");

            this.saveProgress();
            HUDManager.refresh();

            // Iniciar el viaje a Italia.
            this.startChapter1Ending();
        });
    }

    // =====================================
    // PAUSA
    // =====================================

    handlePause() {
        this.player.resetMovement();

        // Cerrar los minijuegos activos.
        this.checkIn.close(false);
        this.security.close();

        this.interactionManager.reset();
    }

    // =====================================
    // ACTUALIZACIÓN
    // =====================================

    update() {
        if (
            this.endingActive ||
            this.dialog.isOpen() ||
            this.checkIn.isOpen() ||
            this.security.isOpen() ||
            this.board.isOpen()
        ) {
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
    // GUARDAR ETAPA DEL FINAL
    // =====================================

    saveEndingStage(stage) {

        SaveManager.save({
            decisions: {
                chapter1_ending_stage: stage
            }
        });

        this.saveProgress();
    }

    // =====================================
    // OCULTAR O MOSTRAR INTERFAZ DEL JUEGO
    // =====================================

    setEndingInterface(active) {

        this.endingActive = active;

        const elements = [
            "game-hud",
            "touch-controls",
            "interaction-panel",
            "back-menu"
        ];

        elements.forEach(id => {
            document.getElementById(id)
                ?.classList.toggle("hidden", active);
        });

        if (active) {
            this.player.resetMovement();
        }
    }

    // =====================================
    // INICIAR FINAL DEL CAPÍTULO
    // =====================================

    startChapter1Ending() {

        this.setEndingInterface(true);

        this.saveEndingStage("journey");

        this.chapterJourney.open(
            chapter1Ending.journey
        );
    }

    // =====================================
    // LLEGADA A SALERNO
    // =====================================

    showChapter1Arrival() {

        this.setEndingInterface(true);

        // Registrar la etapa ANTES del diálogo.
        this.saveEndingStage("arrival");

        this.dialog.open({
            lines: chapter1Ending.arrival.lines
        }, () => {

            this.finishChapter1();
        });
    }

    // =====================================
    // COMPLETAR CAPÍTULO 1
    // =====================================

    finishChapter1() {

        SaveManager.save({
            decisions: {
                chapter1_completed: true,
                chapter1_ending_stage: "completed"
            }
        });

        this.saveProgress();

        this.showChapter1Completion();
    }

    // =====================================
    // MOSTRAR RESULTADOS
    // =====================================

    showChapter1Completion() {
        this.setEndingInterface(true);

        const saveData = SaveManager.load();

        const mentalHealth =
            saveData?.mentalHealth ?? 100;

        this.chapterComplete.open(
            chapter1Ending.completion,
            mentalHealth,
            chapter1Ending.nextChapter
        );
    }

    // =====================================
    // REGRESAR AL MENÚ
    // =====================================

    returnToMenuAfterChapter() {

        this.setEndingInterface(false);

        // Reutilizamos el botón del menú que
        // main.js ya tiene configurado.
        document.getElementById("back-menu")?.click();
    }

    // =====================================
    // RECUPERAR EL FINAL GUARDADO
    // =====================================

    resumeChapter1Ending() {

        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        if (!decisions.airport_boarded) {
            return false;
        }

        const stage = decisions.chapter1_ending_stage;

        // El capítulo terminó.
        if (decisions.chapter1_completed) {

            this.showChapter1Completion();
            return true;
        }

        // La conversación de llegada quedó pendiente.
        if (stage === "arrival") {

            this.showChapter1Arrival();
            return true;
        }

        // El viaje quedó pendiente.
        if (stage === "journey") {

            this.setEndingInterface(true);

            this.chapterJourney.open(
                chapter1Ending.journey
            );

            return true;
        }

        // Compatibilidad con partidas anteriores:
        // Amanda había embarcado, pero todavía
        // no existía la secuencia final.
        this.startChapter1Ending();
        return true;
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
                width / this.mapWidth,
                height / this.mapHeight
            )
        );

        camera.centerOn(
            this.mapWidth / 2,
            this.mapHeight / 2
        );
    }
}