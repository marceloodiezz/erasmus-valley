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

        // Antes de comenzar la ruta debe
        // consultar el panel informativo.
        if (this.getStage() === "route") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Antes de empezar la ruta debería consultar el panel de información."
            });

            return;
        }

        // Las fotografías se implementarán
        // durante el bloque 14.3.
        this.scene.dialog.open(interaction);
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