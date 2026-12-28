class AirportBoardingController {

    constructor(scene) {
        this.scene = scene;

        // Panel de vuelos.
        this.board = new AirportBoardManager({
            onClose: () => {
                this.handleBoardClose();
            }
        });
    }

    // =====================================
    // CERRAR EL PANEL DE VUELOS
    // =====================================

    handleBoardClose() {
        const saveData = SaveManager.load();

        // La consulta solamente se registra una vez.
        if (saveData?.decisions?.airport_board_checked) {
            return;
        }

        SaveManager.save({
            decisions: {
                airport_board_checked: true
            }
        });

        this.scene.dialog.open({
            lines: airportBoardingData.boardComplete
        }, () => {
            this.scene.saveProgress();
        });
    }

    // =====================================
    // CONSULTAR EL PANEL DE VUELOS
    // =====================================

    interactWithBoard() {
        // Primero debe superar seguridad.
        if (!ObjectiveManager.isCurrent("boardingGate")) {
            this.scene.dialog.open(
                airportBoardingData.boardNotReady
            );

            return;
        }

        const saveData = SaveManager.load();

        // El panel ya se consultó anteriormente.
        if (saveData?.decisions?.airport_board_checked) {
            this.board.open();
            return;
        }

        // Primera consulta: mostrar la introducción.
        this.scene.dialog.open({
            lines: airportBoardingData.boardIntro
        }, () => {
            this.board.open();
        });
    }

    // =====================================
    // INTERACTUAR CON UNA PUERTA
    // =====================================

    interactWithGate(gate) {
        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        // Amanda ya ha embarcado.
        if (decisions.airport_boarded) {
            this.scene.dialog.open(
                airportBoardingData.alreadyBoarded
            );

            return;
        }

        // Todavía quedan trámites pendientes.
        if (!ObjectiveManager.isCurrent("boardingGate")) {
            this.scene.dialog.open({
                speaker: "Amanda",
                text: "Antes de buscar mi puerta tengo que terminar los trámites del aeropuerto."
            });

            return;
        }

        // Es obligatorio consultar primero los vuelos.
        if (!decisions.airport_board_checked) {
            this.scene.dialog.open(
                airportBoardingData.checkBoardFirst
            );

            return;
        }

        // Comprobar si es la puerta correcta.
        if (gate !== airportBoardingData.correctGate) {
            this.handleWrongGate(gate, decisions);
            return;
        }

        this.handleCorrectGate(decisions);
    }

    // =====================================
    // PUERTA INCORRECTA
    // =====================================

    handleWrongGate(gate, decisions) {
        const previousErrors =
            decisions.airport_wrong_gates ?? [];

        // Cada puerta incorrecta penaliza una sola vez.
        if (!previousErrors.includes(gate)) {
            SaveManager.save({
                decisions: {
                    airport_wrong_gates: [
                        ...previousErrors,
                        gate
                    ]
                }
            });

            MentalHealthManager.change(-5);
            HUDManager.refresh();
        }

        // Comprobar Erasmus Over.
        if (SaveManager.load()?.mentalHealth <= 0) {
            return;
        }

        this.scene.dialog.open({
            lines: airportBoardingData.wrongGate[gate]
        });
    }

    // =====================================
    // PUERTA CORRECTA
    // =====================================

    handleCorrectGate(decisions) {
        // La segunda interacción permite embarcar.
        if (decisions.airport_correct_gate_found) {
            this.boardFlight();
            return;
        }

        // Primera interacción con la puerta A2.
        this.scene.dialog.open({
            lines: airportBoardingData.correctGateDialog
        }, () => {
            SaveManager.save({
                decisions: {
                    airport_correct_gate_found: true
                }
            });

            this.scene.saveProgress();
        });
    }

    // =====================================
    // EMBARCAR EN EL AVIÓN
    // =====================================

    boardFlight() {
        if (!ObjectiveManager.isCurrent("boardingGate")) {
            return;
        }

        const saveData = SaveManager.load();
        const decisions = saveData?.decisions ?? {};

        // La puerta correcta debe estar identificada.
        if (!decisions.airport_correct_gate_found) {
            return;
        }

        // Comprobar la tarjeta de embarque.
        if (!decisions.airport_boarding_pass) {
            this.scene.dialog.open(
                airportBoardingData.missingBoardingPass
            );

            return;
        }

        // Conversación final del aeropuerto.
        this.scene.dialog.open({
            lines: [
                ...airportBoardingData.boardingIntro,
                ...airportBoardingData.boardingFarewell
            ]
        }, () => {
            // Registrar el embarque.
            SaveManager.save({
                decisions: {
                    airport_boarded: true,
                    chapter1_ending_stage: "journey"
                }
            });

            // Completar los objetivos del capítulo.
            ObjectiveManager.complete("boardingGate");

            this.scene.saveProgress();
            HUDManager.refresh();

            // La escena inicia la secuencia narrativa.
            this.scene.startChapter1Ending();
        });
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {
        this.board.destroy();
    }
}