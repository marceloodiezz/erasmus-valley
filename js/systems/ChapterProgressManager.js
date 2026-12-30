class ChapterProgressManager {

    // =====================================
    // CONSULTAR CAPÍTULOS COMPLETADOS
    // =====================================

    static getCompleted() {
        const saveData = SaveManager.load();

        if (!saveData) {
            return [];
        }

        const completed = [...saveData.completedChapters];

        // Compatibilidad con partidas anteriores.
        if (
            saveData.decisions.chapter1_completed &&
            !completed.includes(1)
        ) {
            completed.push(1);
        }

        return completed.sort((a, b) => a - b);
    }

    // =====================================
    // COMPROBAR SI UN CAPÍTULO ESTÁ COMPLETADO
    // =====================================

    static isCompleted(chapter) {
        return this.getCompleted().includes(chapter);
    }

    // =====================================
    // REGISTRAR UN CAPÍTULO COMPLETADO
    // =====================================

    static complete(chapter, decisions = {}) {

        const saveData = SaveManager.load();

        if (!saveData) {
            return false;
        }

        // Solo se puede completar el capítulo actual.
        if (saveData.chapter !== chapter) {
            return false;
        }

        const completed = this.getCompleted();

        // Evitar registros duplicados.
        if (!completed.includes(chapter)) {
            completed.push(chapter);
        }

        // Evitar escrituras innecesarias cuando
        // no hay información nueva que registrar.
        if (
            saveData.completedChapters.includes(chapter) &&
            Object.keys(decisions).length === 0
        ) {
            return true;
        }

        // Guardar conjuntamente el progreso
        // y las decisiones adicionales.
        return SaveManager.save({
            completedChapters:
                completed.sort((a, b) => a - b),

            decisions
        });
    }

    // =====================================
    // COMENZAR EL SIGUIENTE CAPÍTULO
    // =====================================

    static startNextChapter(sceneKey, startPosition) {
        const saveData = SaveManager.load();

        if (!saveData || saveData.mentalHealth <= 0) {
            return false;
        }

        const nextChapter = saveData.chapter + 1;

        // El juego tiene cuatro capítulos.
        if (nextChapter > 4) {
            return false;
        }

        // No avanzar si el capítulo actual
        // todavía no está completado.
        const completed = this.getCompleted();

        if (!completed.includes(saveData.chapter)) {
            return false;
        }

        // El siguiente capítulo debe tener
        // al menos un objetivo definido.
        const firstObjective = ObjectiveManager.getFirst(
            nextChapter
        );

        if (!firstObjective) {
            return false;
        }

        // Comprobar que la escena está registrada.
        if (!SceneRegistry.getSceneKeys().includes(sceneKey)) {
            return false;
        }

        // Validar la posición inicial.
        if (
            !startPosition ||
            !Number.isFinite(startPosition.x) ||
            !Number.isFinite(startPosition.y) ||
            startPosition.x < 0 ||
            startPosition.y < 0
        ) {
            return false;
        }

        // Guardar el estado inicial del nuevo capítulo.
        const saved = SaveManager.save({
            chapter: nextChapter,
            objective: firstObjective,
            scene: sceneKey,
            completedChapters: completed,
            player: {
                x: startPosition.x,
                y: startPosition.y
            }
        });

        if (!saved) {
            return false;
        }

        // Crear el checkpoint inicial del capítulo.
        if (CheckpointManager.capture()) {
            return true;
        }

        // Si falla el checkpoint, recuperar la partida anterior.
        if (!SaveManager.save(saveData)) {
            console.error(
                "No se pudo recuperar el estado anterior del capítulo."
            );
        }

        return false;
    }
}