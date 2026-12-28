class TripManager {

    // =====================================
    // CONSULTAR DESTINOS
    // =====================================

    static getDestinations() {
        return tripDestinations;
    }

    static getDestination(id) {
        return this.getDestinations().find(
            destination => destination.id === id
        ) ?? null;
    }

    // =====================================
    // VIAJES COMPLETADOS
    // =====================================

    static getCompleted() {
        const decisions = SaveManager.load()?.decisions ?? {};

        const completed = decisions.chapter3_completed_trips;

        return Array.isArray(completed)
            ? [...completed]
            : [];
    }

    static isCompleted(id) {
        return this.getCompleted().includes(id);
    }

    // =====================================
    // DESTINOS DISPONIBLES
    // =====================================

    static getAvailable() {
        return this.getDestinations().filter(
            destination =>
                destination.available === true &&
                !this.isCompleted(destination.id)
        );
    }

    static hasAvailableTrips() {
        return this.getAvailable().length > 0;
    }

    // =====================================
    // DESTINO SELECCIONADO
    // =====================================

    static getSelected() {
        const decisions = SaveManager.load()?.decisions ?? {};

        return this.getDestination(
            decisions.chapter3_selected_trip
        );
    }

    // =====================================
    // SELECCIONAR DESTINO
    // =====================================

    static select(id) {
        const saveData = SaveManager.load();

        if (
            saveData?.chapter !== 3 ||
            !ObjectiveManager.isCurrent("chooseTrip")
        ) {
            return false;
        }

        // Comprobar que el destino está disponible.
        const destination = this.getAvailable().find(
            item => item.id === id
        );

        if (!destination) {
            return false;
        }

        // Guardar el destino y completar el objetivo.
        const selected = ObjectiveManager.complete(
            "chooseTrip",
            {
                decisions: {
                    chapter3_selected_trip: id
                }
            }
        );

        if (selected) {
            HUDManager.refresh();
        }

        return selected;
    }

    // =====================================
    // COMENZAR VIAJE
    // =====================================

    static travel(scene) {
        if (!ObjectiveManager.isCurrent("completeTrip")) {
            return false;
        }

        const destination = this.getSelected();

        if (
            !destination ||
            !destination.available ||
            this.isCompleted(destination.id) ||
            !destination.startPosition
        ) {
            return false;
        }

        // Comprobar que existe la escena del destino.
        if (
            !SceneRegistry.getSceneKeys().includes(
                destination.sceneKey
            )
        ) {
            return false;
        }

        // Realizar la transición.
        scene.game.events.emit(
            "travel-to-scene",
            destination.sceneKey,
            destination.startPosition
        );

        return true;
    }
}