class NPC {

    static DIRECTIONS = {
        down: "Forward",
        up: "Up",
        left: "Left",
        right: "Right"
    };

    // =====================================
    // CARGA DE RECURSOS
    // =====================================

    static textureKey(name, direction) {
        return `npc-${name.toLowerCase()}-${direction}`;
    }

    static preload(scene, name, extension = "png") {

        for (const [direction, suffix] of Object.entries(this.DIRECTIONS)) {

            const key = this.textureKey(name, direction);

            // Evitar cargar texturas existentes.
            if (scene.textures.exists(key)) {
                continue;
            }

            scene.load.spritesheet(
                key,
                `assets/sprites/${name}_walk_${suffix}_64x64.${extension}`,
                {
                    frameWidth: 64,
                    frameHeight: 64
                }
            );
        }
    }

    // =====================================
    // CREACIÓN DEL PERSONAJE
    // =====================================

    constructor(scene, name, x, y, facing = "down") {
        this.scene = scene;
        this.name = name;
        this.facing = facing;

        this.sprite = scene.physics.add.sprite(
            x,
            y,
            NPC.textureKey(name, facing),
            0
        );

        // Mantener las proporciones de Amanda.
        this.sprite.setScale(1.45);
        this.sprite.setDepth(10);
        this.sprite.setCollideWorldBounds(true);

        // Evitar que Amanda empuje al NPC.
        this.sprite.setImmovable(true);
        this.sprite.setPushable(false);

        // Colisión alrededor de los pies.
        this.sprite.body.setAllowGravity(false);
        this.sprite.body.setSize(18, 12);
        this.sprite.body.setOffset(23, 49);

        this.createAnimations();
    }

    // =====================================
    // ANIMACIONES
    // =====================================

    createAnimations() {

        for (const direction of Object.keys(NPC.DIRECTIONS)) {

            const textureKey = NPC.textureKey(
                this.name,
                direction
            );

            const animationKey = textureKey + "-walk";

            if (this.scene.anims.exists(animationKey)) {
                continue;
            }

            this.scene.anims.create({
                key: animationKey,

                frames: this.scene.anims.generateFrameNumbers(
                    textureKey,
                    { start: 0, end: 3 }
                ),

                frameRate: 12,
                repeat: -1
            });
        }
    }

    // =====================================
    // ORIENTACIÓN
    // =====================================

    getDirection(dx, dy) {
        return Math.abs(dx) > Math.abs(dy)
            ? (dx < 0 ? "left" : "right")
            : (dy < 0 ? "up" : "down");
    }

    setFacing(direction) {
        if (!Object.hasOwn(NPC.DIRECTIONS, direction)) {
            return;
        }

        this.facing = direction;
        this.stop();
    }

    facePlayer(player) {
        const position = this.sprite.body.center;
        const target = player.sprite.body.center;

        const dx = target.x - position.x;
        const dy = target.y - position.y;

        if (dx === 0 && dy === 0) {
            return;
        }

        this.setFacing(
            this.getDirection(dx, dy)
        );
    }

    // =====================================
    // MOVIMIENTO
    // =====================================

    move(dx, dy, speed = 100) {
        const length = Math.hypot(dx, dy);

        if (!length) {
            this.stop();
            return;
        }

        this.facing = this.getDirection(dx, dy);

        this.sprite.setImmovable(false);

        this.sprite.setVelocity(
            dx / length * speed,
            dy / length * speed
        );

        this.sprite.anims.play(
            NPC.textureKey(this.name, this.facing) + "-walk",
            true
        );
    }

    stop() {
        this.sprite.setVelocity(0, 0);
        this.sprite.setImmovable(true);

        this.sprite.anims.stop();

        this.sprite.setTexture(
            NPC.textureKey(this.name, this.facing),
            0
        );
    }
}