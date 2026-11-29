/*
 * CheckpointManager
 *
 * Guarda y restaura el último punto de control.
 * La partida activa y el checkpoint se almacenan
 * por separado para evitar sobrescribir el progreso
 * de recuperación durante un error.
 */

class CheckpointManager {

    static KEY = "erasmus-valley-checkpoint";

    // Crear un punto de control con el estado actual.
    static capture() {
        const save = SaveManager.load();

        // Nunca guardar una partida derrotada como checkpoint.
        if (!save || save.mentalHealth <= 0) {
            return false;
        }

        try {
            localStorage.setItem(
                this.KEY,
                JSON.stringify(save)
            );

            return true;
        } catch (error) {
            console.error(
                "No se pudo guardar el punto de control:",
                error
            );

            return false;
        }
    }

    // Leer el último punto de control.
    static load() {
        try {
            const stored = localStorage.getItem(this.KEY);

            if (!stored) {
                return null;
            }

            const data = JSON.parse(stored);

            if (
                !data ||
                data.version !== SaveManager.VERSION ||
                !data.player ||
                !data.objective ||
                !Array.isArray(data.inventory) ||
                !data.decisions ||
                typeof data.decisions !== "object" ||
                Array.isArray(data.decisions)
            ) {
                return null;
            }

            return data;
        } catch (error) {
            console.error(
                "No se pudo cargar el punto de control:",
                error
            );

            return null;
        }
    }

    // Restaurar el checkpoint como partida activa.
    static restore() {
        const checkpoint = this.load();

        if (!checkpoint) {
            return null;
        }

        // Recuperar toda la información del checkpoint.
        // La salud vuelve a 100, independientemente
        // de cuánto tuviera al alcanzarlo.
        const restored = {
            ...checkpoint,
            mentalHealth: 100
        };

        try {
            // Reemplazar el guardado completo.
            // No usar SaveManager.save() porque fusiona
            // las decisiones actuales con las anteriores.
            localStorage.setItem(
                SaveManager.KEY,
                JSON.stringify(restored)
            );

            return SaveManager.load();
        } catch (error) {
            console.error(
                "No se pudo restaurar el punto de control:",
                error
            );

            return null;
        }
    }

    // Eliminar el checkpoint anterior.
    static clear() {
        try {
            localStorage.removeItem(this.KEY);
            return true;
        } catch (error) {
            console.error(
                "No se pudo eliminar el punto de control:",
                error
            );

            return false;
        }
    }
}