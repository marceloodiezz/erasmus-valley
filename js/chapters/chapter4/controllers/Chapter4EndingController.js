class Chapter4EndingController {

    constructor(scene) {

        this.scene = scene;

        this.completion =
            new ChapterCompleteManager({

                onMenu: () => {

                    this.returnToMenu();
                }
            });
    }

    // =====================================
    // CONSULTAR PROGRESO
    // =====================================

    getDecisions() {

        return SaveManager.load()?.decisions ?? {};
    }

    canFinish() {

        const saveData = SaveManager.load();

        return (

            saveData?.chapter === 4 &&

            saveData.scene === "HomecomingScene" &&

            saveData.objective === "chapter4Completed" &&

            saveData.mentalHealth > 0 &&

            saveData.decisions.chapter4_arrived_home
        );
    }

    // =====================================
    // AVISAR A MIGUEL
    // =====================================

    interactWithDesk() {

        const decisions = this.getDecisions();

        if (!this.canFinish()) {

            return;
        }

        if (
            decisions.chapter4_home_message_sent
        ) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Ya le he avisado a Miguel de que he llegado."
            });

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open({

            lines:
                createChapter4HomeMessage(decisions)

        }, () => {

            const saved = this.scene.saveProgress({

                chapter4_home_message_sent: true
            });

            if (!saved) {

                alert(
                    "No se pudo guardar la conversación."
                );

                return;
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // INTERACTUAR CON EL REGALO
    // =====================================

    interactWithGift() {

        const decisions = this.getDecisions();

        if (!this.canFinish()) {

            return;
        }

        // Antes debe avisar a Miguel.
        if (
            !decisions.chapter4_home_message_sent
        ) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Antes de abrir los regalos, tengo que avisar a Miguel de que ya he llegado."
            });

            return;
        }

        // Recuperar el resultado si ya terminó.
        if (
            decisions.chapter4_completed
        ) {

            this.showCompletion();

            return;
        }

        this.start();
    }

    // =====================================
    // CONTROLAR LA INTERFAZ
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
                ?.classList.toggle(
                    "hidden",
                    active
                );
        });

        document.getElementById(
            "interaction-panel"
        )?.classList.add("hidden");

        if (active) {

            this.scene.player.resetMovement();

            this.scene.interactionManager.reset(false);
        }
    }

    // =====================================
    // INICIAR FINAL NARRATIVO
    // =====================================

    start() {

        if (
            !this.canFinish() ||

            this.scene.dialog.isOpen() ||

            this.completion.isOpen()
        ) {

            return false;
        }

        const decisions = this.getDecisions();

        if (
            !decisions.chapter4_home_message_sent
        ) {

            return false;
        }

        // Registrar el inicio del final para
        // recuperarlo si se recarga la página.
        if (
            !decisions.chapter4_ending_started
        ) {

            const saved = this.scene.saveProgress({

                chapter4_ending_started: true
            });

            if (!saved) {

                alert(
                    "No se pudo guardar el inicio del final."
                );

                return false;
            }
        }

        const lines =
            createChapter4EndingDialogue(
                SaveManager.load()
            );

        this.setInterfaceActive(true);

        this.scene.dialog.open({

            lines

        }, () => {

            this.finish();
        });

        return true;
    }

    // =====================================
    // COMPLETAR EL VIDEOJUEGO
    // =====================================

    finish() {

        if (!this.canFinish()) {

            this.setInterfaceActive(false);

            return false;
        }

        // Guardar primero la posición actual.
        const saved = this.scene.saveProgress();

        if (!saved) {

            this.setInterfaceActive(false);

            alert(
                "No se pudo guardar la posición final."
            );

            return false;
        }

        // Registrar conjuntamente el capítulo
        // y la finalización del videojuego.
        const completed =
            ChapterProgressManager.complete(

                4,

                {
                    chapter4_completed: true,

                    game_completed: true
                }
            );

        if (!completed) {

            this.setInterfaceActive(false);

            alert(
                "No se pudo registrar el final del videojuego."
            );

            return false;
        }

        this.showCompletion();

        return true;
    }

    // =====================================
    // MOSTRAR RESULTADO FINAL
    // =====================================

    showCompletion() {

        this.setInterfaceActive(true);

        const saveData = SaveManager.load();

        this.completion.open(

            chapter4Ending.completion,

            saveData?.mentalHealth ?? 100,

            null
        );
    }

    // =====================================
    // RECUPERAR FINAL GUARDADO
    // =====================================

    resume() {

        if (!this.canFinish()) {

            return false;
        }

        const decisions = this.getDecisions();

        // Recuperar el videojuego completado.
        if (
            decisions.chapter4_completed ||

            ChapterProgressManager.isCompleted(4)
        ) {

            // Sincronizar posibles guardados previos.
            if (
                !decisions.chapter4_completed ||

                !decisions.game_completed ||

                !ChapterProgressManager.isCompleted(4)
            ) {

                const completed =
                    ChapterProgressManager.complete(

                        4,

                        {
                            chapter4_completed: true,

                            game_completed: true
                        }
                    );

                if (!completed) {

                    return false;
                }
            }

            this.showCompletion();

            return true;
        }

        // Recuperar una conversación final
        // que se quedó pendiente.
        if (
            decisions.chapter4_ending_started
        ) {

            if (this.scene.dialog.isOpen()) {

                this.setInterfaceActive(true);

                return true;
            }

            return this.start();
        }

        return false;
    }

    // =====================================
    // VOLVER AL MENÚ
    // =====================================

    returnToMenu() {

        this.setInterfaceActive(false);

        document.getElementById(
            "back-menu"
        )?.click();
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {

            desk: () => {

                this.interactWithDesk();
            },

            christmasTree: () => {

                this.interactWithGift();
            }
        };
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.completion.destroy();
    }
}