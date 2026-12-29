class ReturnAirportController {

    constructor(scene) {

        this.scene = scene;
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

            this.scene.dialog.open({

                lines:
                    chapter4WalletIncident.pendingLines
            });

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

            // Garantizar que existe el checkpoint.
            if (!this.createCheckpoint()) {

                alert(
                    "No se pudo crear el punto de control."
                );

                return;
            }

            // La resolución se implementará
            // durante el bloque 13.7.
            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Tengo que solucionar lo de la documentación antes de continuar."
            });

            return;
        }

        this.scene.dialog.open({

            speaker: "Personal de facturación",

            text: "Buon viaggio!"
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

        return true;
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
}