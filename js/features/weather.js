/**
 * Dynamic Weather-Reactive Desktop
 */

OSFusion.weather = {
    canvas: null,
    particles: [],
    animId: null,

    init() {
        const saved = localStorage.getItem(OSFusion.CONFIG.storageKeys.weather) || 'clear';
        this.setMode(saved, true);
    },

    setMode(mode, silent) {
        OSFusion.state.weatherMode = mode;
        localStorage.setItem(OSFusion.CONFIG.storageKeys.weather, mode);
        this.apply();
    },

    apply() {
        const desktop = document.getElementById('desktop');
        if (!desktop) return;
        desktop.classList.remove('weather-clear', 'weather-rain', 'weather-snow', 'weather-sunset', 'weather-night');
        desktop.classList.add('weather-' + OSFusion.state.weatherMode);
        this.stopAnimation();
        if (['rain', 'snow'].includes(OSFusion.state.weatherMode)) this.startParticles();
        document.documentElement.style.setProperty('--weather-overlay', this.getOverlayColor());
    },

    getOverlayColor() {
        const m = {
            clear: 'transparent',
            rain: 'rgba(20,40,80,0.25)',
            snow: 'rgba(200,220,255,0.15)',
            sunset: 'rgba(255,120,60,0.2)',
            night: 'rgba(0,0,20,0.45)'
        };
        return m[OSFusion.state.weatherMode] || 'transparent';
    },

    startParticles() {
        let layer = document.getElementById('weatherCanvas');
        if (!layer) {
            layer = document.createElement('canvas');
            layer.id = 'weatherCanvas';
            layer.className = 'weather-canvas';
            document.body.appendChild(layer);
        }
        this.canvas = layer;
        const resize = () => {
            layer.width = window.innerWidth;
            layer.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);
        const isSnow = OSFusion.state.weatherMode === 'snow';
        this.particles = Array.from({ length: isSnow ? 120 : 80 }, () => ({
            x: Math.random() * layer.width,
            y: Math.random() * layer.height,
            speed: Math.random() * 3 + (isSnow ? 1 : 4),
            size: Math.random() * (isSnow ? 4 : 2) + 1
        }));
        const ctx = layer.getContext('2d');
        const draw = () => {
            ctx.clearRect(0, 0, layer.width, layer.height);
            ctx.fillStyle = isSnow ? 'rgba(255,255,255,0.8)' : 'rgba(150,200,255,0.6)';
            this.particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                p.y += p.speed;
                p.x += isSnow ? Math.sin(p.y * 0.02) * 0.5 : 0;
                if (p.y > layer.height) { p.y = -5; p.x = Math.random() * layer.width; }
            });
            this.animId = requestAnimationFrame(draw);
        };
        draw();
    },

    stopAnimation() {
        if (this.animId) cancelAnimationFrame(this.animId);
        document.getElementById('weatherCanvas')?.remove();
    }
};

