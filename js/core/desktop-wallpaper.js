/**
 * Desktop wallpaper — presets, custom uploads (IndexedDB for large images)
 */
OSFusion.desktopWallpaper = {
    _urlCache: {},
    _hydrated: false,

    getPresets() {
        return OSFusion.WALLPAPERS[OSFusion.state.currentOS] || [];
    },

    getCustom() {
        try {
            const raw = JSON.parse(localStorage.getItem(OSFusion.CONFIG.storageKeys.desktopCustom) || '[]');
            return raw.map(c => (c.dataUrl ? { id: c.id, name: c.name } : c));
        } catch {
            return [];
        }
    },

    saveCustom(list) {
        localStorage.setItem(OSFusion.CONFIG.storageKeys.desktopCustom, JSON.stringify(list));
    },

    getStoredRef() {
        return localStorage.getItem(OSFusion.CONFIG.storageKeys.wallpaper);
    },

    getAll() {
        const custom = this.getCustom().map(c => {
            const ref = `idb:${c.id}`;
            return {
                id: c.id,
                name: c.name,
                ref,
                path: this._urlCache[ref] || ''
            };
        });
        return [...this.getPresets(), ...custom];
    },

    resolveWallpaper(ref) {
        if (!ref) return null;
        if (ref.startsWith('idb:')) return this._urlCache[ref] || null;
        if (ref.startsWith('data:')) return OSFusion.utils.toDisplayUrl(ref);
        return ref;
    },

    getCurrent() {
        const ref = this.getStoredRef();
        return this.resolveWallpaper(ref) || ref || OSFusion.getProfile().defaultWallpaper;
    },

    getCurrentRef() {
        return this.getStoredRef() || OSFusion.getProfile().defaultWallpaper;
    },

    async hydrate() {
        if (this._hydrated) {
            this.apply();
            return;
        }
        let raw = [];
        try {
            raw = JSON.parse(localStorage.getItem(OSFusion.CONFIG.storageKeys.desktopCustom) || '[]');
        } catch { /* ignore */ }

        const custom = [];
        let migrated = false;

        for (const c of raw) {
            if (c.dataUrl) {
                await this._persist(c.id, c.dataUrl);
                custom.push({ id: c.id, name: c.name });
                migrated = true;
            } else {
                await this._loadIntoCache(c.id);
                custom.push({ id: c.id, name: c.name });
            }
        }

        if (migrated || raw.some(c => c.dataUrl)) this.saveCustom(custom);

        const saved = this.getStoredRef();
        if (saved?.startsWith('data:')) {
            const id = 'desk-migrated-' + Date.now();
            await this._persist(id, saved);
            const list = this.getCustom();
            list.push({ id, name: 'Uploaded' });
            if (list.length > 8) list.shift();
            this.saveCustom(list);
            localStorage.setItem(OSFusion.CONFIG.storageKeys.wallpaper, `idb:${id}`);
        } else if (saved?.startsWith('idb:')) {
            const id = saved.slice(4);
            await this._loadIntoCache(id);
        }

        this._hydrated = true;
        this.apply();
    },

    async _loadIntoCache(id) {
        const ref = `idb:${id}`;
        if (this._urlCache[ref]) return;
        if (!OSFusion.state.db) return;
        const file = await OSFusion.db.getFile(`/wallpapers/${id}`);
        if (file?.content) {
            this._urlCache[ref] = OSFusion.utils.toDisplayUrl(file.content);
        }
    },

    async _persist(id, dataUrl) {
        if (!OSFusion.state.db) await OSFusion.db.init();
        await OSFusion.db.saveFile(`/wallpapers/${id}`, dataUrl, dataUrl.length, 'image', 'base64');
        this._urlCache[`idb:${id}`] = OSFusion.utils.toDisplayUrl(dataUrl);
    },

    apply() {
        const desktop = document.getElementById('desktop');
        if (!desktop) return;
        const ref = this.getStoredRef();
        const url = this.resolveWallpaper(ref) || OSFusion.getProfile().defaultWallpaper;
        desktop.style.backgroundImage = OSFusion.utils.toCssUrl(url);
        desktop.style.backgroundSize = 'cover';
        desktop.style.backgroundPosition = 'center';
        desktop.style.backgroundRepeat = 'no-repeat';
    },

    set(pathOrRef) {
        localStorage.setItem(OSFusion.CONFIG.storageKeys.wallpaper, pathOrRef);
        this.apply();
        OSFusion.weather?.apply?.();
        OSFusion.sounds?.play('success');
    },

    async upload(file) {
        if (!file || !file.type.startsWith('image/')) {
            alert('Please choose an image file (JPG, PNG, GIF, WebP).');
            return;
        }
        if (file.size > 4 * 1024 * 1024) {
            alert('Image is too large. Please use a file under 4 MB.');
            return;
        }

        const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

        const id = 'desk-custom-' + Date.now();
        const entry = {
            id,
            name: file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'My Wallpaper'
        };

        try {
            await this._persist(id, dataUrl);
        } catch (err) {
            console.error('Wallpaper save failed:', err);
            alert('Could not save wallpaper. Try a smaller image.');
            return;
        }

        const custom = this.getCustom();
        custom.push(entry);
        if (custom.length > 8) {
            const removed = custom.shift();
            delete this._urlCache[`idb:${removed.id}`];
        }
        this.saveCustom(custom);
        localStorage.setItem(OSFusion.CONFIG.storageKeys.wallpaper, `idb:${id}`);
        this.apply();
        OSFusion.desktop?.applyWallpaper?.();
        OSFusion.notifications?.push('Desktop', 'Wallpaper updated');
        return entry;
    },

    renderThumbHtml(w, index, currentRef, extraClass = '') {
        const ref = w.ref || w.path;
        const active = ref === currentRef ? ' active' : '';
        const src = String(w.path || w.ref || '').replace(/"/g, '&quot;');
        return `<div class="wp-thumb desktop-wp-thumb${extraClass}${active}" data-desk-idx="${index}" data-desk-ref="${OSFusion.utils.escapeHtml(ref)}" title="${OSFusion.utils.escapeHtml(w.name)}">
            <img class="wp-thumb-img" src="${src}" alt="" loading="lazy"/>
            <span class="wp-thumb-label">${OSFusion.utils.escapeHtml(w.name)}</span>
        </div>`;
    },

    bindUploadInput(input, onDone) {
        if (!input || input._deskUploadBound) return;
        input._deskUploadBound = true;
        input.addEventListener('change', async e => {
            const file = e.target.files?.[0];
            if (file) {
                await this.upload(file);
                onDone?.();
            }
            e.target.value = '';
        });
    }
};
