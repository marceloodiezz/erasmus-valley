/*
 * SuitcaseManager
 *
 * Gestiona el minijuego de preparar la maleta:
 * - Selección de objetos.
 * - Cálculo del peso.
 * - Comprobación de objetos obligatorios.
 * - Validación del equipaje.
 *
 * Las penalizaciones, el guardado y los objetivos
 * se conectarán en los siguientes pasos.
 */

class SuitcaseManager {

    constructor(callbacks = {}, data = suitcaseData) {

        this.data = data;

        this.onInvalid = callbacks.onInvalid ?? (() => {});
        this.onComplete = callbacks.onComplete ?? (() => {});
        this.onClose = callbacks.onClose ?? (() => {});

        // Ventana principal.
        this.overlay = document.getElementById("suitcase-game");
        // Cabecera del minijuego.
        this.titleElement = document.getElementById("suitcase-title");
        this.destinationElement = this.overlay.querySelector(".suitcase-destination");
        this.maxWeightElement = document.getElementById("suitcase-max-weight");
        this.closeButton = document.getElementById("suitcase-close");

        // Báscula.
        this.weightElement = document.getElementById("suitcase-weight");
        this.weightFill = document.getElementById("suitcase-weight-fill");
        this.weightMessage = document.getElementById("suitcase-weight-message");

        // Objetos.
        this.itemsElement = document.getElementById("suitcase-items");
        this.itemCountElement = document.getElementById("suitcase-item-count");

        // Mensajes y acciones.
        this.feedbackElement = document.getElementById("suitcase-feedback");
        this.hintElement = document.getElementById("suitcase-hint");
        this.confirmButton = document.getElementById("suitcase-confirm");

        // Estado.
        this.selectedItems = new Set();
        this.failedConfigurations = new Set();
        this.finished = false;

        // Eventos.
        this.handleCloseClick = () => this.close();
        this.handleConfirmClick = () => this.confirm();

        this.closeButton.addEventListener(
            "click",
            this.handleCloseClick
        );

        this.confirmButton.addEventListener(
            "click",
            this.handleConfirmClick
        );
    }

    // =====================================
    // APERTURA Y CIERRE
    // =====================================

    open() {
        if (this.isOpen()) {
            return;
        }

        this.selectedItems.clear();
        this.failedConfigurations.clear();
        this.finished = false;

        // Adaptar la cabecera al capítulo.
        this.titleElement.textContent =
            this.data.title;

        this.destinationElement.textContent =
            this.data.subtitle;

        this.maxWeightElement.textContent =
            `/ ${this.data.maxWeight} kg`;

        this.confirmButton.textContent = "Cerrar maleta";
        this.confirmButton.disabled = false;

        this.hintElement.textContent =
            "Selecciona lo que quieres llevar";

        this.setFeedback("");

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
    // SELECCIÓN DE OBJETOS
    // =====================================

    toggleItem(id) {
        if (this.finished) {
            return;
        }

        const item = this.data.items.find(
            item => item.id === id
        );

        if (!item) {
            return;
        }

        if (this.selectedItems.has(id)) {
            // Retirar el objeto.
            this.selectedItems.delete(id);

            this.setFeedback(
                `${item.name} retirado de la maleta.`
            );
        } else {
            // Añadir el objeto.
            this.selectedItems.add(id);

            // Mostrar el comentario asociado.
            this.setFeedback(item.comment);
        }

        // Actualizar las tarjetas y la báscula.
        this.render();
    }

    getSelectedItems() {
        return this.data.items.filter(item =>
            this.selectedItems.has(item.id)
        );
    }

    getTotalWeight() {
        const total = this.getSelectedItems().reduce(
            (sum, item) => sum + item.weight,
            0
        );

        return Math.round(total * 10) / 10;
    }

    getMissingRequired() {
        return this.data.items.filter(item =>
            item.required && !this.selectedItems.has(item.id)
        );
    }

    // =====================================
    // INTERFAZ
    // =====================================

    render() {
        this.renderItems();
        this.updateWeight();
        this.updateItemCount();
    }

    renderItems() {
        this.itemsElement.replaceChildren();

        this.data.items.forEach(item => {

            const selected = this.selectedItems.has(item.id);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "suitcase-item";

            if (selected) {
                button.classList.add("selected");
            }

            button.disabled = this.finished;
            button.setAttribute("aria-pressed", String(selected));

            // Información del objeto.
            const info = document.createElement("span");
            info.className = "suitcase-item-info";

            const name = document.createElement("strong");
            name.textContent = item.name;

            const details = document.createElement("small");

            const weight = this.formatWeight(item.weight);

            const weightLabel = item.carryOn
                ? "A mano"
                : `${weight} kg`;

            details.textContent =
                `${weightLabel} · ${item.required ? "Obligatorio" : "Opcional"}`;

            info.appendChild(name);
            info.appendChild(details);

            // Indicador de selección.
            const check = document.createElement("span");
            check.className = "suitcase-item-check";
            check.setAttribute("aria-hidden", "true");

            // Imagen opcional del objeto.
            if (item.image) {

                const image = document.createElement("img");

                image.src = item.image;

                image.alt = "";

                image.className = "suitcase-item-icon";

                button.appendChild(image);
            }

            button.appendChild(info);
            button.appendChild(check);

            button.title = item.description;

            button.addEventListener("click", () => {
                this.toggleItem(item.id);
            });

            this.itemsElement.appendChild(button);
        });
    }

    updateWeight() {
        const weight = this.getTotalWeight();
        const maxWeight = this.data.maxWeight;

        this.weightElement.textContent = this.formatWeight(weight);

        const percentage = (weight / maxWeight) * 100;

        this.weightFill.style.width =
            `${Math.min(percentage, 100)}%`;

        this.weightFill.classList.remove(
            "warning",
            "overweight"
        );

        this.weightMessage.classList.remove("error");

        if (weight > maxWeight) {
            this.weightFill.classList.add("overweight");
            this.weightMessage.classList.add("error");

            const excess = weight - maxWeight;

            this.weightMessage.textContent =
                `Te pasas ${this.formatWeight(excess)} kg del límite.`;
        } else if (percentage >= 90) {
            this.weightFill.classList.add("warning");

            const remaining = maxWeight - weight;

            this.weightMessage.textContent =
                `Te quedan ${this.formatWeight(remaining)} kg disponibles.`;
        } else {
            const remaining = maxWeight - weight;

            this.weightMessage.textContent =
                `Te quedan ${this.formatWeight(remaining)} kg disponibles.`;
        }
    }

    updateItemCount() {
        this.itemCountElement.textContent =
            `${this.selectedItems.size} / ${this.data.items.length} seleccionados`;
    }

    formatWeight(weight) {
        return weight.toLocaleString("es-ES", {
            maximumFractionDigits: 1
        });
    }

    // =====================================
    // VALIDACIÓN
    // =====================================

    validate() {
        const missing = this.getMissingRequired();
        const weight = this.getTotalWeight();

        if (missing.length > 0) {
            return {
                valid: false,
                reason: "missingRequired",
                missing: missing.map(item => item.id)
            };
        }

        if (weight > this.data.maxWeight) {
            return {
                valid: false,
                reason: "overweight",
                excess: Math.round(
                    (weight - this.data.maxWeight) * 10
                ) / 10
            };
        }

        return {
            valid: true,
            weight: weight,
            items: this.getSelectedItems().map(item => item.id)
        };
    }

    confirm() {
        if (this.finished) {
            this.close();
            return;
        }

        const result = this.validate();

        if (!result.valid) {
            this.handleInvalid(result);
            return;
        }

        this.complete(result);
    }
    
    handleInvalid(result) {
        const validation = this.data.validation[result.reason];

        // Mostrar el error y el comentario de Marcelo.
        this.setFeedback(
            `${validation.message} ${validation.narrator}`,
            "error"
        );

        // Crear un identificador de la selección actual.
        // El orden en que se añadieron los objetos no importa.
        const configurationKey = [...this.selectedItems]
            .sort()
            .join(":");

        // Evitar penalizar dos veces la misma combinación.
        if (this.failedConfigurations.has(configurationKey)) {
            return;
        }

        this.failedConfigurations.add(configurationKey);

        // Descontar salud mental.
        MentalHealthManager.damage(
            this.data.healthPenalty
        );

        // Avisar a otros sistemas del error.
        this.onInvalid(result);
    }

    // =====================================
    // FINALIZACIÓN
    // =====================================

    complete(result) {
        if (this.finished) {
            return;
        }

        // Guardar el resultado antes de finalizar
        // visualmente el minijuego.
        const completed = this.onComplete({
            items: [...result.items],

            weight: result.weight
        });

        if (completed === false) {
            this.setFeedback(
                "No se pudo guardar el equipaje.",
                "error"
            );

            return;
        }

        this.finished = true;

        const completion = this.data.completion;

        this.setFeedback(
            `${completion.message} Peso final: ${this.formatWeight(result.weight)} kg.`,
            "success"
        );

        this.hintElement.textContent =
            "Equipaje preparado";

        this.confirmButton.textContent =
            "Continuar";

        this.renderItems();
    }

    // =====================================
    // MENSAJES
    // =====================================

    setFeedback(message, type = "") {
        this.feedbackElement.textContent = message;
        this.feedbackElement.className = type;
    }

    // =====================================
    // LIMPIEZA
    // =====================================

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