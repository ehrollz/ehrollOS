/**
 * OS Fusion — Main entry point
 */
(async function init() {
    OSFusion.auth.init();
    try {
        await OSFusion.db.init();
        await OSFusion.desktopWallpaper.hydrate();
        await OSFusion.lockWallpaper.hydrate();
    } catch (e) {
        console.warn('Init:', e);
    }
    document.documentElement.style.setProperty('--accent', OSFusion.getAccent());
})();
