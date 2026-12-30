class Player {

    static preload(scene) {

        const sprites = {
            down: "Amanda_walk_Forward_64x64.png",
            up: "Amanda_walk_Up_64x64.png",
            left: "Amanda_walk_Left_64x64.png",
            right: "Amanda_walk_Right_64x64.png"
        };

        // Variantes del personaje.
        const variants = [
            {
                prefix: "amy",
                path: "assets/sprites/"
            }
        ];

        // La variante con maleta solo se necesita
        // durante el capítulo 4.
        if (SaveManager.load()?.chapter === 4) {
            variants.push({
                prefix: "amy-luggage",
                path: "assets/sprites/luggage/"
            });
        }

        for (const variant of variants) {

            for (
                const [direction, filename]
                of Object.entries(sprites)
            ) {

                const key =
                    `${variant.prefix}-${direction}`;

                if (scene.textures.exists(key)) {
                    continue;
                }

                scene.load.spritesheet(
                    key,

                    variant.path + filename,

                    {
                        frameWidth: 64,

                        frameHeight: 64
                    }
                );
            }
        }
    }

    constructor(scene, x, y) {
        this.scene = scene;
        this.speed = 175;
        this.facing = "down";
        this.wasMoving = false;
        this.touchDirection = { x: 0, y: 0 };

        this.texturePrefix = "amy";

        // Crear el personaje.
        this.sprite = scene.physics.add.sprite(x, y, `${this.texturePrefix}-down`, 0);
        this.sprite.setScale(1.45);

        this.sprite.setDepth(10);
        this.sprite.setCollideWorldBounds(true);

        // Colisión alrededor de los pies.
        this.sprite.body.setSize(18, 12);
        this.sprite.body.setOffset(23, 49);

        // Crear las animaciones.
        this.createAnimations();

        // Controles WASD mediante Phaser.
        this.keys = scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });

        // Estado de las flechas.
        this.arrows = {
            up: false,
            down: false,
            left: false,
            right: false
        };

        const arrowKeys = {
            ArrowUp: "up",
            ArrowDown: "down",
            ArrowLeft: "left",
            ArrowRight: "right"
        };

        this.handleKeyDown = (event) => {
            const direction = arrowKeys[event.code];

            if (direction) {
                this.arrows[direction] = true;
                event.preventDefault();
            }
        };

        this.handleKeyUp = (event) => {
            const direction = arrowKeys[event.code];

            if (direction) {
                this.arrows[direction] = false;
                event.preventDefault();
            }
        };

        this.resetMovement = () => {
            for (const direction in this.arrows) {
                this.arrows[direction] = false;
            }

            this.setTouchDirection(0, 0);

            this.sprite.setVelocity(0, 0);
            this.sprite.anims.stop();
            this.wasMoving = false;
            this.sprite.setTexture(`${this.texturePrefix}-${this.facing}`, 0);
        };

        window.addEventListener("keydown", this.handleKeyDown, true);
        window.addEventListener("keyup", this.handleKeyUp, true);
        window.addEventListener("blur", this.resetMovement);

        scene.events.once("shutdown", () => {
            window.removeEventListener("keydown", this.handleKeyDown, true);
            window.removeEventListener("keyup", this.handleKeyUp, true);
            window.removeEventListener("blur", this.resetMovement);
        });

        // Recuperar el estado de la maleta al cargar
        // una partida o cambiar de escenario.
        const saveData = SaveManager.load();

        if (
            saveData?.chapter === 4 &&
            saveData.decisions.chapter4_carrying_luggage
        ) {
            this.setLuggage(true);
        }
    }

    createAnimations() {
        const directions = [
            "down",
            "up",
            "left",
            "right"
        ];

        for (const direction of directions) {
            const animationKey =
                `${this.texturePrefix}-walk-${direction}`;

            if (this.scene.anims.exists(animationKey)) {
                continue;
            }

            this.scene.anims.create({
                key: animationKey,
                frames: this.scene.anims.generateFrameNumbers(
                    `${this.texturePrefix}-${direction}`,
                    {
                        start: 0,
                        end: 3
                    }
                ),
                frameRate: 12,
                repeat: -1
            });
        }
    }

    // =====================================
    // CAMBIAR VARIANTE DEL PERSONAJE
    // =====================================

    setLuggage(active) {

        const prefix = active
            ? "amy-luggage"
            : "amy";

        const directions = [
            "down",
            "up",
            "left",
            "right"
        ];

        // Comprobar que todas las texturas existen.
        const available = directions.every(
            direction =>
                this.scene.textures.exists(
                    `${prefix}-${direction}`
                )
        );

        if (!available) {
            console.warn(
                "No están disponibles todas las texturas de:",
                prefix
            );

            return false;
        }

        this.sprite.anims.stop();

        this.texturePrefix = prefix;

        this.createAnimations();

        this.resetMovement();

        return true;
    }

    setTouchDirection(x, y) {
        this.touchDirection.x = x;
        this.touchDirection.y = y;
    }

    update() {
        let x = 0;
        let y = 0;

        // Movimiento horizontal.
        if (this.arrows.left || this.keys.left.isDown) {
            x = -1;
        } else if (this.arrows.right || this.keys.right.isDown) {
            x = 1;
        }

        // Movimiento vertical.
        if (this.arrows.up || this.keys.up.isDown) {
            y = -1;
        } else if (this.arrows.down || this.keys.down.isDown) {
            y = 1;
        }

        // El joystick tiene prioridad cuando está en uso.
        if (this.touchDirection.x !== 0 || this.touchDirection.y !== 0) {
            x = this.touchDirection.x;
            y = this.touchDirection.y;
        }

        const direction = new Phaser.Math.Vector2(x, y);
        const isMoving = direction.lengthSq() > 0;

        if (isMoving) {
            direction.normalize().scale(this.speed);

            // Actualizar orientación.
            if (Math.abs(x) > Math.abs(y)) {
                this.facing = x < 0 ? "left" : "right";
            } else {
                this.facing = y < 0 ? "up" : "down";
            }

            // Reproducir la animación sin reiniciarla continuamente.
            this.sprite.anims.play(
                `${this.texturePrefix}-walk-${this.facing}`,
                true
            );

        } else if (this.wasMoving) {
            // Cambiar a reposo solo cuando Amy deja de caminar.
            this.sprite.anims.stop();
            this.sprite.setTexture(`${this.texturePrefix}-${this.facing}`, 0);
        }

        this.sprite.setVelocity(direction.x, direction.y);

        this.wasMoving = isMoving;
    }

}