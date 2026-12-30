class DolomitesScene extends Phaser.Scene {

    constructor() {
        super("DolomitesScene");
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
            "dolomites-map",
            "assets/maps/chapter3/dolomites.png"
        );

        dolomitesFriends.forEach(friend => {
            NPC.preload(this, friend.name);
        });
    }

    // =====================================
    // CREACIÓN DEL ESCENARIO
    // =====================================

    create() {

        this.roomWidth = SceneUtils.MAP_WIDTH;
        this.roomHeight = SceneUtils.MAP_HEIGHT;

        // Límites del escenario.
        this.physics.world.setBounds(
            0,
            0,
            this.roomWidth,
            this.roomHeight
        );

        // Mostrar el mapa.
        this.add.image(
            0,
            0,
            "dolomites-map"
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
            savedPlayer?.y ?? 490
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

        this.cameras.main.setBackgroundColor(
            "#68866c"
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
        // CONTROLADOR DE MISIONES
        // =====================================

        this.dolomitesController =
            new DolomitesController(this);

        // =====================================
        // INTERFACES BLOQUEANTES
        // =====================================

        this.modalManagers = [

            this.dolomitesController.postcard
        ];

        // =====================================
        // INTERACCIONES
        // =====================================

        const interactions =
            dolomitesInteractions.map(
                interaction => ({
                    ...interaction,

                    hitbox: interaction.hitbox
                        ? { ...interaction.hitbox }
                        : null
                })
            );

        this.interactionManager =
            new InteractionManager(
                this,
                this.player,
                interactions,
                this.dialog,
                this.dolomitesController.getHandlers()
            );
        
        // Recuperar el estado de las fotografías.
        this.dolomitesController.refreshPhotoInteractions();

        // =====================================
        // MOVIMIENTO DE LOS NPC
        // =====================================

        this.createNPCMovement();

        // =====================================
        // EVENTOS Y GUARDADO
        // =====================================

        this.events.on(
            "pause",
            this.handlePause,
            this
        );

        // Guardar al llegar a los Dolomitas.
        const saved = this.saveProgress();

        // Crear el checkpoint inicial.
        if (saved) {
            this.createTripCheckpoint();
        }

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

            this.npcMovement?.stopAll();

            this.dolomitesController.destroy();

            this.interactionManager.destroy();

            this.dialog.destroy();
        });

        // =====================================
        // INTRODUCCIÓN DEL VIAJE
        // =====================================

        this.dolomitesController.showIntroduction();

        // Recuperar un desplazamiento pendiente
        // hacia el refugio.
        this.dolomitesController.restoreMeeting();
    }

    // =====================================
    // CREACIÓN DE LOS AMIGOS
    // =====================================

    createFriends() {

        const decisions =
            SaveManager.load()?.decisions ?? {};

        // Si ya se han reunido, recuperar
        // directamente sus posiciones finales.
        const gathered =

            decisions.chapter3_dolomites_friends_arrived
                === true ||

            ["postcard", "return"].includes(
                decisions.chapter3_dolomites_stage
            );

        dolomitesFriends.forEach(friend => {

            const route =
                dolomitesMeeting.routes[friend.id];

            const destination =
                route[route.length - 1];

            const position = gathered

                ? destination

                : friend;

            const npc = new NPC(
                this,
                friend.name,
                position.x,
                position.y,
                gathered ? "down" : friend.facing
            );

            this[friend.id] = npc;

            // Evitar que Amanda bloquee a los
            // personajes durante el desplazamiento.
            this.physics.add.collider(

                this.player.sprite,

                npc.sprite,

                undefined,

                () => {

                    if (
                        !this.dolomitesController?.meetingStarted
                    ) {

                        return true;
                    }

                    return this.npcMovement.hasArrived(
                        friend.id
                    );
                }
            );

            // Mantener las colisiones con el mapa.
            this.physics.add.collider(
                npc.sprite,
                this.obstacles
            );
        });
    }

    // =====================================
    // MOVIMIENTO DE LOS PERSONAJES
    // =====================================

    createNPCMovement() {

        this.npcMovement =
            new NPCMovementManager(this);

        dolomitesFriends.forEach(friend => {

            const npc = this[friend.id];

            const position = {

                x: npc.sprite.x,

                y: npc.sprite.y
            };

            // Registrar el NPC en el gestor.
            this.npcMovement.addPatrol(
                friend.id,
                npc,
                [position]
            );

            // Sincronizar la interacción con
            // su posición inicial o recuperada.
            this.interactionManager.moveInteraction(
                friend.id,
                position.x,
                position.y
            );
        });
    }

    // =====================================
    // COLISIONES
    // =====================================

    createCollisions() {

        // Fondo de montañas.
        this.addObstacle(0, 0, 960, 100);

        // =====================================
        // ARROYO: TRAMO SUPERIOR
        // =====================================

        this.addObstacle(255, 100, 64, 40);
        this.addObstacle(248, 140, 66, 40);
        this.addObstacle(255, 180, 80, 40);
        this.addObstacle(277, 220, 82, 40);
        this.addObstacle(305, 260, 80, 29);

        // =====================================
        // PUENTE DE MADERA
        // =====================================

        // Barandilla superior.
        this.addObstacle(274, 285, 134, 11);

        // Barandilla inferior.
        this.addObstacle(274, 363, 134, 12);

        // Mantener libre el centro del puente.

        // =====================================
        // ARROYO: TRAMO INFERIOR
        // =====================================

        this.addObstacle(305, 375, 76, 35);
        this.addObstacle(285, 410, 78, 40);
        this.addObstacle(268, 450, 80, 40);
        this.addObstacle(245, 490, 83, 45);
        this.addObstacle(228, 535, 82, 41);

        // =====================================
        // LAGO ALPINO
        // =====================================

        // Aproximar la forma ovalada del lago
        // mediante varios rectángulos.

        this.addObstacle(675, 330, 120, 25);
        this.addObstacle(625, 355, 225, 25);
        this.addObstacle(584, 380, 299, 65);
        this.addObstacle(610, 445, 248, 37);
        this.addObstacle(660, 482, 145, 30);

        // =====================================
        // MIRADOR
        // =====================================

        // Barandilla superior.
        this.addObstacle(400, 100, 155, 22);

        // Barandillas laterales.
        this.addObstacle(400, 110, 10, 70);
        this.addObstacle(545, 110, 10, 70);

        // Entrada inferior libre.

        // =====================================
        // REFUGIO
        // =====================================

        this.addObstacle(756, 105, 158, 90);

        // =====================================
        // PANEL DE RUTAS
        // =====================================

        this.addObstacle(360, 427, 70, 50);

        // =====================================
        // POSTES DE LA ENTRADA
        // =====================================

        this.addObstacle(433, 518, 14, 45);
        this.addObstacle(512, 518, 14, 45);

        // =====================================
        // ÁRBOLES
        // =====================================

        // Colisiones alrededor de los troncos.
        const trees = [

            // Bosque izquierdo.
            [32, 165],
            [103, 161],
            [169, 169],
            [222, 169],
            [65, 228],
            [133, 216],
            [198, 226],
            [31, 270],
            [95, 277],
            [161, 269],
            [216, 281],
            [62, 348],
            [30, 387],
            [90, 403],
            [155, 415],
            [202, 455],
            [51, 470],
            [129, 477],
            [87, 552],
            [178, 542],

            // Bosque superior.
            [351, 162],
            [609, 168],
            [675, 154],
            [729, 138],
            [887, 133],

            // Lateral derecho.
            [948, 196],
            [930, 271],
            [920, 323],
            [942, 404],
            [923, 485],
            [940, 565],

            // Zona inferior.
            [344, 520],
            [393, 555],
            [579, 551],
            [649, 556],
            [712, 548],
            [799, 558],
            [861, 540]
        ];

        trees.forEach(([x, y]) => {

            this.addObstacle(
                x - 9,
                y - 10,
                18,
                18
            );
        });

        // =====================================
        // ROCAS
        // =====================================

        this.addObstacle(227, 347, 24, 14);
        this.addObstacle(544, 303, 30, 16);
        this.addObstacle(886, 330, 28, 16);
        this.addObstacle(532, 488, 26, 16);
        this.addObstacle(232, 174, 28, 15);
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
            checkpoint.scene === "DolomitesScene" &&
            checkpoint.objective === "completeTrip" &&
            checkpoint.decisions?.chapter3_selected_trip
                === "dolomites"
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

            scene: "DolomitesScene",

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

        this.npcMovement?.stopAll();

        this.dolomitesController.postcard.close();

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

        // Actualizar el desplazamiento hacia
        // el refugio y comprobar la reunión.
        this.dolomitesController.updateMeeting(delta);

        if (SceneUtils.isGameplayBlocked(this)) {

            this.player.resetMovement();

            return;
        }

        this.player.update();

        this.interactionManager.update();
    }
}