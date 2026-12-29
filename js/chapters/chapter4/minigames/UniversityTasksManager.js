class UniversityTasksManager {

    constructor(onConfirm) {

        this.onConfirm = onConfirm;

        this.element = document.getElementById(
            "university-tasks"
        );

        this.form = document.getElementById(
            "university-tasks-form"
        );

        this.assignmentsElement = document.getElementById(
            "university-tasks-assignments"
        );

        this.feedbackElement = document.getElementById(
            "university-tasks-feedback"
        );

        this.hintElement = document.getElementById(
            "university-tasks-hint"
        );

        this.closeButton = document.getElementById(
            "university-tasks-close"
        );

        this.confirmButton = document.getElementById(
            "university-tasks-confirm"
        );

        this.handleClose = () => {
            this.close();
        };

        this.handleSubmit = event => {
            event.preventDefault();

            this.confirm();
        };

        this.closeButton.addEventListener(
            "click",
            this.handleClose
        );

        this.form.addEventListener(
            "submit",
            this.handleSubmit
        );
    }

    // =====================================
    // ABRIR MINIJUEGO
    // =====================================

    open() {

        if (this.isOpen()) {
            return;
        }

        this.renderAssignments();
        this.renderHint();

        this.setFeedback("");

        this.confirmButton.disabled = false;

        this.element.classList.remove("hidden");
    }

    // =====================================
    // GENERAR ENTREGAS
    // =====================================

    renderAssignments() {

        this.assignmentsElement.replaceChildren();

        finalUniversityTasks.assignments.forEach(
            assignment => {

                const container =
                    document.createElement("article");

                container.className = "university-task";

                const title =
                    document.createElement("h3");

                title.textContent = assignment.name;

                const requirement =
                    document.createElement("p");

                requirement.textContent =
                    assignment.requirement;

                const select =
                    document.createElement("select");

                select.name = assignment.id;

                select.setAttribute(
                    "aria-label",
                    assignment.name
                );

                // Opción inicial.
                const placeholder =
                    document.createElement("option");

                placeholder.value = "";

                placeholder.textContent =
                    "Selecciona un archivo";

                placeholder.disabled = true;
                placeholder.selected = true;

                select.appendChild(placeholder);

                // Archivos disponibles.
                finalUniversityTasks.files.forEach(
                    file => {

                        const option =
                            document.createElement("option");

                        option.value = file.id;

                        option.textContent =
                            `${file.name} — ${file.description}`;

                        select.appendChild(option);
                    }
                );

                container.append(
                    title,
                    requirement,
                    select
                );

                this.assignmentsElement.appendChild(
                    container
                );
            }
        );
    }

    // =====================================
    // MOSTRAR PISTA ADICIONAL
    // =====================================

    renderHint() {

        const inventory =
            SaveManager.load()?.inventory ?? [];

        const hasBooks =
            inventory.includes("physicsBooks");

        this.hintElement.classList.toggle(
            "hidden",
            !hasBooks
        );

        this.hintElement.textContent = hasBooks

            ? `Pista de tus libros de Física: ${finalUniversityTasks.hint}`

            : "";
    }

    // =====================================
    // OBTENER RESPUESTAS
    // =====================================

    getAnswers() {

        const formData = new FormData(this.form);

        return Object.fromEntries(

            finalUniversityTasks.assignments.map(
                assignment => [
                    assignment.id,

                    formData.get(assignment.id) ?? ""
                ]
            )
        );
    }

    // =====================================
    // CONFIRMAR ENTREGAS
    // =====================================

    confirm() {

        if (!this.isOpen()) {
            return;
        }

        const answers = this.getAnswers();

        const incomplete =
            finalUniversityTasks.assignments.some(
                assignment =>
                    !answers[assignment.id]
            );

        if (incomplete) {

            this.setFeedback(
                "Todavía tienes entregas sin preparar.",
                "error"
            );

            return;
        }

        // Delegar la validación y las consecuencias
        // al controlador de la misión.
        this.onConfirm(answers);
    }

    // =====================================
    // MOSTRAR RESULTADO
    // =====================================

    setFeedback(message, type = "") {

        this.feedbackElement.textContent = message;

        this.feedbackElement.classList.remove(
            "error",
            "success"
        );

        if (type) {
            this.feedbackElement.classList.add(type);
        }
    }

    // =====================================
    // ESTADO DEL MINIJUEGO
    // =====================================

    isOpen() {

        return !this.element.classList.contains(
            "hidden"
        );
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
            "submit",
            this.handleSubmit
        );

        this.close();
    }
}