class Chapter3StreetController {

    constructor(scene) {
        this.scene = scene;
    }

    // =====================================
    // REGRESAR AL PISO
    // =====================================

    enterApartment() {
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
    // REUNIÓN CON LOS AMIGOS
    // =====================================

    interactWithFriends(interaction) {
        const decisions = SaveManager.load()?.decisions ?? {};

        const friends = [
            this.scene.lara,
            this.scene.deva,
            this.scene.pablo,
            this.scene.miguel
        ];

        // Orientar a los personajes hacia Amanda.
        friends.forEach(friend => {
            friend.facePlayer(this.scene.player);
        });

        // Presentación de Miguel pendiente.
        if (!decisions.chapter3_miguel_met) {

            if (!ObjectiveManager.isCurrent("meetMiguel")) {
                return;
            }

            this.scene.dialog.open({
                lines: chapter3MeetingDialogue
            }, () => {
                const saved = this.scene.saveProgress({
                    chapter3_miguel_met: true
                });

                if (saved) {
                    this.checkMeeting();
                }
            });

            return;
        }

        // Recuperar el objetivo si fuese necesario.
        this.checkMeeting();

        // Elegir destino.
        if (ObjectiveManager.isCurrent("chooseTrip")) {
            this.chooseTrip();
            return;
        }

        // Viaje seleccionado.
        if (ObjectiveManager.isCurrent("completeTrip")) {
            const destination = TripManager.getSelected();

            this.scene.dialog.open({
                speaker: interaction.name,
                text: destination
                    ? `¡Nos vamos a ${destination.name}! Vamos a la parada.`
                    : "Tenemos que decidir adónde vamos."
            });

            return;
        }

        // Decidir si realizar otro viaje.
        if (ObjectiveManager.isCurrent("decideNextPlan")) {
            this.decideNextPlan();
            return;
        }

        // Último encuentro con Miguel.
        if (ObjectiveManager.isCurrent("spendTimeWithMiguel")) {

            if (interaction.id === "miguel") {
                this.spendTimeWithMiguel();
                return;
            }

            this.scene.dialog.open({
                speaker: interaction.name,
                text: "Ha estado muy bien el viaje. Por cierto, Miguel está por aquí."
            });

            return;
        }

        // Recuperar un final pendiente.
        if (ObjectiveManager.isCurrent("chapter3Completed")) {
            this.scene.resumeChapterEnding();
            return;
        }

        this.scene.dialog.open({
            speaker: interaction.name,
            text: "¡Qué ganas de seguir viajando!"
        });
    }

    // =====================================
    // COMPLETAR ENCUENTRO
    // =====================================

    checkMeeting() {
        if (!ObjectiveManager.isCurrent("meetMiguel")) {
            return false;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        if (!decisions.chapter3_miguel_met) {
            return false;
        }

        const completed = ObjectiveManager.complete(
            "meetMiguel"
        );

        if (completed) {
            HUDManager.refresh();
        }

        return completed;
    }

    // =====================================
    // ELEGIR DESTINO
    // =====================================

    chooseTrip() {
        const destinations = TripManager.getAvailable();

        if (destinations.length === 0) {
            this.scene.dialog.open({
                speaker: "Deva",
                text: "No tenemos más viajes disponibles de momento."
            });

            return;
        }

        // Limpiar una elección anterior.
        const saved = this.scene.saveProgress({
            chapter3_trip_choice: null
        });

        if (!saved) {
            return;
        }

        // Generar las opciones disponibles.
        const choices = destinations.map(destination => ({
            id: destination.id,
            text: destination.name,
            speaker: "Amanda",
            response: `¡Vamos a ${destination.name}!`
        }));

        choices.push({
            id: "cancel",
            text: "Lo decidimos más tarde.",
            speaker: "Amanda",
            response: "Todavía tengo que pensármelo."
        });

        // Mostrar los destinos.
        this.scene.dialog.open({
            lines: [
                {
                    speaker: "Pablo",
                    text: "Bueno, tenemos que decidir adónde nos vamos."
                },
                {
                    speaker: "Deva",
                    text: "¿Qué destino os apetece?"
                },
                {
                    speaker: "Amanda",
                    text: "¿Dónde nos vamos de viaje?",

                    decisionId: "chapter3_trip_choice",

                    choices
                }
            ]
        }, () => {
            this.confirmTrip();
        });
    }

    // =====================================
    // CONFIRMAR DESTINO
    // =====================================

    confirmTrip() {
        const decisions = SaveManager.load()?.decisions ?? {};

        const selected = decisions.chapter3_trip_choice;

        if (!selected || selected === "cancel") {

            // Si ya ha realizado un viaje, permitir
            // reconsiderar la decisión de seguir viajando.
            if (TripManager.getCompleted().length > 0) {

                if (SaveManager.save({
                    objective: "decideNextPlan"
                })) {
                    HUDManager.refresh();
                }
            }

            return;
        }

        if (!TripManager.select(selected)) {
            return;
        }

        this.scene.dialog.open({
            speaker: "Miguel",
            text: "Pues venga, que nos vamos. Os espero en la parada."
        });
    }

    // =====================================
    // PARADA DE AUTOBÚS
    // =====================================

    interactWithBus() {
        if (ObjectiveManager.isCurrent("meetMiguel")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Primero tengo que reunirme con los demás."
            });

            return;
        }

        if (ObjectiveManager.isCurrent("chooseTrip")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Todavía tenemos que decidir adónde vamos."
            });

            return;
        }

        if (ObjectiveManager.isCurrent("completeTrip")) {
            const destination = TripManager.getSelected();

            if (!destination) {
                this.scene.dialog.open({
                    speaker: "Amanda",
                    text: "Todavía no tenemos destino."
                });

                return;
            }

            this.scene.dialog.open({
                speaker: "Amanda",
                text: `¡Próxima parada: ${destination.name}!`
            }, () => {
                if (!TripManager.travel(this.scene)) {
                    this.scene.dialog.open({
                        speaker: "Marcelo",
                        text: "Este destino todavía está en preparación."
                    });
                }
            });

            return;
        }

        this.scene.dialog.open({
            speaker: "Amanda",
            text: "De momento no tengo que coger ningún autobús."
        });
    }

    // =====================================
    // DECIDIR SIGUIENTE PLAN
    // =====================================

    decideNextPlan() {

        const decisions = SaveManager.load()?.decisions ?? {};

        const lastTrip = TripManager.getDestination(
            decisions.chapter3_last_completed_trip
        );

        const lines = [
            {
                speaker: "Lara",
                text: "Bueno, ya estamos otra vez en Salerno."
            },
            {
                speaker: "Deva",
                text: lastTrip
                    ? `Me ha encantado el viaje a ${lastTrip.name}.`
                    : "Me ha encantado el viaje."
            }
        ];

        // Recordar las consecuencias del regreso de Amalfi.
        if (lastTrip?.id === "amalfi") {

            const result =
                decisions.chapter3_amalfi_return_result;

            if (result?.mode === "borrowed") {

                lines.push(
                    {
                        speaker: "Lara",
                        text: `Por cierto, Amanda, acuérdate de los ${result.borrowed} euros.`
                    },
                    {
                        speaker: "Amanda",
                        text: "Sí, sí. No me olvido."
                    }
                );

            } else if (result?.mode === "alternative") {

                lines.push({
                    speaker: "Pablo",
                    text: "La próxima vez miramos los horarios del autobús antes de hacer cualquier otra cosa."
                });

            } else if (result?.mode === "bus") {

                lines.push({
                    speaker: "Pablo",
                    text: "Todavía no sé cómo conseguimos coger aquel autobús."
                });
            }
        }

        // Si hay otros viajes, permitir seguir viajando.
        if (TripManager.hasAvailableTrips()) {

            lines.push(
                {
                    speaker: "Miguel",
                    text: "¿Qué hacemos? ¿Organizamos otro viaje o descansamos un poco?"
                },
                {
                    speaker: "Amanda",
                    text: "A ver qué hacemos ahora...",

                    decisionId: "chapter3_next_plan",

                    choices: [
                        {
                            id: "travel",
                            text: "¡Nos vamos de viaje otra vez!",
                            speaker: "Deva",
                            response: "¡Esa es la actitud!"
                        },
                        {
                            id: "stay",
                            text: "Prefiero quedarme unos días en Salerno.",
                            speaker: "Lara",
                            response: "También nos viene bien descansar un poco."
                        }
                    ]
                }
            );

            this.scene.dialog.open({
                lines
            }, () => {
                const choice =
                    SaveManager.load()?.decisions.chapter3_next_plan;

                this.confirmNextPlan(choice);
            });

            return;
        }

        // No quedan destinos disponibles.
        lines.push(
            {
                speaker: "Amanda",
                text: "Creo que por unos días me voy a quedar tranquilamente en Salerno."
            },
            {
                speaker: "Deva",
                text: "Tampoco estaría mal acordarnos de que hemos venido a estudiar."
            },
            {
                speaker: "Amanda",
                text: "Bueno, tampoco vamos a exagerar."
            }
        );

        this.scene.dialog.open({
            lines
        }, () => {
            this.confirmNextPlan("stay");
        });
    }

    // =====================================
    // CONFIRMAR SIGUIENTE PLAN
    // =====================================

    confirmNextPlan(choice) {

        if (!ObjectiveManager.isCurrent("decideNextPlan")) {
            return false;
        }

        // Regresar a la selección de destinos.
        if (
            choice === "travel" &&
            TripManager.hasAvailableTrips()
        ) {
            const saved = SaveManager.save({
                objective: "chooseTrip",

                decisions: {
                    chapter3_next_plan: "travel",
                    chapter3_selected_trip: null,
                    chapter3_trip_choice: null
                }
            });

            if (saved) {
                HUDManager.refresh();
            }

            return saved;
        }

        // Quedarse en Salerno.
        if (choice === "stay") {

            const completed = ObjectiveManager.complete(
                "decideNextPlan",
                {
                    decisions: {
                        chapter3_next_plan: "stay"
                    }
                }
            );

            if (completed) {
                HUDManager.refresh();
            }

            return completed;
        }

        return false;
    }

    // =====================================
    // ÚLTIMO ENCUENTRO CON MIGUEL
    // =====================================

    spendTimeWithMiguel() {

        if (!ObjectiveManager.isCurrent("spendTimeWithMiguel")) {
            return;
        }

        const decisions = SaveManager.load()?.decisions ?? {};

        const lines = [
            {
                speaker: "Miguel",
                text: "Bueno, ¿qué? ¿Ha merecido la pena el viaje?"
            },
            {
                speaker: "Amanda",
                text: "La verdad es que sí."
            }
        ];

        // Recordar el tono de la conversación en Amalfi.
        switch (decisions.chapter3_miguel_mirador_response) {

            case "flirt":

                lines.push({
                    speaker: "Miguel",
                    text: "Al final va a ser verdad que somos buena compañía."
                });

                break;

            case "tease":

                lines.push({
                    speaker: "Miguel",
                    text: "Y eso que según tú tampoco era tan buena compañía."
                });

                break;

            case "friendly":

                lines.push({
                    speaker: "Miguel",
                    text: "La verdad es que hemos hecho un grupo bastante bueno."
                });

                break;
        }

        // Recuperar el futuro plan elegido en el mirador.
        switch (decisions.chapter3_miguel_future_plan) {

            case "dinner":

                lines.push({
                    speaker: "Miguel",
                    text: "Que no se te olvide que tenemos una cena pendiente."
                });

                break;

            case "trip":

                lines.push({
                    speaker: "Miguel",
                    text: "Todavía tenemos pendiente organizar otro viaje."
                });

                break;

            case "movie":

                lines.push({
                    speaker: "Miguel",
                    text: "Cuando quieras hacemos ese plan de peli que dijimos."
                });

                break;
        }

        lines.push(
            {
                speaker: "Amanda",
                text: "Anda, sí. Luego hablamos."
            },
            {
                speaker: "Miguel",
                text: "Venga, nos vemos."
            },
            {
                speaker: "Marcelo",
                text: "En fin. Cosas de amigos."
            }
        );

        this.scene.dialog.open({
            lines
        }, () => {

            const completed = ObjectiveManager.complete(
                "spendTimeWithMiguel",
                {
                    decisions: {
                        chapter3_miguel_after_trip: true
                    }
                }
            );

            if (completed) {
                HUDManager.refresh();

                this.scene.resumeChapterEnding();
            }
        });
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