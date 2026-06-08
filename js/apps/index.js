/**
 * Application launchers and content builders
 */

OSFusion.apps = {
    async open(appId, appName) {
        const app = OSFusion.commonApps.find(a => a.id === appId);
        const name = appName || app?.name || appId;
        try {
            if (!OSFusion.state.db && OSFusion.db?.init) {
                await OSFusion.db.init();
            }
            switch (appId) {
                case 'files': return await this.openFiles();
                case 'terminal': return this.openTerminal();
                case 'calculator': return this.openCalculator();
                case 'notepad': return this.openNotepad();
                case 'stickyNotes': return this.openStickyNotes();
                case 'systemMonitor': return this.openSystemMonitor();
                case 'settings': return this.openSettings();
                case 'browser': return this.openBrowser();
                default:
                    OSFusion.windowManager.open(name, `<p>App "${OSFusion.utils.escapeHtml(name)}" is loading...</p>`);
            }
        } catch (err) {
            console.error('Failed to open app:', appId, err);
            OSFusion.notifications?.push?.('Could not open app', `${name}: ${err.message || 'Unknown error'}`);
        }
    },

    async openFiles() {
        OSFusion.state.currentFilePath = '/';
        const html = await OSFusion.fileExplorer.render();
        OSFusion.windowManager.open('Files', html, { appId: 'files', fixedId: 'fileExplorerWindow', width: 700, height: 520 });
        OSFusion.fileExplorer.bindEvents();
    },

    openTerminal() {
        const shell = OSFusion.getProfile().shellLabel;
        const accent = OSFusion.getAccent();
        const html = `
            <div class="terminal-app" data-terminal>
                <div class="terminal-output" id="termOutput"></div>
                <div class="terminal-input-row">
                    <span class="term-prompt" style="color:${accent}">user@osfusion:~$</span>
                    <input type="text" class="terminal-input" id="termInput" placeholder="Type help" autocomplete="off"/>
                </div>
            </div>`;
        const win = OSFusion.windowManager.open('Terminal', html, { appId: 'terminal', width: 640, height: 420 });
        setTimeout(() => OSFusion.terminal.init(win), 50);
    },

    openCalculator() {
        const html = `
            <div class="calculator-app">
                <input type="text" class="calc-display" id="calcDisplay" readonly value="0"/>
                <div class="calc-grid">
                    ${['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='].map(k =>
                        `<button class="calc-btn${['÷','×','−','+','='].includes(k)?' op':''}" data-key="${k}">${k}</button>`
                    ).join('')}
                </div>
            </div>`;
        const win = OSFusion.windowManager.open('Calculator', html, { appId: 'calculator', width: 320, height: 440 });
        setTimeout(() => this._bindCalculator(win), 50);
    },

    _bindCalculator(win) {
        const display = win.querySelector('#calcDisplay');
        let current = '0';
        const update = v => { current = String(v); display.value = current; };
        win.querySelectorAll('.calc-btn').forEach(btn => {
            btn.onclick = () => {
                OSFusion.sounds.play('click');
                const k = btn.dataset.key;
                if (k === 'C') update('0');
                else if (k === '=') {
                    const r = OSFusion.utils.safeEvalMath(current.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-'));
                    update(r != null ? r : 'Error');
                } else if (k === '±') update(parseFloat(current) * -1);
                else if (k === '%') update(parseFloat(current) / 100);
                else if (current === '0' && k !== '.') update(k);
                else update(current + k);
            };
        });
    },

    openNotepad() {
        const saved = localStorage.getItem('notepadContent') || '';
        const html = `<textarea class="notepad-area" id="notepadArea" placeholder="Start typing...">${OSFusion.utils.escapeHtml(saved)}</textarea>
            <div class="notepad-bar"><button class="file-btn" id="notepadSave">Save</button></div>`;
        const win = OSFusion.windowManager.open('Notepad', html, { appId: 'notepad', width: 560, height: 400 });
        win.querySelector('#notepadSave').onclick = () => {
            localStorage.setItem('notepadContent', win.querySelector('#notepadArea').value);
            OSFusion.sounds.play('success');
        };
    },

    openStickyNotes() {
        const saved = localStorage.getItem(OSFusion.CONFIG.storageKeys.notes) || '';
        const html = `<textarea class="sticky-area" id="stickyArea">${OSFusion.utils.escapeHtml(saved)}</textarea>`;
        const win = OSFusion.windowManager.open('Sticky Notes', html, { appId: 'stickyNotes', width: 300, height: 280 });
        const area = win.querySelector('#stickyArea');
        area.oninput = OSFusion.utils.debounce(() => {
            localStorage.setItem(OSFusion.CONFIG.storageKeys.notes, area.value);
        }, 400);
    },

    openSystemMonitor() {
        const accent = OSFusion.getAccent();
        const html = `<div class="monitor-app">
            <h3>System Performance</h3>
            <div class="monitor-stats">
                <div class="stat"><span>CPU</span><div class="stat-bar"><div class="stat-fill" id="cpuBar" style="background:${accent}"></div></div><span id="cpuVal">0%</span></div>
                <div class="stat"><span>RAM</span><div class="stat-bar"><div class="stat-fill" id="ramBar" style="background:${accent}"></div></div><span id="ramVal">0 GB</span></div>
                <div class="stat"><span>OS</span><span id="osVal">${OSFusion.getProfile().name}</span></div>
            </div>
            <canvas id="monitorCanvas" width="500" height="140"></canvas>
        </div>`;
        const win = OSFusion.windowManager.open('System Monitor', html, { appId: 'systemMonitor', width: 540, height: 380 });
        setTimeout(() => OSFusion.systemMonitor.init(win), 50);
    },

    openSettings() {
        const deskWpList = OSFusion.desktopWallpaper.getAll();
        const currentDesk = OSFusion.desktopWallpaper.getCurrentRef();
        const lockWpList = OSFusion.getLockWallpapers();
        const currentLock = OSFusion.getLockWallpaper();

        let win;
        const refreshSettingsWallpapers = () => {
            if (!win) return;
            const deskGrid = win.querySelector('#wallpaperGrid');
            const lockGrid = win.querySelector('#lockWallpaperGrid');
            if (deskGrid) {
                const list = OSFusion.desktopWallpaper.getAll();
                const cur = OSFusion.desktopWallpaper.getCurrentRef();
                deskGrid.innerHTML = list.map((w, i) =>
                    OSFusion.desktopWallpaper.renderThumbHtml(w, i, cur)).join('');
                bindDesktopThumbs();
            }
            if (lockGrid) {
                const list = OSFusion.getLockWallpapers();
                const cur = OSFusion.getLockWallpaper();
                lockGrid.innerHTML = list.map((w, i) =>
                    OSFusion.lockWallpaper.renderThumbHtml(w, i, cur, ' lock-wp-thumb-settings wp-thumb')).join('');
                bindLockThumbs();
            }
        };

        const html = `<div class="settings-app">
            <h3>Settings</h3>
            <section>
                <h4>Desktop Wallpaper</h4>
                <label class="wp-upload-btn">
                    <input type="file" id="desktopWpUpload" accept="image/*" hidden/>
                    <span class="wp-upload-icon wp-upload-icon-slot"></span>
                    <span class="wp-upload-text"><strong>Upload Desktop Wallpaper</strong><br><small>JPG, PNG, GIF, WebP — max 4 MB</small></span>
                </label>
                <div class="wallpaper-grid" id="wallpaperGrid">
                    ${deskWpList.map((w, i) => OSFusion.desktopWallpaper.renderThumbHtml(w, i, currentDesk)).join('')}
                </div>
            </section>
            <section>
                <h4>Lock Screen Wallpaper</h4>
                <label class="wp-upload-btn wp-upload-lock">
                    <input type="file" id="lockWpUploadSettings" accept="image/*" hidden/>
                    <span class="wp-upload-icon wp-upload-icon-slot"></span>
                    <span class="wp-upload-text"><strong>Upload Lock Screen Wallpaper</strong><br><small>JPG, PNG, GIF, WebP — max 4 MB</small></span>
                </label>
                <div class="wallpaper-grid" id="lockWallpaperGrid">
                    ${lockWpList.map((w, i) => OSFusion.lockWallpaper.renderThumbHtml(w, i, currentLock, ' lock-wp-thumb-settings wp-thumb')).join('')}
                </div>
            </section>
            <section>
                <h4>Change Password</h4>
                <div class="settings-password">
                    <input type="password" id="settingsCurrentPw" class="settings-input" placeholder="Current password" autocomplete="current-password"/>
                    <input type="password" id="settingsNewPw" class="settings-input" placeholder="New password" autocomplete="new-password"/>
                    <input type="password" id="settingsConfirmPw" class="settings-input" placeholder="Confirm new password" autocomplete="new-password"/>
                    <button type="button" class="file-btn" id="settingsChangePwBtn">Update Password</button>
                    <p class="settings-pw-msg" id="settingsPwMsg"></p>
                </div>
            </section>
            <section><h4>Weather Simulation</h4>
                <select id="weatherSelect">
                    <option value="clear">Clear</option><option value="rain">Rain</option>
                    <option value="snow">Snow</option><option value="sunset">Sunset</option><option value="night">Night</option>
                </select>
            </section>
        </div>`;

        win = OSFusion.windowManager.open('Settings', html, { appId: 'settings', width: 500, height: 680 });

        const bindDesktopThumbs = () => {
            win.querySelectorAll('#wallpaperGrid .desktop-wp-thumb').forEach(t => {
                t.onclick = () => {
                    const w = OSFusion.desktopWallpaper.getAll()[+t.dataset.deskIdx];
                    if (w) OSFusion.desktopWallpaper.set(w.ref || w.path);
                    refreshSettingsWallpapers();
                };
            });
        };
        const bindLockThumbs = () => {
            win.querySelectorAll('#lockWallpaperGrid .lock-wp-thumb').forEach(t => {
                t.onclick = () => {
                    const w = OSFusion.getLockWallpapers()[+t.dataset.lockIdx];
                    if (w) OSFusion.lockWallpaper.set(w.ref || w.path);
                    refreshSettingsWallpapers();
                };
            });
        };

        bindDesktopThumbs();
        bindLockThumbs();
        win.querySelectorAll('.wp-upload-icon-slot').forEach((slot, i) => {
            const icon = i === 0 ? 'palette' : 'lock';
            slot.innerHTML = OSFusion.icons.render(icon, { size: 22, class: 'app-icon--inline' });
        });
        OSFusion.desktopWallpaper.bindUploadInput(win.querySelector('#desktopWpUpload'), refreshSettingsWallpapers);
        OSFusion.lockWallpaper.bindUploadInput(win.querySelector('#lockWpUploadSettings'), refreshSettingsWallpapers);

        const weather = win.querySelector('#weatherSelect');
        weather.value = OSFusion.state.weatherMode;
        weather.onchange = () => OSFusion.weather.setMode(weather.value);

        const pwMsg = win.querySelector('#settingsPwMsg');
        const showPwMsg = (text, ok) => {
            if (!pwMsg) return;
            pwMsg.textContent = text;
            pwMsg.className = 'settings-pw-msg' + (ok ? ' success' : ' error');
        };
        win.querySelector('#settingsChangePwBtn')?.addEventListener('click', () => {
            const current = win.querySelector('#settingsCurrentPw')?.value || '';
            const next = win.querySelector('#settingsNewPw')?.value || '';
            const confirm = win.querySelector('#settingsConfirmPw')?.value || '';
            if (next !== confirm) {
                showPwMsg('New passwords do not match.', false);
                return;
            }
            const result = OSFusion.auth.changePassword(current, next);
            showPwMsg(result.message, result.ok);
            if (result.ok) {
                win.querySelector('#settingsCurrentPw').value = '';
                win.querySelector('#settingsNewPw').value = '';
                win.querySelector('#settingsConfirmPw').value = '';
                OSFusion.sounds.play('success');
                OSFusion.notifications?.push('Settings', 'Password updated');
            } else {
                OSFusion.sounds.play('close');
            }
        });
    },

    openBrowser() {
        const html = `<div class="browser-app">
            <div class="browser-bar">
                <button type="button" class="browser-nav-btn" data-browser-back title="Back">←</button>
                <input type="text" class="browser-url-input" data-browser-url value="osfusion://home" spellcheck="false"/>
                <button type="button" class="file-btn" data-browser-go>Go</button>
            </div>
            <div class="browser-content" data-browser-content>
                <div class="browser-home"><h2>🌐 Neo Browser</h2><p>Offline browser — try: osfusion://about, osfusion://apps, osfusion://help</p></div>
            </div>
        </div>`;
        const win = OSFusion.windowManager.open('Neo Browser', html, { appId: 'browser', width: 680, height: 480 });
        const urlInput = win.querySelector('[data-browser-url]');
        const content = win.querySelector('[data-browser-content]');
        const history = ['osfusion://home'];
        let historyIndex = 0;

        const renderPage = (rawUrl) => {
            const url = rawUrl.trim().toLowerCase();
            let htmlPage = '';
            if (url === 'osfusion://home' || url === 'home') {
                htmlPage = `<div class="browser-home"><h2>🌐 Neo Browser Home</h2>
                    <p>Welcome to OS Fusion offline browser.</p>
                    <ul class="browser-links">
                        <li><a href="#" data-nav="osfusion://about">About OS Fusion</a></li>
                        <li><a href="#" data-nav="osfusion://apps">Installed Apps</a></li>
                        <li><a href="#" data-nav="osfusion://help">Help & Shortcuts</a></li>
                    </ul></div>`;
            } else if (url.includes('about')) {
                htmlPage = `<div class="browser-home"><h2>About OS Fusion</h2><p>Next-gen desktop simulation — Windows, macOS, Ubuntu. Fully offline.</p></div>`;
            } else if (url.includes('apps')) {
                htmlPage = `<div class="browser-home"><h2>Installed Apps</h2><ul class="browser-links">${
                    OSFusion.commonApps.map(a => `<li><a href="#" data-open-app="${a.id}">${OSFusion.icons.app(a.id, { size: 16 })} ${OSFusion.utils.escapeHtml(a.name)}</a></li>`).join('')
                }</ul></div>`;
            } else if (url.includes('help')) {
                htmlPage = `<div class="browser-home"><h2>Help</h2><ul class="browser-links">
                    <li>Ctrl+L — Lock screen</li><li>Ctrl+H — Holographic launcher</li>
                    <li>Double-click desktop icons to open apps</li>
                </ul></div>`;
            } else {
                htmlPage = `<div class="browser-home"><p>🔌 Offline — cannot reach <strong>${OSFusion.utils.escapeHtml(rawUrl)}</strong></p>
                    <p>Try <a href="#" data-nav="osfusion://home">osfusion://home</a></p></div>`;
            }
            content.innerHTML = htmlPage;
            content.querySelectorAll('[data-nav]').forEach(a => {
                a.addEventListener('click', e => { e.preventDefault(); navigate(a.dataset.nav); });
            });
            content.querySelectorAll('[data-open-app]').forEach(a => {
                a.addEventListener('click', e => { e.preventDefault(); OSFusion.apps.open(a.dataset.openApp); });
            });
        };

        const navigate = (url, pushHistory = true) => {
            urlInput.value = url;
            renderPage(url);
            if (pushHistory) {
                history.splice(historyIndex + 1);
                history.push(url);
                historyIndex = history.length - 1;
            }
        };

        const go = () => navigate(urlInput.value.trim() || 'osfusion://home');
        win.querySelector('[data-browser-go]').addEventListener('click', go);
        urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        win.querySelector('[data-browser-back]').addEventListener('click', () => {
            if (historyIndex > 0) {
                historyIndex--;
                navigate(history[historyIndex], false);
            }
        });
        urlInput.addEventListener('click', e => e.stopPropagation());
        urlInput.addEventListener('mousedown', e => e.stopPropagation());
    },

    search(query) {
        const q = query.toLowerCase().trim();
        if (!q) return;
        const match = OSFusion.commonApps.find(a => a.name.toLowerCase().includes(q) || a.id.includes(q));
        if (match) this.open(match.id, match.name);
        else OSFusion.aiAssistant?.respond?.(`No app found for "${query}". Try: files, terminal, calculator`);
    }
};

