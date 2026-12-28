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