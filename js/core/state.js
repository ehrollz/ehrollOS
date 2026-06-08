/**
 * Global application state
 */

OSFusion.state = {
    currentOS: 'windows',
    windowsList: [],
    nextWinId: 1,
    globalZ: 2000,
    db: null,
    currentFilePath: '/',
    activeClockInterval: null,
    minimizedWindows: new Set(),
    workspaceIndex: 0,
    weatherMode: 'clear',
    bootComplete: false,
    iconPositions: {},
    contextMenuTarget: null
};

OSFusion.getProfile = () => OSFusion.osProfiles[OSFusion.state.currentOS];
OSFusion.getAccent = () => OSFusion.getProfile().accent;

OSFusion.getWallpaper = () => {
    if (OSFusion.desktopWallpaper?.getCurrent) {
        return OSFusion.desktopWallpaper.getCurrent();
    }
    const saved = localStorage.getItem(OSFusion.CONFIG.storageKeys.wallpaper);
    if (saved) return saved;
    return OSFusion.getProfile().defaultWallpaper;
};

