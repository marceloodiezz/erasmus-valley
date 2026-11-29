class AirportCheckInManager {

    constructor({ onMistake, onComplete, onClose } = {}) {

        this.onMistake = onMistake;
        this.onComplete = onComplete;
        this.onClose = onClose;

        // Elementos de la interfaz.
        this.element = document.getElementById(
            "airport-checkin-game"
        );

        this.speakerElement = document.getElementById(
            "checkin-speaker"
        );

        this.messageElement = document.getElementById(
            "checkin-message"
        );

        this.questionElement = document.getElementById(
            "checkin-question"
        );

        this.optionsElement = document.getElementById(
            "checkin-options"
        );

        this.responseElement = document.getElementById(
            "checkin-response"
        );

        this.continueButton = document.getElementById(
            "checkin-continue"
        );

        this.closeButton = document.getElementById(
            "checkin-close"
        );

        // Estado del minijuego.
        this.opened = false;
        this.completed = false;
        this.wrongAnswers = new Set();

        // Eventos.
        this.handleClose = () => this.close(false);
        this.handleContinue = () => this.finish();

        this.closeButton.addEventListener(
            "click",
            this.handleClose
        );

        this.continueButton.addEventListener(
            "click",
            this.handleContinue
        );
    }

    // =====================================
    // ABRIR MINIJUEGO
    // =====================================

    open() {

        if (this.opened) {
            return;
        }

        this.opened = true;
        this.completed = false;
        this.wrongAnswers.clear();

        this.element.classList.remove("hidden");

        // Mensaje inicial.
        this.speakerElement.textContent = "Trabajadora";

        this.messageElement.textContent =
            "Necesito que me enseñes tu documentación para facturar la maleta.";

        this.questionElement.textContent =
            airportCheckInData.question;

        this.responseElement.classList.add("hidden");
        this.responseElement.replaceChildren();

        this.continueButton.classList.add("hidden");

        this.renderDocuments();
    }

    // =====================================
    // MOSTRAR DOCUMENTOS
    // =====================================

    renderDocuments() {

        this.optionsElement.replaceChildren();

        for (const documentData of airportCheckInData.documents) {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "checkin-option";

            const name = document.createElement("span");
            name.className = "checkin-option-name";
            name.textContent = documentData.name;

            const description = document.createElement("span");
            description.className = "checkin-option-description";
            description.textContent = documentData.description;

            button.append(name, description);

            button.addEventListener("click", () => {
                this.selectDocument(documentData);
            });

            this.optionsElement.appendChild(button);
        }
    }

    // =====================================
    // SELECCIONAR DOCUMENTO
    // =====================================

    selectDocument(documentData) {

        if (!this.opened || this.completed) {
            return;
        }

        // Mostrar la respuesta del personal.
        this.renderResponse(documentData.response);

        if (!documentData.correct) {

            // Cada documento incorrecto solamente
            // penaliza una vez por intento.
            if (!this.wrongAnswers.has(documentData.id)) {

                this.wrongAnswers.add(documentData.id);

                this.onMistake?.(
                    documentData.id,
                    documentData.penalty
                );
            }

            return;
        }

        // DNI correcto.
        this.completed = true;

        this.questionElement.textContent =
            "¡Documentación correcta!";

        // Bloquear las opciones al acertar.
        this.optionsElement
            .querySelectorAll("button")
            .forEach(button => {
                button.disabled = true;
            });

        // Continuar con la facturación.
        this.continueButton.classList.remove("hidden");
    }

    // =====================================
    // RESPUESTAS
    // =====================================

    renderResponse(lines) {

        this.responseElement.replaceChildren();

        for (const line of lines) {

            const paragraph = document.createElement("p");

            const speaker = document.createElement("strong");
            speaker.textContent = `${line.speaker}: `;

            const message = document.createTextNode(line.text);

            paragraph.append(speaker, message);
            this.responseElement.appendChild(paragraph);
        }

        this.responseElement.classList.remove("hidden");
    }

    // =====================================
    // TERMINAR
    // =====================================

    finish() {

        if (!this.opened || !this.completed) {
            return;
        }

        this.close(true);
        this.onComplete?.();
    }

    // =====================================
    // CERRAR
    // =====================================

    close(completed = false) {

        if (!this.opened) {
            return;
        }

        this.opened = false;
        this.element.classList.add("hidden");

        this.onClose?.(completed);
    }

    isOpen() {
        return this.opened;
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.closeButton.removeEventListener(
            "click",
            this.handleClose
        );

        this.continueButton.removeEventListener(
            "click",
            this.handleContinue
        );

        this.close(false);
    }
}