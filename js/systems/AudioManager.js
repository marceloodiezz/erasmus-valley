class AudioManager {

    static instance = null;

    static MUSIC = {
        RoomScene: "interiores",
        ApartmentScene: "interiores",
        UniversityScene: "interiores",
        StreetScene: "salerno",
        AmalfiScene: "salerno",
        DolomitesScene: "dolomitas",
        AirportScene: "aeropuerto",
        ReturnAirportScene: "aeropuerto",
        HomecomingScene: "navidad"
    };

    static VOICES = {
        Amanda:  { bank: "monica", rate: 1.65 },
        Lara:    { bank: "flo",    rate: 1.76 },
        Deva:    { bank: "monica", rate: 1.50 },
        Miguel:  { bank: "eddy",   rate: 1.64 },
        Pablo:   { bank: "eddy",   rate: 1.77 },
        Marcelo: { bank: "eddy",   rate: 1.45 },
        Profesor:{ bank: "eddy",   rate: 1.35 },
        Vecino:  { bank: "eddy",   rate: 1.38 }
    };

    static SYLLABLES = {
        a: ["ma", "ra", "na"],
        e: ["ne", "se", "te"],
        i: ["li", "mi"],
        o: ["po", "ko"],
        u: ["tu", "lu"]
    };

    static VOICE_VOLUME = 0.5;

    constructor(game) {
        this.game = game;
        this.context = null;
        this.masterGain = null;
        this.musicGain = null;
        this.effectsGain = null;
        this.noise = null;
        this.musicCache = new Map();
        this.music = null;
        this.requestedTrack = undefined;
        this.musicRequest = 0;
        this.dialogueNodes = new Set();
        this.voiceCache = new Map();
        this.dialogueRequest = 0;
        this.walkSprite = null;
        this.walkX = 0;
        this.walkY = 0;
        this.walkDistance = 0;
        this.ducked = false;
        this.destroyed = false;

        // Preferencia independiente del guardado de partida.
        this.muted = false;

        try {
            this.muted = localStorage.getItem(
                "erasmus-valley-muted"
            ) === "true";
        } catch {
            // Si el almacenamiento no está disponible, el audio sigue funcionando.
        }

        this.button = document.getElementById("audio-toggle");

        this.handleGesture = () => this.unlock();
        this.handleToggle = () => this.toggleMute();
        this.handleStep = () => this.update();
        this.handleVisibility = () => this.onVisibilityChange();
        this.handleButtonClick = event => {
            const button = event.target.closest?.("button");

            if (
                button &&
                !button.disabled &&
                button.id !== "audio-toggle" &&
                button.id !== "dialog-close" &&
                !button.classList.contains("dialog-choice") &&
                !button.classList.contains("sliding-puzzle-piece")
            ) {
                this.playClick();
            }
        };

        // No crear el AudioContext hasta una interacción real.
        window.addEventListener("pointerdown", this.handleGesture, true);
        window.addEventListener("keydown", this.handleGesture, true);
        document.addEventListener("visibilitychange", this.handleVisibility);
        document.addEventListener("click", this.handleButtonClick, true);
        this.button?.addEventListener("click", this.handleToggle);
        game.events.on("step", this.handleStep);

        this.refreshButton();
        AudioManager.instance = this;
    }

    // =====================================
    // INICIALIZACIÓN POR INTERACCIÓN
    // =====================================

    unlock() {
        if (this.destroyed || document.hidden || this.muted) {
            return;
        }

        if (!this.context) {
            const Context =
                window.AudioContext || window.webkitAudioContext;

            if (!Context) {
                this.button?.setAttribute("disabled", "");
                return;
            }

            try {
                this.context = new Context();

                this.masterGain = this.context.createGain();
                this.musicGain = this.context.createGain();
                this.effectsGain = this.context.createGain();

                this.masterGain.gain.value = this.muted ? 0 : 1;
                this.musicGain.gain.value = 0.18;
                this.effectsGain.gain.value = 0.65;

                this.musicGain.connect(this.masterGain);
                this.effectsGain.connect(this.masterGain);
                this.masterGain.connect(this.context.destination);

                // Un pequeño banco de ruido para sintetizar los pasos.
                this.noise = this.context.createBuffer(
                    1,
                    Math.ceil(this.context.sampleRate * 0.12),
                    this.context.sampleRate
                );

                const samples = this.noise.getChannelData(0);

                for (let i = 0; i < samples.length; i++) {
                    samples[i] = Math.random() * 2 - 1;
                }

                // Precargar las voces de los personajes.
                this.preloadVoices();
            } catch (error) {
                console.warn("No se pudo inicializar el sonido.", error);
                this.context?.close().catch(() => {});
                this.context = null;
                return;
            }
        }

        if (this.context.state !== "running") {
            this.context.resume().catch(() => {});
        }
    }

    isReady() {
        return !this.destroyed &&
            !this.muted &&
            !document.hidden &&
            this.context?.state === "running";
    }

    // =====================================
    // CONTROL DE SONIDO
    // =====================================

    toggleMute() {
        this.muted = !this.muted;

        if (this.muted) {
            this.stopDialogue();
            this.resetWalking();
        } else {
            this.unlock();
        }

        if (this.context && this.masterGain) {
            this.masterGain.gain.setTargetAtTime(
                this.muted ? 0 : 1,
                this.context.currentTime,
                0.025
            );
        }

        try {
            localStorage.setItem(
                "erasmus-valley-muted",
                String(this.muted)
            );
        } catch {
            // El juego no depende de esta preferencia.
        }

        this.refreshButton();
    }

    refreshButton() {
        if (!this.button) return;

        this.button.textContent = this.muted
            ? "Sonido: no"
            : "Sonido: sí";

        this.button.setAttribute(
            "aria-pressed",
            String(!this.muted)
        );
    }

    onVisibilityChange() {
        this.resetWalking();

        if (document.hidden) {
            this.stopDialogue();

            if (this.context?.state === "running") {
                this.context.suspend().catch(() => {});
            }
        } else if (this.context && !this.muted) {
            this.context.resume().catch(() => {});
        }
    }

    isVisible(id) {
        const element = document.getElementById(id);

        return Boolean(
            element && !element.classList.contains("hidden")
        );
    }

    // =====================================
    // MÚSICA DE FONDO
    // =====================================

    getTrack(scene) {
        if (this.isVisible("game-over")) {
            return null;
        }

        if (
            this.isVisible("main-menu") ||
            this.isVisible("chapter-intro")
        ) {
            return "interiores";
        }

        if (this.isVisible("chapter-journey")) {
            return "aeropuerto";
        }

        if (this.isVisible("chapter-complete")) {
            return scene?.scene.key === "HomecomingScene"
                ? "navidad"
                : "interiores";
        }

        return AudioManager.MUSIC[scene?.scene.key] ?? "interiores";
    }

    loadMusic(track) {
        if (!this.musicCache.has(track)) {
            const promise = fetch(
                "assets/audio/music/" + track + ".mp3"
            ).then(response => {
                if (!response.ok) throw new Error("HTTP " + response.status);
                return response.arrayBuffer();
            }).then(data => this.context.decodeAudioData(data))
                .catch(error => {
                    this.musicCache.delete(track);
                    throw error;
                });

            this.musicCache.set(track, promise);
        }

        return this.musicCache.get(track);
    }

    setMusic(track) {
        if (track === this.requestedTrack) {
            return;
        }

        this.requestedTrack = track;
        const request = ++this.musicRequest;

        if (!track) {
            this.stopMusic();
            return;
        }

        if (this.music?.track === track) {
            return;
        }

        this.loadMusic(track).then(buffer => {
            // Ignorar cargas de una escena anterior o de un gestor destruido.
            if (
                this.destroyed ||
                request !== this.musicRequest ||
                this.requestedTrack !== track
            ) {
                return;
            }

            this.stopMusic();

            const source = this.context.createBufferSource();
            const gain = this.context.createGain();
            const now = this.context.currentTime;

            source.buffer = buffer;
            source.loop = true;

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(1, now + 0.4);

            source.connect(gain);
            gain.connect(this.musicGain);

            source.onended = () => {
                source.disconnect();
                gain.disconnect();
            };

            source.start();
            this.music = { source, gain, track };
        }).catch(error => {
            if (request === this.musicRequest && !this.destroyed) {
                this.stopMusic();
                console.warn("No se pudo cargar la música:", track, error);
            }
        });
    }

    stopMusic() {
        if (!this.music) return;

        const { source, gain } = this.music;
        const now = this.context.currentTime;

        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.075);

        try {
            source.stop(now + 0.4);
        } catch {
            // Puede haber terminado antes de la transición.
        }

        this.music = null;
    }

    setDucking(active) {
        if (active === this.ducked) return;

        this.ducked = active;
        this.musicGain.gain.setTargetAtTime(
            active ? 0.055 : 0.18,
            this.context.currentTime,
            0.15
        );
    }

    // =====================================
    // EFECTOS DE INTERFAZ
    // =====================================

    tone(start, frequency, duration, volume, type = "triangle", endFrequency = frequency) {
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(
            Math.max(1, endFrequency),
            start + duration
        );

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            start + duration
        );

        oscillator.connect(gain);
        gain.connect(this.effectsGain);

        oscillator.onended = () => {
            this.dialogueNodes.delete(oscillator);
            oscillator.disconnect();
            gain.disconnect();
        };

        oscillator.start(start);
        oscillator.stop(start + duration + 0.01);

        return oscillator;
    }

    playClick() {
        if (!this.isReady()) return;

        this.tone(
            this.context.currentTime,
            380,
            0.05,
            0.045,
            "sine",
            250
        );
    }

    playPuzzleComplete() {
        if (!this.isReady()) return;

        const now = this.context.currentTime;

        this.tone(now, 520, 0.12, 0.055, "sine");
        this.tone(now + 0.095, 780, 0.19, 0.055, "sine");
    }

    // =====================================
    // EFECTO DE OBTURADOR DE CÁMARA
    // =====================================

    playCameraShutter() {

        if (
            !this.isReady() ||
            !this.noise
        ) {

            return;
        }

        const context = this.context;

        const now = context.currentTime;

        // Dos pequeños sonidos mecánicos.
        const pulses = [
            {
                delay: 0,

                duration: 0.035,

                frequency: 2200,

                volume: 0.22
            },
            {
                delay: 0.055,

                duration: 0.045,

                frequency: 1400,

                volume: 0.15
            }
        ];

        pulses.forEach(pulse => {

            const start =
                now + pulse.delay;

            const end =
                start + pulse.duration;

            const source =
                context.createBufferSource();

            const filter =
                context.createBiquadFilter();

            const gain =
                context.createGain();

            source.buffer = this.noise;

            filter.type = "bandpass";

            filter.frequency.value =
                pulse.frequency;

            filter.Q.value = 0.8;

            gain.gain.setValueAtTime(
                0,
                start
            );

            gain.gain.linearRampToValueAtTime(
                pulse.volume,
                start + 0.003
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                end
            );

            source.connect(filter);

            filter.connect(gain);

            gain.connect(this.effectsGain);

            source.onended = () => {

                source.disconnect();

                filter.disconnect();

                gain.disconnect();
            };

            source.start(
                start,
                0,
                pulse.duration
            );
        });
    }

    // =====================================
    // VOCES DE LOS PERSONAJES
    // =====================================

    preloadVoices() {

        const banks = ["monica", "flo", "eddy"];

        banks.forEach(bank => {

            this.loadVoiceBank(bank).catch(error => {

                console.warn(
                    "No se pudo precargar la voz:",
                    bank,
                    error
                );
            });
        });
    }

    // =====================================
    // CARGAR BANCO DE VOCES
    // =====================================

    loadVoiceBank(bank) {

        if (!this.voiceCache.has(bank)) {

            const syllables =
                Object.values(AudioManager.SYLLABLES).flat();

            const promise = Promise.all(

                syllables.map(async syllable => {

                    const path =
                        `assets/audio/voices/${bank}/${syllable}.wav`;

                    const response = await fetch(path);

                    if (!response.ok) {

                        throw new Error(
                            `No se pudo cargar ${path}`
                        );
                    }

                    const data =
                        await response.arrayBuffer();

                    const buffer =
                        await this.context.decodeAudioData(data);

                    return [
                        syllable,
                        this.prepareVoiceSample(buffer)
                    ];
                })

            ).then(entries =>

                new Map(entries)

            ).catch(error => {

                this.voiceCache.delete(bank);

                throw error;
            });

            this.voiceCache.set(bank, promise);
        }

        return this.voiceCache.get(bank);
    }

    // =====================================
    // PREPARAR MUESTRA DE VOZ
    // =====================================

    prepareVoiceSample(buffer) {

        const data = buffer.getChannelData(0);

        let peak = 0;

        for (let i = 0; i < data.length; i++) {

            peak = Math.max(
                peak,
                Math.abs(data[i])
            );
        }

        // Detectar los silencios de los extremos.
        const threshold =
            Math.max(0.005, peak * 0.04);

        let first = 0;

        let last = data.length - 1;

        while (
            first < last &&
            Math.abs(data[first]) < threshold
        ) {

            first++;
        }

        while (
            last > first &&
            Math.abs(data[last]) < threshold
        ) {

            last--;
        }

        // Conservar un pequeño margen para
        // evitar cortes bruscos.
        const padding =
            Math.round(buffer.sampleRate * 0.008);

        first = Math.max(0, first - padding);

        last = Math.min(
            data.length - 1,
            last + padding
        );

        return {

            buffer,

            offset:
                first / buffer.sampleRate,

            duration:
                (last - first + 1) / buffer.sampleRate,

            peak
        };
    }

    // =====================================
    // OBTENER PERFIL DEL PERSONAJE
    // =====================================

    getVoiceProfile(speaker) {

        const name =
            String(speaker ?? "").split(" (")[0].trim();

        return AudioManager.VOICES[name] ?? {

            bank: "eddy",

            rate: 1.5
        };
    }

    // =====================================
    // REPRODUCIR UNA SÍLABA
    // =====================================

    playVoiceSample(sample, start, rate) {

        const context = this.context;

        const source =
            context.createBufferSource();

        const gain =
            context.createGain();

        source.buffer = sample.buffer;

        source.playbackRate.value = rate;

        const duration =
            sample.duration / rate;

        const end =
            start + duration;

        // Compensar diferencias de volumen
        // entre las muestras.
        const volume = Math.min(

            1.6,

            AudioManager.VOICE_VOLUME /
            Math.max(sample.peak, 0.01)
        );

        const fade = Math.min(

            0.008,

            duration / 3
        );

        gain.gain.setValueAtTime(
            0,
            start
        );

        gain.gain.linearRampToValueAtTime(
            volume,
            start + fade
        );

        gain.gain.setValueAtTime(
            volume,
            end - fade
        );

        gain.gain.linearRampToValueAtTime(
            0,
            end
        );

        source.connect(gain);

        gain.connect(this.effectsGain);

        source.onended = () => {

            this.dialogueNodes.delete(source);

            source.disconnect();

            gain.disconnect();
        };

        this.dialogueNodes.add(source);

        source.start(

            start,

            sample.offset,

            sample.duration
        );

        return duration;
    }

    // =====================================
    // REPRODUCIR CONVERSACIÓN
    // =====================================

    async playDialogue(speaker, text) {

        this.stopDialogue();

        if (!this.isReady() || !text) {

            return;
        }

        const request = this.dialogueRequest;

        const profile =
            this.getVoiceProfile(speaker);

        try {

            const bank =
                await this.loadVoiceBank(profile.bank);

            // Cancelar conversaciones anteriores.
            if (
                request !== this.dialogueRequest ||
                !this.isReady()
            ) {

                return;
            }

            const words = String(text)

                .toLowerCase()

                .normalize("NFD")

                .replace(/[\u0300-\u036f]/g, "")

                .match(/[a-z]+|[.,;:!?…]/g) ?? [];

            let start =
                this.context.currentTime + 0.015;

            let count = 0;

            const maxSyllables = 24;

            for (const word of words) {

                if (count >= maxSyllables) {

                    break;
                }

                // Pequeñas pausas de puntuación.
                if (/^[.,;:!?…]$/.test(word)) {

                    start += 0.10;

                    continue;
                }

                const vowels =
                    word.match(/[aeiou]/g) ?? ["a"];

                for (const vowel of vowels) {

                    if (count >= maxSyllables) {

                        break;
                    }

                    const options =
                        AudioManager.SYLLABLES[vowel];

                    const syllable = options[

                        Math.floor(
                            Math.random() * options.length
                        )
                    ];

                    const sample =
                        bank.get(syllable);

                    if (!sample) {

                        continue;
                    }

                    // Variación suave de entonación.
                    const rate = profile.rate * (

                        0.96 + Math.random() * 0.08
                    );

                    const duration =
                        this.playVoiceSample(

                            sample,

                            start,

                            rate
                        );

                    // Separación entre sílabas.
                    start += duration + 0.008;

                    count++;
                }

                // Pequeña pausa entre palabras.
                start += 0.035;
            }

        } catch (error) {

            console.warn(
                "No se pudo reproducir la conversación.",
                error
            );
        }
    }

    // =====================================
    // DETENER CONVERSACIÓN
    // =====================================

    stopDialogue() {

        this.dialogueRequest++;

        for (const node of this.dialogueNodes) {

            try {

                node.stop();

            } catch {

                // La muestra puede haber terminado.
            }
        }

        this.dialogueNodes.clear();
    }

    // =====================================
    // PASOS SEGÚN DESPLAZAMIENTO REAL
    // =====================================

    playFootstep(sceneKey) {
        if (!this.isReady() || !this.noise) return;

        const now = this.context.currentTime;

        const profiles = {
            RoomScene: [480, 0.085],
            ApartmentScene: [480, 0.085],
            HomecomingScene: [480, 0.085],
            UniversityScene: [730, 0.07],
            AirportScene: [850, 0.06],
            ReturnAirportScene: [850, 0.06],
            StreetScene: [1100, 0.095],
            AmalfiScene: [1400, 0.11],
            DolomitesScene: [1550, 0.115]
        };

        const [frequency, duration] =
            profiles[sceneKey] ?? profiles.StreetScene;

        const source = this.context.createBufferSource();
        const filter = this.context.createBiquadFilter();
        const gain = this.context.createGain();

        source.buffer = this.noise;
        source.playbackRate.value = 0.95 + Math.random() * 0.25;

        filter.type = "lowpass";
        filter.frequency.value = frequency * (0.9 + Math.random() * 0.2);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.13, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.effectsGain);

        source.onended = () => {
            source.disconnect();
            filter.disconnect();
            gain.disconnect();
        };

        source.start(now);
        source.stop(now + duration);

        // Un pequeño golpe grave debajo del ruido.
        this.tone(now, 95, 0.05, 0.035, "sine", 48);
    }

    resetWalking() {
        this.walkSprite = null;
        this.walkDistance = 0;
    }

    updateWalking(scene) {
        if (
            !scene?.player?.sprite ||
            scene.player.wasMoving === false ||
            this.isVisible("main-menu") ||
            this.isVisible("chapter-intro") ||
            this.isVisible("chapter-journey") ||
            this.isVisible("chapter-complete") ||
            this.isVisible("game-over") ||
            SceneUtils.isGameplayBlocked(scene)
        ) {
            this.resetWalking();
            return;
        }

        const sprite = scene.player.sprite;

        if (this.walkSprite !== sprite) {
            this.walkSprite = sprite;
            this.walkX = sprite.x;
            this.walkY = sprite.y;
            this.walkDistance = 0;
            return;
        }

        const distance = Math.hypot(
            sprite.x - this.walkX,
            sprite.y - this.walkY
        );

        this.walkX = sprite.x;
        this.walkY = sprite.y;

        // No interpretar teletransportes ni pequeñas correcciones físicas como pasos.
        if (distance > 90 || distance < 0.15) {
            if (distance > 90) this.walkDistance = 0;
            return;
        }

        this.walkDistance += distance;

        if (this.walkDistance >= 37) {
            this.walkDistance %= 37;
            this.playFootstep(scene.scene.key);
        }
    }

    // =====================================
    // ACTUALIZACIÓN GLOBAL
    // =====================================

    update() {
        if (!this.isReady()) {
            this.resetWalking();
            return;
        }

        const scene = SceneRegistry.getActiveScene(this.game);

        this.setMusic(this.getTrack(scene));
        this.setDucking(this.isVisible("dialog-overlay"));
        this.updateWalking(scene);
    }

    destroy() {
        this.destroyed = true;
        this.musicRequest++;

        window.removeEventListener("pointerdown", this.handleGesture, true);
        window.removeEventListener("keydown", this.handleGesture, true);
        document.removeEventListener("visibilitychange", this.handleVisibility);
        document.removeEventListener("click", this.handleButtonClick, true);
        this.button?.removeEventListener("click", this.handleToggle);
        this.game.events.off("step", this.handleStep);

        this.stopDialogue();

        if (this.context) {
            this.stopMusic();
            this.context.close().catch(() => {});
        }

        this.musicCache.clear();
        this.voiceCache.clear();

        if (AudioManager.instance === this) {
            AudioManager.instance = null;
        }
    }
}
