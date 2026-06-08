/**
 * OS Fusion — Configuration & app registry
 */
/* Single global namespace — do not redeclare OSFusion in other script files */
var OSFusion = window.OSFusion || {};
window.OSFusion = OSFusion;

OSFusion.CONFIG = {
    defaultPassword: 'osfusion',
    dbName: 'OS_Fusion_NextGen',
    dbVersion: 4,
    storageKeys: {
        os: 'prefOS',
        password: 'osfusionPassword',
        wallpaper: 'desktopWallpaper',
        desktopCustom: 'desktopCustomWallpapers',
        lockWallpaper: 'lockScreenWallpaper',
        lockCustom: 'lockScreenCustomWallpapers',
        weather: 'weatherMode',
        notes: 'stickyNotesData'
    }
};

OSFusion.WALLPAPERS = {
    windows: [
        { id: 'win-default', name: 'Aurora Blue', path: 'assets/wallpapers/windows-default.svg' },
        { id: 'win-night', name: 'Midnight', path: 'assets/wallpapers/windows-night.svg' }
    ],
    macos: [
        { id: 'mac-default', name: 'Sequoia Dark', path: 'assets/wallpapers/macos-default.svg' },
        { id: 'mac-sunset', name: 'Golden Hour', path: 'assets/wallpapers/macos-sunset.svg' }
    ],
    ubuntu: [
        { id: 'ubu-default', name: 'Aubergine', path: 'assets/wallpapers/ubuntu-default.svg' }
    ],
    lock: 'assets/wallpapers/lock-default.svg'
};

OSFusion.osProfiles = {
    windows: {
        name: 'Windows 11 Neo',
        accent: '#0078d4',
        defaultWallpaper: 'assets/wallpapers/windows-default.svg',
        shellLabel: 'PowerShell 7'
    },
    macos: {
        name: 'macOS Sequoia',
        accent: '#0a84ff',
        defaultWallpaper: 'assets/wallpapers/macos-default.svg',
        shellLabel: 'zsh 5.9'
    },
    ubuntu: {
        name: 'Ubuntu 24.04 LTS',
        accent: '#e95420',
        defaultWallpaper: 'assets/wallpapers/ubuntu-default.svg',
        shellLabel: 'bash 5.2'
    }
};

OSFusion.commonApps = [
    { id: 'files', name: 'Files', category: 'system' },
    { id: 'terminal', name: 'Terminal', category: 'system' },
    { id: 'calculator', name: 'Calculator', category: 'utility' },
    { id: 'notepad', name: 'Notepad', category: 'utility' },
    { id: 'stickyNotes', name: 'Sticky Notes', category: 'utility' },
    { id: 'systemMonitor', name: 'System Monitor', category: 'system' },
    { id: 'settings', name: 'Settings', category: 'system' },
    { id: 'browser', name: 'Neo Browser', category: 'internet' }
];

window.OSFusion = OSFusion;
