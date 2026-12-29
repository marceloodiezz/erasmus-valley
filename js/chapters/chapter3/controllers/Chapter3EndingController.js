class Chapter3EndingController {

    constructor(scene) {
        this.scene = scene;

        this.completion = new ChapterCompleteManager({
            onMenu: () => this.returnToMenu(),

            onStartNext: () => this.startChapter4()
        });
    }

    // =====================================
    // GESTIONAR LA INTERFAZ
    // =====================================

    setInterfaceActive(active) {
        this.scene.endingActive = active;

        const elements = [
            "game-hud",
            "touch-controls",
            "back-menu"
        ];

        elements.forEach(id => {
            document.getElementById(id)
                ?.classList.toggle("hidden", active);
        });

        document.getElementById("interaction-panel")
            ?.classList.add("hidden");

        if (active) {
            this.scene.player.resetMovement();
        }
    }

    // =====================================
    // INICIAR FINAL DEL CAPÍTULO
    // =====================================

    start() {

        if (
            this.scene.dialog.isOpen() ||
            this.completion.isOpen()
        ) {
            return;
        }

        this.setInterfaceActive(true);

        this.scene.dialog.open({
            lines: chapter3Ending.lines
        }, () => {
            this.finish();
        });
    }

    // =====================================
    // COMPLETAR CAPÍTULO 3
    // =====================================

    finish() {

        const saved = this.scene.saveProgress({
            chapter3_completed: true
        });

        if (!saved) {
            this.setInterfaceActive(false);

            alert("No se pudo guardar el final del capítulo.");

            return;
        }

        const completed =
            ChapterProgressManager.complete(3);

        if (!completed) {
            this.setInterfaceActive(false);

            alert("No se pudo registrar el capítulo completado.");

            return;
        }

        this.showCompletion();
    }

    // =====================================
    // MOSTRAR RESULTADOS
    // =====================================

    showCompletion() {

        this.setInterfaceActive(true);

        const saveData = SaveManager.load();

        const mentalHealth =
            saveData?.mentalHealth ?? 100;

        this.completion.open(
            chapter3Ending.completion,
            mentalHealth,
            chapter3Ending.nextChapter
        );
    }

    // =====================================
    // VOLVER AL MENÚ
    // =====================================

    returnToMenu() {

        this.setInterfaceActive(false);

        document.getElementById("back-menu")?.click();
    }

    // =====================================
    // RECUPERAR FINAL GUARDADO
    // =====================================

    resume() {

        const saveData = SaveManager.load();

        const decisions = saveData?.decisions ?? {};

        if (
            saveData?.chapter !== 3 ||
            saveData.objective !== "chapter3Completed" ||
            !decisions.chapter3_miguel_after_trip
        ) {
            return false;
        }

        // Recuperar el capítulo ya completado.
        if (decisions.chapter3_completed) {

            const completed =
                ChapterProgressManager.complete(3);

            if (!completed) {
                this.setInterfaceActive(false);

                return false;
            }

            this.showCompletion();

            return true;
        }

        // Recuperar el final narrativo pendiente.
        this.start();

        return true;
    }

    // =====================================
    // COMENZAR CAPÍTULO 4
    // =====================================

    startChapter4() {

        if (SaveManager.load()?.chapter !== 3) {
            return false;
        }

        const started = ChapterProgressManager.startNextChapter(
            "ApartmentScene",
            {
                x: 190,
                y: 270
            }
        );

        if (!started) {
            alert("No se pudo iniciar el capítulo 4.");
            return false;
        }

        this.scene.game.events.emit(
            "start-next-chapter",
            "ApartmentScene",
            SaveManager.load()
        );

        return true;
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.completion.destroy();
    }
}