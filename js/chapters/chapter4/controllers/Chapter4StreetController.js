class Chapter4StreetController {

    constructor(scene) {
        this.scene = scene;
        this.escortActive = false;
        this.movement = new NPCMovementManager(
            this.scene
        );
    }

    // =====================================
    // REGRESAR AL APARTAMENTO
    // =====================================

    enterApartment() {
        if (this.escortActive) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Ya tengo todo preparado. Miguel me está esperando."
            });

            return;
        }

        this.scene.game.events.emit(
            "travel-to-scene",
            "ApartmentScene",
            {
                x: 807,
                y: 485
            }
        );
    }

    // =====================================
    // COGER EL AUTOBÚS
    // =====================================

    interactWithBus() {

        if (this.escortActive) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Voy a seguir a Miguel. Él me acompaña al aeropuerto."
            });

            return;
        }

        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.scene.dialog.open({
                lines: [
                    {
                        speaker: "Amanda",
                        text: "Venga, último viaje a la universidad antes de Navidad."
                    },
                    {
                        speaker: "Marcelo",
                        text: "Esperemos que también sea el último trámite académico del año."
                    }
                ]

            }, () => {
                this.travelToUniversity();
            });

            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "Ya no tengo nada pendiente en la universidad."
        });
    }

    // =====================================
    // VIAJAR A LA UNIVERSIDAD
    // =====================================

    travelToUniversity() {

        this.scene.game.events.emit(
            "travel-to-scene",
            "UniversityScene",
            {
                x: 480,
                y: 475
            }
        );
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriends(interaction) {

        const friend = this.scene[interaction.id];

        friend?.facePlayer(this.scene.player);

        // Todavía quedan entregas pendientes.
        if (
            ObjectiveManager.isCurrent(
                "finishUniversityTasks"
            )
        ) {

            this.interactBeforeUniversity(interaction);

            return;
        }

        // Despedida del grupo.
        if (
            ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {

            if (interaction.id === "miguel") {

                this.scene.dialog.open({
                    speaker: "Miguel",
                    text: "Despídete primero de los demás. Tú y yo todavía tenemos un rato."
                });

                return;
            }

            this.showFriendsGoodbye();

            return;
        }

        // Interacciones posteriores a la despedida.
        this.interactAfterGoodbye(interaction);
    }

    // =====================================
    // ANTES DE TERMINAR LA UNIVERSIDAD
    // =====================================

    interactBeforeUniversity(interaction) {

        const responses = {
            lara: "¡Amanda! Acaba lo de la universidad y luego nos vemos.",

            deva: "Cuanto antes termines las entregas, antes podrás irte de vacaciones.",

            pablo: "¿Todavía tienes cosas de Física pendientes? Mucho ánimo.",

            miguel: "Anda, termina eso y luego nos vemos. Que ya casi estás de vacaciones."
        };

        this.scene.dialog.open({
            speaker: interaction.name,

            text: responses[interaction.id]
        });
    }

    // =====================================
    // DESPEDIDA DE LOS AMIGOS
    // =====================================

    showFriendsGoodbye() {

        if (
            !ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            ) ||
            this.scene.dialog.isOpen()
        ) {
            return;
        }

        // Todos los amigos miran hacia Amanda.
        const friends = [
            this.scene.lara,
            this.scene.deva,
            this.scene.pablo,
            this.scene.miguel
        ];

        friends.forEach(friend => {
            friend?.facePlayer(this.scene.player);
        });

        const saveData = SaveManager.load();

        // Generar los diálogos según el progreso.
        const lines =
            createChapter4FriendsGoodbye(saveData);

        this.scene.dialog.open({
            lines

        }, () => {
            this.completeFriendsGoodbye();
        });
    }

    // =====================================
    // COMPLETAR DESPEDIDA
    // =====================================

    completeFriendsGoodbye() {

        // Evitar completar dos veces el objetivo.
        if (
            !ObjectiveManager.isCurrent(
                "sayGoodbyeToFriends"
            )
        ) {
            return false;
        }

        // Registrar la despedida y avanzar
        // al siguiente objetivo conjuntamente.
        const completed = ObjectiveManager.complete(
            "sayGoodbyeToFriends",

            {
                decisions: {
                    chapter4_friends_goodbye_completed: true,

                    chapter4_miguel_airport_offer: true
                }
            }
        );

        if (!completed) {

            alert(
                "No se pudo guardar la despedida."
            );

            return false;
        }

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // DESPUÉS DE LA DESPEDIDA
    // =====================================

    interactAfterGoodbye(interaction) {

        if (interaction.id === "miguel") {

            if (
                ObjectiveManager.isCurrent(
                    "packReturnSuitcase"
                )
            ) {

                this.scene.dialog.open({
                    speaker: "Miguel",
                    text: "Ve a preparar la maleta tranquilamente. Yo te espero."
                });

                return;
            }

            if (
                ObjectiveManager.isCurrent(
                    "meetMiguelForAirport"
                )
            ) {

                this.interactWithMiguelForAirport();

                return;
            }

            this.scene.dialog.open({
                speaker: "Miguel",
                text: "Ya queda menos para Navidad."
            });

            return;
        }

        const responses = {
            lara: "¡Disfruta mucho de las vacaciones!",

            deva: "¡Feliz Navidad! Nos vemos en enero.",

            pablo: "¡Buen viaje! A la vuelta organizamos otra escapada."
        };

        this.scene.dialog.open({
            speaker: interaction.name,

            text: responses[interaction.id]
        });
    }

    // =====================================
    // REUNIRSE CON MIGUEL
    // =====================================

    interactWithMiguelForAirport() {

        if (this.escortActive) {

            this.scene.dialog.open({
                speaker: "Miguel",
                text: "Venga, que ya nos queda poco."
            });

            return;
        }

        const decisions =
            SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter4_return_suitcase_completed) {

            this.scene.dialog.open({
                speaker: "Miguel",
                text: "¿No te falta preparar la maleta?"
            });

            return;
        }

        const lines =
            createChapter4AirportJourneyDialogue(
                decisions
            );

        this.scene.dialog.open({
            lines

        }, () => {

            this.startEscort();
        });
    }

    // =====================================
    // INICIAR ACOMPAÑAMIENTO
    // =====================================

    startEscort() {

        if (
            this.escortActive ||
            !ObjectiveManager.isCurrent(
                "meetMiguelForAirport"
            )
        ) {

            return false;
        }

        const saved = this.scene.saveProgress({

            chapter4_escort_started: true,
            chapter4_escort_waypoint: 0,

            chapter4_escort_position: {
                x: this.scene.miguel.sprite.x,
                y: this.scene.miguel.sprite.y
            }
        });

        if (!saved) {

            alert(
                "No se pudo guardar el inicio del viaje."
            );

            return false;
        }

        this.configureEscort();

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // CONFIGURAR MOVIMIENTO DE MIGUEL
    // =====================================

    configureEscort() {

        if (this.escortActive) {

            return;
        }

        const config =
            chapter4AirportJourney.escort;

        const points = config.points;

        // Registrar a Miguel.
        this.movement.addPatrol(
            "miguel",

            this.scene.miguel,

            points,

            {
                speed: config.speed,

                initialWait: 0
            }
        );

        // Iniciar el recorrido completo.
        this.movement.sendTo(
            "miguel",

            points,

            config.speed
        );

        // Recuperar el punto del recorrido guardado.
        const decisions =
            SaveManager.load()?.decisions ?? {};

        const patrol = this.movement.patrols.find(
            item => item.id === "miguel"
        );

        if (patrol) {

            patrol.currentPoint = Math.max(
                0,

                Math.min(
                    decisions.chapter4_escort_waypoint ?? 0,

                    points.length - 1
                )
            );
        }

        this.scene.miguelCollider.active = false;

        this.escortActive = true;
    }

    // =====================================
    // RECUPERAR ACOMPAÑAMIENTO
    // =====================================

    resumeEscort() {

        const decisions =
            SaveManager.load()?.decisions ?? {};

        if (
            !ObjectiveManager.isCurrent(
                "meetMiguelForAirport"
            ) ||
            !decisions.chapter4_escort_started
        ) {

            return false;
        }

        this.configureEscort();

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // ACTUALIZAR ACOMPAÑAMIENTO
    // =====================================

    updateEscort(delta) {

        if (!this.escortActive) {

            return;
        }

        const config =
            chapter4AirportJourney.escort;

        const player =
            this.scene.player.sprite;

        const miguel =
            this.scene.miguel.sprite;

        const distance = Math.hypot(
            player.x - miguel.x,

            player.y - miguel.y
        );

        // Detener a Miguel durante conversaciones.
        if (SceneUtils.isGameplayBlocked(this.scene)) {

            this.movement.stopAll();

            return;
        }

        // Miguel espera a Amanda si se queda atrás.
        if (distance > config.maxDistance) {

            this.movement.stopAll();

            this.scene.interactionManager.moveInteraction(
                "miguel",
                miguel.x,
                miguel.y
            );

            return;
        }

        // Actualizar el recorrido.
        this.movement.update(delta);

        // Todavía no ha llegado al destino.
        if (!this.movement.hasArrived("miguel")) {

            return;
        }

        // Esperar a que Amanda llegue también.
        if (distance > config.arrivalDistance) {

            return;
        }

        this.showAirportDeparture();
    }

    // =====================================
    // SALIDA HACIA EL AEROPUERTO
    // =====================================

    showAirportDeparture() {

        if (this.scene.dialog.isOpen()) {

            return;
        }

        this.scene.player.resetMovement();

        this.movement.stopAll();

        this.scene.miguel.facePlayer(
            this.scene.player
        );

        this.scene.dialog.open({

            lines:
                chapter4AirportJourney.departureLines

        }, () => {

            this.travelToAirport();
        });
    }

    // =====================================
    // VIAJAR AL AEROPUERTO
    // =====================================

    travelToAirport() {

        if (
            !this.escortActive ||
            !ObjectiveManager.isCurrent(
                "meetMiguelForAirport"
            )
        ) {

            return false;
        }

        const arrival =
            chapter4AirportJourney.arrival;

        const completed = ObjectiveManager.complete(
            "meetMiguelForAirport",

            {
                scene: arrival.scene,

                player: {
                    ...arrival.player
                },

                decisions: {

                    chapter4_escort_completed: true,

                    chapter4_miguel_accompanied: true,

                    chapter4_airport_arrived: true
                }
            }
        );

        if (!completed) {

            alert(
                "No se pudo guardar la llegada al aeropuerto."
            );

            return false;
        }

        this.escortActive = false;

        this.movement.stopAll();

        HUDManager.refresh();

        this.scene.game.events.emit(
            "travel-to-scene",

            arrival.scene,

            arrival.player
        );

        return true;
    }

    // =====================================
    // GUARDAR POSICIÓN DE MIGUEL
    // =====================================

    getEscortProgress() {

        if (!this.escortActive) {
            return {};
        }

        const patrol = this.movement.patrols.find(
            item => item.id === "miguel"
        );

        return {

            chapter4_escort_position: {

                x: this.scene.miguel.sprite.x,
                y: this.scene.miguel.sprite.y
            },

            chapter4_escort_waypoint:
                patrol?.currentPoint ?? 0
        };
    }

    // =====================================
    // PAUSA
    // =====================================

    pause() {

        this.movement.stopAll();
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.movement.stopAll();
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        return {
            apartment: () => {
                this.enterApartment();
            },

            busStop: () => {
                this.interactWithBus();
            },

            lara: interaction => {
                this.interactWithFriends(interaction);
            },

            deva: interaction => {
                this.interactWithFriends(interaction);
            },

            pablo: interaction => {
                this.interactWithFriends(interaction);
            },

            miguel: interaction => {
                this.interactWithFriends(interaction);
            }
        };
    }
}