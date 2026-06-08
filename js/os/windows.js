/**
 * Windows 11 UI chrome
 */

OSFusion.osWindows = {
    renderShell(iconsHtml) {
        const apps = OSFusion.commonApps;
        return `
            <div class="desktop-icons windows-icons" id="desktopIcons">${iconsHtml}</div>
            <div class="windows-start-menu hidden" id="startMenuWin">
                <div class="start-search"><input type="text" id="startSearch" placeholder="Search apps..."/></div>
                <div class="start-apps-grid">${apps.map(a =>
                    `<div class="start-app-item" data-app="${a.id}" data-app-name="${OSFusion.utils.escapeHtml(a.name)}">${OSFusion.icons.app(a.id)}<span class="start-app-name">${OSFusion.utils.escapeHtml(a.name)}</span></div>`
                ).join('')}</div>
                <div class="start-footer"><button type="button" id="startLock" class="start-footer-btn">${OSFusion.icons.render('lock', { size: 18, class: 'app-icon--inline' })}<span>Lock</span></button></div>
            </div>
            <div class="spotlight-panel hidden" id="winSpotlightPanel">
                <input type="text" id="winSpotlightInput" placeholder="Search apps, settings, and actions..."/>
                <div id="winSpotlightResults"></div>
            </div>
            <div class="windows-taskbar">
                <div class="windows-taskbar-left">
                    <div class="taskbar-start" id="taskbarStart">⊞ Start</div>
                    <div class="taskbar-search" id="taskbarSearch" data-spotlight-trigger title="Search">
                        ${OSFusion.icons.render('search', { size: 16, class: 'app-icon--inline' })}<input type="text" id="winSearchInput" placeholder="Search" readonly/>
                    </div>
                </div>
                <div class="windows-taskbar-center" id="taskbarIcons"></div>
                <div class="windows-taskbar-right">
                    <span class="taskbar-tray-icon" id="holoBtn" title="Holographic Launcher">${OSFusion.icons.render('holo', { size: 20, class: 'app-icon--tray' })}</span>
                    <span class="taskbar-tray-icon" id="notifBtn" title="Notifications">${OSFusion.icons.render('notif', { size: 20, class: 'app-icon--tray' })}</span>
                    <span class="taskbar-tray-icon" id="weatherBtn" title="Weather">${OSFusion.icons.render('weather', { size: 20, class: 'app-icon--tray' })}</span>
                    <div class="taskbar-clock" id="taskClock">--:--</div>
                </div>
            </div>`;
    },

    bind() {
        this.bindApps();
        document.getElementById('taskbarStart')?.addEventListener('click', e => {
            e.stopPropagation();
            document.getElementById('startMenuWin')?.classList.toggle('hidden');
            document.getElementById('winSpotlightPanel')?.classList.add('hidden');
            OSFusion.sounds.play('click');
        });
        document.getElementById('startLock')?.addEventListener('click', () => OSFusion.auth.lock());

        OSFusion.spotlight.mount('winSpotlightPanel', 'winSpotlightInput', 'winSpotlightResults');

        const openSpotlight = () => {
            document.getElementById('startMenuWin')?.classList.add('hidden');
            OSFusion.spotlight.open();
        };
        document.getElementById('taskbarSearch')?.addEventListener('click', openSpotlight);
        document.getElementById('winSearchInput')?.addEventListener('click', openSpotlight);

        document.getElementById('startSearch')?.addEventListener('input', e => {
            const q = e.target.value.toLowerCase();
            document.querySelectorAll('.start-app-item').forEach(item => {
                const name = (item.dataset.appName || item.textContent).toLowerCase();
                item.style.display = !q || name.includes(q) ? '' : 'none';
            });
        });

        document.getElementById('holoBtn')?.addEventListener('click', () => OSFusion.holographicLauncher.toggle());
        document.getElementById('notifBtn')?.addEventListener('click', () => OSFusion.notifications.toggle());
        document.getElementById('weatherBtn')?.addEventListener('click', () => {
            const modes = ['clear', 'rain', 'snow', 'sunset', 'night'];
            const i = (modes.indexOf(OSFusion.state.weatherMode) + 1) % modes.length;
            OSFusion.weather.setMode(modes[i]);
        });
        if (OSFusion.state.activeClockInterval) clearInterval(OSFusion.state.activeClockInterval);
        OSFusion.state.activeClockInterval = setInterval(() => {
            const c = document.getElementById('taskClock');
            if (c) c.textContent = OSFusion.utils.formatTime();
        }, 1000);
    },

    bindApps() {
        document.querySelectorAll('.start-app-item').forEach(item => {
            if (item._appBound) return;
            item._appBound = true;
            item.addEventListener('click', e => {
                e.stopPropagation();
                document.getElementById('startMenuWin')?.classList.add('hidden');
                OSFusion.apps.open(item.dataset.app);
            });
        });
    },

    updateTaskbar() {
        const container = document.getElementById('taskbarIcons');
        if (!container) return;
        container.innerHTML = OSFusion.state.windowsList.map(w => {
            const icon = w.appId ? OSFusion.icons.app(w.appId, { size: 16 }) : '';
            return `<div class="taskbar-win-btn${w.element.classList.contains('minimized') ? ' inactive' : ''}" data-id="${w.id}">
                ${icon}<span class="taskbar-win-title">${OSFusion.utils.escapeHtml(w.title)}</span>
            </div>`;
        }).join('');
        container.querySelectorAll('.taskbar-win-btn').forEach(btn => {
            btn.onclick = () => {
                const id = +btn.dataset.id;
                const win = OSFusion.state.windowsList.find(x => x.id === id);
                if (win?.element.classList.contains('minimized')) OSFusion.windowManager.restore(id);
                else { OSFusion.windowManager.focus(id); win.element.style.zIndex = ++OSFusion.state.globalZ; }
            };
        });
    }
};
