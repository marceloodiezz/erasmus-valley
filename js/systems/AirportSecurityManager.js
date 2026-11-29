class AirportSecurityManager {

    constructor({ onSubmit, onClose } = {}) {

        this.onSubmit = onSubmit;
        this.onClose = onClose;

        // Elementos HTML.
        this.element = document.getElementById(
            "airport-security-game"
        );

        this.instructionsElement = document.getElementById(
            "security-instructions"
        );

        this.itemsElement = document.getElementById(
            "security-items"
        );

        this.feedbackElement = document.getElementById(
            "security-feedback"
        );

        this.progressElement = document.getElementById(
            "security-progress"
        );

        this.confirmButton = document.getElementById(
            "security-confirm"
        );

        this.closeButton = document.getElementById(
            "security-close"
        );

        // Estado.
        this.opened = false;
        this.selections = {};

        // Eventos.
        this.handleClose = () => this.close();

        this.handleConfirm = () => this.submit();

        this.closeButton.addEventListener(
            "click",
            this.handleClose
        );

        this.confirmButton.addEventListener(
            "click",
            this.handleConfirm
        );
    }

    // =====================================
    // ABRIR
    // =====================================

    open() {

        if (this.opened) {
            return;
        }

        this.opened = true;
        this.selections = {};

        this.instructionsElement.textContent =
            airportSecurityData.instructions;

        this.feedbackElement.textContent = "";
        this.feedbackElement.className = "";

        this.element.classList.remove("hidden");

        this.renderItems();
        this.updateProgress();
    }

    // =====================================
    // MOSTRAR OBJETOS
    // =====================================

    renderItems() {

        this.itemsElement.replaceChildren();

        for (const item of airportSecurityData.items) {

            const container = document.createElement("div");
            container.className = "security-item";

            const name = document.createElement("span");
            name.className = "security-item-name";
            name.textContent = item.name;

            const description = document.createElement("span");
            description.className = "security-item-description";
            description.textContent = item.description;

            const select = document.createElement("select");
            select.className = "security-item-select";
            select.setAttribute(
                "aria-label",
                `Acción para ${item.name}`
            );

            // Opción inicial.
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "Seleccionar acción";
            select.appendChild(placeholder);

            // Acciones disponibles.
            for (const action of airportSecurityData.actions) {

                const option = document.createElement("option");
                option.value = action.id;
                option.textContent = action.name;

                select.appendChild(option);
            }

            select.addEventListener("change", () => {

                if (select.value) {
                    this.selections[item.id] = select.value;
                } else {
                    delete this.selections[item.id];
                }

                this.feedbackElement.textContent = "";
                this.feedbackElement.className = "";

                this.updateProgress();
            });

            container.append(name, description, select);
            this.itemsElement.appendChild(container);
        }
    }

    // =====================================
    // PROGRESO
    // =====================================

    updateProgress() {

        const selected = Object.keys(this.selections).length;
        const total = airportSecurityData.items.length;

        this.progressElement.textContent =
            `${selected} / ${total} preparados`;
    }

    // =====================================
    // COMPROBAR SELECCIONES
    // =====================================

    submit() {

        if (!this.opened) {
            return;
        }

        const total = airportSecurityData.items.length;

        if (Object.keys(this.selections).length !== total) {

            this.setFeedback(
                airportSecurityData.incomplete,
                "error"
            );

            return;
        }

        // Enviar una copia de las decisiones.
        // La validación y las penalizaciones
        // se integrarán en el paso 8.6.
        this.onSubmit?.({ ...this.selections });
    }

    // =====================================
    // MENSAJES
    // =====================================

    setFeedback(message, type = "") {

        this.feedbackElement.textContent = message;
        this.feedbackElement.className = type;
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

        this.onClose?.();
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

        this.confirmButton.removeEventListener(
            "click",
            this.handleConfirm
        );

        this.close();
    }
}