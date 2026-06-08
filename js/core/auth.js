/**
 * Lock screen & authentication
 */

OSFusion.auth = {
    getPassword() {
        return localStorage.getItem(OSFusion.CONFIG.storageKeys.password)
            || OSFusion.CONFIG.defaultPassword;
    },

    changePassword(current, next) {
        const cur = String(current || '').trim();
        const neu = String(next || '').trim();
        if (cur !== this.getPassword()) {
            return { ok: false, message: 'Current password is incorrect.' };
        }
        if (neu.length < 4) {
            return { ok: false, message: 'New password must be at least 4 characters.' };
        }
        if (cur === neu) {
            return { ok: false, message: 'Choose a different password.' };
        }
        localStorage.setItem(OSFusion.CONFIG.storageKeys.password, neu);
        return { ok: true, message: 'Password updated successfully.' };
    },

    init() {
        OSFusion.loadSavedOSPref();
        this._injectLockIcons();
        OSFusion.lockWallpaper.apply();
        OSFusion.lockWallpaper.initPicker();
        this.updateLockTime();
        setInterval(() => this.updateLockTime(), 1000);
        const input = document.getElementById('passwordInput');
        input?.addEventListener('keydown', e => {
            if (e.key === 'Enter') this.unlock();
        });
        document.querySelector('.unlock-btn')?.addEventListener('click', () => this.unlock());
        document.querySelectorAll('.os-option[data-os]').forEach(opt => {
            opt.addEventListener('click', () => this.selectOS(opt.dataset.os));
        });
    },

    _injectLockIcons() {
        const bgBtn = document.querySelector('.lock-bg-btn-icon');
        if (bgBtn) bgBtn.innerHTML = OSFusion.icons.render('palette', { size: 22, class: 'app-icon--inline' });
        document.querySelectorAll('.os-option-icon[data-os-icon]').forEach(el => {
            el.innerHTML = OSFusion.icons.os(el.dataset.osIcon, { size: 36 });
        });
        document.querySelectorAll('.wp-upload-icon-slot').forEach(el => {
            el.innerHTML = OSFusion.icons.render('upload', { size: 22, class: 'app-icon--inline' });
        });
    },

    updateLockTime() {
        const d = new Date();
        const t = document.getElementById('lockTime');
        const dt = document.getElementById('lockDate');
        if (t) t.textContent = OSFusion.utils.formatTime(d);
        if (dt) dt.textContent = OSFusion.utils.formatDate(d);
    },

    selectOS(os) {
        OSFusion.state.currentOS = os;
        document.querySelectorAll('.os-option').forEach(o => o.classList.remove('selected'));
        document.querySelector(`.os-option[data-os="${os}"]`)?.classList.add('selected');
        localStorage.setItem(OSFusion.CONFIG.storageKeys.os, os);
    },

    loadSavedOSPref() {
        const saved = localStorage.getItem(OSFusion.CONFIG.storageKeys.os);
        if (saved && OSFusion.osProfiles[saved]) OSFusion.state.currentOS = saved;
        document.querySelector(`.os-option[data-os="${OSFusion.state.currentOS}"]`)?.classList.add('selected');
    },

    async unlock() {
        const input = document.getElementById('passwordInput');
        if (!input || input.value.trim() !== this.getPassword()) {
            document.getElementById('errorMessage').style.display = 'block';
            OSFusion.sounds.play('close');
            setTimeout(() => { document.getElementById('errorMessage').style.display = 'none'; }, 2000);
            return;
        }
        document.getElementById('lockScreen').style.display = 'none';
        try {
            if (!OSFusion.state.db) {
                await OSFusion.db.init();
            }
            await OSFusion.desktopWallpaper.hydrate();
            await OSFusion.lockWallpaper.hydrate();
            await OSFusion.boot.play();
            document.getElementById('desktop').style.display = 'block';
            OSFusion.desktop.init();
            OSFusion.sounds.play('success');
            OSFusion.notifications.push('Welcome', `Booted into ${OSFusion.getProfile().name}`);
        } catch (err) {
            console.error('Desktop init failed:', err);
            document.getElementById('desktop').style.display = 'block';
            try { OSFusion.desktop.init(); } catch (e2) { console.error(e2); }
        }
    },

    lock() {
        OSFusion.windowManager.closeAll();
        document.getElementById('desktop').style.display = 'none';
        document.getElementById('lockScreen').style.display = 'flex';
        document.getElementById('passwordInput').value = '';
        OSFusion.lockWallpaper.apply();
        document.getElementById('lockWallpaperPicker')?.classList.add('hidden');
        OSFusion.sounds.play('close');
    },

    setLockWallpaper(path) {
        OSFusion.lockWallpaper.set(path);
    }
};

OSFusion.loadSavedOSPref = () => OSFusion.auth.loadSavedOSPref();
OSFusion.selectOS = os => OSFusion.auth.selectOS(os);
OSFusion.checkPassword = () => OSFusion.auth.unlock();
OSFusion.lockScreenNow = () => OSFusion.auth.lock();

window.checkPassword = () => OSFusion.auth.unlock();
window.selectOS = os => OSFusion.auth.selectOS(os);
window.lockScreenNow = () => OSFusion.auth.lock();
