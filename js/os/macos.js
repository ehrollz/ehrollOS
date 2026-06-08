/**
 * macOS UI chrome
 */

OSFusion.osMacos = {
    menus: {
        finder: [
            { label: 'About Finder', action: () => OSFusion.apps.open('files') },
            { label: 'Preferences…', action: () => OSFusion.apps.open('settings') },
            { separator: true },
            { label: 'Empty Trash', action: () => OSFusion.notifications.push('Finder', 'Trash emptied') }
        ],
        file: [
            { label: 'New Finder Window', action: () => OSFusion.apps.open('files') },
            { label: 'New Terminal Window', action: () => OSFusion.apps.open('terminal') },
            { separator: true },
            { label: 'Close Window', action: () => {
                const top = OSFusion.state.windowsList[OSFusion.state.windowsList.length - 1];
                if (top) OSFusion.windowManager.close(top.id);
            }},
            { label: 'Lock Screen', action: () => OSFusion.auth.lock() }
        ],
        edit: [
            { label: 'Undo', action: () => OSFusion.notifications.push('Edit', 'Undo (simulated)') },
            { label: 'Copy', action: () => OSFusion.notifications.push('Edit', 'Copied to clipboard (simulated)') },
            { label: 'Paste', action: () => OSFusion.notifications.push('Edit', 'Pasted (simulated)') },
            { separator: true },
            { label: 'Select All', action: () => OSFusion.notifications.push('Edit', 'All selected (simulated)') }
        ],
        view: [
            { label: 'Show Desktop', action: () => OSFusion.windowManager.closeAll() },
            { label: 'Sort Desktop Icons', action: () => OSFusion.desktop.render() },
            { label: 'Change Wallpaper…', action: () => OSFusion.apps.open('settings') },
            { separator: true },
            { label: 'Enter Full Screen', action: () => {
                const top = OSFusion.state.windowsList[OSFusion.state.windowsList.length - 1];
                if (top) OSFusion.windowManager.toggleMaximize(top.id);
            }}
        ]
    },

    renderShell() {
        const apps = OSFusion.commonApps;
        return `
            <div class="mac-menu-bar">
                <span class="mac-apple" id="macAppleMenu" title="Apple menu">🍎</span>
                <span class="mac-menu-item" data-menu="finder">Finder</span>
                <span class="mac-menu-item" data-menu="file">File</span>
                <span class="mac-menu-item" data-menu="edit">Edit</span>
                <span class="mac-menu-item" data-menu="view">View</span>
                <span class="mac-spotlight" id="macSpotlight" data-spotlight-trigger>${OSFusion.icons.render('search', { size: 14, class: 'app-icon--inline' })} Spotlight</span>
                <span class="mac-clock" id="macClock">--:--</span>
            </div>
            <div class="mac-dropdown hidden" id="macMenuDropdown"></div>
            <div class="desktop-icons mac-icons" id="desktopIcons"></div>
            <div class="mac-dock">
                ${apps.map(a => `<div class="mac-dock-icon" data-app="${a.id}">${OSFusion.icons.app(a.id)}<span>${OSFusion.utils.escapeHtml(a.name)}</span></div>`).join('')}
                <div class="mac-dock-icon" id="macLock">${OSFusion.icons.render('lock', { size: 32 })}<span>Lock</span></div>
                <div class="mac-dock-icon" id="macHolo">${OSFusion.icons.render('holo', { size: 32 })}<span>Holos</span></div>
            </div>
            <div class="spotlight-panel hidden" id="spotlightPanel">
                <input type="text" id="spotlightInput" placeholder="Spotlight Search"/>
                <div id="spotlightResults"></div>
            </div>`;
    },

    bind() {
        this.bindApps();
        document.getElementById('macLock')?.addEventListener('click', () => OSFusion.auth.lock());
        document.getElementById('macHolo')?.addEventListener('click', () => OSFusion.holographicLauncher.toggle());

        OSFusion.spotlight.mount('spotlightPanel', 'spotlightInput', 'spotlightResults');
        document.getElementById('macSpotlight')?.addEventListener('click', () => OSFusion.spotlight.toggle());

        document.getElementById('macAppleMenu')?.addEventListener('click', e => {
            this.showMenu('finder', e.currentTarget);
        });
        document.querySelectorAll('.mac-menu-item[data-menu]').forEach(item => {
            item.addEventListener('click', e => {
                e.stopPropagation();
                this.showMenu(item.dataset.menu, item);
            });
        });

        document.addEventListener('click', e => {
            if (!e.target.closest('.mac-menu-item') && !e.target.closest('.mac-dropdown') && !e.target.closest('#macAppleMenu')) {
                document.getElementById('macMenuDropdown')?.classList.add('hidden');
            }
        });

        if (OSFusion.state.activeClockInterval) clearInterval(OSFusion.state.activeClockInterval);
        OSFusion.state.activeClockInterval = setInterval(() => {
            const c = document.getElementById('macClock');
            if (c) c.textContent = OSFusion.utils.formatTime();
        }, 1000);
    },

    showMenu(menuKey, anchorEl) {
        const dropdown = document.getElementById('macMenuDropdown');
        const items = this.menus[menuKey];
        if (!dropdown || !items) return;

        const clickable = items.filter(x => !x.separator);
        dropdown.innerHTML = items.map(item => {
            if (item.separator) return '<div class="mac-dropdown-sep"></div>';
            return `<div class="mac-dropdown-item">${OSFusion.utils.escapeHtml(item.label)}</div>`;
        }).join('');

        const rect = anchorEl.getBoundingClientRect();
        dropdown.style.left = rect.left + 'px';
        dropdown.style.top = (rect.bottom + 2) + 'px';
        dropdown.classList.remove('hidden');

        let idx = 0;
        dropdown.querySelectorAll('.mac-dropdown-item').forEach(node => {
            const menuItem = clickable[idx++];
            node.addEventListener('click', e => {
                e.stopPropagation();
                dropdown.classList.add('hidden');
                menuItem?.action?.();
                OSFusion.sounds.play('click');
            });
        });
    },

    bindApps() {
        document.querySelectorAll('.mac-dock-icon[data-app]').forEach(icon => {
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
