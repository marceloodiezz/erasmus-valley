class ApartmentController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // CONSULTAR HORARIO
    // =====================================

    interactWithDesk(interaction) {
        const saveData = SaveManager.load();

        // Diálogo correspondiente al capítulo 3.
        if (saveData?.chapter === 3) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Hoy no toca estudiar Física. Tenemos otros planes."
            });

            return;
        }

        const decisions = saveData?.decisions ?? {};

        if (decisions.chapter2_schedule_checked) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Ya sé cuál es mi primera clase. Física."
            });

            return;
        }

        this.scene.dialog.open(interaction, () => {
            this.scene.saveProgress({
                chapter2_schedule_checked: true
            });

            this.checkPreparation();
        });
    }

    // =====================================
    // HABLAR CON LARA
    // =====================================

    interactWithLara(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Lara mira hacia Amanda.
        this.scene.lara.facePlayer(this.scene.player);

        // Evitar repetir la conversación inicial.
        if (decisions.chapter2_lara_talked) {
            this.scene.dialog.open({
                speaker: "Lara",
                text: "¡Suerte con las clases, Amanda!"
            });

            return;
        }

        this.scene.dialog.open(interaction, () => {
            this.scene.saveProgress({
                chapter2_lara_talked: true
            });

            this.checkPreparation();
        });
    }

    // =====================================
    // COMPROBAR PREPARACIÓN
    // =====================================

    isPrepared() {
        const decisions = SaveManager.load()?.decisions ?? {};

        return (
            decisions.chapter2_schedule_checked === true &&
            decisions.chapter2_lara_talked === true
        );
    }

    checkPreparation() {
        if (!ObjectiveManager.isCurrent("prepareForClass")) {
            return false;
        }

        if (!this.isPrepared()) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "prepareForClass"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // SALIR DEL PISO
    // =====================================

    interactWithExit() {
        const saveData = SaveManager.load();

        // Permitir salir libremente durante
        // el capítulo 3.
        if (saveData?.chapter === 3) {
            this.leaveApartment();
            return;
        }

        const decisions = saveData?.decisions ?? {};

        // Comprobar la preparación del capítulo 2.
        if (!decisions.chapter2_schedule_checked) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Antes de salir debería consultar mi horario de clase."
            });

            return;
        }

        if (!decisions.chapter2_lara_talked) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Antes de irme voy a hablar con Lara."
            });

            return;
        }

        this.leaveApartment();
    }

    // =====================================
    // TRANSICIÓN A LA CALLE
    // =====================================

    leaveApartment() {
        this.scene.game.events.emit(
            "travel-to-scene",
            "StreetScene",
            {
                x: 126,
                y: 225
            }
        );
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {
        return {
            desk: interaction => {
                this.interactWithDesk(interaction);
            },

            lara: interaction => {
                this.interactWithLara(interaction);
            },

            exit: () => {
                this.interactWithExit();
            }
        };
    }
}