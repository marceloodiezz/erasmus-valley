class UniversityController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // CONSULTAR TABLÓN DE ANUNCIOS
    // =====================================

    interactWithNoticeBoard(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Evitar repetir la conversación inicial.
        if (decisions.chapter2_classroom_found) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Física, aula 1. La de la izquierda."
            });

            return;
        }

        this.scene.dialog.open(interaction, () => {
            this.scene.saveProgress({
                chapter2_classroom_found: true
            });

            this.checkClassroom();
        });
    }

    // =====================================
    // COMPLETAR OBJETIVO
    // =====================================

    checkClassroom() {
        if (!ObjectiveManager.isCurrent("findPhysicsClass")) {
            return false;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter2_classroom_found) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "findPhysicsClass"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // HABLAR CON EL PROFESOR
    // =====================================

    interactWithProfessor(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        this.scene.professor.facePlayer(this.scene.player);

        // Amanda debe localizar el aula previamente.
        if (!decisions.chapter2_classroom_found) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Primero debería comprobar si esta es mi aula."
            });

            return;
        }

        // Evitar repetir la clase.
        if (decisions.chapter2_physics_completed) {
            this.scene.dialog.open({
                speaker: "Profesor",
                text: "Ci vediamo alla prossima lezione!"
            });

            return;
        }

        // Iniciar la primera clase.
        this.scene.dialog.open(interaction, () => {
            this.finishPhysicsClass();
        });
    }

    // =====================================
    // FINALIZAR CLASE DE FÍSICA
    // =====================================

    finishPhysicsClass() {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Evitar aplicar el resultado varias veces.
        if (decisions.chapter2_physics_completed) {
            return;
        }

        const questions = [
            "chapter2_physics_q1",
            "chapter2_physics_q2",
            "chapter2_physics_q3"
        ];

        const score = questions.filter(
            question => decisions[question] === "correct"
        ).length;

        const errors = questions.length - score;

        // Recompensa o penalización.
        const healthChange = score === questions.length
            ? 5
            : -5 * errors;

        // Guardar conjuntamente la salud y el resultado.
        const health = MentalHealthManager.change(
            healthChange,
            {
                chapter2_physics_completed: true,
                chapter2_physics_score: score
            }
        );

        // Detener si falla el guardado o se produce Erasmus Over.
        if (health === null || health <= 0) {
            return;
        }

        this.checkPhysicsClass();

        // Mostrar el resultado.
        let comment;

        if (score === 3) {
            comment = "Tres de tres. Igual hasta apruebas el Erasmus.";
        } else if (score === 2) {
            comment = "Dos de tres. Para ser el primer día, nada mal.";
        } else if (score === 1) {
            comment = "Una de tres. Bueno, todavía queda mucho Erasmus.";
        } else {
            comment = "Cero de tres. Menos mal que no era un examen.";
        }

        this.scene.dialog.open({
            speaker: "Marcelo",
            text: comment
        });
    }

    // =====================================
    // COMPLETAR OBJETIVO DE FÍSICA
    // =====================================

    checkPhysicsClass() {
        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter2_physics_completed) {
            return false;
        }

        if (!ObjectiveManager.isCurrent("attendPhysicsClass")) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "attendPhysicsClass"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // HABLAR CON DEVA Y PABLO
    // =====================================

    interactWithFriends(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        const isDeva = interaction.id === "deva";

        const npc = isDeva
            ? this.scene.deva
            : this.scene.pablo;

        // El personaje mira hacia Amanda.
        npc.facePlayer(this.scene.player);

        // La clase de Física está pendiente.
        if (!decisions.chapter2_physics_completed) {
            this.scene.dialog.open({
                speaker: interaction.name,

                text: isDeva
                    ? "¡Amanda! Luego hablamos, que tienes clase."
                    : "¡Hola! Nos vemos después de clase."
            });

            return;
        }

        // Evitar repetir la presentación.
        if (decisions.chapter2_friends_met) {
            this.scene.dialog.open({
                speaker: interaction.name,
                text: "¡Nos vemos luego en Salerno!"
            });

            return;
        }

        // Ambos personajes miran hacia Amanda.
        this.scene.deva.facePlayer(this.scene.player);
        this.scene.pablo.facePlayer(this.scene.player);

        // Iniciar conversación conjunta.
        this.scene.dialog.open(interaction, () => {
            this.scene.saveProgress({
                chapter2_friends_met: true
            });

            this.checkFriends();
        });
    }

    // =====================================
    // COMPLETAR ENCUENTRO CON LOS AMIGOS
    // =====================================

    checkFriends() {
        if (!ObjectiveManager.isCurrent("meetFriends")) {
            return false;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter2_friends_met) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "meetFriends"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // SALIR DE LA UNIVERSIDAD
    // =====================================

    interactWithExit() {
        const decisions = SaveManager.load()?.decisions ?? {};

        // Amanda debe localizar el aula.
        if (!decisions.chapter2_classroom_found) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Acabo de llegar. Primero tendré que encontrar mi aula."
            });

            return;
        }

        // Amanda debe asistir a clase.
        if (!decisions.chapter2_physics_completed) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Todavía tengo clase de Física. No me voy a escapar el primer día."
            });

            return;
        }

        // Amanda debe hablar con sus amigos.
        if (!decisions.chapter2_friends_met) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Creo que he visto a Deva en la sala común. Voy a saludarla antes de irme."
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
            noticeBoard: interaction => {
                this.interactWithNoticeBoard(interaction);
            },

            professor: interaction => {
                this.interactWithProfessor(interaction);
            },

            deva: interaction => {
                this.interactWithFriends(interaction);
            },

            pablo: interaction => {
                this.interactWithFriends(interaction);
            },

            exit: () => {
                this.interactWithExit();
            }
        };
    }
}