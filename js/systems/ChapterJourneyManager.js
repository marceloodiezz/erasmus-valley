class ChapterJourneyManager {

    constructor({ onContinue } = {}) {

        this.onContinue = onContinue;

        // Elementos HTML.
        this.element = document.getElementById(
            "chapter-journey"
        );

        this.titleElement = document.getElementById(
            "journey-title"
        );

        this.subtitleElement = document.getElementById(
            "journey-subtitle"
        );

        this.textElement = document.getElementById(
            "journey-text"
        );

        this.continueButton = document.getElementById(
            "journey-continue"
        );

        this.opened = false;

        // Evento del botón.
        this.handleContinue = () => this.continue();

        this.continueButton.addEventListener(
            "click",
            this.handleContinue
        );
    }

    // =====================================
    // ABRIR
    // =====================================

    open(data) {

        if (this.opened) {
            return;
        }

        this.titleElement.textContent = data.heading;
        this.subtitleElement.textContent = data.subtitle;
        this.textElement.textContent = data.text;

        this.continueButton.textContent =
            data.button ?? "Continuar";

        this.opened = true;
        this.element.classList.remove("hidden");
    }

    // =====================================
    // CONTINUAR
    // =====================================

    continue() {

        if (!this.opened) {
            return;
        }

        this.close();
        this.onContinue?.();
    }

    // =====================================
    // CERRAR
    // =====================================

    close() {

        if (!this.opened) {
            return;
        }

        this.opened = false;
        this.element.classList.add("hidden");
    }

    isOpen() {
        return this.opened;
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.continueButton.removeEventListener(
            "click",
            this.handleContinue
        );

        this.close();
    }
}