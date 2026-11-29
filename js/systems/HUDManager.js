class HUDManager {

    // =====================================
    // MOSTRAR Y OCULTAR
    // =====================================

    static show() {
        document.getElementById("game-hud")
            .classList.remove("hidden");

        this.refresh();
    }

    static hide() {
        document.getElementById("game-hud")
            .classList.add("hidden");
    }

    // =====================================
    // ACTUALIZAR INTERFAZ
    // =====================================

    static refresh() {
        const saveData = SaveManager.load();

        if (!saveData) return;

        this.updateHealth(saveData.mentalHealth);
        this.updateObjective();
    }

    // =====================================
    // SALUD MENTAL
    // =====================================

    static updateHealth(health) {
        const value = document.getElementById(
            "hud-health-value"
        );

        const fill = document.getElementById(
            "hud-health-fill"
        );

        value.textContent = health + "/100";
        fill.style.width = health + "%";

        // Cambiar el color según la salud restante.
        if (health <= 25) {
            fill.style.backgroundColor = "#c75d51";
        } else if (health <= 50) {
            fill.style.backgroundColor = "#d8a44d";
        } else {
            fill.style.backgroundColor = "#75a57e";
        }
    }

    // =====================================
    // OBJETIVO ACTUAL
    // =====================================

    static updateObjective() {
        const objective = document.getElementById(
            "hud-objective"
        );

        objective.textContent =
            ObjectiveManager.getCurrentText();
    }
}