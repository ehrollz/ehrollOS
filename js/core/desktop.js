/**
 * Desktop rendering & icon management
 */

OSFusion.desktop = {
    init() {
        this.render();
        this.applyWallpaper();
        OSFusion.weather.init();
        OSFusion.contextMenu.init();
        OSFusion.notifications.init();
        OSFusion.aiAssistant.init();
        OSFusion.holographicLauncher.init();
        OSFusion.virtualPet.init();
        this.bindKeyboard();
    },

    render() {
        const container = document.getElementById('desktopIcons');
        if (container) container._iconsBound = false;
        OSFusion.osUI.render();
        this.renderIcons();
        this.bindIconInteractions();
        OSFusion.osUI.bindAppLaunchers?.();
    },

    renderIcons() {
        const container = document.getElementById('desktopIcons');
        if (!container) return;
        container.innerHTML = OSFusion.commonApps.map((app, i) => `
            <div class="desktop-icon-item" data-app="${app.id}" style="left:${20 + (i % 4) * 100}px;top:${20 + Math.floor(i / 4) * 100}px">
                ${OSFusion.icons.app(app.id)}
                <span>${OSFusion.utils.escapeHtml(app.name)}</span>
            </div>`).join('');
    },

    /** Double-click opens app; drag after 5px movement */
    bindIconInteractions() {
        const container = document.getElementById('desktopIcons');
        if (!container || container._iconsBound) return;
        container._iconsBound = true;

        let drag = null;
        const DRAG_THRESHOLD = 5;

        const openIcon = icon => {
            if (!icon?.dataset.app) return;
            container.querySelectorAll('.desktop-icon-item').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
            OSFusion.apps.open(icon.dataset.app);
            OSFusion.sounds.play('open');
        };

        container.addEventListener('mousedown', e => {
            const icon = e.target.closest('.desktop-icon-item');
            if (!icon || e.button !== 0) return;
            drag = {
                icon,
                startX: e.clientX,
                startY: e.clientY,
                origL: icon.offsetLeft,
                origT: icon.offsetTop,
                moved: false
            };
        });

        container.addEventListener('dblclick', e => {
            const icon = e.target.closest('.desktop-icon-item');
            if (!icon) return;
            e.preventDefault();
            drag = null;
            openIcon(icon);
        });

        container.addEventListener('click', e => {
            const icon = e.target.closest('.desktop-icon-item');
            if (!icon) return;
            if (drag?.moved) return;
            container.querySelectorAll('.desktop-icon-item').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });

        const onMove = e => {
            if (!drag) return;
            const dx = e.clientX - drag.startX;
            const dy = e.clientY - drag.startY;
            if (!drag.moved) {
                if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                drag.moved = true;
                drag.icon.classList.add('icon-dragging');
            }
            drag.icon.style.left = (drag.origL + dx) + 'px';
            drag.icon.style.top = (drag.origT + dy) + 'px';
        };

        const onUp = () => {
            if (!drag) return;
            drag.icon.classList.remove('icon-dragging');
            drag = null;
        };

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    },

    applyWallpaper() {
        OSFusion.desktopWallpaper?.apply?.();
    },

    bindKeyboard() {
        document.addEventListener('keydown', e => {
            if (e.ctrlKey && e.key === 'l') { e.preventDefault(); OSFusion.auth.lock(); }
            if (e.key === 'Escape') {
                const top = OSFusion.state.windowsList[OSFusion.state.windowsList.length - 1];
                if (top) OSFusion.windowManager.close(top.id);
            }
            if (e.ctrlKey && e.key === 'h') OSFusion.holographicLauncher.toggle();
        });
    }
};
