class Chapter2EndingController {

    constructor(scene) {
        this.scene = scene;

        this.completion = new ChapterCompleteManager({
            onMenu: () => this.returnToMenu(),
            onStartNext: () => this.startChapter3()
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
        // Evitar abrir el final varias veces.
        if (
            this.scene.dialog.isOpen() ||
            this.completion.isOpen()
        ) {
            return;
        }

        this.setInterfaceActive(true);

        this.scene.dialog.open({
            lines: chapter2Ending.lines
        }, () => {
            this.finish();
        });
    }

    // =====================================
    // COMPLETAR CAPÍTULO 2
    // =====================================

    finish() {
        // Registrar el final narrativo.
        const saved = this.scene.saveProgress({
            chapter2_completed: true
        });

        if (!saved) {
            this.setInterfaceActive(false);
            alert("No se pudo guardar el final del capítulo.");
            return;
        }

        // Registrar el capítulo como completado.
        const completed = ChapterProgressManager.complete(2);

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
            chapter2Ending.completion,
            mentalHealth,
            chapter2Ending.nextChapter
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
            saveData?.chapter !== 2 ||
            saveData.objective !== "chapter2Completed" ||
            !decisions.chapter2_first_plan_completed
        ) {
            return false;
        }

        // Recuperar un capítulo ya terminado.
        if (decisions.chapter2_completed) {
            const completed = ChapterProgressManager.complete(2);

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
    // COMENZAR CAPÍTULO 3
    // =====================================

    startChapter3() {
        if (SaveManager.load()?.chapter !== 2) {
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
            alert("No se pudo iniciar el capítulo 3.");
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