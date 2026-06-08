/**
 * Cinematic OS boot animation
 */

OSFusion.boot = {
    async play() {
        const os = OSFusion.state.currentOS;
        const profile = OSFusion.getProfile();
        const overlay = OSFusion.utils.createEl('div', `boot-screen boot-${os}`);
        overlay.innerHTML = `
            <div class="boot-logo">${OSFusion.icons.os(os, { size: 72 })}</div>
            <div class="boot-title">${OSFusion.utils.escapeHtml(profile.name)}</div>
            <div class="boot-bar"><div class="boot-progress"></div></div>
            <div class="boot-status">Initializing neural desktop...</div>`;
        document.body.appendChild(overlay);
        OSFusion.sounds.play('boot');
        await new Promise(r => setTimeout(r, 1600));
        overlay.classList.add('boot-fade-out');
        await new Promise(r => setTimeout(r, 600));
        overlay.remove();
        OSFusion.state.bootComplete = true;
    }
};

