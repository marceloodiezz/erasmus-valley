class AmalfiBudgetManager {

    constructor(onConfirm) {
        this.onConfirm = onConfirm;

        this.element = document.getElementById("amalfi-budget");

        this.form = document.getElementById("amalfi-budget-form");
        this.optionsElement = document.getElementById("amalfi-budget-options");

        this.initialElement = document.getElementById("amalfi-budget-initial");
        this.remainingElement = document.getElementById("amalfi-budget-remaining");
        this.reserveElement = document.getElementById("amalfi-budget-reserve");

        this.feedbackElement = document.getElementById("amalfi-budget-feedback");

        this.closeButton = document.getElementById("amalfi-budget-close");
        this.confirmButton = document.getElementById("amalfi-budget-confirm");

        this.categories = [];

        this.handleClose = () => this.close();
        this.handleChange = () => this.refresh();

        this.handleSubmit = event => {
            event.preventDefault();
            this.confirm();
        };

        this.closeButton.addEventListener("click", this.handleClose);
        this.form.addEventListener("change", this.handleChange);
        this.form.addEventListener("submit", this.handleSubmit);
    }

    // =====================================
    // ABRIR MINIJUEGO
    // =====================================

    open() {
        if (this.isOpen()) {
            return;
        }

        const inventory = SaveManager.load()?.inventory ?? [];

        // Desbloquear opciones según la maleta.
        this.categories = amalfiBudget.categories.map(category => ({
            ...category,

            options: category.options.filter(option =>
                !option.requiredItem ||
                inventory.includes(option.requiredItem)
            )
        }));

        this.initialElement.textContent =
            `${amalfiBudget.initialBudget} €`;

        this.reserveElement.textContent =
            `Autobús de vuelta: ${amalfiBudget.returnCost} € reservados.`;

        this.renderOptions();
        this.refresh();

        this.element.classList.remove("hidden");
    }

    // =====================================
    // GENERAR OPCIONES
    // =====================================

    renderOptions() {
        this.optionsElement.replaceChildren();

        this.categories.forEach(category => {

            const fieldset = document.createElement("fieldset");

            const legend = document.createElement("legend");
            legend.textContent = category.title;

            fieldset.appendChild(legend);

            category.options.forEach((option, index) => {

                const label = document.createElement("label");
                label.className = "amalfi-budget-option";

                const radio = document.createElement("input");

                radio.type = "radio";
                radio.name = category.id;
                radio.value = option.id;
                radio.checked = index === 0;

                const name = document.createElement("span");
                name.textContent = option.name;

                const price = document.createElement("strong");
                price.textContent = `${option.cost} €`;

                label.append(radio, name, price);

                fieldset.appendChild(label);
            });

            this.optionsElement.appendChild(fieldset);
        });
    }

    // =====================================
    // CALCULAR PRESUPUESTO
    // =====================================

    getResult() {
        const formData = new FormData(this.form);

        const choices = {};

        let spent = amalfiBudget.returnCost;
        let enjoyment = 0;

        for (const category of this.categories) {

            const selected = formData.get(category.id);

            const option = category.options.find(
                item => item.id === selected
            );

            if (!option) {
                return null;
            }

            choices[category.id] = option.id;

            spent += option.cost;
            enjoyment += option.enjoyment;
        }

        const remaining = amalfiBudget.initialBudget - spent;

        return {
            initialBudget: amalfiBudget.initialBudget,
            returnCost: amalfiBudget.returnCost,

            choices,
            spent,
            remaining,
            enjoyment
        };
    }

    // =====================================
    // ACTUALIZAR INTERFAZ
    // =====================================

    refresh() {
        const result = this.getResult();

        if (!result) {
            this.confirmButton.disabled = true;
            return;
        }

        const remaining = result.remaining;

        this.remainingElement.textContent = `${remaining} €`;

        this.remainingElement.classList.toggle(
            "over-budget",
            remaining < 0
        );

        this.confirmButton.disabled = remaining < 0;

        if (remaining < 0) {
            this.feedbackElement.textContent =
                "No tienes suficiente dinero para este plan.";

            return;
        }

        if (remaining < 6) {
            this.feedbackElement.textContent =
                "Puedes realizar el plan, pero tendrás poco dinero para imprevistos.";

            return;
        }

        this.feedbackElement.textContent =
            "Presupuesto equilibrado. Todavía tienes margen para imprevistos.";
    }

    // =====================================
    // CONFIRMAR PLAN
    // =====================================

    confirm() {
        if (!this.isOpen()) {
            return;
        }

        const result = this.getResult();

        if (!result || result.remaining < 0) {
            return;
        }

        const saved = this.onConfirm(result);

        if (saved) {
            this.close();
            return;
        }

        this.feedbackElement.textContent =
            "No se ha podido guardar el plan.";
    }

    // =====================================
    // ESTADO Y CIERRE
    // =====================================

    isOpen() {
        return !this.element.classList.contains("hidden");
    }

    close() {
        this.element.classList.add("hidden");
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.closeButton.removeEventListener(
            "click",
            this.handleClose
        );

        this.form.removeEventListener(
            "change",
            this.handleChange
        );

        this.form.removeEventListener(
            "submit",
            this.handleSubmit
        );

        this.close();
    }
}