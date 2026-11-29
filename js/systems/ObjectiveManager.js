class ObjectiveManager {

    // =====================================
    // OBJETIVOS DEL CAPÍTULO 1
    // =====================================

    static OBJECTIVES = [
        {
            id: "learningAgreement",
            text: "Completa el Learning Agreement"
        },
        {
            id: "packingSuitcase",
            text: "Prepara la maleta"
        },
        {
            id: "airportCheckIn",
            text: "Factura tu equipaje en los mostradores del aeropuerto."
        },
        {
            id: "airportSecurity",
            text: "Supera el control de seguridad"
        },
        {
            id: "boardingGate",
            text: "Encuentra la puerta de embarque"
        },
        {
            id: "chapterCompleted",
            text: "Explora Salerno"
        }
    ];

    // =====================================
    // CONSULTAR EL OBJETIVO ACTUAL
    // =====================================

    static getCurrent() {
        const saveData = SaveManager.load();

        if (!saveData) return null;

        return saveData.objective;
    }

    static getCurrentText() {
        const objective = this.OBJECTIVES.find(
            item => item.id === this.getCurrent()
        );

        return objective?.text ?? "";
    }

    // Comprobar si una misión está activa.
    static isCurrent(id) {
        return this.getCurrent() === id;
    }

    // =====================================
    // COMPLETAR UNA MISIÓN
    // =====================================

    static complete(id) {
        const saveData = SaveManager.load();

        if (!saveData || saveData.chapter !== 1) {
            return false;
        }

        // Solo se puede completar la misión activa.
        if (saveData.objective !== id) {
            return false;
        }

        const index = this.OBJECTIVES.findIndex(
            objective => objective.id === id
        );

        // No avanzar si no existe un objetivo siguiente.
        if (
            index === -1 ||
            index === this.OBJECTIVES.length - 1
        ) {
            return false;
        }

        const nextObjective = this.OBJECTIVES[index + 1];

        // Guardar el nuevo objetivo.
        return SaveManager.save({
            objective: nextObjective.id
        });
    }
}