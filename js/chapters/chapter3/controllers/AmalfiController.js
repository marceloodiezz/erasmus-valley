class AmalfiController {

    constructor(scene) {
        this.scene = scene;

        this.budget = new AmalfiBudgetManager(
            result => this.completeBudget(result)
        );

        this.returnManager = new AmalfiReturnManager(this.scene);
    }

    // =====================================
    // ESTADO DEL VIAJE
    // =====================================

    getDecisions() {
        return SaveManager.load()?.decisions ?? {};
    }

    getStage() {
        return this.getDecisions().chapter3_amalfi_stage;
    }

    // =====================================
    // INTRODUCCIÓN DEL VIAJE
    // =====================================

    showIntroduction() {
        const decisions = this.getDecisions();

        if (decisions.chapter3_amalfi_intro_seen) {

            // Compatibilidad con la antigua misión.
            if (
                !this.getStage() ||
                ["lostItems", "pizza"].includes(this.getStage())
            ) {
                this.scene.saveProgress({
                    chapter3_amalfi_stage: "plan"
                });

                HUDManager.refresh();
            }

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(amalfiIntro, () => {
            this.scene.saveProgress({
                chapter3_amalfi_intro_seen: true,
                chapter3_amalfi_stage: "plan"
            });

            HUDManager.refresh();
        });
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriend(interaction) {
        const friend = this.scene[interaction.id];

        friend?.facePlayer(this.scene.player);

        switch (this.getStage()) {

            case "plan":

                if (interaction.id === "miguel") {
                    this.scene.dialog.open({
                        speaker: "Miguel",
                        text: "Habla con los demás para organizar qué hacemos hoy. Luego nos vemos por aquí."
                    });

                    return;
                }

                this.organizePlan();
                return;

            case "budget":

                this.openBudget();

                return;

            case "miguel":

                if (interaction.id === "miguel") {
                    this.interactWithMiguel();
                    return;
                }

                this.scene.dialog.open({
                    speaker: interaction.name,
                    text: "¡Qué bien nos está sentando esta escapada!"
                });

                return;

            case "return":

                if (interaction.id === "miguel") {
                    this.scene.dialog.open({
                        speaker: "Miguel",
                        text: "Vamos a comprobar a qué hora sale el autobús, anda."
                    });

                    return;
                }

                this.scene.dialog.open({
                    speaker: interaction.name,
                    text: "¿Ya tenemos que volver?"
                });

                return;

            case "returnChallenge":

                this.returnManager.notifyFriend(interaction);

                return;

            case "returnResolved":

                this.travelBackToSalerno();

                return;

            default:

                this.scene.dialog.open(interaction);
        }
    }

    // =====================================
    // ORGANIZAR EL DÍA
    // =====================================

    organizePlan() {
        const inventory = SaveManager.load()?.inventory ?? [];

        const lines = [
            {
                speaker: "Lara",
                text: "Bueno, ¿qué hacemos hoy? Yo quiero pasar un rato en la playa."
            },
            {
                speaker: "Deva",
                text: "Y tenemos que visitar el pueblo y hacernos alguna foto."
            },
            {
                speaker: "Pablo",
                text: "A mí, con que comamos bien, me vale."
            },
            {
                speaker: "Lara",
                text: "Tampoco hace falta que nos dejemos aquí toda la beca, ¿no?"
            },
            {
                speaker: "Amanda",
                text: "Vale, tengo treinta euros para hoy. Y necesito guardar algo para volver."
            }
        ];

        // Recuperar una decisión de la maleta.
        if (inventory.includes("asturianFood")) {
            lines.push(
                {
                    speaker: "Amanda",
                    text: "También me queda comida de Asturias. Podemos aprovecharla y ahorrar algo."
                },
                {
                    speaker: "Marcelo",
                    text: "Resulta que traer media despensa de Asturias no era tan mala idea."
                }
            );
        }

        lines.push(
            {
                speaker: "Pablo",
                text: "Bueno, vamos a decidir qué hacemos y cuánto nos queremos gastar."
            },
            {
                speaker: "Marcelo",
                text: "Primera lección del turismo Erasmus: intentar pasárselo bien sin quedarse sin dinero."
            }
        );

        this.scene.dialog.open({
            lines
        }, () => {
            const saved = this.scene.saveProgress({
                chapter3_amalfi_stage: "budget"
            });

            if (saved) {
                HUDManager.refresh();

                this.openBudget();
            }
        });
    }

    // =====================================
    // ABRIR PLANIFICACIÓN DEL DÍA
    // =====================================

    openBudget() {
        if (
            this.getStage() !== "budget" ||
            this.budget.isOpen() ||
            this.scene.dialog.isOpen()
        ) {
            return;
        }

        this.scene.player.resetMovement();

        this.budget.open();
    }

    // =====================================
    // PIZZERÍA
    // =====================================

    interactWithPizzeria() {

        if (this.getStage() === "plan") {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Tiene buena pinta. Voy a ver qué quieren hacer los demás."
            });

            return;
        }

        if (this.getStage() === "budget") {
            this.openBudget();

            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Creo que hemos aprovechado bastante bien el día."
        });
    }

    // =====================================
    // CONFIRMAR PRESUPUESTO
    // =====================================

    completeBudget(result) {

        // Evitar confirmar el mismo plan varias veces.
        if (this.getStage() !== "budget") {
            return false;
        }

        if (result.remaining < 0) {
            return false;
        }

        // Recompensa según las actividades elegidas.
        const reward = result.enjoyment;

        // Guardar conjuntamente la salud mental,
        // el presupuesto y el progreso del viaje.
        const health = MentalHealthManager.change(
            reward,
            {
                chapter3_amalfi_budget: result,
                chapter3_amalfi_budget_completed: true,

                chapter3_amalfi_stage: "miguel"
            }
        );

        if (health === null) {
            return false;
        }

        if (health <= 0) {
            return true;
        }

        this.budget.close();

        this.showPlanResult(result);

        return true;
    }

    // =====================================
    // RESULTADO DEL PLAN
    // =====================================

    showPlanResult(result) {
        const lines = [];

        // Actividad seleccionada.
        switch (result.choices.activity) {

            case "beach":
                lines.push({
                    speaker: "Marcelo",
                    text: "El grupo pasa un rato en la playa disfrutando del sol."
                });
                break;

            case "walk":
                lines.push({
                    speaker: "Marcelo",
                    text: "Los amigos recorren el pueblo mientras disfrutan de un helado."
                });
                break;

            case "umbrella":
                lines.push({
                    speaker: "Lara",
                    text: "Esto de tener nuestra propia sombrilla ya es otro nivel."
                });
                break;
        }

        // Comida seleccionada.
        switch (result.choices.food) {

            case "pizza":
                lines.push({
                    speaker: "Pablo",
                    text: "Pizza, playa y buen tiempo. No necesito nada más."
                });
                break;

            case "restaurant":
                lines.push({
                    speaker: "Amanda",
                    text: "Bueno, tampoco vamos a venir hasta aquí para no disfrutar de la comida."
                });
                break;

            case "picnic":
                lines.push({
                    speaker: "Marcelo",
                    text: "La comida asturiana vuelve a salvar el Erasmus de Amanda."
                });
                break;
        }

        // Gasto adicional.
        switch (result.choices.extra) {

            case "photo":
                lines.push({
                    speaker: "Deva",
                    text: "¡Venga, juntaos todos para la foto!"
                });
                break;

            case "granita":
                lines.push({
                    speaker: "Amanda",
                    text: "Con este calor, necesitaba algo fresquito."
                });
                break;

            case "souvenir":
                lines.push({
                    speaker: "Amanda",
                    text: "Así me llevo un recuerdo de este viaje."
                });
                break;
        }

        // Consecuencias económicas.
        if (result.remaining >= 6) {
            lines.push({
                speaker: "Marcelo",
                text: `Después de organizar el día, Amanda todavía tiene ${result.remaining} euros para cualquier imprevisto.`
            });

        } else {
            lines.push({
                speaker: "Marcelo",
                text: `Amanda ha disfrutado del día, aunque solo le quedan ${result.remaining} euros aparte del dinero del autobús.`
            });
        }

        // Preparar el siguiente momento narrativo.
        lines.push(
            {
                speaker: "Deva",
                text: "Por cierto, Miguel está en el mirador."
            },
            {
                speaker: "Lara",
                text: "Anda, vete a hacerle compañía. Nosotras estaremos por aquí."
            },
            {
                speaker: "Amanda",
                text: "Bueno, voy a ver qué hace."
            }
        );

        this.scene.dialog.open({
            lines
        });
    }

    // =====================================
    // ENCUENTRO CON MIGUEL
    // =====================================

    interactWithMiguel() {

        if (this.getStage() !== "miguel") {
            return;
        }

        const decisions = this.getDecisions();

        this.scene.player.resetMovement();

        this.scene.dialog.open(
            createAmalfiMiguelDialogue(decisions),

            () => {
                this.completeMiguelMoment();
            }
        );
    }

    // =====================================
    // COMPLETAR ENCUENTRO CON MIGUEL
    // =====================================

    completeMiguelMoment() {

        // Evitar recompensas duplicadas.
        if (this.getStage() !== "miguel") {
            return false;
        }

        const health = MentalHealthManager.change(
            5,
            {
                chapter3_amalfi_miguel_completed: true,

                chapter3_amalfi_stage: "return"
            }
        );

        if (health === null) {
            alert("No se pudo guardar el encuentro con Miguel.");
            return false;
        }

        return true;
    }

    // =====================================
    // REGRESAR A SALERNO
    // =====================================

    interactWithBus() {

        switch (this.getStage()) {

            case "return": {

                const decisions = this.getDecisions();

                const lines = [
                    {
                        speaker: "Amanda",
                        text: "A ver cuándo sale el último autobús..."
                    },
                    {
                        speaker: "Amanda",
                        text: "¡Mierda! ¡No queda casi nada de tiempo!"
                    },
                    {
                        speaker: "Marcelo",
                        text: "Amanda tendrá que avisar a todos sus amigos y regresar a la parada antes de que salga el autobús."
                    }
                ];

                // Ventaja por el Learning Agreement.
                if (decisions.erasmus_awakening === "accepted") {
                    lines.push(
                        {
                            speaker: "Amanda",
                            text: "Para algo tenía que servir la asignatura de Mecánica de llegar a clase después de salir."
                        },
                        {
                            speaker: "Marcelo",
                            text: "Amanda organiza rápidamente su recorrido. Dispondrá de cinco segundos adicionales."
                        }
                    );
                }

                lines.push({
                    speaker: "Marcelo",
                    text: "¡Corre, Amanda!"
                });

                this.scene.dialog.open({
                    lines
                }, () => {
                    if (!this.returnManager.start()) {
                        alert("No se pudo iniciar la contrarreloj.");
                    }
                });

                return;
            }

            case "returnChallenge":

                this.returnManager.board();

                return;

            case "returnResolved":

                this.scene.dialog.open({
                    speaker: "Amanda",
                    text: "Ya tenemos cómo volver. Vámonos a Salerno."
                });

                return;

            default:

                this.scene.dialog.open({
                    speaker: "Amanda",
                    text: "Todavía no toca volver a Salerno."
                });
        }
    }

    // =====================================
    // REGRESAR A SALERNO
    // =====================================

    travelBackToSalerno() {

        const decisions = this.getDecisions();

        if (
            this.getStage() !== "returnResolved" ||
            !decisions.chapter3_amalfi_return_completed
        ) {
            return false;
        }

        const completed = TripManager.finish(
            this.scene,
            "amalfi",
            {
                chapter3_amalfi_completed: true,

                chapter3_amalfi_stage: "completed"
            }
        );

        if (!completed) {
            alert("No se pudo completar el viaje.");
        }

        return completed;
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {
        return {
            lara: interaction => {
                this.interactWithFriend(interaction);
            },

            deva: interaction => {
                this.interactWithFriend(interaction);
            },

            pablo: interaction => {
                this.interactWithFriend(interaction);
            },

            miguel: interaction => {
                this.interactWithFriend(interaction);
            },

            pizzeria: () => {
                this.interactWithPizzeria();
            },

            busStop: () => {
                this.interactWithBus();
            }
        };
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.budget.destroy();
        this.returnManager.destroy();
    }
}