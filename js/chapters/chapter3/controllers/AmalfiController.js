class AmalfiController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // INTRODUCCIÓN DEL VIAJE
    // =====================================

    showIntroduction() {
        const decisions = SaveManager.load()?.decisions ?? {};

        if (decisions.chapter3_amalfi_intro_seen) {
            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(amalfiIntro, () => {
            this.scene.saveProgress({
                chapter3_amalfi_intro_seen: true,
                chapter3_amalfi_stage: "lostItems"
            });
        });
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriend(interaction) {
        const friend = this.scene[interaction.id];

        friend?.facePlayer(this.scene.player);

        this.scene.dialog.open(interaction);
    }

    // =====================================
    // REGRESAR A SALERNO
    // =====================================

    interactWithBus() {
        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Acabamos de llegar. Todavía queda mucho por hacer."
        });
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {
        return {
            lara: interaction => {
                this.interactWithFriend(interaction);
            },

            deva: interaction => {
                this.interactWithFriend(interaction);
            },

            pablo: interaction => {
                this.interactWithFriend(interaction);
            },

            miguel: interaction => {
                this.interactWithFriend(interaction);
            },

            busStop: () => {
                this.interactWithBus();
            }
        };
    }
}