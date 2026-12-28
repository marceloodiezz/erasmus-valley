class ChapterCompleteManager {

    constructor({ onMenu, onStartNext } = {}) {

        this.onMenu = onMenu;
        this.onStartNext = onStartNext;

        // =====================================
        // PANTALLA DE CAPÍTULO COMPLETADO
        // =====================================

        this.element = document.getElementById(
            "chapter-complete"
        );

        this.headingElement = document.getElementById(
            "chapter-complete-heading"
        );

        this.titleElement = document.getElementById(
            "chapter-complete-title"
        );

        this.descriptionElement = document.getElementById(
            "chapter-complete-description"
        );

        this.healthLabelElement = document.getElementById(
            "chapter-complete-health-label"
        );

        this.healthValueElement = document.getElementById(
            "chapter-complete-health-value"
        );

        this.healthFillElement = document.getElementById(
            "chapter-complete-health-fill"
        );

        this.menuButton = document.getElementById(
            "chapter-complete-menu"
        );

        this.nextButton = document.getElementById(
            "chapter-complete-next"
        );

        // =====================================
        // PRESENTACIÓN DEL PRÓXIMO CAPÍTULO
        // =====================================

        this.previewElement = document.getElementById(
            "chapter-next-preview"
        );

        this.nextHeadingElement = document.getElementById(
            "chapter-next-heading"
        );

        this.nextTitleElement = document.getElementById(
            "chapter-next-title"
        );

        this.nextDescriptionElement = document.getElementById(
            "chapter-next-description"
        );

        this.nextBackButton = document.getElementById(
            "chapter-next-back"
        );

        this.nextStartButton = document.getElementById(
            "chapter-next-start"
        );

        this.nextComingElement = document.getElementById(
            "chapter-next-coming"
        );

        // =====================================
        // ESTADO
        // =====================================

        this.opened = false;
        this.previewOpened = false;

        this.nextChapterData = null;

        // =====================================
        // EVENTOS
        // =====================================

        this.handleMenuClick = () => {
            this.goToMenu();
        };

        this.handleNextClick = () => {
            this.showNextChapter();
        };

        this.handleNextBackClick = () => {
            this.showCompletion();
        };

        this.menuButton.addEventListener(
            "click",
            this.handleMenuClick
        );

        this.nextButton.addEventListener(
            "click",
            this.handleNextClick
        );

        this.nextBackButton.addEventListener(
            "click",
            this.handleNextBackClick
        );

        this.handleNextStartClick = () => {
            this.startNextChapter();
        };

        this.nextStartButton.addEventListener(
            "click",
            this.handleNextStartClick
        );
    }

    // =====================================
    // ABRIR CAPÍTULO COMPLETADO
    // =====================================

    open(data, mentalHealth = 100, nextChapterData = null) {

        if (this.isOpen()) {
            return;
        }

        this.nextChapterData = nextChapterData;

        // Títulos.
        this.headingElement.textContent =
            data.heading;

        this.titleElement.textContent =
            data.title;

        this.descriptionElement.textContent =
            data.description;

        this.healthLabelElement.textContent =
            data.healthLabel ?? "Salud mental restante";

        // =====================================
        // SALUD MENTAL FINAL
        // =====================================

        const health = Number(mentalHealth);

        const finalHealth = Number.isFinite(health)
            ? Math.max(0, Math.min(100, health))
            : 100;

        this.healthValueElement.textContent =
            `${finalHealth} / 100`;

        this.healthFillElement.style.width =
            `${finalHealth}%`;

        // Botón del menú.
        this.menuButton.textContent =
            data.button ?? "Volver al menú";

        // Mostrar u ocultar el acceso al próximo capítulo.
        this.nextButton.classList.toggle(
            "hidden",
            !this.nextChapterData
        );

        // Mostrar la pantalla principal.
        this.opened = true;
        this.previewOpened = false;

        this.previewElement.classList.add("hidden");
        this.element.classList.remove("hidden");
    }

    // =====================================
    // MOSTRAR PRÓXIMO CAPÍTULO
    // =====================================

    showNextChapter() {

        if (!this.opened || !this.nextChapterData) {
            return;
        }

        const data = this.nextChapterData;

        this.nextHeadingElement.textContent =
            `CAPÍTULO ${data.chapter}`;

        this.nextTitleElement.textContent =
            data.title;

        this.nextDescriptionElement.textContent =
            data.message;

        const available =
            data.available === true &&
            typeof this.onStartNext === "function";

        this.nextStartButton.classList.toggle(
            "hidden",
            !available
        );

        this.nextComingElement.classList.toggle(
            "hidden",
            available
        );

        // Ocultar resultados.
        this.element.classList.add("hidden");

        // Mostrar presentación del capítulo 2.
        this.previewElement.classList.remove("hidden");

        this.opened = false;
        this.previewOpened = true;
    }

    // =====================================
    // VOLVER A CAPÍTULO COMPLETADO
    // =====================================

    showCompletion() {

        if (!this.previewOpened) {
            return;
        }

        this.previewElement.classList.add("hidden");
        this.element.classList.remove("hidden");

        this.previewOpened = false;
        this.opened = true;
    }

    // =====================================
    // VOLVER AL MENÚ
    // =====================================

    goToMenu() {

        if (!this.isOpen()) {
            return;
        }

        this.close();
        this.onMenu?.();
    }

    // =====================================
    // COMENZAR SIGUIENTE CAPÍTULO
    // =====================================

    startNextChapter() {
        if (
            !this.previewOpened ||
            this.nextChapterData?.available !== true
        ) {
            return;
        }

        if (this.onStartNext?.(this.nextChapterData) === true) {
            this.close();
        }
    }

    // =====================================
    // CERRAR PANTALLAS
    // =====================================

    close() {

        this.opened = false;
        this.previewOpened = false;

        this.element.classList.add("hidden");
        this.previewElement.classList.add("hidden");
    }

    // =====================================
    // ESTADO
    // =====================================

    isOpen() {
        return this.opened || this.previewOpened;
    }

    // =====================================
    // LIMPIEZA
    // =====================================

    destroy() {

        this.menuButton.removeEventListener(
            "click",
            this.handleMenuClick
        );

        this.nextButton.removeEventListener(
            "click",
            this.handleNextClick
        );

        this.nextBackButton.removeEventListener(
            "click",
            this.handleNextBackClick
        );

        this.nextStartButton.removeEventListener(
            "click",
            this.handleNextStartClick
        );

        this.close();
    }
}