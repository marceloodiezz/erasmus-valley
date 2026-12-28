/*
 * LearningAgreementManager
 *
 * Gestiona la interfaz y las respuestas del
 * minijuego Learning Agreement.
 *
 * La salud mental, las decisiones persistentes
 * y los objetivos se conectarán después.
 */

class LearningAgreementManager {

    constructor(callbacks = {}) {
        this.onIncorrect = callbacks.onIncorrect ?? (() => {});
        this.onDecision = callbacks.onDecision ?? (() => {});
        this.onComplete = callbacks.onComplete ?? (() => {});
        this.onClose = callbacks.onClose ?? (() => {});

        // Ventana principal.
        this.overlay = document.getElementById("learning-agreement");
        this.closeButton = document.getElementById("la-close");

        // Progreso.
        this.stageElement = document.getElementById("la-stage");
        this.counterElement = document.getElementById("la-counter");
        this.progressFill = document.getElementById("la-progress-fill");

        // Contenido.
        this.subjectOrigin = document.getElementById("la-subject-origin");
        this.subjectName = document.getElementById("la-subject-name");
        this.questionElement = document.getElementById("la-question");
        this.optionsElement = document.getElementById("la-options");
        this.feedbackElement = document.getElementById("la-feedback");

        // Acciones.
        this.hintElement = document.getElementById("la-hint");
        this.confirmButton = document.getElementById("la-confirm");

        // Estado del minijuego.
        this.currentIndex = 0;
        this.selectedAnswer = null;
        this.answered = false;
        this.finished = false;
        this.failedAnswers = new Set();
        this.decisions = {};

        // Eventos de la interfaz.
        this.handleCloseClick = () => this.close();
        this.handleConfirmClick = () => this.confirm();

        this.closeButton.addEventListener("click", this.handleCloseClick);
        this.confirmButton.addEventListener("click", this.handleConfirmClick);
    }

    // =====================================
    // APERTURA Y CIERRE
    // =====================================

    open() {
        this.currentIndex = 0;
        this.selectedAnswer = null;
        this.answered = false;
        this.finished = false;

        this.failedAnswers.clear();
        this.decisions = {};

        this.overlay.classList.remove("hidden");

        this.render();
    }

    close(notify = true) {
        if (!this.isOpen()) {
            return;
        }

        this.overlay.classList.add("hidden");

        if (notify) {
            this.onClose(this.finished);
        }
    }

    isOpen() {
        return !this.overlay.classList.contains("hidden");
    }

    // =====================================
    // DATOS DE LAS ETAPAS
    // =====================================

    getTotalStages() {
        return (
            learningAgreementData.subjects.length +
            learningAgreementData.erasmusSubjects.length
        );
    }

    isAcademicStage() {
        return this.currentIndex < learningAgreementData.subjects.length;
    }

    getCurrentStage() {
        if (this.isAcademicStage()) {
            return learningAgreementData.subjects[this.currentIndex];
        }

        const index =
            this.currentIndex - learningAgreementData.subjects.length;

        return learningAgreementData.erasmusSubjects[index];
    }

    // =====================================
    // REPRESENTACIÓN
    // =====================================

    render() {
        this.selectedAnswer = null;
        this.answered = false;

        const stage = this.getCurrentStage();
        const total = this.getTotalStages();

        this.counterElement.textContent =
            `${this.currentIndex + 1} / ${total}`;

        this.progressFill.style.width =
            `${((this.currentIndex + 1) / total) * 100}%`;

        this.optionsElement.replaceChildren();
        this.setFeedback("");

        this.confirmButton.textContent = "Comprobar";
        this.confirmButton.disabled = true;

        if (this.isAcademicStage()) {
            this.renderAcademicStage(stage);
        } else {
            this.renderErasmusStage(stage);
        }
    }

    renderAcademicStage(subject) {
        this.stageElement.textContent =
            "Convalidaciones académicas";

        this.subjectOrigin.textContent =
            `UNIVERSIDAD DE OVIEDO · ${subject.credits} ECTS`;

        this.subjectName.textContent = subject.name;
        this.questionElement.textContent = subject.question;
        this.hintElement.textContent = "Selecciona una asignatura";

        subject.options.forEach((option) => {
            this.createOption(option.id, option.text);
        });
    }

    renderErasmusStage(subject) {
        this.stageElement.textContent =
            "Asignaturas Erasmus";

        this.subjectOrigin.textContent =
            `UNIVERSITÀ DI SALERNO · ${subject.credits} CFU`;

        this.subjectName.textContent = subject.name;

        this.questionElement.textContent =
            `${subject.italianName}. ${subject.description}`;

        this.hintElement.textContent =
            "¿Quieres incluirla en el acuerdo?";

        this.createOption("accepted", subject.accept.text);
        this.createOption("rejected", subject.reject.text);
    }

    // =====================================
    // OPCIONES
    // =====================================

    createOption(id, text) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "la-option";
        button.textContent = text;

        button.addEventListener("click", () => {
            this.selectOption(id, button);
        });

        this.optionsElement.appendChild(button);
    }

    selectOption(id, button) {
        if (this.answered || this.finished) {
            return;
        }

        this.selectedAnswer = id;

        this.optionsElement
            .querySelectorAll(".la-option")
            .forEach((option) => {
                option.classList.remove("selected", "incorrect");
            });

        button.classList.add("selected");

        this.setFeedback("");

        this.confirmButton.disabled = false;
    }

    // =====================================
    // VALIDACIÓN
    // =====================================

    confirm() {
        if (this.finished) {
            this.close();
            return;
        }

        if (this.answered) {
            this.nextStage();
            return;
        }

        if (this.selectedAnswer === null) {
            return;
        }

        if (this.isAcademicStage()) {
            this.checkAcademicAnswer();
        } else {
            this.confirmErasmusDecision();
        }
    }

    checkAcademicAnswer() {
        const subject = this.getCurrentStage();

        if (this.selectedAnswer === subject.correctAnswer) {
            this.answered = true;

            const selectedButton =
                this.optionsElement.querySelector(".selected");

            selectedButton.classList.add("correct");

            this.setFeedback(subject.success, "success");

            this.confirmButton.textContent = "Siguiente";
            this.hintElement.textContent = "Equivalencia correcta";

            return;
        }

        // Registrar el error una sola vez por opción.
        const errorKey =
            `${subject.id}:${this.selectedAnswer}`;

        if (!this.failedAnswers.has(errorKey)) {
            this.failedAnswers.add(errorKey);

            // Descontar salud mental.
            MentalHealthManager.damage(
                learningAgreementData.healthPenalty
            );

            // Notificar el error a otros sistemas.
            this.onIncorrect(subject.id, this.selectedAnswer);
        }

        this.setFeedback(subject.error, "error");

        const selectedButton =
            this.optionsElement.querySelector(".selected");

        selectedButton.classList.add("incorrect");

        this.selectedAnswer = null;
        this.confirmButton.disabled = true;
    }

    confirmErasmusDecision() {
        const subject = this.getCurrentStage();
        const accepted = this.selectedAnswer === "accepted";

        const result = accepted
            ? subject.accept
            : subject.reject;

        this.decisions[subject.decisionKey] = result.decision;

        // Se conectará al guardado en el paso 4.6.
        this.onDecision(
            subject.decisionKey,
            result.decision
        );

        this.answered = true;

        this.setFeedback(result.response, "success");

        this.confirmButton.textContent = "Siguiente";
        this.hintElement.textContent = "Decisión registrada";
    }

    // =====================================
    // AVANCE Y FINALIZACIÓN
    // =====================================

    nextStage() {
        this.currentIndex++;

        if (this.currentIndex >= this.getTotalStages()) {
            this.complete();
            return;
        }

        this.render();
    }

    complete() {
        this.finished = true;

        const completion = learningAgreementData.completion;

        this.stageElement.textContent = "Documento enviado";
        this.counterElement.textContent = `${this.getTotalStages()} / ${this.getTotalStages()}`;

        this.progressFill.style.width = "100%";

        this.subjectOrigin.textContent = "ESTADO DEL DOCUMENTO";
        this.subjectName.textContent = completion.title;
        this.questionElement.textContent = completion.message;

        this.optionsElement.replaceChildren();

        this.setFeedback(completion.narrator, "success");

        this.hintElement.textContent = "Trámite finalizado";
        this.confirmButton.textContent = "Cerrar";
        this.confirmButton.disabled = false;

        // Notificar que el minijuego ha terminado.
        // Completarlo no modifica la salud mental.
        this.onComplete({
            ...this.decisions
        });
    }

    // =====================================
    // MENSAJES
    // =====================================

    setFeedback(message, type = "") {
        this.feedbackElement.textContent = message;
        this.feedbackElement.className = type;
    }

    destroy() {
        this.close(false);

        this.closeButton.removeEventListener(
            "click",
            this.handleCloseClick
        );

        this.confirmButton.removeEventListener(
            "click",
            this.handleConfirmClick
        );
    }

}