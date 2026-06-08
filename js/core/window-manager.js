/**
 * Window management — open, close, minimize, maximize, drag
 */

OSFusion.windowManager = {
    open(title, html, options = {}) {
        const { appId, width = 620, height = 480, left, top } = options;

        if (options.fixedId) {
            const existing = document.getElementById(options.fixedId);
            const entry = OSFusion.state.windowsList.find(w => w.element === existing);
            if (existing && entry) {
                existing.classList.remove('minimized');
                OSFusion.state.minimizedWindows.delete(entry.id);
                existing.style.zIndex = ++OSFusion.state.globalZ;
                OSFusion.osUI?.updateTaskbar?.();
                OSFusion.sounds.play('open');
                return existing;
            }
        }

        const id = OSFusion.state.nextWinId++;
        const winId = options.fixedId || `win-${id}`;
        const win = OSFusion.utils.createEl('div', 'window');
        win.id = winId;
        win.style.width = width + 'px';
        win.style.height = height + 'px';
        win.style.left = (left ?? 80 + id * 24) + 'px';
        win.style.top = (top ?? 60 + id * 20) + 'px';
        win.style.zIndex = ++OSFusion.state.globalZ;
        win.dataset.winId = id;

        win.innerHTML = `
            <div class="window-header" data-drag>
                <span class="window-title">${OSFusion.utils.escapeHtml(title)}</span>
                <div class="window-controls">
                    <button type="button" data-minimize title="Minimize">─</button>
                    <button type="button" data-maximize title="Maximize">□</button>
                    <button type="button" data-close title="Close">✕</button>
                </div>
            </div>
            <div class="window-content">${html}</div>`;

        document.getElementById('desktop').appendChild(win);
        OSFusion.state.windowsList.push({ id, element: win, title, appId, winId });
        this._bindControls(win, id);
        this._makeDraggable(win);
        OSFusion.sounds.play('open');
        OSFusion.osUI?.updateTaskbar?.();
        return win;
    },

    _bindControls(win, id) {
        win.querySelector('[data-close]').onclick = () => this.close(id);
        win.querySelector('[data-minimize]').onclick = () => this.minimize(id);
        win.querySelector('[data-maximize]').onclick = () => this.toggleMaximize(id);
    },

    _makeDraggable(el) {
        const header = el.querySelector('[data-drag]');
        let dragging = false, offX, offY, startW, startH;
        header.addEventListener('mousedown', e => {
            if (el.classList.contains('maximized')) return;
            dragging = true;
            offX = e.clientX - el.offsetLeft;
            offY = e.clientY - el.offsetTop;
            el.style.zIndex = ++OSFusion.state.globalZ;
        });
        const onMove = e => {
            if (!dragging) return;
            el.style.left = Math.max(0, e.clientX - offX) + 'px';
            el.style.top = Math.max(0, e.clientY - offY) + 'px';
        };
        const onUp = () => { dragging = false; };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        el._cleanupDrag = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        };
    },

    close(id) {
        const idx = OSFusion.state.windowsList.findIndex(w => w.id === id);
        if (idx === -1) return;
        const w = OSFusion.state.windowsList[idx];
        w.element._cleanupDrag?.();
        w.element.classList.add('window-closing');
        OSFusion.sounds.play('close');
        setTimeout(() => {
            w.element.remove();
            OSFusion.state.windowsList.splice(idx, 1);
            OSFusion.osUI?.updateTaskbar?.();
        }, 200);
    },

    closeAll() {
        [...OSFusion.state.windowsList].forEach(w => this.close(w.id));
    },

    minimize(id) {
        const w = OSFusion.state.windowsList.find(x => x.id === id);
        if (!w) return;
        w.element.classList.add('minimized');
        OSFusion.state.minimizedWindows.add(id);
        OSFusion.sounds.play('click');
        OSFusion.osUI?.updateTaskbar?.();
    },

    restore(id) {
        const w = OSFusion.state.windowsList.find(x => x.id === id);
        if (!w) return;
        w.element.classList.remove('minimized', 'maximized');
        w.element.style.width = w._prevW || '620px';
        w.element.style.height = w._prevH || '480px';
        w.element.style.left = w._prevL || '80px';
        w.element.style.top = w._prevT || '60px';
        OSFusion.state.minimizedWindows.delete(id);
        w.element.style.zIndex = ++OSFusion.state.globalZ;
        OSFusion.osUI?.updateTaskbar?.();
    },

    toggleMaximize(id) {
        const w = OSFusion.state.windowsList.find(x => x.id === id);
        if (!w) return;
        const el = w.element;
        if (el.classList.contains('maximized')) {
            el.classList.remove('maximized');
            el.style.width = w._prevW || ''; el.style.height = w._prevH || '';
            el.style.left = w._prevL || ''; el.style.top = w._prevT || '';
        } else {
            w._prevW = el.style.width; w._prevH = el.style.height;
            w._prevL = el.style.left; w._prevT = el.style.top;
            el.classList.add('maximized');
            el.style.left = ''; el.style.top = ''; el.style.width = ''; el.style.height = '';
        }
        OSFusion.sounds.play('click');
    },

    focus(id) {
        const w = OSFusion.state.windowsList.find(x => x.id === id);
        if (w) w.element.style.zIndex = ++OSFusion.state.globalZ;
    }
};

