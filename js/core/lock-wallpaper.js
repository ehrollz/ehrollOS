/**
 * Lock screen background — apply, presets, custom uploads (IndexedDB for large images)
 */
OSFusion.lockWallpaper = {
    _builtIn: null,
    _urlCache: {},
    _hydrated: false,

    getBuiltIn() {
        if (!this._builtIn) {
            this._builtIn = [
                { id: 'lock-default', name: 'Neo Dark', path: 'assets/wallpapers/lock-default.svg' },
                { id: 'lock-win', name: 'Aurora Blue', path: 'assets/wallpapers/windows-default.svg' },
                { id: 'lock-win-night', name: 'Midnight', path: 'assets/wallpapers/windows-night.svg' },
                { id: 'lock-mac', name: 'Sequoia Dark', path: 'assets/wallpapers/macos-default.svg' },
                { id: 'lock-mac-sunset', name: 'Golden Hour', path: 'assets/wallpapers/macos-sunset.svg' },
                { id: 'lock-ubu', name: 'Aubergine', path: 'assets/wallpapers/ubuntu-default.svg' }
            ];
        }
        return this._builtIn;
    },

    getCustom() {
        try {
            const raw = JSON.parse(localStorage.getItem(OSFusion.CONFIG.storageKeys.lockCustom) || '[]');
            return raw.map(c => (c.dataUrl ? { id: c.id, name: c.name } : c));
        } catch {
            return [];
        }
    },

    saveCustom(list) {
        localStorage.setItem(OSFusion.CONFIG.storageKeys.lockCustom, JSON.stringify(list));
    },

    getStoredRef() {
        return localStorage.getItem(OSFusion.CONFIG.storageKeys.lockWallpaper);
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
        return [...this.getBuiltIn(), ...custom];
    },

    resolveWallpaper(ref) {
        if (!ref) return null;
        if (ref.startsWith('idb:')) return this._urlCache[ref] || null;
        if (ref.startsWith('data:')) return OSFusion.utils.toDisplayUrl(ref);
        return ref;
    },

    getCurrent() {
        const ref = this.getStoredRef();
        return this.resolveWallpaper(ref) || ref || OSFusion.WALLPAPERS.lock;
    },

    getCurrentRef() {
        return this.getStoredRef() || OSFusion.WALLPAPERS.lock;
    },

    async hydrate() {
        if (this._hydrated) {
            this.apply();
            return;
        }
        let raw = [];
        try {
            raw = JSON.parse(localStorage.getItem(OSFusion.CONFIG.storageKeys.lockCustom) || '[]');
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
            const id = 'lock-migrated-' + Date.now();
            await this._persist(id, saved);
            const list = this.getCustom();
            list.push({ id, name: 'Uploaded' });
            if (list.length > 8) list.shift();
            this.saveCustom(list);
            localStorage.setItem(OSFusion.CONFIG.storageKeys.lockWallpaper, `idb:${id}`);
        } else if (saved?.startsWith('idb:')) {
            await this._loadIntoCache(saved.slice(4));
        }

        this._hydrated = true;
        this.apply();
    },

    async _loadIntoCache(id) {
        const ref = `idb:${id}`;
        if (this._urlCache[ref]) return;
        if (!OSFusion.state.db) return;
        const file = await OSFusion.db.getFile(`/lockpapers/${id}`);
        if (file?.content) {
            this._urlCache[ref] = OSFusion.utils.toDisplayUrl(file.content);
        }
    },

    async _persist(id, dataUrl) {
        if (!OSFusion.state.db) await OSFusion.db.init();
        await OSFusion.db.saveFile(`/lockpapers/${id}`, dataUrl, dataUrl.length, 'image', 'base64');
        this._urlCache[`idb:${id}`] = OSFusion.utils.toDisplayUrl(dataUrl);
    },

    toBackgroundUrl(pathOrData) {
        const url = this.resolveWallpaper(pathOrData) || pathOrData;
        return OSFusion.utils.toCssUrl(url);
    },

    thumbSrc(pathOrData) {
        if (pathOrData?.startsWith('idb:')) {
            return this._urlCache[pathOrData] || '';
        }
        return pathOrData || '';
    },

    apply() {
        const ref = this.getStoredRef();
        const url = this.resolveWallpaper(ref) || OSFusion.WALLPAPERS.lock;
        const bg = document.getElementById('lockScreenBg');
        if (bg) {
            bg.style.backgroundImage = OSFusion.utils.toCssUrl(url);
            bg.style.backgroundSize = 'cover';
            bg.style.backgroundPosition = 'center';
            bg.style.backgroundRepeat = 'no-repeat';
        }
    },

    set(pathOrRef) {
        localStorage.setItem(OSFusion.CONFIG.storageKeys.lockWallpaper, pathOrRef);
        this.apply();
        this.syncActiveThumbs(pathOrRef);
        OSFusion.sounds?.play('success');
    },

    syncActiveThumbs(currentRef) {
        const all = this.getAll();
        document.querySelectorAll('.lock-wp-thumb, .lock-wp-thumb-settings').forEach(el => {
            const idx = +el.dataset.lockIdx;
            const item = all[idx];
            const itemRef = item?.ref || item?.path;
            el.classList.toggle('active', itemRef === currentRef);
        });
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

        const id = 'lock-custom-' + Date.now();
        const entry = {
            id,
            name: file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'My Photo'
        };

        try {
            await this._persist(id, dataUrl);
        } catch (err) {
            console.error('Lock wallpaper save failed:', err);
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
        localStorage.setItem(OSFusion.CONFIG.storageKeys.lockWallpaper, `idb:${id}`);
        this.apply();
        this.renderPickerGrid();
        OSFusion.notifications?.push('Lock Screen', 'Lock screen wallpaper updated');
    },

    escapeSrc(path) {
        return String(path).replace(/"/g, '&quot;');
    },

    renderThumbHtml(w, index, currentRef, extraClass = '') {
        const ref = w.ref || w.path;
        const active = ref === currentRef ? ' active' : '';
        const src = this.escapeSrc(w.path || this.thumbSrc(ref));
        return `<div class="lock-wp-thumb${extraClass}${active}" data-lock-idx="${index}" data-lock-ref="${OSFusion.utils.escapeHtml(ref)}" title="${OSFusion.utils.escapeHtml(w.name)}">
            <img class="lock-wp-thumb-img" src="${src}" alt="" loading="lazy"/>
            <span class="lock-wp-thumb-label">${OSFusion.utils.escapeHtml(w.name)}</span>
        </div>`;
    },

    renderPickerGrid() {
        const grid = document.getElementById('lockWpGrid');
        if (!grid) return;
        const all = this.getAll();
        const currentRef = this.getCurrentRef();
        grid.innerHTML = all.map((w, i) => this.renderThumbHtml(w, i, currentRef)).join('');
        grid.querySelectorAll('.lock-wp-thumb').forEach(t => {
            t.addEventListener('click', e => {
                e.stopPropagation();
                const item = all[+t.dataset.lockIdx];
                if (item) this.set(item.ref || item.path);
                document.getElementById('lockWallpaperPicker')?.classList.add('hidden');
            });
        });
    },

    bindUploadInput(input, onDone) {
        if (!input || input._lockUploadBound) return;
        input._lockUploadBound = true;
        input.addEventListener('change', async e => {
            const file = e.target.files?.[0];
            if (file) {
                await this.upload(file);
                onDone?.();
            }
            e.target.value = '';
        });
    },

    initPicker() {
        const btn = document.getElementById('lockBgBtn');
        const picker = document.getElementById('lockWallpaperPicker');
        if (!btn || !picker) return;

        this.renderPickerGrid();
        this.bindUploadInput(document.getElementById('lockWpUpload'));
        this.bindUploadInput(document.getElementById('lockWpUploadSettings'));

        btn.addEventListener('click', e => {
            e.stopPropagation();
            picker.classList.toggle('hidden');
            OSFusion.sounds?.play('click');
        });

        picker.addEventListener('click', e => e.stopPropagation());

        if (!this._docClickBound) {
            this._docClickBound = true;
            document.addEventListener('click', e => {
                if (picker.classList.contains('hidden')) return;
                if (picker.contains(e.target) || btn.contains(e.target)) return;
                picker.classList.add('hidden');
            });
        }
    }
};

OSFusion.getLockWallpapers = () => OSFusion.lockWallpaper.getAll();
OSFusion.getLockWallpaper = () => OSFusion.lockWallpaper.getCurrentRef();
