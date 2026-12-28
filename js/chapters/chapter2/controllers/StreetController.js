class StreetController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // REGRESAR AL PISO
    // =====================================

    enterApartment() {
        this.scene.game.events.emit(
            "travel-to-scene",
            "ApartmentScene",
            {
                x: 807,
                y: 485
            }
        );
    }

    // =====================================
    // HABLAR CON EL VECINO
    // =====================================

    interactWithNeighbor(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        // El vecino mira hacia Amanda.
        this.scene.neighbor.facePlayer(this.scene.player);

        // Evitar repetir la conversación inicial.
        if (decisions.chapter2_neighbor_talked) {
            this.scene.dialog.open({
                speaker: "Vecino",
                text: "La fermata dell'autobus è dall'altra parte della strada. Buona fortuna!"
            });

            return;
        }

        this.scene.dialog.open(interaction, () => {
            this.scene.saveProgress({
                chapter2_neighbor_talked: true
            });

            this.checkDirections();
        });
    }

    // =====================================
    // COMPLETAR OBJETIVO
    // =====================================

    checkDirections() {
        if (!ObjectiveManager.isCurrent("findUniversity")) {
            return false;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter2_neighbor_talked) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "findUniversity"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // CONSULTAR AUTOBUSES
    // =====================================

    interactWithBus(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Es necesario conocer primero las indicaciones.
        if (
            !decisions.chapter2_neighbor_talked ||
            ObjectiveManager.isCurrent("findUniversity") ||
            ObjectiveManager.isCurrent("prepareForClass")
        ) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Antes debería preguntar cómo llegar a la universidad."
            });

            return;
        }

        // Permitir futuros desplazamientos a la universidad.
        if (!ObjectiveManager.isCurrent("takeUniversityBus")) {
            this.travelToUniversity();
            return;
        }

        // Seleccionar el autobús.
        this.scene.dialog.open(interaction, () => {
            this.checkBusSelection();
        });
    }

    // =====================================
    // COMPROBAR AUTOBÚS SELECCIONADO
    // =====================================

    checkBusSelection() {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Permitir volver a intentarlo.
        if (decisions.chapter2_bus_destination !== "university") {
            return;
        }

        // Completar la misión.
        const completed = ObjectiveManager.complete(
            "takeUniversityBus"
        );

        if (!completed) {
            return;
        }

        HUDManager.refresh();

        this.travelToUniversity();
    }

    // =====================================
    // VIAJAR A LA UNIVERSIDAD
    // =====================================

    travelToUniversity() {
        this.scene.game.events.emit(
            "travel-to-scene",
            "UniversityScene",
            {
                x: 480,
                y: 475
            }
        );
    }

    // =====================================
    // PRIMER PLAN CON LOS AMIGOS
    // =====================================

    interactWithFriends(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        const friends = [
            this.scene.lara,
            this.scene.deva,
            this.scene.pablo
        ];

        // Los amigos miran hacia Amanda.
        friends.forEach(friend => {
            friend.facePlayer(this.scene.player);
        });

        // Recuperar el final si el primer plan ya se completó.
        if (decisions.chapter2_first_plan_completed) {
            this.checkFirstPlan();
            this.scene.resumeChapter2Ending();
            return;
        }

        if (!ObjectiveManager.isCurrent("firstPlan")) {
            return;
        }

        // Iniciar conversación grupal.
        this.scene.dialog.open(interaction, () => {
            const saved = this.scene.saveProgress({
                chapter2_first_plan_completed: true
            });

            if (saved) {
                this.checkFirstPlan();

                this.scene.resumeChapter2Ending();
            }
        });
    }

    // =====================================
    // COMPLETAR PRIMER PLAN
    // =====================================

    checkFirstPlan() {
        if (!ObjectiveManager.isCurrent("firstPlan")) {
            return false;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter2_first_plan_completed) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "firstPlan"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {
        return {
            apartment: () => {
                this.enterApartment();
            },

            neighbor: interaction => {
                this.interactWithNeighbor(interaction);
            },

            busStop: interaction => {
                this.interactWithBus(interaction);
            },

            lara: interaction => {
                this.interactWithFriends(interaction);
            },

            deva: interaction => {
                this.interactWithFriends(interaction);
            },

            pablo: interaction => {
                this.interactWithFriends(interaction);
            }
        };
    }
}