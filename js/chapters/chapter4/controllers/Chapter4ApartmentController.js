class Chapter4ApartmentController {

    constructor(scene) {

        this.scene = scene;

        // Configurar la maleta según las decisiones
        // tomadas durante los capítulos anteriores.
        this.suitcaseConfig =
            createReturnSuitcaseData(
                SaveManager.load()
            );

        this.suitcase = new SuitcaseManager({

            onComplete: result => {
                return this.completeSuitcase(result);
            },

            onClose: completed => {
                this.handleSuitcaseClose(completed);
            }

        }, this.suitcaseConfig);
    }

    // =====================================
    // CONSULTAR PENDIENTES
    // =====================================

    interactWithDesk(interaction) {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.scene.dialog.open(interaction);

            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",

            text: "Por fin tengo todos los asuntos de la universidad resueltos."
        });
    }

    // =====================================
    // INTERACTUAR CON LA MALETA
    // =====================================

    interactWithSuitcase() {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            ) ||
            ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {

            this.scene.dialog.open({
                speaker: "Amanda",

                text: "Todavía tengo cosas pendientes antes de preparar la maleta."
            });

            return;
        }

        // La maleta ya está preparada.
        if (
            !ObjectiveManager.isCurrent(
                "packReturnSuitcase"
            )
        ) {

            this.scene.dialog.open({
                speaker: "Amanda",

                text: "Ya está todo preparado. Solo me queda reunirme con Miguel."
            });

            return;
        }

        // Crear el checkpoint antes de comenzar.
        if (!this.createCheckpoint()) {

            alert(
                "No se pudo crear el punto de control."
            );

            return;
        }

        const decisions =
            SaveManager.load()?.decisions ?? {};

        // Mostrar la introducción una sola vez.
        if (!decisions.chapter4_suitcase_intro_seen) {

            this.showSuitcaseIntroduction();

            return;
        }

        this.suitcase.open();
    }

    // =====================================
    // INTRODUCCIÓN DE LA MALETA
    // =====================================

    showSuitcaseIntroduction() {

        this.scene.dialog.open({

            lines: [
                {
                    speaker: "Amanda",
                    text: "Bueno, otra vez toca hacer la maleta."
                },
                {
                    speaker: "Marcelo",
                    text: "Veinte kilos. Exactamente el mismo problema que cuando empezó tu Erasmus."
                },
                {
                    speaker: "Amanda",
                    text: "Pero ahora tengo muchas más cosas."
                },
                {
                    speaker: "Marcelo",
                    text: "Lo primero, comprueba que tienes toda la documentación."
                },
                {
                    speaker: "Amanda",
                    text: "Sí. Tengo el pasaporte y la cartera."
                },
                {
                    speaker: "Marcelo",
                    text: "¿La cartera de Tromsø?"
                },
                {
                    speaker: "Amanda",
                    text: "Sí, la que me compré igual a la que me robaron en Valencia."
                },
                {
                    speaker: "Marcelo",
                    text: "Dos carteras idénticas compradas en Tromsø. Te gustaba bastante el modelo, por lo que veo."
                },
                {
                    speaker: "Amanda",
                    text: "Mucho."
                },
                {
                    speaker: "Marcelo",
                    text: "Lleva la cartera y el pasaporte contigo. El resto, a ver cómo lo metes en veinte kilos."
                }
            ]

        }, () => {

            const saved = this.scene.saveProgress({
                chapter4_suitcase_intro_seen: true
            });

            if (!saved) {

                alert(
                    "No se pudo guardar la introducción."
                );

                return;
            }

            this.suitcase.open();
        });
    }

    // =====================================
    // CHECKPOINT DE LA MALETA
    // =====================================

    createCheckpoint() {

        const checkpoint =
            CheckpointManager.load();

        // No sustituir el checkpoint después
        // de cometer errores.
        if (
            checkpoint?.chapter === 4 &&
            checkpoint.scene === "ApartmentScene" &&
            checkpoint.objective === "packReturnSuitcase"
        ) {

            return true;
        }

        const saved = this.scene.saveProgress();

        if (!saved) {

            return false;
        }

        return CheckpointManager.capture();
    }

    // =====================================
    // COMPLETAR LA MALETA
    // =====================================

    completeSuitcase(result) {

        const saveData = SaveManager.load();

        if (
            saveData?.chapter !== 4 ||
            saveData.mentalHealth <= 0 ||
            !ObjectiveManager.isCurrent(
                "packReturnSuitcase"
            )
        ) {

            return false;
        }

        const hasPassport =
            result.items.includes("passport");

        const hasWallet =
            result.items.includes("wallet");

        // Comprobación adicional de documentación.
        if (!hasPassport || !hasWallet) {

            return false;
        }

        // Guardar el equipaje de vuelta sin modificar
        // el inventario original del capítulo 1.
        const completed = ObjectiveManager.complete(
            "packReturnSuitcase",

            {
                scene: "ApartmentScene",

                player: {
                    x: this.scene.player.sprite.x,
                    y: this.scene.player.sprite.y
                },

                decisions: {

                    chapter4_return_suitcase_completed: true,

                    chapter4_return_suitcase: {
                        items: [...result.items],

                        weight: result.weight
                    },

                    chapter4_passport_available: true,

                    chapter4_wallet_lost: false,

                    chapter4_carrying_luggage: true
                }
            }
        );

        if (!completed) {

            return false;
        }

        // Actualizar el sprite de Amanda.
        this.scene.player.setLuggage(true);

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // CERRAR EL MINIJUEGO
    // =====================================

    handleSuitcaseClose(completed) {

        if (!completed) {

            return;
        }

        this.showSuitcaseCompletion();
    }

    // =====================================
    // FINAL DE LA MISIÓN
    // =====================================

    showSuitcaseCompletion() {

        const decisions =
            SaveManager.load()?.decisions ?? {};

        const items =
            decisions.chapter4_return_suitcase?.items ?? [];

        const lines = [
            {
                speaker: "Marcelo",

                text: this.suitcaseConfig.completion.narrator
            },
            {
                speaker: "Amanda",

                text: this.suitcaseConfig.completion.amanda
            }
        ];

        // Comentarios según el equipaje elegido.
        if (items.includes("physicsBooks")) {

            lines.push({
                speaker: "Marcelo",

                text: "Y también los libros de Física. Mucha confianza en tus ganas de estudiar durante las vacaciones."
            });
        }

        if (items.includes("italianFood")) {

            lines.push({
                speaker: "Marcelo",

                text: "La familia va a tener una Navidad bastante italiana."
            });
        }

        if (items.includes("christmasGifts")) {

            lines.push({
                speaker: "Amanda",

                text: "Espero que les gusten los regalos."
            });
        }

        if (items.includes("amalfiSouvenir")) {

            lines.push({
                speaker: "Amanda",

                text: "Y llevo también un recuerdo de nuestro viaje a Amalfi."
            });
        }

        lines.push(
            {
                speaker: "Amanda",

                text: "Voy a avisar a Miguel. Ya estoy lista."
            },
            {
                speaker: "Marcelo",

                text: "Siguiente destino: el aeropuerto."
            }
        );

        this.scene.dialog.open({
            lines
        });
    }

    // =====================================
    // SALIR DEL APARTAMENTO
    // =====================================

    interactWithExit() {

        if (
            ObjectiveManager.isCurrent(
                "packReturnSuitcase"
            )
        ) {

            this.scene.dialog.open({
                speaker: "Amanda",

                text: "Antes de salir tengo que preparar la maleta."
            });

            return;
        }

        this.leaveApartment();
    }

    // =====================================
    // TRANSICIÓN A LA CALLE
    // =====================================

    leaveApartment() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "StreetScene",
            {
                x: 126,
                y: 225
            }
        );
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {
            desk: interaction => {
                this.interactWithDesk(interaction);
            },

            suitcase: () => {
                this.interactWithSuitcase();
            },

            exit: () => {
                this.interactWithExit();
            }
        };
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.suitcase.destroy();
    }
}