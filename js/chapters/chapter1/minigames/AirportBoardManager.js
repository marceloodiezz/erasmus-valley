class AirportBoardManager {

    constructor(callbacks = {}) {

        this.onClose =
            callbacks.onClose ?? (() => {});

        // Utilizar el capítulo 1 por defecto
        // para mantener la compatibilidad.
        this.data =
            callbacks.data ?? airportBoardingData;

        // =====================================
        // ELEMENTOS DE LA INTERFAZ
        // =====================================

        this.overlay = document.getElementById(
            "airport-board-game"
        );

        this.closeButton = document.getElementById(
            "board-close"
        );

        this.confirmButton = document.getElementById(
            "board-confirm"
        );

        this.flightsElement = document.getElementById(
            "board-flights"
        );

        this.hintElement = document.getElementById(
            "board-hint"
        );

        this.airportElement =
            this.overlay.querySelector(
                ".board-airport"
            );

        // =====================================
        // EVENTOS
        // =====================================

        this.handleCloseClick = () => {
            this.close(true);
        };

        this.handleConfirmClick = () => {
            this.close(true);
        };

        this.closeButton.addEventListener(
            "click",
            this.handleCloseClick
        );

        this.confirmButton.addEventListener(
            "click",
            this.handleConfirmClick
        );
    }

    // =====================================
    // ABRIR PANEL
    // =====================================

    open() {

        if (this.isOpen()) {

            return;
        }

        this.renderHeader();

        this.renderFlights();

        this.overlay.classList.remove("hidden");
    }

    // =====================================
    // PERSONALIZAR EL AEROPUERTO
    // =====================================

    renderHeader() {

        this.airportElement.textContent =
            this.data.airportName;

        this.hintElement.textContent =
            this.data.hint;
    }

    // =====================================
    // GENERAR VUELOS
    // =====================================

    renderFlights() {

        this.flightsElement.replaceChildren();

        this.data.flights.forEach(flight => {

            const row =
                document.createElement("div");

            row.className =
                "board-row board-flight-row";

            const columns = [
                flight.time,
                flight.destination,
                flight.number,
                flight.gate,
                flight.status
            ];

            columns.forEach(value => {

                const element =
                    document.createElement("span");

                element.textContent = value;

                row.appendChild(element);
            });

            this.flightsElement.appendChild(row);
        });
    }

    // =====================================
    // CERRAR PANEL
    // =====================================

    close(notify = true) {

        if (!this.isOpen()) {

            return;
        }

        this.overlay.classList.add("hidden");

        if (notify) {

            this.onClose();
        }
    }

    // =====================================
    // ESTADO DEL PANEL
    // =====================================

    isOpen() {

        return !this.overlay.classList.contains(
            "hidden"
        );
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.close(false);

        this.closeButton.removeEventListener(
            "click",
            this.handleCloseClick
        );

        this.confirmButton.removeEventListener(
            "click",
            this.handleConfirmClick
        );
    }
}