/*
 * MentalHealthManager
 *
 * Gestiona la salud mental de Amanda.
 * Los cambios se guardan automáticamente
 * y actualizan el HUD.
 */

class MentalHealthManager {

    static getHealth() {
        const save = SaveManager.load();

        return save?.mentalHealth ?? 100;
    }

    // Mantener la salud entre 0 y 100.
    static clamp(value) {
        return Math.max(0, Math.min(100, value));
    }

    // Modificar la salud y guardar el resultado.
    static change(amount, decisions = {}) {
        const save = SaveManager.load();

        if (!save) {
            return null;
        }

        const previousHealth = save.mentalHealth;

        const newHealth = this.clamp(
            previousHealth + amount
        );

        // Guardar la nueva salud mental.
        const saved = SaveManager.save({
            mentalHealth: newHealth,

            decisions
        });

        if (!saved) {
            return null;
        }

        HUDManager.refresh();

        // Detectar el momento exacto de la derrota.
        if (previousHealth > 0 && newHealth === 0) {
            window.dispatchEvent(
                new CustomEvent("erasmus-over")
            );
        }

        return newHealth;
    }

    static damage(amount) {
        return this.change(-Math.abs(amount));
    }

    static recover(amount) {
        return this.change(Math.abs(amount));
    }

    // Recompensa que solo puede recibirse una vez.
    static rewardOnce(id, amount) {
        const save = SaveManager.load();

        if (!save) {
            return false;
        }

        const rewardKey = `reward_${id}`;

        // Ya se recibió esta recompensa.
        if (save.decisions[rewardKey]) {
            return false;
        }

        const newHealth = this.clamp(
            save.mentalHealth + Math.abs(amount)
        );

        SaveManager.save({
            mentalHealth: newHealth,

            decisions: {
                [rewardKey]: true
            }
        });

        HUDManager.refresh();

        return true;
    }
}