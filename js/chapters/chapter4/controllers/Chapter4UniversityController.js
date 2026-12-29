class Chapter4UniversityController {

    constructor(scene) {

        this.scene = scene;

        this.tasks = new UniversityTasksManager(
            answers => this.confirmTasks(answers)
        );
    }

    // =====================================
    // HABLAR CON EL PROFESOR
    // =====================================

    interactWithProfessor() {

        this.scene.professor.facePlayer(
            this.scene.player
        );

        if (
            !ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.scene.dialog.open({
                speaker: "Profesor",

                text: "Buone vacanze, Amanda! Ci vediamo a gennaio."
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

        const lines = [
            {
                speaker: "Profesor",
                text: "Amanda! Sei pronta per le vacanze?"
            },
            {
                speaker: "Amanda",
                text: "Prontissima!"
            },
            {
                speaker: "Profesor",
                text: "Allora ci mancano soltanto le ultime consegne."
            }
        ];

        // =====================================
        // RECUERDOS DEL CAPÍTULO 2
        // =====================================

        const score =
            decisions.chapter2_physics_score;

        if (score === 3) {

            lines.push(
                {
                    speaker: "Profesor",
                    text: "Hai iniziato molto bene il semestre. Continua così!"
                },
                {
                    speaker: "Marcelo",
                    text: "El profesor todavía recuerda aquel impecable tres de tres."
                }
            );

        } else if (Number.isInteger(score)) {

            lines.push(
                {
                    speaker: "Profesor",
                    text: "All'inizio eri un po' distratta, ma sei migliorata."
                },
                {
                    speaker: "Amanda",
                    text: "Bueno, algo habré aprendido estos meses."
                }
            );
        }

        // =====================================
        // RECUERDOS DEL LEARNING AGREEMENT
        // =====================================

        if (
            decisions.erasmus_spritz === "accepted"
        ) {

            lines.push(
                {
                    speaker: "Marcelo",
                    text: "Por cierto, ¿qué tal las prácticas de Termodinámica del Aperol Spritz?"
                },
                {
                    speaker: "Amanda",
                    text: "Esa asignatura la llevo fenomenal."
                }
            );
        }

        if (
            decisions.erasmus_awakening === "accepted"
        ) {

            lines.push(
                {
                    speaker: "Marcelo",
                    text: "¿Y Mecánica de llegar a clase después de salir?"
                },
                {
                    speaker: "Amanda",
                    text: "Esa requiere bastante más esfuerzo."
                }
            );
        }

        lines.push(
            {
                speaker: "Profesor",
                text: "Controlla bene i file prima di inviarli. Niente versioni incomplete!"
            },
            {
                speaker: "Amanda",
                text: "Vale, solo tengo que comprobar que estoy entregando los archivos correctos."
            }
        );

        // Abrir automáticamente el minijuego
        // al terminar la conversación.
        this.scene.dialog.open({
            lines

        }, () => {
            this.tasks.open();
        });
    }

    // =====================================
    // CHECKPOINT DE LA UNIVERSIDAD
    // =====================================

    createCheckpoint() {

        const checkpoint =
            CheckpointManager.load();

        // No sustituir el checkpoint
        // después de cometer errores.
        if (
            checkpoint?.chapter === 4 &&
            checkpoint.scene === "UniversityScene" &&
            checkpoint.objective === "finishUniversityTasks"
        ) {
            return true;
        }

        // Guardar primero la posición actual.
        const saved = this.scene.saveProgress();

        if (!saved) {
            return false;
        }

        return CheckpointManager.capture();
    }

    // =====================================
    // COMPROBAR ENTREGAS
    // =====================================

    confirmTasks(answers) {

        const saveData = SaveManager.load();

        if (
            !saveData ||
            saveData.chapter !== 4 ||
            saveData.mentalHealth <= 0 ||
            !ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {
            return false;
        }

        const correct =
            finalUniversityTasks.assignments.every(
                assignment =>
                    answers[assignment.id] ===
                    assignment.correctFile
            );

        const attempts =
            (saveData.decisions.chapter4_university_attempts ?? 0)
            + 1;

        if (!correct) {
            return this.handleIncorrect(attempts);
        }

        return this.completeTasks(
            answers,
            attempts
        );
    }

    // =====================================
    // ENTREGA INCORRECTA
    // =====================================

    handleIncorrect(attempts) {

        const health = MentalHealthManager.change(
            -finalUniversityTasks.penalty,

            {
                chapter4_university_attempts: attempts
            }
        );

        if (health === null) {

            this.tasks.setFeedback(
                "No se pudo guardar el resultado.",
                "error"
            );

            return false;
        }

        // Erasmus Over se encarga de la derrota.
        if (health <= 0) {

            this.tasks.close();

            return false;
        }

        this.tasks.setFeedback(
            "Hay archivos incorrectos o incompletos. " +
            "Revisa las entregas. −5 de salud mental.",
            "error"
        );

        return false;
    }

    // =====================================
    // COMPLETAR ENTREGAS
    // =====================================

    completeTasks(answers, attempts) {

        const saveData = SaveManager.load();

        if (
            !saveData ||
            !ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {
            return false;
        }

        const health = MentalHealthManager.clamp(
            saveData.mentalHealth +
            finalUniversityTasks.reward
        );

        // Guardar conjuntamente la recompensa,
        // el resultado y el siguiente objetivo.
        const completed = ObjectiveManager.complete(
            "finishUniversityTasks",

            {
                mentalHealth: health,

                decisions: {
                    chapter4_university_completed: true,

                    chapter4_university_attempts: attempts,

                    chapter4_university_answers: answers
                }
            }
        );

        if (!completed) {

            this.tasks.setFeedback(
                "No se pudieron guardar las entregas.",
                "error"
            );

            return false;
        }

        this.tasks.close();

        HUDManager.refresh();

        this.showCompletionDialogue();

        return true;
    }

    // =====================================
    // FINAL DE LA MISIÓN
    // =====================================

    showCompletionDialogue() {

        this.scene.dialog.open({
            lines: [
                {
                    speaker: "Profesor",
                    text: "Perfetto, Amanda. È tutto a posto!"
                },
                {
                    speaker: "Amanda",
                    text: "Meno male!"
                },
                {
                    speaker: "Profesor",
                    text: "Buone vacanze! Ci vediamo a gennaio."
                },
                {
                    speaker: "Amanda",
                    text: "Grazie, professore. Buon Natale!"
                },
                {
                    speaker: "Marcelo",
                    text: "Contra todo pronóstico, Amanda ha conseguido llegar a Navidad sin abandonar la carrera."
                },
                {
                    speaker: "Amanda",
                    text: "Ahora toca despedirme de los demás."
                }
            ]
        });
    }

    // =====================================
    // SALIR DE LA UNIVERSIDAD
    // =====================================

    interactWithExit() {

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.scene.dialog.open({
                speaker: "Amanda",

                text: "Antes de irme tengo que terminar las entregas con el profesor."
            });

            return;
        }

        this.leaveUniversity();
    }

    // =====================================
    // REGRESAR A SALERNO
    // =====================================

    leaveUniversity() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "StreetScene",
            {
                x: 600,
                y: 420
            }
        );
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {
            professor: () => {
                this.interactWithProfessor();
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

        this.tasks.destroy();
    }
}