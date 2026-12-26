class AirportBoardManager {

    constructor(callbacks = {}) {
        this.onClose = callbacks.onClose ?? (() => {});

        this.overlay = document.getElementById("airport-board-game");
        this.closeButton = document.getElementById("board-close");
        this.confirmButton = document.getElementById("board-confirm");
        this.flightsElement = document.getElementById("board-flights");

        this.handleCloseClick = () => this.close(true);
        this.handleConfirmClick = () => this.close(true);

        this.closeButton.addEventListener("click", this.handleCloseClick);
        this.confirmButton.addEventListener("click", this.handleConfirmClick);
    }

    open() {
        this.renderFlights();
        this.overlay.classList.remove("hidden");
    }

    close(notify = true) {
        if (!this.isOpen()) {
            return;
        }

        this.overlay.classList.add("hidden");

        if (notify) {
            this.onClose();
        }
    }

    isOpen() {
        return !this.overlay.classList.contains("hidden");
    }

    renderFlights() {
        this.flightsElement.replaceChildren();

        airportBoardingData.flights.forEach((flight) => {
            const row = document.createElement("div");
            row.className = "board-row board-flight-row";

            row.innerHTML = `
                <span>${flight.time}</span>
                <span>${flight.destination}</span>
                <span>${flight.number}</span>
                <span>${flight.gate}</span>
                <span>${flight.status}</span>
            `;

            this.flightsElement.appendChild(row);
        });
    }

    destroy() {
        this.close(false);

        this.closeButton.removeEventListener("click", this.handleCloseClick);
        this.confirmButton.removeEventListener("click", this.handleConfirmClick);
    }
}