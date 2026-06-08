/**
 * Ubuntu UI chrome
 */

OSFusion.osUbuntu = {
    workspace: 1,

    renderShell() {
        const apps = OSFusion.commonApps;
        return `
            <div class="ubuntu-dock">
                <div class="ubuntu-dock-icon" id="ubuntuActivities">${OSFusion.icons.render('activities', { size: 24, class: 'app-icon--tray' })}</div>
                ${apps.map(a => `<div class="ubuntu-dock-icon" data-app="${a.id}">${OSFusion.icons.app(a.id, { size: 28 })}<div class="label">${OSFusion.utils.escapeHtml(a.name)}</div></div>`).join('')}
                <div class="ubuntu-dock-icon" id="ubuntuLock">${OSFusion.icons.render('lock', { size: 28 })}<div class="label">Lock</div></div>
            </div>
            <div class="ubuntu-top-bar">
                <span id="ubuntuActivitiesLabel">Activities</span>
                <span id="ubuntuWorkspace">Workspace ${this.workspace}</span>
                <span class="ubuntu-clock" id="ubuntuClock">--:--</span>
            </div>
            <div class="desktop-icons ubuntu-icons" id="desktopIcons"></div>
            <div class="workspace-switcher hidden" id="workspaceSwitcher">
                <div class="ws-card active" data-ws="1">Desktop 1</div>
                <div class="ws-card" data-ws="2">Desktop 2</div>
                <div class="ws-card" data-ws="3">Desktop 3</div>
            </div>`;
    },

    bind() {
        this.bindApps();
        document.getElementById('ubuntuLock')?.addEventListener('click', () => OSFusion.auth.lock());
        document.getElementById('ubuntuActivities')?.addEventListener('click', () => {
            document.getElementById('workspaceSwitcher')?.classList.toggle('hidden');
        });
        document.querySelectorAll('.ws-card').forEach(card => {
            card.addEventListener('click', () => {
                this.workspace = +card.dataset.ws;
                document.getElementById('ubuntuWorkspace').textContent = `Workspace ${this.workspace}`;
                document.querySelectorAll('.ws-card').forEach(c => c.classList.toggle('active', +c.dataset.ws === this.workspace));
                document.getElementById('workspaceSwitcher')?.classList.add('hidden');
                OSFusion.desktop.el?.classList?.add('workspace-animate');
                setTimeout(() => OSFusion.desktop.el?.classList?.remove('workspace-animate'), 500);
                OSFusion.sounds.play('open');
            });
        });
        if (OSFusion.state.activeClockInterval) clearInterval(OSFusion.state.activeClockInterval);
        OSFusion.state.activeClockInterval = setInterval(() => {
            const c = document.getElementById('ubuntuClock');
            if (c) c.textContent = OSFusion.utils.formatTime();
        }, 1000);
    },

    bindApps() {
        document.querySelectorAll('.ubuntu-dock-icon[data-app]').forEach(icon => {
            if (icon._appBound) return;
            icon._appBound = true;
            icon.addEventListener('click', e => {
                e.stopPropagation();
                OSFusion.apps.open(icon.dataset.app);
            });
        });
    },

    updateTaskbar() {}
};

