class SlidingPuzzleManager {

    constructor(config, onSave, onClose = () => {}) {

        this.config = config;

        this.onSave = onSave;

        this.onClose = onClose;

        this.size = config.size;

        this.total = this.size * this.size;

        this.state = null;

        this.pieces = new Map();

        // =====================================
        // ELEMENTOS DE LA INTERFAZ
        // =====================================

        this.element = document.getElementById(
            "sliding-puzzle"
        );

        this.board = document.getElementById(
            "sliding-puzzle-board"
        );

        this.movesElement = document.getElementById(
            "sliding-puzzle-moves"
        );

        this.feedbackElement = document.getElementById(
            "sliding-puzzle-feedback"
        );

        this.closeButton = document.getElementById(
            "sliding-puzzle-close"
        );

        this.resetButton = document.getElementById(
            "sliding-puzzle-reset"
        );

        this.continueButton = document.getElementById(
            "sliding-puzzle-continue"
        );

        this.referenceButton = document.getElementById(
            "sliding-puzzle-reference-button"
        );

        this.reference = document.getElementById(
            "sliding-puzzle-reference"
        );

        this.referenceImage = document.getElementById(
            "sliding-puzzle-reference-image"
        );

        // Preparar la referencia visual.
        this.referenceImage.src = config.image;

        this.board.style.setProperty(
            "--puzzle-size",
            this.size
        );

        // =====================================
        // EVENTOS
        // =====================================

        this.handleClose = () => {

            this.close(true);
        };

        this.handleReset = () => {

            this.reset();
        };

        this.handleReference = () => {

            this.toggleReference();
        };

        this.handleBoardClick = event => {

            const button = event.target.closest(
                "button[data-tile]"
            );

            if (
                !button ||
                button.disabled ||
                !this.isOpen()
            ) {

                return;
            }

            this.moveTile(
                Number(button.dataset.tile)
            );
        };

        this.handleKeyDown = event => {

            if (
                this.isOpen() &&
                event.key === "Escape"
            ) {

                event.preventDefault();

                this.close(true);
            }
        };

        this.closeButton.addEventListener(
            "click",
            this.handleClose
        );

        this.continueButton.addEventListener(
            "click",
            this.handleClose
        );

        this.resetButton.addEventListener(
            "click",
            this.handleReset
        );

        this.referenceButton.addEventListener(
            "click",
            this.handleReference
        );

        this.board.addEventListener(
            "click",
            this.handleBoardClick
        );

        window.addEventListener(
            "keydown",
            this.handleKeyDown
        );
    }

    // =====================================
    // TABLERO RESUELTO
    // =====================================

    createSolvedBoard() {

        return Array.from(

            { length: this.total },

            (_, index) =>

                (index + 1) % this.total
        );
    }

    // =====================================
    // COMPROBAR CASILLAS ADYACENTES
    // =====================================

    areAdjacent(first, second) {

        const firstRow =
            Math.floor(first / this.size);

        const firstColumn =
            first % this.size;

        const secondRow =
            Math.floor(second / this.size);

        const secondColumn =
            second % this.size;

        return (

            Math.abs(firstRow - secondRow) +

            Math.abs(firstColumn - secondColumn)

        ) === 1;
    }

    // =====================================
    // MEZCLAR PIEZAS
    // =====================================

    shuffle() {

        let tiles;

        do {

            // Partir siempre del tablero resuelto.
            tiles = this.createSolvedBoard();

            let empty = tiles.indexOf(0);

            let previousEmpty = -1;

            for (
                let i = 0;
                i < this.config.shuffleMoves;
                i++
            ) {

                // Obtener los movimientos legales.
                const candidates = tiles

                    .map((_, index) => index)

                    .filter(index =>

                        this.areAdjacent(index, empty) &&

                        index !== previousEmpty
                    );

                // Seleccionar un movimiento aleatorio.
                const next = candidates[

                    Math.floor(
                        Math.random() *
                        candidates.length
                    )
                ];

                // Intercambiar la pieza y el hueco.
                [
                    tiles[empty],
                    tiles[next]
                ] = [
                    tiles[next],
                    tiles[empty]
                ];

                previousEmpty = empty;

                empty = next;
            }

        } while (this.isSolved(tiles));

        return tiles;
    }

    // =====================================
    // CREAR ESTADO INICIAL
    // =====================================

    createState() {

        const tiles = this.shuffle();

        return {

            initialTiles: [...tiles],

            tiles: [...tiles],

            moves: 0
        };
    }

    // =====================================
    // VALIDAR TABLERO
    // =====================================

    isValidBoard(tiles) {

        if (
            !Array.isArray(tiles) ||

            tiles.length !== this.total ||

            new Set(tiles).size !== this.total ||

            !tiles.every(tile =>

                Number.isInteger(tile) &&

                tile >= 0 &&

                tile < this.total
            )
        ) {

            return false;
        }

        // Comprobar que la distribución
        // tiene solución.
        const values = tiles.filter(
            tile => tile !== 0
        );

        let inversions = 0;

        for (let i = 0; i < values.length; i++) {

            for (
                let j = i + 1;
                j < values.length;
                j++
            ) {

                if (values[i] > values[j]) {

                    inversions++;
                }
            }
        }

        // Tableros de tamaño impar.
        if (this.size % 2 === 1) {

            return inversions % 2 === 0;
        }

        // Tableros de tamaño par.
        const emptyRowFromBottom =

            this.size -

            Math.floor(
                tiles.indexOf(0) / this.size
            );

        return (

            inversions + emptyRowFromBottom

        ) % 2 === 1;
    }

    // =====================================
    // VALIDAR ESTADO GUARDADO
    // =====================================

    isValidState(state) {

        return (

            Boolean(state) &&

            this.isValidBoard(state.initialTiles) &&

            !this.isSolved(state.initialTiles) &&

            this.isValidBoard(state.tiles) &&

            Number.isInteger(state.moves) &&

            state.moves >= 0
        );
    }

    // =====================================
    // COMPROBAR PUZZLE RESUELTO
    // =====================================

    isSolved(tiles) {

        return tiles.every(

            (tile, index) =>

                tile === (index + 1) % this.total
        );
    }

    // =====================================
    // ABRIR MINIJUEGO
    // =====================================

    open(savedState = null) {

        if (this.isOpen()) {

            return true;
        }

        let state = savedState;

        // Crear y guardar el tablero inicial
        // si todavía no existe.
        if (!this.isValidState(state)) {

            state = this.createState();

            if (!this.onSave(state)) {

                return false;
            }
        }

        this.state = {

            initialTiles: [...state.initialTiles],

            tiles: [...state.tiles],

            moves: state.moves
        };

        this.createPieces();

        this.reference.classList.add("hidden");

        this.referenceButton.textContent =
            "Ver referencia";

        this.referenceButton.setAttribute(
            "aria-expanded",
            "false"
        );

        this.render();

        this.element.classList.remove("hidden");

        this.closeButton.focus();

        return true;
    }

    // =====================================
    // CREAR PIEZAS DEL PUZZLE
    // =====================================

    createPieces() {

        this.board.replaceChildren();

        this.pieces.clear();

        for (
            let tile = 0;
            tile < this.total;
            tile++
        ) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "sliding-puzzle-piece";

            button.dataset.tile = tile;

            // El cero representa el hueco.
            // Su imagen corresponde al último fragmento.
            const imageIndex = tile === 0

                ? this.total - 1

                : tile - 1;

            const row =
                Math.floor(imageIndex / this.size);

            const column =
                imageIndex % this.size;

            const percentageX =

                column / (this.size - 1) * 100;

            const percentageY =

                row / (this.size - 1) * 100;

            button.style.backgroundImage =

                `url("${this.config.image}")`;

            button.style.backgroundPosition =

                `${percentageX}% ${percentageY}%`;

            button.setAttribute(

                "aria-label",

                tile === 0

                    ? "Último fragmento"

                    : `Pieza ${tile}`
            );

            this.pieces.set(tile, button);

            this.board.appendChild(button);
        }
    }

    // =====================================
    // ACTUALIZAR TABLERO
    // =====================================

    render() {

        if (!this.state) {

            return;
        }

        const { tiles, moves } = this.state;

        const empty = tiles.indexOf(0);

        const solved = this.isSolved(tiles);

        tiles.forEach((tile, position) => {

            const button = this.pieces.get(tile);

            const row =
                Math.floor(position / this.size);

            const column =
                position % this.size;

            // Desplazar la pieza a su casilla.
            button.style.transform =

                `translate(${column * 100}%, ${row * 100}%)`;

            // Mostrar el último fragmento
            // únicamente al resolver el puzzle.
            button.classList.toggle(

                "hidden",

                tile === 0 && !solved
            );

            // Solo se pueden mover piezas
            // adyacentes al espacio vacío.
            button.disabled =

                solved ||

                tile === 0 ||

                !this.areAdjacent(position, empty);
        });

        this.movesElement.textContent =
            moves;

        this.board.classList.toggle(
            "solved",
            solved
        );

        this.resetButton.disabled = solved;

        this.continueButton.classList.toggle(

            "hidden",

            !solved
        );

        this.setFeedback(

            solved

                ? `¡Postal completada! Recompensa: +${this.config.reward} de salud mental (máximo 100).`

                : ""
        );
    }

    // =====================================
    // DESPLAZAR UNA PIEZA
    // =====================================

    moveTile(tile) {

        if (
            !this.isOpen() ||
            !this.state ||
            tile === 0 ||
            this.isSolved(this.state.tiles)
        ) {

            return false;
        }

        const tiles = [...this.state.tiles];

        const position = tiles.indexOf(tile);

        const empty = tiles.indexOf(0);

        if (
            position === -1 ||
            !this.areAdjacent(position, empty)
        ) {

            return false;
        }

        // Intercambiar la pieza con el hueco.
        [
            tiles[position],
            tiles[empty]
        ] = [
            tiles[empty],
            tiles[position]
        ];

        const nextState = {

            initialTiles: [
                ...this.state.initialTiles
            ],

            tiles,

            moves: this.state.moves + 1
        };

        // Guardar primero el movimiento.
        if (!this.onSave(nextState)) {

            this.setFeedback(

                "No se pudo guardar el movimiento.",

                "error"
            );

            return false;
        }

        this.state = nextState;

        this.render();

        // Notificar únicamente movimientos guardados.
        if (this.isSolved(tiles)) {

            AudioManager.instance?.playPuzzleComplete();

            this.continueButton.focus();

        } else {

            AudioManager.instance?.playClick();
        }

        return true;
    }

    // =====================================
    // REINICIAR PUZZLE
    // =====================================

    reset() {

        if (
            !this.isOpen() ||
            !this.state ||
            this.isSolved(this.state.tiles)
        ) {

            return false;
        }

        if (
            this.state.moves > 0 &&
            !window.confirm(
                "¿Quieres reiniciar el puzzle?"
            )
        ) {

            return false;
        }

        const state = {

            initialTiles: [
                ...this.state.initialTiles
            ],

            tiles: [
                ...this.state.initialTiles
            ],

            moves: 0
        };

        if (!this.onSave(state)) {

            this.setFeedback(

                "No se pudo reiniciar el puzzle.",

                "error"
            );

            return false;
        }

        this.state = state;

        this.render();

        return true;
    }

    // =====================================
    // MOSTRAR REFERENCIA
    // =====================================

    toggleReference() {

        const hidden =
            this.reference.classList.toggle(
                "hidden"
            );

        this.referenceButton.textContent = hidden

            ? "Ver referencia"

            : "Ocultar referencia";

        this.referenceButton.setAttribute(

            "aria-expanded",

            String(!hidden)
        );
    }

    // =====================================
    // MOSTRAR MENSAJES
    // =====================================

    setFeedback(message, type = "") {

        this.feedbackElement.textContent =
            message;

        this.feedbackElement.classList.toggle(

            "error",

            type === "error"
        );
    }

    // =====================================
    // ESTADO DEL MINIJUEGO
    // =====================================

    isOpen() {

        return !this.element.classList.contains(
            "hidden"
        );
    }

    close(notify = false) {

        const wasOpen = this.isOpen();

        this.element.classList.add("hidden");

        if (
            this.element.contains(
                document.activeElement
            )
        ) {

            document.activeElement.blur();
        }

        // Avisar al controlador únicamente cuando
        // el jugador cierra el minijuego.
        if (notify && wasOpen) {

            this.onClose();
        }
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.closeButton.removeEventListener(
            "click",
            this.handleClose
        );

        this.continueButton.removeEventListener(
            "click",
            this.handleClose
        );

        this.resetButton.removeEventListener(
            "click",
            this.handleReset
        );

        this.referenceButton.removeEventListener(
            "click",
            this.handleReference
        );

        this.board.removeEventListener(
            "click",
            this.handleBoardClick
        );

        window.removeEventListener(
            "keydown",
            this.handleKeyDown
        );

        this.close();

        this.board.replaceChildren();

        this.pieces.clear();
    }
}