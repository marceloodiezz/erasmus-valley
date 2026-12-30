class DolomitesController {

    constructor(scene) {

        this.scene = scene;

        this.meetingStarted = false;

        this.meetingReady = false;

        this.postcard = new SlidingPuzzleManager(

            dolomitesPostcard,

            state => this.savePostcardState(state),

            () => this.handlePostcardClose()
        );
    }

    // =====================================
    // ESTADO DEL VIAJE
    // =====================================

    getDecisions() {

        return SaveManager.load()?.decisions ?? {};
    }

    getStage() {

        return this.getDecisions()
            .chapter3_dolomites_stage ?? "route";
    }

    getPhotos() {

        const photos =
            this.getDecisions().chapter3_dolomites_photos;

        return Array.isArray(photos)
            ? photos
            : [];
    }

    isTripActive() {

        const saveData = SaveManager.load();

        return (

            saveData?.chapter === 3 &&

            saveData.scene === "DolomitesScene" &&

            saveData.objective === "completeTrip" &&

            saveData.decisions?.chapter3_selected_trip
                === "dolomites"
        );
    }

    // =====================================
    // INTRODUCCIÓN DEL VIAJE
    // =====================================

    showIntroduction() {

        if (
            !this.isTripActive() ||
            this.scene.dialog.isOpen()
        ) {

            return;
        }

        const decisions = this.getDecisions();

        // No repetir la introducción.
        if (
            decisions.chapter3_dolomites_intro_seen
        ) {

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(

            dolomitesIntro,

            () => {

                const saved = this.scene.saveProgress({

                    chapter3_dolomites_intro_seen: true,

                    chapter3_dolomites_stage: "route"
                });

                if (!saved) {

                    alert(
                        "No se pudo guardar la llegada a los Dolomitas."
                    );

                    return;
                }

                HUDManager.refresh();
            }
        );
    }

    // =====================================
    // CONSULTAR PANEL DE RUTAS
    // =====================================

    interactWithRouteBoard() {

        if (!this.isTripActive()) {

            return;
        }

        // La ruta ya ha sido consultada.
        if (this.getStage() !== "route") {

            this.scene.dialog.open(
                dolomitesRouteReminder
            );

            return;
        }

        this.scene.player.resetMovement();

        this.scene.dialog.open(

            dolomitesRouteDialogue,

            () => {

                this.completeRoute();
            }
        );
    }

    // =====================================
    // COMPLETAR CONSULTA DE LA RUTA
    // =====================================

    completeRoute() {

        if (
            !this.isTripActive() ||
            this.getStage() !== "route"
        ) {

            return false;
        }

        const saved = this.scene.saveProgress({

            chapter3_dolomites_route_seen: true,

            chapter3_dolomites_stage: "photos",

            chapter3_dolomites_photos:
                this.getPhotos()
        });

        if (!saved) {

            alert(
                "No se pudo guardar la planificación de la ruta."
            );

            return false;
        }

        this.refreshPhotoInteractions();

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // HABLAR CON LOS AMIGOS
    // =====================================

    interactWithFriend(interaction) {

        const friend =
            this.scene[interaction.id];

        friend?.facePlayer(
            this.scene.player
        );

        // Durante la reunión.
        if (this.getStage() === "meeting") {

            if (this.meetingReady) {

                this.showMeetingDialogue();

                return;
            }

            this.scene.dialog.open({

                speaker: interaction.name,

                text: "¡Nos vemos en el refugio!"
            });

            return;
        }

        // Preparar la postal.
        if (this.getStage() === "postcard") {

            this.openPostcard();

            return;
        }

        // Regresar a Salerno.
        if (this.getStage() === "return") {

            this.showReturnDialogue();

            return;
        }

        // Conversaciones habituales.
        this.scene.dialog.open(interaction);
    }

    // =====================================
    // INTERACTUAR CON LUGARES DE INTERÉS
    // =====================================

    interactWithPhotoSpot(interaction) {

        if (!this.isTripActive()) {
            return;
        }

        const id = interaction.id;

        const stage = this.getStage();

        // Antes debe consultar el panel.
        if (stage === "route") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Antes de empezar la ruta debería consultar el panel de información."
            });

            return;
        }

        // Evitar repetir fotografías.
        if (this.getPhotos().includes(id)) {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Ya tengo una foto de este sitio."
            });

            return;
        }

        // Solo fotografiar durante esta misión.
        if (stage !== "photos") {

            this.scene.dialog.open(interaction);

            return;
        }

        this.takePhoto(id);
    }

    // =====================================
    // REALIZAR UNA FOTOGRAFÍA
    // =====================================

    takePhoto(id) {

        if (
            !this.isTripActive() ||
            this.getStage() !== "photos" ||
            !dolomitesPhotoSpots.includes(id)
        ) {

            return false;
        }

        const photos = this.getPhotos();

        // Evitar registrar dos veces el mismo lugar.
        if (photos.includes(id)) {

            return false;
        }

        const photoDialogue =
            dolomitesPhotoDialogues[id];

        if (!photoDialogue) {

            return false;
        }

        // Crear una copia del progreso.
        const updatedPhotos = [
            ...photos,
            id
        ];

        // Comprobar si ha fotografiado
        // todos los lugares de interés.
        const completed =
            dolomitesPhotoSpots.every(
                spot => updatedPhotos.includes(spot)
            );

        // Guardar conjuntamente la fotografía
        // y la nueva etapa del viaje.
        const saved = this.scene.saveProgress({

            chapter3_dolomites_photos:
                updatedPhotos,

            chapter3_dolomites_stage:
                completed ? "meeting" : "photos"
        });

        if (!saved) {

            alert(
                "No se pudo guardar la fotografía."
            );

            return false;
        }

        // Detener el movimiento de Amanda.
        this.scene.player.resetMovement();

        // Efecto visual de cámara.
        this.scene.cameras.main.flash(
            160,
            255,
            255,
            255
        );

        // Efecto sonoro.
        AudioManager.instance?.playCameraShutter();

        // Actualizar los indicadores.
        this.refreshPhotoInteractions();

        HUDManager.refresh();

        // Preparar el diálogo de la fotografía.
        const lines = [
            ...photoDialogue.lines
        ];

        // Si ha completado la ruta, desbloquear
        // automáticamente la siguiente misión.
        if (completed) {

            lines.push(
                ...dolomitesPhotosCompleted
            );
        }

        this.scene.dialog.open({

            lines

        }, () => {

            // Cuando termine el diálogo de la
            // última fotografía, iniciar la reunión.
            if (completed) {

                this.startMeeting();
            }
        });

        return true;
    }

    // =====================================
    // ACTUALIZAR INTERACCIONES FOTOGRÁFICAS
    // =====================================

    refreshPhotoInteractions() {

        const manager =
            this.scene.interactionManager;

        if (!manager) {

            return;
        }

        const photos = this.getPhotos();

        const stage = this.getStage();

        dolomitesPhotoSpots.forEach(id => {

            const interaction =
                manager.interactions.find(
                    item => item.id === id
                );

            if (!interaction) {

                return;
            }

            // Lugar ya fotografiado.
            if (photos.includes(id)) {

                interaction.label =
                    `${interaction.name} ✓`;

                interaction.action =
                    "Examinar";

                return;
            }

            // Fotografía pendiente.
            if (stage === "photos") {

                interaction.label =
                    dolomitesPhotoDialogues[id].label;

                interaction.action =
                    "Fotografiar";

                return;
            }

            // Antes de consultar la ruta.
            interaction.label =
                interaction.name;

            interaction.action =
                "Examinar";
        });

        // Regenerar el indicador en la
        // siguiente actualización.
        manager.reset(false);
    }

    // =====================================
    // INICIAR REUNIÓN EN EL REFUGIO
    // =====================================

    startMeeting() {

        if (
            !this.isTripActive() ||
            this.getStage() !== "meeting"
        ) {

            return false;
        }

        // Evitar reiniciar los recorridos.
        if (
            this.meetingStarted ||
            this.meetingReady
        ) {

            return true;
        }

        const decisions = this.getDecisions();

        // Los personajes ya están reunidos.
        if (
            decisions.chapter3_dolomites_friends_arrived
        ) {

            this.meetingReady = true;

            return true;
        }

        // Enviar a cada personaje al refugio.
        const results = dolomitesFriends.map(friend => {

            return this.scene.npcMovement.sendTo(

                friend.id,

                dolomitesMeeting.routes[friend.id],

                dolomitesMeeting.speed
            );
        });

        if (!results.every(Boolean)) {

            console.warn(
                "No se pudieron iniciar todos los recorridos."
            );

            return false;
        }

        this.meetingStarted = true;

        return true;
    }

    // =====================================
    // COMPROBAR LLEGADA DE LOS AMIGOS
    // =====================================

    allFriendsArrived() {

        return dolomitesFriends.every(friend =>

            this.scene.npcMovement.hasArrived(
                friend.id
            )
        );
    }

    // =====================================
    // ACTUALIZAR REUNIÓN
    // =====================================

    updateMeeting(delta) {

        // Actualizar los recorridos.
        if (this.meetingStarted) {

            this.scene.npcMovement.update(delta);

            if (this.allFriendsArrived()) {

                this.registerFriendsArrival();
            }
        }

        // Comprobar si están todos reunidos.
        if (
            !this.meetingReady ||
            SceneUtils.isGameplayBlocked(this.scene)
        ) {

            return;
        }

        if (this.getStage() !== "meeting") {

            return;
        }

        // Comprobar la cercanía de Amanda.
        const position =
            this.scene.player.sprite.body.center;

        const distance = Math.hypot(

            position.x -
            dolomitesMeeting.center.x,

            position.y -
            dolomitesMeeting.center.y
        );

        // Iniciar la conversación automáticamente.
        if (
            distance <= dolomitesMeeting.arrivalDistance
        ) {

            this.showMeetingDialogue();
        }
    }

    // =====================================
    // REGISTRAR LLEGADA DE LOS AMIGOS
    // =====================================

    registerFriendsArrival() {

        this.meetingStarted = false;

        this.meetingReady = true;

        const saved = this.scene.saveProgress({

            chapter3_dolomites_friends_arrived: true
        });

        if (!saved) {

            console.warn(
                "No se pudo guardar la llegada de los amigos."
            );
        }
    }

    // =====================================
    // CONVERSACIÓN EN EL REFUGIO
    // =====================================

    showMeetingDialogue() {

        if (
            !this.isTripActive() ||
            this.getStage() !== "meeting" ||
            !this.meetingReady ||
            this.scene.dialog.isOpen()
        ) {

            return false;
        }

        this.scene.player.resetMovement();

        this.scene.interactionManager.reset(false);

        // Detener también los controles táctiles.
        this.scene.game.events.emit(
            "interaction-open"
        );

        // Orientar a los amigos hacia Amanda.
        dolomitesFriends.forEach(friend => {

            this.scene[friend.id].facePlayer(
                this.scene.player
            );
        });

        this.scene.dialog.open(

            dolomitesMeetingDialogue,

            () => {

                this.completeMeeting();
            }
        );

        return true;
    }

    // =====================================
    // COMPLETAR REUNIÓN
    // =====================================

    completeMeeting() {

        if (
            !this.isTripActive() ||
            this.getStage() !== "meeting" ||
            !this.meetingReady
        ) {

            return false;
        }

        const saved = this.scene.saveProgress({

            chapter3_dolomites_friends_arrived: true,

            chapter3_dolomites_meeting_seen: true,

            chapter3_dolomites_stage: "postcard"
        });

        if (!saved) {

            alert(
                "No se pudo guardar la reunión en el refugio."
            );

            return false;
        }

        HUDManager.refresh();

        // Abrir automáticamente el puzzle.
        this.openPostcard();

        return true;
    }

    // =====================================
    // RECUPERAR REUNIÓN GUARDADA
    // =====================================

    restoreMeeting() {

        if (!this.isTripActive()) {

            return;
        }

        const decisions = this.getDecisions();

        if (
            decisions.chapter3_dolomites_friends_arrived
        ) {

            this.meetingReady = true;
        }

        if (this.getStage() === "meeting") {

            this.startMeeting();
        }
    }

    // =====================================
    // ABRIR PUZZLE DE LA POSTAL
    // =====================================

    openPostcard() {

        if (
            !this.isTripActive() ||
            this.scene.dialog.isOpen() ||
            this.postcard.isOpen()
        ) {

            return false;
        }

        const stage = this.getStage();

        const decisions = this.getDecisions();

        // Permitir también consultar la postal
        // una vez completada.
        if (
            stage !== "postcard" &&

            !(
                stage === "return" &&
                decisions.chapter3_dolomites_postcard_completed
            )
        ) {

            return false;
        }

        this.scene.player.resetMovement();

        this.scene.interactionManager.reset(false);

        // Detener los controles táctiles.
        this.scene.game.events.emit(
            "interaction-open"
        );

        const opened = this.postcard.open(

            decisions.chapter3_dolomites_postcard_state
        );

        if (!opened) {

            alert(
                "No se pudo recuperar el puzzle de la postal."
            );
        }

        return opened;
    }

    // =====================================
    // GUARDAR PROGRESO DE LA POSTAL
    // =====================================

    savePostcardState(state) {

        const saveData = SaveManager.load();

        if (
            !saveData ||
            !this.isTripActive() ||
            this.getStage() !== "postcard" ||
            !this.postcard.isValidState(state)
        ) {

            return false;
        }

        const solved =
            this.postcard.isSolved(state.tiles);

        // Guardar el tablero y los movimientos.
        if (!solved) {

            return this.scene.saveProgress({

                chapter3_dolomites_postcard_state:
                    state,

                chapter3_dolomites_postcard_moves:
                    state.moves
            });
        }

        // Si está resuelto, completar la misión.
        return this.completePostcard(state);
    }

    // =====================================
    // COMPLETAR LA POSTAL
    // =====================================

    completePostcard(state) {

        const saveData = SaveManager.load();

        if (
            !saveData ||
            !this.isTripActive() ||
            this.getStage() !== "postcard" ||
            !this.postcard.isValidState(state) ||
            !this.postcard.isSolved(state.tiles) ||
            saveData.decisions.chapter3_dolomites_postcard_completed
        ) {

            return false;
        }

        // Recompensa de salud mental.
        const health = MentalHealthManager.clamp(

            saveData.mentalHealth +

            dolomitesPostcard.reward
        );

        // Añadir la postal al inventario.
        const inventory = [
            ...saveData.inventory
        ];

        if (
            !inventory.includes(
                dolomitesPostcard.itemId
            )
        ) {

            inventory.push(
                dolomitesPostcard.itemId
            );
        }

        // Guardar conjuntamente la recompensa,
        // el inventario y el progreso del viaje.
        const saved = SaveManager.save({

            scene: "DolomitesScene",

            player: {

                x: this.scene.player.sprite.x,

                y: this.scene.player.sprite.y
            },

            mentalHealth: health,

            inventory,

            decisions: {

                chapter3_dolomites_postcard_state:
                    state,

                chapter3_dolomites_postcard_moves:
                    state.moves,

                chapter3_dolomites_postcard_completed:
                    true,

                chapter3_dolomites_stage:
                    "return"
            }
        });

        if (!saved) {

            return false;
        }

        HUDManager.refresh();

        return true;
    }

    // =====================================
    // CIERRE DEL PUZZLE
    // =====================================

    handlePostcardClose() {

        const decisions = this.getDecisions();

        // Si todavía no ha completado el puzzle,
        // puede continuar explorando el escenario.
        if (
            this.getStage() !== "return" ||

            !decisions.chapter3_dolomites_postcard_completed
        ) {

            return;
        }

        this.showReturnDialogue();
    }

    // =====================================
    // CONVERSACIÓN DE REGRESO
    // =====================================

    showReturnDialogue() {

        const decisions = this.getDecisions();

        if (
            !this.isTripActive() ||

            this.getStage() !== "return" ||

            !decisions.chapter3_dolomites_postcard_completed ||

            this.scene.dialog.isOpen() ||

            this.postcard.isOpen()
        ) {

            return false;
        }

        this.scene.player.resetMovement();

        this.scene.interactionManager.reset(false);

        // Detener los controles táctiles.
        this.scene.game.events.emit(
            "interaction-open"
        );

        this.scene.dialog.open(

            dolomitesReturnDialogue,

            () => {

                this.finishTrip();
            }
        );

        return true;
    }

    // =====================================
    // COMPLETAR VIAJE
    // =====================================

    finishTrip() {

        const decisions = this.getDecisions();

        if (
            !this.isTripActive() ||

            this.getStage() !== "return" ||

            !decisions.chapter3_dolomites_postcard_completed ||

            TripManager.isCompleted("dolomites")
        ) {

            return false;
        }

        const completed = TripManager.finish(

            this.scene,

            "dolomites",

            {

                chapter3_dolomites_completed: true,

                chapter3_dolomites_stage: "completed"
            }
        );

        if (!completed) {

            alert(
                "No se pudo guardar la finalización del viaje."
            );

            return false;
        }

        return true;
    }

    // =====================================
    // INTERACTUAR CON EL REFUGIO
    // =====================================

    interactWithRefuge(interaction) {

        const stage = this.getStage();

        if (stage === "route") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Primero voy a consultar la ruta."
            });

            return;
        }

        if (stage === "photos") {

            this.scene.dialog.open({

                speaker: "Amanda",

                text: "Todavía me quedan sitios por visitar antes de reunirnos aquí."
            });

            return;
        }

        // Esperar a que lleguen todos.
        if (stage === "meeting") {

            if (!this.meetingReady) {

                this.scene.dialog.open({

                    speaker: "Amanda",

                    text: "Voy a esperar a que lleguen los demás."
                });

                return;
            }

            this.showMeetingDialogue();

            return;
        }

        // Preparar la postal.
        if (stage === "postcard") {

            this.openPostcard();

            return;
        }

        // Regresar a Salerno.
        if (stage === "return") {

            this.showReturnDialogue();

            return;
        }

        this.scene.dialog.open(interaction);
    }

    // =====================================
    // CONTROLADORES DE INTERACCIONES
    // =====================================

    getHandlers() {

        const friendHandlers = Object.fromEntries(

            dolomitesFriends.map(friend => [

                friend.id,

                interaction => {

                    this.interactWithFriend(interaction);
                }
            ])
        );

        const photoHandlers = Object.fromEntries(

            dolomitesPhotoSpots.map(id => [

                id,

                interaction => {

                    this.interactWithPhotoSpot(interaction);
                }
            ])
        );

        return {

            ...friendHandlers,

            ...photoHandlers,

            routeBoard: () => {

                this.interactWithRouteBoard();
            },

            refuge: interaction => {

                this.interactWithRefuge(interaction);
            }
        };
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.postcard.destroy();
    }
}