/**
 * OS UI router
 */

OSFusion.osUI = {
    render() {
        const desktop = document.getElementById('desktop');
        desktop.className = `desktop os-${OSFusion.state.currentOS}`;
        desktop.innerHTML = '';
        document.documentElement.style.setProperty('--accent', OSFusion.getAccent());

        let shell = '';
        if (OSFusion.state.currentOS === 'windows') {
            shell = OSFusion.osWindows.renderShell('');
            desktop.innerHTML = shell;
            OSFusion.osWindows.bind();
        } else if (OSFusion.state.currentOS === 'macos') {
            shell = OSFusion.osMacos.renderShell();
            desktop.innerHTML = shell;
            OSFusion.osMacos.bind();
        } else {
            shell = OSFusion.osUbuntu.renderShell();
            desktop.innerHTML = shell;
            OSFusion.osUbuntu.bind();
        }
        OSFusion.desktop.applyWallpaper();
        OSFusion.weather.apply();
    },

    updateTaskbar() {
        if (OSFusion.state.currentOS === 'windows') OSFusion.osWindows.updateTaskbar();
    },

    /** Re-bind dock/start clicks after desktop HTML is rebuilt */
    bindAppLaunchers() {
        if (OSFusion.state.currentOS === 'windows') OSFusion.osWindows.bindApps();
        else if (OSFusion.state.currentOS === 'macos') OSFusion.osMacos.bindApps();
        else OSFusion.osUbuntu.bindApps();
    }
};

