/**
 * Right-click context menu
 */

OSFusion.contextMenu = {
    el: null,

    init() {
        this.el = OSFusion.utils.createEl('div', 'context-menu hidden');
        document.body.appendChild(this.el);
        document.addEventListener('click', () => this.hide());
        document.getElementById('desktop')?.addEventListener('contextmenu', e => {
            if (e.target.closest('.window') || e.target.closest('.context-menu')) return;
            e.preventDefault();
            this.show(e.clientX, e.clientY, [
                { label: '🔄 Refresh Desktop', action: () => OSFusion.desktop.render() },
                { label: '🎨 Change Wallpaper', action: () => OSFusion.apps.open('settings') },
                { label: '✦ Holographic Launcher', action: () => OSFusion.holographicLauncher.toggle() },
                { label: '🌦️ Weather: Rain', action: () => OSFusion.weather.setMode('rain') },
                { label: '🔒 Lock Screen', action: () => OSFusion.auth.lock() }
            ]);
        });
    },

    show(x, y, items) {
        this.el.innerHTML = items.map((it, i) =>
            `<div class="ctx-item" data-i="${i}">${OSFusion.utils.escapeHtml(it.label)}</div>`
        ).join('');
        this.el.classList.remove('hidden');
        this.el.style.left = x + 'px';
        this.el.style.top = y + 'px';
        this.el.querySelectorAll('.ctx-item').forEach(node => {
            node.onclick = e => {
                e.stopPropagation();
                items[+node.dataset.i].action();
                this.hide();
            };
        });
    },

    hide() {
        this.el.classList.add('hidden');
    }
};

