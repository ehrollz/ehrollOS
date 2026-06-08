/**
 * Web Audio API sound effects (offline, no files required)
 */

OSFusion.sounds = {
    ctx: null,

    init() {
        if (!this.ctx) {
            try {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            } catch { /* silent */ }
        }
    },

    play(type = 'click') {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const presets = {
            click: { freq: 880, dur: 0.05, vol: 0.08, type: 'sine' },
            open: { freq: 520, dur: 0.12, vol: 0.1, type: 'sine' },
            close: { freq: 320, dur: 0.1, vol: 0.08, type: 'triangle' },
            notify: { freq: 660, dur: 0.2, vol: 0.12, type: 'sine' },
            boot: { freq: 220, dur: 0.4, vol: 0.15, type: 'sawtooth' },
            success: { freq: 784, dur: 0.15, vol: 0.1, type: 'sine' },
            pet: { freq: 440, dur: 0.08, vol: 0.09, type: 'square' }
        };
        const p = presets[type] || presets.click;
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.freq, now);
        osc.frequency.exponentialRampToValueAtTime(p.freq * 1.5, now + p.dur * 0.5);
        gain.gain.setValueAtTime(p.vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
        osc.start(now);
        osc.stop(now + p.dur);
    }
};

