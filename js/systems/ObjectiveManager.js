class ObjectiveManager {

    // =====================================
    // OBJETIVOS POR CAPÍTULO
    // =====================================

    static CHAPTER_OBJECTIVES = {
        1: [
            {
                id: "learningAgreement",
                text: "Completa el Learning Agreement"
            },
            {
                id: "packingSuitcase",
                text: "Prepara la maleta"
            },
            {
                id: "airportCheckIn",
                text: "Factura tu equipaje en los mostradores del aeropuerto."
            },
            {
                id: "airportSecurity",
                text: "Supera el control de seguridad"
            },
            {
                id: "boardingGate",
                text: "Encuentra la puerta de embarque"
            },
            {
                id: "chapterCompleted",
                text: "Explora Salerno"
            }
        ],

        2: [
            {
                id: "prepareForClass",
                text: "Prepárate para tu primer día de universidad"
            },
            {
                id: "findUniversity",
                text: "Averigua cómo llegar a la universidad"
            },
            {
                id: "takeUniversityBus",
                text: "Encuentra el autobús hacia la universidad"
            },
            {
                id: "findPhysicsClass",
                text: "Encuentra el aula de Física"
            },
            {
                id: "attendPhysicsClass",
                text: "Asiste a tu primera clase"
            },
            {
                id: "meetFriends",
                text: "Reúnete con Deva y conoce a Pablo"
            },
            {
                id: "firstPlan",
                text: "Reúnete con tus amigos para tomar algo"
            },
            {
                id: "chapter2Completed",
                text: "Disfruta de tu Erasmus"
            }
        ],

        3: [
            {
                id: "meetMiguel",
                text: "Reúnete con tus amigos en Salerno"
            },
            {
                id: "chooseTrip",
                text: "Elige tu próximo destino"
            },
            {
                id: "completeTrip",
                text: "Disfruta de tu viaje"
            },
            {
                id: "decideNextPlan",
                text: "Decide qué hacer a continuación"
            },
            {
                id: "spendTimeWithMiguel",
                text: "Reúnete con Miguel"
            },
            {
                id: "chapter3Completed",
                text: "Sigue disfrutando de tu Erasmus"
            }
        ],

        4: [
            {
                id: "finishUniversityTasks",
                text: "Resuelve tus últimos asuntos en la universidad"
            },
            {
                id: "sayGoodbyeToFriends",
                text: "Despídete de tus amigos"
            },
            {
                id: "packReturnSuitcase",
                text: "Prepara tu maleta para volver a Asturias"
            },
            {
                id: "meetMiguelForAirport",
                text: "Reúnete con Miguel para ir al aeropuerto"
            },
            {
                id: "resolveWalletIncident",
                text: "Resuelve el imprevisto de la cartera"
            },
            {
                id: "returnToAsturias",
                text: "Despídete de Miguel y coge tu vuelo"
            },
            {
                id: "chapter4Completed",
                text: "Disfruta de la Navidad en casa"
            }
        ]
    };

    // =====================================
    // CONSULTAR OBJETIVOS
    // =====================================

    static getObjectives(chapter) {
        return this.CHAPTER_OBJECTIVES[chapter] ?? [];
    }

    static getFirst(chapter) {
        return this.getObjectives(chapter)[0]?.id ?? null;
    }

    // =====================================
    // OBJETIVO ACTUAL
    // =====================================

    static getCurrent() {
        const saveData = SaveManager.load();

        return saveData?.objective ?? null;
    }

    static getCurrentText() {
        const saveData = SaveManager.load();

        if (!saveData) {
            return "";
        }

        // Objetivos específicos de la Costa Amalfitana.
        if (
            saveData.chapter === 3 &&
            saveData.objective === "completeTrip" &&
            saveData.scene === "AmalfiScene"
        ) {
            const tripObjective = this.getAmalfiObjective(saveData);

            if (tripObjective) {
                return tripObjective;
            }
        }

        // Objetivos específicos de los Dolomitas.
        if (
            saveData.chapter === 3 &&
            saveData.objective === "completeTrip" &&
            saveData.scene === "DolomitesScene"
        ) {

            const tripObjective =
                this.getDolomitesObjective(saveData);

            if (tripObjective) {

                return tripObjective;
            }
        }

        // =====================================
        // OBJETIVOS ESPECÍFICOS DEL CAPÍTULO 4
        // =====================================

        if (saveData.chapter === 4) {

            const decisions =
                saveData.decisions ?? {};

            // Acompañamiento hasta la parada.
            if (
                saveData.objective === "meetMiguelForAirport" &&
                decisions.chapter4_escort_started &&
                !decisions.chapter4_escort_completed
            ) {

                return "Acompaña a Miguel hasta la parada de autobús";
            }

            // Pérdida de la cartera.
            if (
                saveData.objective === "resolveWalletIncident"
            ) {

                if (!decisions.chapter4_wallet_lost) {

                    return "Dirígete a los mostradores de facturación";
                }

                return "Resuelve el imprevisto de la cartera";
            }

            // =====================================
            // REGRESO A ASTURIAS
            // =====================================

            if (
                saveData.objective === "returnToAsturias"
            ) {

                // Despedirse de Miguel.
                if (
                    !decisions.chapter4_miguel_goodbye_completed
                ) {

                    return "Despídete de Miguel";
                }

                // Pasar seguridad.
                if (
                    !decisions.chapter4_return_security_completed
                ) {

                    return "Pasa el control de seguridad";
                }

                // Consultar el vuelo.
                if (
                    !decisions.chapter4_return_flight_checked
                ) {

                    return "Consulta el panel de vuelos";
                }

                // Encontrar la puerta.
                return "Encuentra tu puerta de embarque";
            }

            // =====================================
            // FINAL DEL VIDEOJUEGO
            // =====================================

            if (
                saveData.objective === "chapter4Completed"
            ) {

                if (
                    decisions.game_completed
                ) {

                    return "Erasmus completado";
                }

                // Avisar a Miguel de la llegada.
                if (
                    !decisions.chapter4_home_message_sent
                ) {

                    return "Avisa a Miguel desde el portátil";
                }

                // Abrir el regalo de Navidad.
                return "Abre el regalo de Navidad";
            }
        }

        // Objetivos generales del capítulo.
        const objectives = this.getObjectives(saveData.chapter);

        const objective = objectives.find(
            item => item.id === saveData.objective
        );

        return objective?.text ?? "";
    }

    static isCurrent(id) {
        return this.getCurrent() === id;
    }

    // =====================================
    // OBJETIVOS DE LA COSTA AMALFITANA
    // =====================================

    static getAmalfiObjective(saveData) {
        const decisions = saveData.decisions ?? {};

        const stage = decisions.chapter3_amalfi_stage;

        switch (stage) {

            case "plan":
                return "Organiza el día con tus amigos";

            case "budget":
                return "Planifica el día con tus amigos";

            case "miguel":
                return "Reúnete con Miguel en el mirador";

            case "return":
                return "Comprueba la hora del último autobús";

            case "returnChallenge": {

                const progress =
                    decisions.chapter3_amalfi_return_progress;

                const notified =
                    progress?.notified?.length ?? 0;

                const total = amalfiReturn.friends.length;

                if (notified === total) {
                    return "Reúnete con tus amigos en la parada";
                }

                return `Avisa a tus amigos (${notified}/${total})`;
            }

            case "returnResolved":
                return "Regresa a Salerno";

            default:
                return null;
        }
    }

    // =====================================
    // OBJETIVOS DE LOS DOLOMITAS
    // =====================================

    static getDolomitesObjective(saveData) {

        const decisions =
            saveData.decisions ?? {};

        const stage =
            decisions.chapter3_dolomites_stage ?? "route";

        switch (stage) {

            case "route":

                return "Consulta el panel de rutas";

            case "photos": {

                const photos = Array.isArray(
                    decisions.chapter3_dolomites_photos
                )

                    ? decisions.chapter3_dolomites_photos

                    : [];

                const completed =
                    dolomitesPhotoSpots.filter(
                        id => photos.includes(id)
                    ).length;

                const total =
                    dolomitesPhotoSpots.length;

                return `Fotografía los lugares de interés (${completed}/${total})`;
            }

            case "meeting":

                return "Reúnete con tus amigos en el refugio";

            case "postcard":

                return "Completa la postal de los Dolomitas";

            case "return":

                return "Regresa a Salerno";

            default:

                return null;
        }
    }

    // =====================================
    // COMPLETAR UNA MISIÓN
    // =====================================

    static complete(id, data = {}) {
        const saveData = SaveManager.load();

        if (!saveData) {
            return false;
        }

        // Solo completar el objetivo activo.
        if (saveData.objective !== id) {
            return false;
        }

        const objectives = this.getObjectives(saveData.chapter);

        const index = objectives.findIndex(
            objective => objective.id === id
        );

        // No avanzar si el objetivo no existe
        // o si es el último del capítulo.
        if (
            index === -1 ||
            index === objectives.length - 1
        ) {
            return false;
        }

        const nextObjective = objectives[index + 1];

        return SaveManager.save({
            ...data,
            objective: nextObjective.id
        });
    }
}