class WalletChallengeManager {

    constructor(onAction) {

        this.onAction = onAction;

        this.element = document.getElementById(
            "wallet-challenge"
        );

        this.closeButton = document.getElementById(
            "wallet-challenge-close"
        );

        this.timeElement = document.getElementById(
            "wallet-time"
        );

        this.progressElement = document.getElementById(
            "wallet-progress"
        );

        this.timeFill = document.getElementById(
            "wallet-time-fill"
        );

        this.actionsElement = document.getElementById(
            "wallet-actions"
        );

        this.feedbackElement = document.getElementById(
            "wallet-feedback"
        );

        this.handleClose = () => {

            this.close();
        };

        this.handleAction = event => {

            const button = event.target.closest(
                "button[data-action]"
            );

            if (
                !button ||
                button.disabled ||
                !this.isOpen()
            ) {

                return;
            }

            const saved = this.onAction(
                button.dataset.action
            );

            if (!saved) {

                if (this.isOpen()) {

                    this.setFeedback(
                        "No se pudo registrar la acción.",
                        "error"
                    );
                }

                return;
            }

            if (this.isOpen()) {

                this.render();
            }
        };

        this.closeButton.addEventListener(
            "click",
            this.handleClose
        );

        this.actionsElement.addEventListener(
            "click",
            this.handleAction
        );
    }

    // =====================================
    // ABRIR MINIJUEGO
    // =====================================

    open() {

        if (this.isOpen()) {

            return;
        }

        this.render();

        this.element.classList.remove("hidden");
    }

    // =====================================
    // ACTUALIZAR INTERFAZ
    // =====================================

    render() {

        const decisions =
            SaveManager.load()?.decisions ?? {};

        const state =
            getWalletChallengeState(decisions);

        this.renderTime(state);

        this.renderActions(state);

        this.renderFeedback(state);
    }

    // =====================================
    // MOSTRAR TIEMPO Y PROGRESO
    // =====================================

    renderTime(state) {

        this.timeElement.textContent =
            `${state.remaining} min`;

        this.progressElement.textContent =
            `${state.completedRequired} / ${state.totalRequired}`;

        const percentage =
            state.remaining /
            walletChallenge.initialTime * 100;

        this.timeFill.style.width =
            `${percentage}%`;

        this.timeFill.classList.remove(
            "warning",
            "danger"
        );

        if (state.remaining <= 3) {

            this.timeFill.classList.add("danger");

        } else if (state.remaining <= 6) {

            this.timeFill.classList.add("warning");
        }
    }

    // =====================================
    // GENERAR ACCIONES
    // =====================================

    renderActions(state) {

        this.actionsElement.replaceChildren();

        walletChallenge.actions.forEach(action => {

            const completed =
                state.actions.includes(action.id);

            const affordable =
                state.remaining >= action.cost;

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "wallet-action";

            button.dataset.action = action.id;

            button.disabled =
                completed ||
                !affordable ||
                state.success ||
                state.failed;

            button.classList.toggle(
                "completed",

                completed
            );

            const title =
                document.createElement("strong");

            title.textContent = action.name;

            const description =
                document.createElement("small");

            description.textContent = completed

                ? action.result

                : action.description;

            const cost =
                document.createElement("span");

            cost.className = "wallet-action-cost";

            cost.textContent = completed

                ? "Acción realizada"

                : `−${action.cost} min`;

            button.append(
                title,
                description,
                cost
            );

            this.actionsElement.appendChild(button);
        });
    }

    // =====================================
    // MOSTRAR ÚLTIMO RESULTADO
    // =====================================

    renderFeedback(state) {

        const lastId =
            state.actions[state.actions.length - 1];

        const lastAction =
            walletChallenge.actions.find(
                action => action.id === lastId
            );

        if (!lastAction) {

            this.setFeedback(
                "Marcelo: No tienes tiempo para hacerlo todo. Elige bien."
            );

            return;
        }

        this.setFeedback(lastAction.result);
    }

    // =====================================
    // MENSAJES
    // =====================================

    setFeedback(message, type = "") {

        this.feedbackElement.textContent =
            message;

        this.feedbackElement.classList.toggle(
            "error",

            type === "error"
        );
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

        this.actionsElement.removeEventListener(
            "click",
            this.handleAction
        );

        this.close();
    }
}