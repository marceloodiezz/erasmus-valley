class DolomitesController {

    constructor(scene) {

        this.scene = scene;
    }

    // =====================================
    // ESTADO DEL VIAJE
    // =====================================

    getDecisions() {

        return SaveManager.load()?.decisions ?? {};
    }

    getStage() {

        return this.getDecisions()
            .chapter3_dolomites_stage ?? "route";
    }

    getPhotos() {

        const photos =
            this.getDecisions().chapter3_dolomites_photos;

        return Array.isArray(photos)
            ? photos
            : [];
    }

    isTripActive() {

        const saveData = SaveManager.load();

        return (

            saveData?.chapter === 3 &&

            saveData.scene === "DolomitesScene" &&

            saveData.objective === "completeTrip" &&

            saveData.decisions?.chapter3_selected_trip
                === "dolomites"
        );
    }

    // =====================================
    // INTRODUCCIÓN DEL VIAJE
    // =====================================

    showIntroduction() {

        if (
            !this.isTripActive() ||
            this.scene.dialog.isOpen()
        ) {

            return;
        }

        const decisions = this.getDecisions();

        // No repetir la introducción.
        if (
            decisions.chapter3_dolomites_intro_seen
        ) {

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(

            dolomitesIntro,

            () => {

                const saved = this.scene.saveProgress({

                    chapter3_dolomites_intro_seen: true,

                    chapter3_dolomites_stage: "route"
                });

                if (!saved) {

                    alert(
                        "No se pudo guardar la llegada a los Dolomitas."
                    );

                    return;
                }

                HUDManager.refresh();
            }
        );
    }

    // =====================================
    // CONSULTAR PANEL DE RUTAS
    // =====================================

    interactWithRouteBoard() {

        if (!this.isTripActive()) {

            return;
        }

        // La ruta ya ha sido consultada.
        if (this.getStage() !== "route") {

            this.scene.dialog.open(
                dolomitesRouteReminder
            );

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(

            dolomitesRouteDialogue,

            () => {

                this.completeRoute();
            }
        );
    }

    // =====================================
    // COMPLETAR CONSULTA DE LA RUTA
    // =====================================

    completeRoute() {

        if (
            !this.isTripActive() ||
            this.getStage() !== "route"
        ) {

            return false;
        }

        const saved = this.scene.saveProgress({

            chapter3_dolomites_route_seen: true,

            chapter3_dolomites_stage: "photos",

            chapter3_dolomites_photos:
                this.getPhotos()
        });

        if (!saved) {

            alert(
                "No se pudo guardar la planificación de la ruta."
            );

            return false;
        }

        this.refreshPhotoInteractions();

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriend(interaction) {

        const friend =
            this.scene[interaction.id];

        friend?.facePlayer(
            this.scene.player
        );

        // Conversaciones propias de cada amigo.
        this.scene.dialog.open(interaction);
    }

    // =====================================
    // INTERACTUAR CON LUGARES DE INTERÉS
    // =====================================

    interactWithPhotoSpot(interaction) {

        if (!this.isTripActive()) {
            return;
        }

        const id = interaction.id;

        const stage = this.getStage();

        // Antes debe consultar el panel.
        if (stage === "route") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Antes de empezar la ruta debería consultar el panel de información."
            });

            return;
        }

        // Evitar repetir fotografías.
        if (this.getPhotos().includes(id)) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Ya tengo una foto de este sitio."
            });

            return;
        }

        // Solo fotografiar durante esta misión.
        if (stage !== "photos") {

            this.scene.dialog.open(interaction);

            return;
        }

        this.takePhoto(id);
    }

    // =====================================
    // REALIZAR UNA FOTOGRAFÍA
    // =====================================

    takePhoto(id) {

        if (
            !this.isTripActive() ||
            this.getStage() !== "photos" ||
            !dolomitesPhotoSpots.includes(id)
        ) {

            return false;
        }

        const photos = this.getPhotos();

        // Evitar registrar dos veces el mismo lugar.
        if (photos.includes(id)) {

            return false;
        }

        const photoDialogue =
            dolomitesPhotoDialogues[id];

        if (!photoDialogue) {

            return false;
        }

        // Crear una copia del progreso.
        const updatedPhotos = [
            ...photos,
            id
        ];

        // Comprobar si ha fotografiado
        // todos los lugares de interés.
        const completed =
            dolomitesPhotoSpots.every(
                spot => updatedPhotos.includes(spot)
            );

        // Guardar conjuntamente la fotografía
        // y la nueva etapa del viaje.
        const saved = this.scene.saveProgress({

            chapter3_dolomites_photos:
                updatedPhotos,

            chapter3_dolomites_stage:
                completed ? "meeting" : "photos"
        });

        if (!saved) {

            alert(
                "No se pudo guardar la fotografía."
            );

            return false;
        }

        // Detener el movimiento de Amanda.
        this.scene.player.resetMovement();

        // Efecto visual de cámara.
        this.scene.cameras.main.flash(
            160,
            255,
            255,
            255
        );

        // Efecto sonoro.
        AudioManager.instance?.playCameraShutter();

        // Actualizar los indicadores.
        this.refreshPhotoInteractions();

        HUDManager.refresh();

        // Preparar el diálogo de la fotografía.
        const lines = [
            ...photoDialogue.lines
        ];

        // Si ha completado la ruta, desbloquear
        // automáticamente la siguiente misión.
        if (completed) {

            lines.push(
                ...dolomitesPhotosCompleted
            );
        }

        this.scene.dialog.open({
            lines
        });

        return true;
    }

    // =====================================
    // ACTUALIZAR INTERACCIONES FOTOGRÁFICAS
    // =====================================

    refreshPhotoInteractions() {

        const manager =
            this.scene.interactionManager;

        if (!manager) {

            return;
        }

        const photos = this.getPhotos();

        const stage = this.getStage();

        dolomitesPhotoSpots.forEach(id => {

            const interaction =
                manager.interactions.find(
                    item => item.id === id
                );

            if (!interaction) {

                return;
            }

            // Lugar ya fotografiado.
            if (photos.includes(id)) {

                interaction.label =
                    `${interaction.name} ✓`;

                interaction.action =
                    "Examinar";

                return;
            }

            // Fotografía pendiente.
            if (stage === "photos") {

                interaction.label =
                    dolomitesPhotoDialogues[id].label;

                interaction.action =
                    "Fotografiar";

                return;
            }

            // Antes de consultar la ruta.
            interaction.label =
                interaction.name;

            interaction.action =
                "Examinar";
        });

        // Regenerar el indicador en la
        // siguiente actualización.
        manager.reset(false);
    }

    // =====================================
    // INTERACTUAR CON EL REFUGIO
    // =====================================

    interactWithRefuge(interaction) {

        if (this.getStage() === "route") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Primero voy a consultar la ruta."
            });

            return;
        }

        if (this.getStage() === "photos") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Todavía me quedan sitios por visitar antes de reunirnos aquí."
            });

            return;
        }

        this.scene.dialog.open(interaction);
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        const friendHandlers = Object.fromEntries(

            dolomitesFriends.map(friend => [

                friend.id,

                interaction => {

                    this.interactWithFriend(interaction);
                }
            ])
        );

        const photoHandlers = Object.fromEntries(

            dolomitesPhotoSpots.map(id => [

                id,

                interaction => {

                    this.interactWithPhotoSpot(interaction);
                }
            ])
        );

        return {

            ...friendHandlers,

            ...photoHandlers,

            routeBoard: () => {

                this.interactWithRouteBoard();
            },

            refuge: interaction => {

                this.interactWithRefuge(interaction);
            }
        };
    }
}