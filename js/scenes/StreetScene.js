class StreetScene extends Phaser.Scene {

    constructor() {
        super("StreetScene");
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
            "street-map",
            "assets/maps/chapter2/salerno_street.png"
        );

        NPC.preload(this, "Vecino");
        NPC.preload(this, "Lara");
        NPC.preload(this, "Deva");
        NPC.preload(this, "Pablo");
        NPC.preload(this, "Miguel");
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {
        this.chapter = SaveManager.load()?.chapter ?? 2;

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
            0, 0, "street-map"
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
            savedPlayer?.x ?? 126,
            savedPlayer?.y ?? 225
        );

        this.player.resetMovement();

        this.physics.add.collider(
            this.player.sprite,
            this.obstacles
        );

        // =====================================
        // PERSONAJES NO JUGABLES
        // =====================================

        this.friendsPresent =
            [3, 4].includes(this.chapter) ||
            [
                "firstPlan",
                "chapter2Completed"
            ].includes(ObjectiveManager.getCurrent());

        if (this.friendsPresent) {
            this.createFriends();

            if ([3, 4].includes(this.chapter)) {
                this.createMiguel();
            }
        } else {
            this.createNeighbor();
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

        // =====================================
        // CONTROLADORES DE FINAL DE CAPÍTULO
        // =====================================

        this.endingActive = false;

        switch (this.chapter) {

            case 2:

                this.endingController =
                    new Chapter2EndingController(this);

                break;

            case 3:

                this.endingController =
                    new Chapter3EndingController(this);

                break;

            default:

                this.endingController = null;
        }

        this.chapterComplete =
            this.endingController?.completion ?? null;

        this.modalManagers = this.chapterComplete
            ? [this.chapterComplete]
            : [];

        // =====================================
        // CONTROLADORES DE MISIONES
        // =====================================

        if (this.chapter === 4) {
            this.streetController =
                new Chapter4StreetController(this);
        } else if (this.chapter === 3) {
            this.streetController =
                new Chapter3StreetController(this);

            this.streetController.checkMeeting();
        } else {
            this.streetController =
                new StreetController(this);

            this.streetController.checkDirections();
            this.streetController.checkFirstPlan();
        }

        // =====================================
        // INTERACCIONES
        // =====================================

        let interactions;

        if (this.chapter === 4) {
            interactions = chapter4StreetInteractions.map(
                interaction => ({
                    ...interaction,

                    hitbox: interaction.hitbox

                        ? { ...interaction.hitbox }

                        : null
                })
            );
        } else if (this.chapter === 3) {
            interactions = chapter3StreetInteractions;
        } else if (this.friendsPresent) {
            interactions = [
                ...streetInteractions.filter(
                    interaction => interaction.id !== "neighbor"
                ),
                ...streetFriendsInteractions
            ];
        } else {
            interactions = streetInteractions;
        }

        this.interactionManager = new InteractionManager(
            this,
            this.player,
            interactions,
            this.dialog,
            this.streetController.getHandlers()
        );

        // Recuperar el movimiento de Miguel.
        if (this.chapter === 4) {
            this.streetController.resumeEscort();
        }

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on("pause", this.handlePause, this);

        // Guardar al entrar en la calle.
        this.saveProgress();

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

            this.streetController?.destroy?.();
            this.endingController?.destroy();
            this.interactionManager.destroy();
            this.dialog.destroy();
        });

        // Recuperar el final de una partida guardada.
        this.time.delayedCall(0, () => {
            if (this.scene.isActive()) {
                this.resumeChapterEnding();
            }
        });
    }

    // =====================================
    // CREACIÓN DEL VECINO
    // =====================================

    createNeighbor() {
        this.neighbor = new NPC(
            this,
            "Vecino",
            540,
            218,
            "down"
        );

        this.physics.add.collider(
            this.player.sprite,
            this.neighbor.sprite
        );
    }

    // =====================================
    // CREACIÓN DE LOS AMIGOS
    // =====================================

    createFriends() {
        // Lara.
        this.lara = new NPC(
            this,
            "Lara",
            410,
            220,
            "right"
        );

        // Deva.
        this.deva = new NPC(
            this,
            "Deva",
            470,
            220,
            "down"
        );

        // Pablo.
        this.pablo = new NPC(
            this,
            "Pablo",
            530,
            220,
            "left"
        );

        const friends = [
            this.lara,
            this.deva,
            this.pablo
        ];

        friends.forEach(friend => {
            this.physics.add.collider(
                this.player.sprite,
                friend.sprite
            );
        });
    }

    // =====================================
    // CREACIÓN DE MIGUEL
    // =====================================

    createMiguel() {

        const saveData = SaveManager.load();

        const decisions =
            saveData?.decisions ?? {};

        // Recuperar su posición durante el viaje.
        const savedPosition =

            this.chapter === 4 &&
            ObjectiveManager.isCurrent(
                "meetMiguelForAirport"
            ) &&
            decisions.chapter4_escort_started

                ? decisions.chapter4_escort_position

                : null;

        this.miguel = new NPC(
            this,
            "Miguel",

            savedPosition?.x ?? 590,

            savedPosition?.y ?? 220,

            "left"
        );

        this.miguelCollider = this.physics.add.collider(
            this.player.sprite,
            this.miguel.sprite
        );
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {
        // Edificio de Amanda.
        this.addObstacle(12, 0, 230, 196);

        // Pizzería.
        this.addObstacle(264, 0, 208, 196);

        // Tercer edificio.
        this.addObstacle(496, 0, 212, 196);

        // Edificio superior derecho.
        this.addObstacle(852, 0, 104, 196);

        // Edificios inferiores.
        this.addObstacle(12, 436, 188, 140);
        this.addObstacle(852, 436, 104, 140);

        // Mesas exteriores de la pizzería.
        this.addObstacle(278, 210, 56, 26);
        this.addObstacle(342, 210, 56, 26);

        // Parada de autobús.
        this.addObstacle(552, 366, 128, 58);

        // Fuente de la plaza.
        this.addObstacle(412, 455, 104, 82);

        // Bancos de la plaza.
        this.addObstacle(324, 488, 64, 22);
        this.addObstacle(540, 488, 64, 22);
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
        const escortProgress =
            this.streetController?.getEscortProgress?.()
            ?? {};

        return SaveManager.save({
            scene: "StreetScene",

            player: {
                x: this.player.sprite.x,
                y: this.player.sprite.y
            },

            decisions: {
                ...escortProgress,
                ...decisions
            }
        });
    }

    // =====================================
    // PAUSA
    // =====================================

    handlePause() {
        this.player.resetMovement();
        this.streetController?.pause?.();
        this.interactionManager.reset(false);
    }

    // =====================================
    // RECUPERAR FINAL DEL CAPÍTULO
    // =====================================

    resumeChapterEnding() {

        return this.endingController?.resume() ?? false;
    }

    // =====================================
    // COMPATIBILIDAD CON EL CAPÍTULO 2
    // =====================================

    resumeChapter2Ending() {

        return this.resumeChapterEnding();
    }

    // =====================================
    // REANUDAR DESDE EL MENÚ
    // =====================================

    resumeAfterMenu() {

        this.resumeChapterEnding();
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
        // Gestionar el acompañamiento de Miguel.
        if (this.chapter === 4) {
            this.streetController.updateEscort(delta);
        }

        if (SceneUtils.isGameplayBlocked(this)) {
            this.player.resetMovement();
            return;
        }

        this.player.update();
        this.interactionManager.update();
    }
}