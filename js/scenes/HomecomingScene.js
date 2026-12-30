class HomecomingScene extends Phaser.Scene {

    constructor() {

        super("HomecomingScene");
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

            "homecoming-map",

            "assets/maps/chapter4/room_amanda_christmas.png"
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

        // Mostrar la habitación.
        this.add.image(

            0,

            0,

            "homecoming-map"

        ).setOrigin(0);

        // =====================================
        // COLISIONES
        // =====================================

        this.obstacles =
            this.physics.add.staticGroup();

        this.createCollisions();

        // =====================================
        // PROTAGONISTA
        // =====================================

        const savedPlayer =
            this.startData.saveData?.player;

        this.player = new Player(

            this,

            savedPlayer?.x ?? 480,

            savedPlayer?.y ?? 445
        );

        this.player.resetMovement();

        this.physics.add.collider(

            this.player.sprite,

            this.obstacles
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

        // =====================================
        // CONTROLADOR DEL FINAL
        // =====================================

        this.endingActive = false;

        this.endingController =
            new Chapter4EndingController(this);

        this.chapterComplete =
            this.endingController.completion;

        this.modalManagers = [

            this.chapterComplete
        ];

        // =====================================
        // INTERACCIONES
        // =====================================

        this.interactionManager =
            new InteractionManager(

                this,

                this.player,

                this.getInteractions(),

                this.dialog,

                this.endingController.getHandlers()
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

        // Guardar al cerrar o recargar.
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

            this.endingController.destroy();

            this.interactionManager.destroy();

            this.dialog.destroy();
        });

        // =====================================
        // LLEGADA A CASA Y RECUPERACIÓN
        // DEL FINAL DEL VIDEOJUEGO
        // =====================================

        this.time.delayedCall(0, () => {

            if (!this.scene.isActive()) {

                return;
            }

            // Comprobar si existe un final pendiente
            // o una partida ya completada.
            if (
                this.endingController.resume()
            ) {

                return;
            }

            this.showArrival();
        });
    }

    // =====================================
    // INTRODUCCIÓN
    // =====================================

    showArrival() {

        const decisions =
            SaveManager.load()?.decisions ?? {};

        if (
            decisions.chapter4_home_intro_seen
        ) {

            return;
        }

        this.player.resetMovement();

        this.dialog.open({

            lines: [
                {
                    speaker: "Marcelo",

                    text: "Unas horas después, Amanda llega finalmente a Asturias."
                },
                {
                    speaker: "Amanda",

                    text: "Por fin en casa."
                },
                {
                    speaker: "Marcelo",

                    text: "La misma habitación de la que salió hace unos meses. Aunque ahora está decorada de Navidad."
                },
                {
                    speaker: "Amanda",

                    text: "Parece que ha pasado muchísimo tiempo."
                },
                {
                    speaker: "Marcelo",

                    text: "Y todavía quedan muchas cosas por contar."
                },
                {
                    speaker: "Amanda",

                    text: "Será mejor que avise a Miguel de que ya he llegado."
                }
            ]

        }, () => {

            const saved = this.saveProgress({

                chapter4_home_intro_seen: true
            });

            if (saved) {

                HUDManager.refresh();
            }
        });
    }

    // =====================================
    // INTERACCIONES DE LA HABITACIÓN
    // =====================================

    getInteractions() {

        return [
            {
                id: "bed",

                name: "Cama",

                x: 210,

                y: 260,

                promptX: 210,

                promptY: 115,

                hitbox: {
                    x: 210,
                    y: 175,
                    width: 150,
                    height: 110
                },

                action: "Examinar",

                speaker: "Amanda",

                text: "Mi cama. Cómo la echaba de menos."
            },
            {
                id: "bookshelf",

                name: "Estantería",

                x: 175,

                y: 380,

                promptX: 110,

                promptY: 300,

                hitbox: {
                    x: 110,
                    y: 380,
                    width: 80,
                    height: 130
                },

                action: "Examinar",

                speaker: "Amanda",

                text: "Espero no tener que abrir ningún libro de Física durante estas vacaciones."
            },
            {
                id: "desk",

                name: "Portátil",

                x: 680,

                y: 220,

                promptX: 680,

                promptY: 110,

                hitbox: {
                    x: 680,
                    y: 160,
                    width: 145,
                    height: 75
                },

                action: "Consultar mensajes"
            },
            {
                id: "christmasTree",

                name: "Regalos de Navidad",

                x: 443,

                y: 205,

                promptX: 443,

                promptY: 90,

                hitbox: {

                    x: 443,

                    y: 140,

                    width: 75,

                    height: 100
                },

                action: "Abrir regalo"
            },
            {
                id: "wardrobe",

                name: "Armario",

                x: 805,

                y: 450,

                promptX: 805,

                promptY: 250,

                hitbox: {
                    x: 810,
                    y: 330,
                    width: 100,
                    height: 150
                },

                action: "Examinar",

                speaker: "Amanda",

                text: "Por fin tengo más ropa que la que cabe en una maleta."
            },
            {
                id: "suitcase",

                name: "Maleta",

                x: 690,

                y: 495,

                promptX: 690,

                promptY: 405,

                hitbox: {
                    x: 693,
                    y: 440,
                    width: 70,
                    height: 60
                },

                action: "Examinar",

                speaker: "Amanda",

                text: "Ya desharé la maleta mañana. Hoy he tenido suficiente."
            },
            {
                id: "door",

                name: "Puerta",

                x: 480,

                y: 500,

                promptX: 480,

                promptY: 515,

                hitbox: {
                    x: 480,
                    y: 550,
                    width: 95,
                    height: 45
                },

                action: "Examinar",

                speaker: "Amanda",

                text: "No pienso salir de casa en lo que queda de día."
            }
        ];
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {

        // Paredes.
        this.addObstacle(0, 0, 960, 88);
        this.addObstacle(0, 88, 40, 442);
        this.addObstacle(920, 88, 40, 442);
        this.addObstacle(0, 530, 960, 46);

        // Cama.
        this.addObstacle(132, 120, 156, 114);

        // Cajonera.
        this.addObstacle(320, 116, 67, 65);

        // Árbol de Navidad.
        this.addObstacle(418, 150, 48, 25);

        // Regalos del árbol.
        this.addObstacle(395, 160, 26, 28);
        this.addObstacle(465, 163, 28, 29);

        // Escritorio.
        this.addObstacle(605, 120, 150, 80);

        // Estantería.
        this.addObstacle(70, 315, 85, 135);

        // Armario.
        this.addObstacle(760, 255, 105, 157);

        // Maleta.
        this.addObstacle(657, 410, 72, 63);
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

            scene: "HomecomingScene",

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
    // REANUDAR DESDE EL MENÚ
    // =====================================

    resumeAfterMenu() {

        this.endingController.resume();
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

        if (
            SceneUtils.isGameplayBlocked(this)
        ) {

            this.player.resetMovement();

            return;
        }

        this.player.update();

        this.interactionManager.update();
    }
}