class ReturnAirportController {

    constructor(scene) {

        this.scene = scene;

        this.walletChallenge =
            new WalletChallengeManager(

                actionId =>
                    this.performWalletAction(actionId)
            );
    }

    // =====================================
    // CONSULTAR PROGRESO
    // =====================================

    getDecisions() {

        return SaveManager.load()?.decisions ?? {};
    }

    // =====================================
    // LLEGADA AL AEROPUERTO
    // =====================================

    showArrival() {

        const decisions = this.getDecisions();

        if (
            decisions.chapter4_airport_intro_seen ||
            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return;
        }

        this.scene.player.resetMovement();

        this.scene.miguel.facePlayer(
            this.scene.player
        );

        this.scene.dialog.open({

            lines:
                chapter4WalletIncident.arrivalLines

        }, () => {

            const saved = this.scene.saveProgress({

                chapter4_airport_intro_seen: true
            });

            if (!saved) {

                alert(
                    "No se pudo guardar la llegada al aeropuerto."
                );

                return;
            }

            HUDManager.refresh();
        });
    }

    // =====================================
    // HABLAR CON MIGUEL
    // =====================================

    interactWithMiguel() {

        this.scene.miguel.facePlayer(
            this.scene.player
        );

        const decisions = this.getDecisions();

        // Todavía no ha descubierto la pérdida.
        if (!decisions.chapter4_wallet_lost) {

            this.scene.dialog.open({

                speaker: "Miguel",

                text: "Vamos primero a facturación. Así nos quitamos eso de encima."
            });

            return;
        }

        // La cartera ha desaparecido.
        if (
            ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            this.openWalletChallenge();

            return;
        }

        // Conversación provisional para
        // bloques posteriores.
        this.scene.dialog.open({

            speaker: "Miguel",

            text: "Bueno, poco a poco vamos solucionando todo."
        });
    }

    // =====================================
    // CONSULTAR PANEL DE VUELOS
    // =====================================

    interactWithFlightBoard() {

        this.scene.dialog.open({

            lines: [
                {
                    speaker: "Amanda",

                    text: "A ver... Mi vuelo de vuelta a España."
                },
                {
                    speaker: "Marcelo",

                    text: "Ha llegado el momento de volver a casa por Navidad."
                }
            ]
        });
    }

    // =====================================
    // INTERACTUAR CON FACTURACIÓN
    // =====================================

    interactWithCheckIn() {

        const decisions = this.getDecisions();

        if (
            ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            // Primera vez: descubrir la pérdida.
            if (!decisions.chapter4_wallet_lost) {

                this.showWalletDiscovery();

                return;
            }

            // Recuperar el minijuego pendiente.
            this.openWalletChallenge();

            return;
        }

        this.scene.dialog.open({

            speaker: "Personal de facturación",

            text: "Buon viaggio!"
        });
    }

    // =====================================
    // ABRIR MINIJUEGO DE LA CARTERA
    // =====================================

    openWalletChallenge() {

        const saveData = SaveManager.load();

        if (
            saveData?.chapter !== 4 ||

            saveData.mentalHealth <= 0 ||

            !saveData.decisions.chapter4_wallet_lost ||

            saveData.decisions.chapter4_wallet_incident_resolved ||

            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return false;
        }

        if (!this.createCheckpoint()) {

            alert(
                "No se pudo crear el punto de control."
            );

            return false;
        }

        this.scene.player.resetMovement();

        this.scene.miguel.stop();

        this.scene.interactionManager.reset(false);

        this.walletChallenge.open();

        return true;
    }

    // =====================================
    // REALIZAR UNA ACCIÓN
    // =====================================

    performWalletAction(actionId) {

        const saveData = SaveManager.load();

        if (
            saveData?.chapter !== 4 ||

            saveData.mentalHealth <= 0 ||

            !saveData.decisions.chapter4_wallet_lost ||

            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return false;
        }

        const decisions = saveData.decisions;

        const state =
            getWalletChallengeState(decisions);

        const action =
            walletChallenge.actions.find(
                item => item.id === actionId
            );

        // Validar la acción seleccionada.
        if (
            !action ||

            state.actions.includes(actionId) ||

            state.remaining < action.cost ||

            state.success ||

            state.failed
        ) {

            return false;
        }

        const updatedProgress = {

            actions: [
                ...state.actions,
                actionId
            ]
        };

        // Calcular el nuevo estado sin modificar
        // todavía la partida guardada.
        const updatedDecisions = {

            ...decisions,

            chapter4_wallet_resolution_progress:
                updatedProgress
        };

        const updatedState =
            getWalletChallengeState(updatedDecisions);

        // Se han completado todas las tareas.
        if (updatedState.success) {

            return this.completeWalletChallenge(
                updatedState,
                true
            );
        }

        // Ya no queda tiempo suficiente.
        if (updatedState.failed) {

            return this.completeWalletChallenge(
                updatedState,
                false
            );
        }

        // Guardar el progreso de cada acción.
        const saved = this.scene.saveProgress({

            chapter4_wallet_resolution_progress:
                updatedProgress
        });

        return saved;
    }

    // =====================================
    // COMPLETAR INCIDENTE DE LA CARTERA
    // =====================================

    completeWalletChallenge(state, success) {

        const saveData = SaveManager.load();

        if (
            !saveData ||

            saveData.chapter !== 4 ||

            saveData.mentalHealth <= 0 ||

            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return false;
        }

        const healthChange = success

            ? walletChallenge.reward

            : -walletChallenge.penalty;

        const newHealth =
            MentalHealthManager.clamp(

                saveData.mentalHealth +
                healthChange
            );

        const result = {

            mode: success
                ? "success"
                : "assisted",

            actions: [...state.actions],

            spentTime: state.spent,

            remainingTime: state.remaining,

            completedRequired:
                state.completedRequired,

            healthChange:
                newHealth - saveData.mentalHealth
        };

        // =====================================
        // ERASMUS OVER
        // =====================================

        if (newHealth <= 0) {

            const health =
                MentalHealthManager.change(

                    healthChange,

                    {
                        chapter4_wallet_resolution_progress: {

                            actions: [...state.actions]
                        },

                        chapter4_wallet_attempt_failed: true
                    }
                );

            if (health === null) {

                return false;
            }

            this.walletChallenge.close();

            return true;
        }

        // =====================================
        // REGISTRAR RESULTADO Y AVANZAR
        // =====================================

        const completed = ObjectiveManager.complete(

            "resolveWalletIncident",

            {
                mentalHealth: newHealth,

                scene: "ReturnAirportScene",

                player: {
                    x: this.scene.player.sprite.x,

                    y: this.scene.player.sprite.y
                },

                decisions: {

                    chapter4_wallet_resolution_progress: {

                        actions: [...state.actions]
                    },

                    chapter4_wallet_result: result,

                    chapter4_wallet_incident_resolved: true,

                    chapter4_wallet_lost: true,

                    chapter4_passport_available: true,

                    chapter4_checkin_completed: true
                }
            }
        );

        if (!completed) {

            return false;
        }

        this.walletChallenge.close();

        HUDManager.refresh();

        this.showWalletResolution(result);

        return true;
    }

    // =====================================
    // CONVERSACIÓN FINAL DEL INCIDENTE
    // =====================================

    showWalletResolution(result) {

        const lines = [];

        if (result.mode === "success") {

            lines.push(
                {
                    speaker: "Marcelo",

                    text: `Amanda ha conseguido organizarse y todavía le quedan ${result.remainingTime} minutos.`
                },
                {
                    speaker: "Amanda",

                    text: "Bueno, parece que al final voy a poder coger el vuelo."
                },
                {
                    speaker: "Miguel",

                    text: "¿Ves? No iba a ser para tanto."
                },
                {
                    speaker: "Marcelo",

                    text: "La cartera sigue desaparecida, pero Amanda ha evitado una crisis Erasmus mayor."
                }
            );

        } else {

            lines.push(
                {
                    speaker: "Amanda",

                    text: "Joder. Estoy perdiendo demasiado tiempo y sigo sin encontrar la cartera."
                },
                {
                    speaker: "Miguel",

                    text: "Eh, tranquila. Vamos a centrarnos en lo que podemos solucionar ahora."
                },
                {
                    speaker: "Marcelo",

                    text: "Con la ayuda de Miguel, Amanda consigue organizar la documentación y continuar con la facturación."
                },
                {
                    speaker: "Amanda",

                    text: "No sé qué habría hecho sin ti."
                },
                {
                    speaker: "Miguel",

                    text: "Pues probablemente seguir buscando la cartera."
                }
            );
        }

        lines.push(
            {
                speaker: "Personal de facturación",

                text: "Va bene. Buon viaggio e buon Natale!"
            },
            {
                speaker: "Amanda",

                text: "Grazie mille!"
            },
            {
                speaker: "Miguel",

                text: "Bueno, pues ya está. Lo has conseguido."
            },
            {
                speaker: "Amanda",

                text: "Y acuérdate de que mis padres no saben nada."
            },
            {
                speaker: "Miguel",

                text: "Tranquila, no voy a decir nada."
            },
            {
                speaker: "Marcelo",

                text: "Segunda cartera perdida. Un pasaporte salvador. Y otro motivo más para darle puntos a Miguel en el Contador."
            },
            {
                speaker: "Amanda",

                text: "No te voy a decir que no."
            },
            {
                speaker: "Marcelo",

                text: "Ahora solo queda despedirse de Miguel y coger el vuelo de vuelta a Asturias."
            }
        );

        this.scene.miguel.facePlayer(
            this.scene.player
        );

        this.scene.dialog.open({

            lines
        });
    }

    // =====================================
    // DESCUBRIR LA PÉRDIDA
    // =====================================

    showWalletDiscovery() {

        const decisions = this.getDecisions();

        if (
            decisions.chapter4_wallet_lost ||
            this.scene.dialog.isOpen() ||
            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return;
        }

        // Comprobar la distancia entre Amanda y Miguel.
        const distance = Math.hypot(

            this.scene.player.sprite.x -
            this.scene.miguel.sprite.x,

            this.scene.player.sprite.y -
            this.scene.miguel.sprite.y
        );

        // Esperar a Miguel antes de continuar.
        if (distance > 85) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Voy a esperar a Miguel antes de facturar."
            });

            return;
        }

        // Detener a los dos personajes.
        this.scene.player.resetMovement();

        this.scene.miguel.facePlayer(
            this.scene.player
        );

        const lines =
            createChapter4WalletDiscovery();

        this.scene.dialog.open({

            lines

        }, () => {

            this.registerWalletIncident();
        });
    }

    // =====================================
    // REGISTRAR INCIDENTE
    // =====================================

    registerWalletIncident() {

        const decisions = this.getDecisions();

        if (
            decisions.chapter4_wallet_lost ||
            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            return false;
        }

        // Registrar el estado de las pertenencias.
        const saved = this.scene.saveProgress({

            chapter4_wallet_lost: true,

            chapter4_wallet_incident_seen: true,

            chapter4_wallet_incident_resolved: false,

            chapter4_wallet_secret: true
        });

        if (!saved) {

            alert(
                "No se pudo guardar el incidente."
            );

            return false;
        }

        this.scene.miguel.stop();

        HUDManager.refresh();

        // Punto de control antes de la resolución.
        if (!this.createCheckpoint()) {

            alert(
                "No se pudo crear el punto de control."
            );

            return false;
        }

        // Comenzar automáticamente el minijuego.
        return this.openWalletChallenge();
    }

    // =====================================
    // CHECKPOINT DEL INCIDENTE
    // =====================================

    createCheckpoint() {

        const decisions = this.getDecisions();

        if (
            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            ) ||
            !decisions.chapter4_wallet_lost
        ) {

            return false;
        }

        const checkpoint =
            CheckpointManager.load();

        // No sustituir el checkpoint existente
        // después de cometer errores.
        if (
            checkpoint?.chapter === 4 &&
            checkpoint.scene === "ReturnAirportScene" &&
            checkpoint.objective === "resolveWalletIncident" &&
            checkpoint.decisions?.chapter4_wallet_lost
        ) {

            return true;
        }

        // Guardar primero la posición actual.
        const saved = this.scene.saveProgress();

        if (!saved) {

            return false;
        }

        return CheckpointManager.capture();
    }

    // =====================================
    // CONTROL DE SEGURIDAD
    // =====================================

    interactWithSecurity() {

        if (
            ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            )
        ) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Primero tengo que resolver la facturación y comprobar la documentación."
            });

            return;
        }

        this.scene.dialog.open({

            speaker: "Amanda",

            text: "Ya casi puedo continuar hacia el embarque."
        });
    }

    // =====================================
    // PUERTAS DE EMBARQUE
    // =====================================

    interactWithGate(interaction) {

        this.scene.dialog.open({

            speaker: "Amanda",

            text:
                `${interaction.name}. Todavía no es momento de embarcar.`
        });
    }

    // =====================================
    // ENTRADA DEL AEROPUERTO
    // =====================================

    interactWithEntrance() {

        this.scene.dialog.open({

            speaker: "Amanda",

            text: "Ya estoy en el aeropuerto. No tendría sentido volver atrás ahora."
        });
    }

    // =====================================
    // ACOMPAÑAMIENTO DE MIGUEL
    // =====================================

    updateCompanion(delta) {

        const miguel = this.scene.miguel;

        // Actualizar la posición de la interacción.
        this.scene.interactionManager.moveInteraction(

            "miguel",

            miguel.sprite.x,

            miguel.sprite.y
        );

        const decisions = this.getDecisions();

        // Detener el acompañamiento cuando
        // se descubre la desaparición de la cartera.
        if (
            decisions.chapter4_wallet_lost ||

            !ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            ) ||

            SceneUtils.isGameplayBlocked(this.scene)
        ) {

            miguel.stop();

            return;
        }

        // Buscar una posición junto a Amanda.
        const target = this.getCompanionTarget();

        if (!target) {

            miguel.stop();

            return;
        }

        const dx = target.x - miguel.sprite.x;

        const dy = target.y - miguel.sprite.y;

        const distance = Math.hypot(dx, dy);

        // Miguel ya está suficientemente cerca.
        if (distance <= 8) {

            miguel.stop();

            return;
        }

        // Velocidad suficiente para seguir a Amanda.
        const speed = Math.min(

            190,

            distance / Math.max(delta / 1000, 0.001)
        );

        miguel.move(
            dx,
            dy,
            speed
        );
    }

    // =====================================
    // BUSCAR POSICIÓN DEL ACOMPAÑANTE
    // =====================================

    getCompanionTarget() {

        const player = this.scene.player;

        const x = player.sprite.x;

        const y = player.sprite.y;

        const separation = 46;

        // Posiciones laterales respecto a Amanda.
        const candidates =

            player.facing === "up" ||
            player.facing === "down"

                ? [
                    { x: x + separation, y },
                    { x: x - separation, y },
                    { x, y: y + separation },
                    { x, y: y - separation }
                ]

                : [
                    { x, y: y - separation },
                    { x, y: y + separation },
                    { x: x + separation, y },
                    { x: x - separation, y }
                ];

        // Elegir una posición accesible.
        return candidates.find(

            point => this.canCompanionReach(point)

        ) ?? null;
    }

    // =====================================
    // COMPROBAR ACCESO A UNA POSICIÓN
    // =====================================

    canCompanionReach(target) {

        const sprite = this.scene.miguel.sprite;

        const body = sprite.body;

        const offsetX =
            body.center.x - sprite.x;

        const offsetY =
            body.center.y - sprite.y;

        const dx = target.x - sprite.x;

        const dy = target.y - sprite.y;

        const distance = Math.hypot(dx, dy);

        // Comprobar varios puntos del recorrido.
        const steps = Math.max(

            1,

            Math.ceil(distance / 12)
        );

        const obstacles =
            this.scene.obstacles.getChildren();

        for (let i = 1; i <= steps; i++) {

            const progress = i / steps;

            const x =
                sprite.x + dx * progress + offsetX;

            const y =
                sprite.y + dy * progress + offsetY;

            const bounds = new Phaser.Geom.Rectangle(

                x - body.width / 2,

                y - body.height / 2,

                body.width,

                body.height
            );

            // Respetar los límites del escenario.
            if (
                bounds.left < 0 ||
                bounds.right > this.scene.roomWidth ||
                bounds.top < 0 ||
                bounds.bottom > this.scene.roomHeight
            ) {

                return false;
            }

            // Comprobar las colisiones.
            const blocked = obstacles.some(obstacle => {

                const obstacleBody = obstacle.body;

                if (!obstacleBody) {

                    return false;
                }

                return Phaser.Geom.Intersects
                    .RectangleToRectangle(

                        bounds,

                        new Phaser.Geom.Rectangle(

                            obstacleBody.x,

                            obstacleBody.y,

                            obstacleBody.width,

                            obstacleBody.height
                        )
                    );
            });

            if (blocked) {

                return false;
            }
        }

        return true;
    }

    // =====================================
    // RECUPERAR PROGRESO
    // =====================================

    resumeProgress() {

        const decisions = this.getDecisions();

        if (
            ObjectiveManager.isCurrent(
                "resolveWalletIncident"
            ) &&
            decisions.chapter4_wallet_lost
        ) {

            // Recuperar el checkpoint si no se
            // pudo crear anteriormente.
            return this.createCheckpoint();
        }

        this.showArrival();

        return true;
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {

            miguel: () => {

                this.interactWithMiguel();
            },

            flightBoard: () => {

                this.interactWithFlightBoard();
            },

            checkIn: () => {

                this.interactWithCheckIn();
            },

            security: () => {

                this.interactWithSecurity();
            },

            gateA1: interaction => {

                this.interactWithGate(interaction);
            },

            gateA2: interaction => {

                this.interactWithGate(interaction);
            },

            gateA3: interaction => {

                this.interactWithGate(interaction);
            },

            entrance: () => {

                this.interactWithEntrance();
            }
        };
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.walletChallenge.destroy();
    }
}