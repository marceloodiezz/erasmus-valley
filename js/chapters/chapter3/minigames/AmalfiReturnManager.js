class AmalfiReturnManager {

    constructor(scene) {
        this.scene = scene;

        this.element = document.getElementById("amalfi-return-hud");
        this.timeElement = document.getElementById("amalfi-return-time");
        this.fillElement = document.getElementById("amalfi-return-fill");
        this.friendsElement = document.getElementById("amalfi-return-friends");

        this.state = null;

        this.lastSecond = null;
        this.saveFailed = false;
    }

    // =====================================
    // ESTADO DEL VIAJE
    // =====================================

    getDecisions() {
        return SaveManager.load()?.decisions ?? {};
    }

    getStage() {
        return this.getDecisions().chapter3_amalfi_stage;
    }

    // =====================================
    // INICIAR CONTRARRELOJ
    // =====================================

    start() {

        if (this.getStage() !== "return") {
            return false;
        }

        const decisions = this.getDecisions();

        // Ventaja por una asignatura del capítulo 1.
        const bonusTime =
            decisions.erasmus_awakening === "accepted"
                ? amalfiReturn.extraTime
                : 0;

        const duration =
            (amalfiReturn.duration + bonusTime) * 1000;

        const state = {
            duration,

            remaining: duration,

            notified: []
        };

        // Guardar el inicio de la prueba.
        const saved = this.scene.saveProgress({
            chapter3_amalfi_stage: "returnChallenge",
            chapter3_amalfi_return_progress: state
        });

        if (!saved) {
            return false;
        }

        this.state = state;
        this.lastSecond = null;
        this.saveFailed = false;

        this.show();

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // RECUPERAR PRUEBA GUARDADA
    // =====================================

    restore() {

        const stage = this.getStage();

        // Recuperar el resultado pendiente de mostrar.
        if (stage === "returnResolved") {

            amalfiReturn.friends.forEach(id => {
                this.sendFriendToBus(id);
            });

            const result =
                this.getDecisions().chapter3_amalfi_return_result;

            if (result) {
                this.showResult(result);
            }

            return;
        }

        if (stage !== "returnChallenge") {
            return;
        }

        const progress =
            this.getDecisions().chapter3_amalfi_return_progress;

        if (!progress) {
            return;
        }

        this.state = {
            ...progress,

            notified: [...progress.notified]
        };

        this.lastSecond = null;
        this.saveFailed = false;

        // Recuperar los desplazamientos de los
        // personajes que ya habían sido avisados.
        this.state.notified.forEach(id => {
            this.sendFriendToBus(id);
        });

        this.show();

        HUDManager.refresh();
    }

    // =====================================
    // ESTADO DEL MINIJUEGO
    // =====================================

    isActive() {
        return this.state !== null;
    }

    allNotified() {

        if (!this.state) {
            return false;
        }

        return amalfiReturn.friends.every(
            id => this.state.notified.includes(id)
        );
    }

    // =====================================
    // COMPROBAR LLEGADA DE LOS AMIGOS
    // =====================================

    allArrived() {

        return amalfiReturn.friends.every(
            id => this.scene.npcMovement.hasArrived(id)
        );
    }

    // =====================================
    // COMPROBAR LLEGADA DE AMANDA
    // =====================================

    isPlayerAtBusStop() {

        const player = this.scene.player.sprite;

        const area = amalfiReturn.meetingArea;

        return (
            player.x >= area.x &&
            player.x <= area.x + area.width &&
            player.y >= area.y &&
            player.y <= area.y + area.height
        );
    }

    // =====================================
    // COMPROBAR SI EL GRUPO ESTÁ REUNIDO
    // =====================================

    canBoard() {

        return (
            this.allNotified() &&
            this.allArrived() &&
            this.isPlayerAtBusStop()
        );
    }

    // =====================================
    // ACTUALIZAR TEMPORIZADOR
    // =====================================

    update(delta) {

        if (!this.isActive() || this.saveFailed) {
            return;
        }

        // Pausar durante diálogos y minijuegos.
        if (SceneUtils.isGameplayBlocked(this.scene)) {
            return;
        }

        // Completar automáticamente si todos
        // han llegado antes de agotar el tiempo.
        if (
            this.state.remaining > 0 &&
            this.canBoard()
        ) {
            this.finish(true);
            return;
        }

        // Descontar tiempo.
        this.state.remaining = Math.max(
            0,
            this.state.remaining - delta
        );

        // Actualizar y guardar una vez por segundo.
        const second = Math.ceil(
            this.state.remaining / 1000
        );

        if (this.lastSecond !== second) {
            this.lastSecond = second;

            this.refresh();
            this.persist();
        }

        // Se ha agotado el tiempo.
        if (this.state.remaining <= 0) {
            this.finish(false);
        }
    }

    // =====================================
    // AVISAR A UN AMIGO
    // =====================================

    notifyFriend(interaction) {

        if (!this.isActive()) {
            return;
        }

        const id = interaction.id;

        if (!amalfiReturn.friends.includes(id)) {
            return;
        }

        // Evitar avisar dos veces al mismo amigo.
        if (this.state.notified.includes(id)) {

            this.scene.dialog.open({
                speaker: interaction.name,
                text: "¡Que sí, que nos vamos!"
            });

            return;
        }

        const previous = this.state.notified;

        this.state.notified = [
            ...previous,
            id
        ];

        if (!this.persist()) {
            this.state.notified = previous;

            return;
        }

        // Enviar al amigo hacia la parada.
        this.sendFriendToBus(id);

        this.refresh();

        HUDManager.refresh();

        const responses = {
            lara: "¡Voy! Que no quiero quedarme aquí tirada.",
            deva: "¡Vale, vale! Ya recojo las cosas.",
            pablo: "¿Pero ya? ¡Venga, vámonos!",
            miguel: "¡Quillo, vamos, que nos quedamos aquí!"
        };

        this.scene.dialog.open({
            lines: [
                {
                    speaker: "Amanda",
                    text: "¡Vamos, que sale el último autobús!"
                },
                {
                    speaker: interaction.name,
                    text: responses[id]
                }
            ]
        });
    }

    // =====================================
    // ENVIAR AMIGO A LA PARADA
    // =====================================

    sendFriendToBus(id) {

        const route = amalfiReturn.routes[id];

        if (!route) {
            return false;
        }

        return this.scene.npcMovement.sendTo(
            id,
            route
        );
    }

    // =====================================
    // INTERACTUAR CON LA PARADA
    // =====================================

    board() {

        if (!this.isActive()) {
            return;
        }

        if (this.state.remaining <= 0) {
            this.finish(false);
            return;
        }

        if (!this.allNotified()) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "¡Todavía me falta avisar a alguien!"
            });

            return;
        }

        if (this.canBoard()) {
            this.finish(true);
            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Ya están todos avisados. Solo falta que lleguemos todos."
        });
    }

    // =====================================
    // RESOLVER CONTRARRELOJ
    // =====================================

    finish(onTime) {

        if (
            !this.isActive() ||
            this.getStage() !== "returnChallenge"
        ) {
            return;
        }

        const decisions = this.getDecisions();

        const budget =
            decisions.chapter3_amalfi_budget;

        const remainingBudget =
            Math.max(0, budget?.remaining ?? 0);

        let mode;
        let reward;

        let finalBudget = remainingBudget;
        let borrowed = 0;

        // Autobús cogido a tiempo.
        if (onTime) {
            mode = "bus";

            reward = amalfiReturn.rewards.success;

        } else {

            // El transporte alternativo cuesta
            // 10 euros más que el autobús.
            const extraCost = amalfiReturn.alternativeCost;

            finalBudget = Math.max(
                0,
                remainingBudget - extraCost
            );

            borrowed = Math.max(
                0,
                extraCost - remainingBudget
            );

            if (borrowed === 0) {
                mode = "alternative";

                reward = amalfiReturn.rewards.alternative;

            } else {
                mode = "borrowed";

                reward = amalfiReturn.rewards.borrowed;
            }
        }

        const result = {
            mode,

            onTime,

            notified: [...this.state.notified],

            remainingTime: this.state.remaining,

            remainingBudget: finalBudget,

            borrowed
        };

        // Guardar el resultado y sus consecuencias
        // conjuntamente, sin duplicar penalizaciones.
        const health = MentalHealthManager.change(
            reward,
            {
                chapter3_amalfi_stage: "returnResolved",

                chapter3_amalfi_return_completed: true,

                chapter3_amalfi_return_result: result,

                chapter3_amalfi_return_progress: this.state
            }
        );

        if (health === null) {
            this.saveFailed = true;

            alert("No se pudo guardar el resultado. Vuelve a interactuar con la parada para intentarlo de nuevo.");

            return;
        }

        this.state = null;

        this.hide();

        this.scene.player.resetMovement();

        // Eliminar el indicador de interacción.
        this.scene.interactionManager.reset(false);

        // Reiniciar los controles táctiles.
        this.scene.game.events.emit("interaction-open");

        // No mostrar diálogos durante Erasmus Over.
        if (health <= 0) {
            return;
        }

        // Reunir al grupo independientemente del resultado.
        amalfiReturn.friends.forEach(id => {

            const notified = result.notified.includes(id);

            if (!notified) {
                this.sendFriendToBus(id);
            }
        });

        this.showResult(result);
    }

    // =====================================
    // MOSTRAR RESULTADO
    // =====================================

    showResult(result) {
        const lines = [];

        switch (result.mode) {

            case "bus":

                lines.push(
                    {
                        speaker: "Amanda",
                        text: "¡Por los pelos!"
                    },
                    {
                        speaker: "Pablo",
                        text: "El próximo viaje lo organizamos con un poco más de tiempo."
                    },
                    {
                        speaker: "Miguel",
                        text: "Anda, que si no es por ti nos quedamos aquí."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Contra todo pronóstico, Amanda y sus amigos han conseguido coger el último autobús."
                    }
                );

                break;

            case "alternative":

                lines.push(
                    {
                        speaker: "Amanda",
                        text: "Mierda. Se nos ha escapado."
                    },
                    {
                        speaker: "Deva",
                        text: "Podemos compartir otro transporte para volver."
                    },
                    {
                        speaker: "Amanda",
                        text: "Menos mal que guardé algo de dinero."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Por una vez, administrar bien el presupuesto ha servido para algo."
                    }
                );

                break;

            case "borrowed":

                lines.push(
                    {
                        speaker: "Amanda",
                        text: "Genial. Hemos perdido el autobús y no me llega el dinero."
                    },
                    {
                        speaker: "Lara",
                        text: "Tranquila, te adelantamos lo que falta."
                    },
                    {
                        speaker: "Amanda",
                        text: `Os debo ${result.borrowed} euros. Luego os hago un Bizum.`
                    },
                    {
                        speaker: "Marcelo",
                        text: "Otro viaje Erasmus que termina haciendo cuentas."
                    }
                );

                break;
        }

        lines.push({
            speaker: "Amanda",
            text: "Bueno, vámonos a Salerno."
        });

        this.scene.dialog.open({
            lines
        }, () => {
            this.scene.amalfiController.travelBackToSalerno();
        });
    }

    // =====================================
    // GUARDAR PROGRESO
    // =====================================

    persist() {

        if (
            !this.isActive() ||
            this.getStage() !== "returnChallenge"
        ) {
            return false;
        }

        return this.scene.saveProgress({
            chapter3_amalfi_return_progress: this.state
        });
    }

    // =====================================
    // ACTUALIZAR HUD
    // =====================================

    refresh() {

        if (!this.state) {
            return;
        }

        const total = Math.ceil(
            this.state.remaining / 1000
        );

        const minutes = Math.floor(total / 60);

        const seconds = total % 60;

        this.timeElement.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");

        this.timeElement.classList.toggle(
            "urgent",
            total <= 10
        );

        const percentage =
            this.state.remaining /
            this.state.duration * 100;

        this.fillElement.style.width =
            `${percentage}%`;

        this.friendsElement.textContent =
            `Amigos avisados: ${this.state.notified.length}/${amalfiReturn.friends.length}`;
    }

    // =====================================
    // MOSTRAR Y OCULTAR HUD
    // =====================================

    show() {
        this.element.classList.remove("hidden");

        this.refresh();
    }

    hide() {
        this.element.classList.add("hidden");
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.hide();

        this.state = null;
    }
}