/**
 * Holographic App Launcher — 3D orbital app grid
 */

OSFusion.holographicLauncher = {
    el: null,
    visible: false,
    angle: 0,

    init() {
        if (this.el?.isConnected) return;
        this.el = null;
        this.el = OSFusion.utils.createEl('div', 'holo-launcher hidden', `
            <div class="holo-backdrop"></div>
            <div class="holo-ring" id="holoRing"></div>
            <button class="holo-close" id="holoClose">✕</button>
            <p class="holo-hint">Move mouse to orbit • Click app to launch</p>`);
        document.body.appendChild(this.el);
        this.ring = this.el.querySelector('#holoRing');
        this.el.querySelector('#holoClose').onclick = () => this.toggle();
        this.el.querySelector('.holo-backdrop').onclick = () => this.toggle();
        this.renderApps();
        document.addEventListener('mousemove', e => {
            if (!this.visible) return;
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            this.angle = (e.clientX - cx) * 0.002;
            this.ring.style.transform = `rotateY(${this.angle * 30}deg) rotateX(${-((e.clientY - cy) * 0.01)}deg)`;
        });
    },

    renderApps() {
        const apps = OSFusion.commonApps;
        const n = apps.length;
        this.ring.innerHTML = apps.map((app, i) => {
            const a = (i / n) * Math.PI * 2;
            const x = Math.cos(a) * 180;
            const z = Math.sin(a) * 180;
            return `<div class="holo-app" style="transform: translate3d(${x}px,0,${z}px)" data-app="${app.id}">
                ${OSFusion.icons.app(app.id, { size: 36 })}<span>${OSFusion.utils.escapeHtml(app.name)}</span></div>`;
        }).join('');
        this.ring.querySelectorAll('.holo-app').forEach(node => {
            node.onclick = () => {
                OSFusion.apps.open(node.dataset.app);
                this.toggle();
            };
        });
    },

    toggle() {
        this.visible = !this.visible;
        this.el.classList.toggle('hidden', !this.visible);
        OSFusion.sounds.play(this.visible ? 'open' : 'close');
    }
};

