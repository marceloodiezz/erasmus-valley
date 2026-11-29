class SaveManager {

    static KEY = "erasmus-valley-save";
    static VERSION = 2;

    // =====================================
    // ESTADO INICIAL
    // =====================================

    static createDefault() {
        return {
            version: this.VERSION,
            chapter: 1,
            objective: "learningAgreement",
            scene: "RoomScene",

            player: {
                x: 480,
                y: 390
            },

            mentalHealth: 100,
            inventory: [],
            decisions: {},
            completedChapters: []
        };
    }

    // =====================================
    // GUARDAR PARTIDA
    // =====================================

    static save(data = {}) {
        const current = this.load() ?? this.createDefault();

        // Conservar los campos que no se actualizan.
        const saveData = {
            ...current,
            ...data,

            version: this.VERSION,

            player: {
                ...current.player,
                ...data.player
            },

            decisions: {
                ...current.decisions,
                ...data.decisions
            }
        };

        if (!this.isValid(saveData)) {
            console.error("Los datos de la partida no son válidos.");
            return false;
        }

        try {
            localStorage.setItem(
                this.KEY,
                JSON.stringify(saveData)
            );

            return true;
        } catch (error) {
            console.error(
                "No se pudo guardar la partida:",
                error
            );
            return false;
        }
    }

    // =====================================
    // CARGAR PARTIDA
    // =====================================

    static load() {
        try {
            const stored = localStorage.getItem(this.KEY);

            if (!stored) return null;

            const data = JSON.parse(stored);

            // Convertir guardados antiguos al nuevo formato.
            if (data?.version === 1) {
                return this.migrate(data);
            }

            if (!this.isValid(data)) {
                return null;
            }

            return data;
        } catch (error) {
            console.error(
                "No se pudo cargar la partida:",
                error
            );
            return null;
        }
    }

    // =====================================
    // MIGRACIÓN DE LA VERSIÓN 1
    // =====================================

    static migrate(data) {
        // Comprobar el formato de la partida antigua.
        if (
            !data.player ||
            !Number.isFinite(data.player.x) ||
            !Number.isFinite(data.player.y) ||
            data.player.x < 0 ||
            data.player.x > 960 ||
            data.player.y < 0 ||
            data.player.y > 576 ||
            !this.isPlainObject(data.decisions)
        ) {
            return null;
        }

        const migrated = {
            ...this.createDefault(),

            player: {
                x: data.player.x,
                y: data.player.y
            },

            decisions: {
                ...data.decisions
            }
        };

        return migrated;
    }

    // =====================================
    // VALIDACIÓN
    // =====================================

    static isPlainObject(value) {
        return (
            value !== null &&
            typeof value === "object" &&
            !Array.isArray(value)
        );
    }

    static isValid(data) {
        if (!this.isPlainObject(data)) return false;

        return (
            data.version === this.VERSION &&

            Number.isInteger(data.chapter) &&
            data.chapter >= 1 &&
            data.chapter <= 5 &&

            typeof data.objective === "string" &&
            data.objective.length > 0 &&

            typeof data.scene === "string" &&
            data.scene.length > 0 &&

            this.isPlainObject(data.player) &&
            Number.isFinite(data.player.x) &&
            Number.isFinite(data.player.y) &&
            data.player.x >= 0 &&
            data.player.y >= 0 &&

            Number.isFinite(data.mentalHealth) &&
            data.mentalHealth >= 0 &&
            data.mentalHealth <= 100 &&

            Array.isArray(data.inventory) &&
            data.inventory.every(
                item => typeof item === "string"
            ) &&

            this.isPlainObject(data.decisions) &&

            Array.isArray(data.completedChapters) &&
            data.completedChapters.every(
                chapter =>
                    Number.isInteger(chapter) &&
                    chapter >= 1 &&
                    chapter <= 5
            )
        );
    }

    // =====================================
    // OPERACIONES AUXILIARES
    // =====================================

    static hasSave() {
        return this.load() !== null;
    }

    static clear() {
        try {
            localStorage.removeItem(this.KEY);
            return true;
        } catch (error) {
            console.error(
                "No se pudo borrar la partida:",
                error
            );
            return false;
        }
    }
}