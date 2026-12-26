class Chapter1EndingController {

    constructor(scene) {
        this.scene = scene;

        // Pantalla del viaje a Salerno.
        this.journey = new ChapterJourneyManager({
            onContinue: () => this.showArrival()
        });

        // Pantalla de capítulo completado.
        this.completion = new ChapterCompleteManager({
            onMenu: () => this.returnToMenu(),
            onStartNext: () => this.startChapter2()
        });
    }

    // =====================================
    // GUARDAR ETAPA DEL FINAL
    // =====================================

    saveStage(stage) {
        SaveManager.save({
            decisions: {
                chapter1_ending_stage: stage
            }
        });

        this.scene.saveProgress();
    }

    // =====================================
    // GESTIONAR LA INTERFAZ
    // =====================================

    setInterfaceActive(active) {
        this.scene.endingActive = active;

        const elements = [
            "game-hud",
            "touch-controls",
            "interaction-panel",
            "back-menu"
        ];

        elements.forEach(id => {
            document.getElementById(id)
                ?.classList.toggle("hidden", active);
        });

        if (active) {
            this.scene.player.resetMovement();
        }
    }

    // =====================================
    // INICIAR EL VIAJE A SALERNO
    // =====================================

    start() {
        this.setInterfaceActive(true);
        this.saveStage("journey");

        this.journey.open(
            chapter1Ending.journey
        );
    }

    // =====================================
    // MOSTRAR LA LLEGADA
    // =====================================

    showArrival() {
        this.setInterfaceActive(true);

        // Guardar la etapa antes del diálogo.
        this.saveStage("arrival");

        this.scene.dialog.open({
            lines: chapter1Ending.arrival.lines
        }, () => {
            this.finish();
        });
    }

    // =====================================
    // COMPLETAR CAPÍTULO 1
    // =====================================

    finish() {
        // Registrar el final narrativo.
        const saved = SaveManager.save({
            decisions: {
                chapter1_completed: true,
                chapter1_ending_stage: "completed"
            }
        });

        if (!saved) {
            console.error(
                "No se pudo guardar el final del capítulo 1."
            );
            return;
        }

        // Registrar el capítulo como completado.
        ChapterProgressManager.complete(1);

        this.scene.saveProgress();

        this.showCompletion();
    }

    // =====================================
    // MOSTRAR RESULTADOS
    // =====================================

    showCompletion() {
        this.setInterfaceActive(true);

        const saveData = SaveManager.load();
        const mentalHealth = saveData?.mentalHealth ?? 100;

        this.completion.open(
            chapter1Ending.completion,
            mentalHealth,
            chapter1Ending.nextChapter
        );
    }

    // =====================================
    // VOLVER AL MENÚ
    // =====================================

    returnToMenu() {
        this.setInterfaceActive(false);

        // Utilizar el comportamiento existente
        // del menú principal.
        document.getElementById("back-menu")?.click();
    }

    // =====================================
    // RECUPERAR FINAL GUARDADO
    // =====================================

    resume() {
        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        if (!decisions.airport_boarded) {
            return false;
        }

        const stage = decisions.chapter1_ending_stage;

        // Capítulo terminado.
        if (decisions.chapter1_completed) {
            // Sincronizar partidas antiguas.
            ChapterProgressManager.complete(1);

            this.showCompletion();
            return true;
        }

        // Diálogo de llegada pendiente.
        if (stage === "arrival") {
            this.showArrival();
            return true;
        }

        // Viaje pendiente.
        if (stage === "journey") {
            this.setInterfaceActive(true);

            this.journey.open(
                chapter1Ending.journey
            );

            return true;
        }

        // Compatibilidad con guardados antiguos
        // que ya registraron el embarque.
        this.start();
        return true;
    }

    // =====================================
    // COMENZAR CAPÍTULO 2
    // =====================================

    startChapter2() {
        if (SaveManager.load()?.chapter !== 1) {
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
            alert("No se pudo iniciar el capítulo 2.");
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
        this.journey.destroy();
        this.completion.destroy();
    }
}