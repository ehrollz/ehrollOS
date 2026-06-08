/**
 * OS-specific SVG icons — Windows (Fluent), macOS (squircle), Ubuntu (Yaru)
 */
OSFusion.icons = {
    render(id, opts = {}) {
        const os = opts.os || OSFusion.state?.currentOS || 'windows';
        const size = opts.size || 32;
        const extra = opts.class ? ` ${opts.class}` : '';
        let svg = this._get(id, os);
        const prefix = `ic-${os}-${id}-`;
        svg = svg.replace(/\bid="/g, `id="${prefix}`).replace(/url\(#/g, `url(#${prefix}`);
        return `<span class="app-icon app-icon--${os}${extra}" style="--icon-size:${size}px" aria-hidden="true">${svg}</span>`;
    },

    app(appId, opts = {}) {
        return this.render(appId, { class: 'app-icon--app', ...opts });
    },

    os(osId, opts = {}) {
        return this.render(`os-${osId}`, { os: osId, class: 'app-icon--os', size: opts.size || 28, ...opts });
    },

    _get(id, os) {
        const set = this._byOs[os] || this._byOs.windows;
        if (set[id]) return set[id];
        if (this._shared[id]) return this._shared[id];
        return set.default || this._byOs.windows.default;
    },

    _shared: {
        search: `<svg viewBox="0 0 48 48" fill="none"><circle cx="21" cy="21" r="8" stroke="currentColor" stroke-width="2.6"/><path d="M27 27l8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
        upload: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 30V14M24 14l-6 6M24 14l6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 32h20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
        palette: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 10a14 14 0 100 28c-2.8 0-4-1.5-4-3.5s1.2-3.5 4-3.5h1.5a3.5 3.5 0 000-7H24z" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="20" r="2" fill="currentColor"/><circle cx="24" cy="16" r="2" fill="currentColor"/><circle cx="30" cy="20" r="2" fill="currentColor"/></svg>`,
        activities: `<svg viewBox="0 0 48 48" fill="none"><rect x="14" y="14" width="8" height="8" rx="2" fill="currentColor"/><rect x="26" y="14" width="8" height="8" rx="2" fill="currentColor"/><rect x="14" y="26" width="8" height="8" rx="2" fill="currentColor"/><rect x="26" y="26" width="8" height="8" rx="2" fill="currentColor"/></svg>`,
        'weather-rain': `<svg viewBox="0 0 48 48" fill="none"><path d="M14 28h22a6 6 0 00-1-11.9A8 8 0 0014 28z" stroke="currentColor" stroke-width="2.2"/><path d="M18 34l-2 4M24 34l-2 4M30 34l-2 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
        'weather-snow': `<svg viewBox="0 0 48 48" fill="none"><path d="M14 26h22a6 6 0 00-1-11.9A8 8 0 0014 26z" stroke="currentColor" stroke-width="2.2"/><path d="M18 32v6M24 30v8M30 32v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        'os-windows': `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gWin)"/><path fill="#fff" d="M12 14h9v9h-9V14zm11 0h13v5H23v-5zm0 7h13v9H23v-9zM12 25h9v9h-9v-9z"/><defs><linearGradient id="gWin" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#4dabf7"/><stop offset="1" stop-color="#1971c2"/></linearGradient></defs></svg>`,
        'os-macos': `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gMac)"/><path fill="#fff" d="M30.2 26.5c-.1 2.8 2.3 3.7 2.4 3.7-.1.1-.4 1.2-1.2 2.4-.7 1-1.5 2.1-2.7 2.1-1.1 0-1.5-.7-2.9-.7-1.4 0-1.8.7-3 .7-1.2 0-2.1-1.1-2.8-2.2-1.5-2.3-2.6-6.5-1.1-9.3.8-1.4 2.2-2.3 3.7-2.3 1.1 0 2.2.8 2.9.8.7 0 2-.9 3.4-.8.6 0 2.3.2 3.4 1.7-.1.1-2 1.2-2 3.5zM25.5 14.5c.6-1.5 1.6-2.5 2.7-2.5.1 1.6-.5 3.1-1.1 4.1-.6 1-1.6 1.8-2.6 1.7-.1-1.6.5-2.8 1-3.3z"/><defs><linearGradient id="gMac" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#868e96"/><stop offset="1" stop-color="#343a40"/></linearGradient></defs></svg>`,
        'os-ubuntu': `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gUbu)"/><circle cx="24" cy="16" r="3" fill="#fff"/><circle cx="16" cy="28" r="3" fill="#fff"/><circle cx="32" cy="28" r="3" fill="#fff"/><path d="M24 19v4M21 26l-2 2M27 26l2 2" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><defs><linearGradient id="gUbu" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#ff922b"/><stop offset="1" stop-color="#e03131"/></linearGradient></defs></svg>`
    },

    _byOs: {
        /* ——— Windows 11 Fluent ——— */
        windows: {
            default: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="#5c5c6e"/><path d="M16 24h16M24 16v16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,

            files: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gF)"/><path d="M13 18h8l2 2h14c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H15c-1.1 0-2-.9-2-2V18z" fill="#FFC83D"/><path d="M13 18h8l2 2h14v-2H23l-2-2h-8v2z" fill="#FFD666"/><defs><linearGradient id="gF" x1="8" y1="8" x2="40" y2="40"><stop stop-color="#0078D4"/><stop offset="1" stop-color="#005a9e"/></linearGradient></defs></svg>`,

            terminal: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gT)"/><rect x="11" y="13" width="26" height="22" rx="4" fill="#0c0c0c"/><path d="M15 22l4 4-4 4M21 30h12" stroke="#63eb63" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gT" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#2d2d30"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient></defs></svg>`,

            calculator: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gC)"/><rect x="13" y="11" width="22" height="26" rx="3" fill="#f3f3f3"/><rect x="15" y="13" width="18" height="7" rx="1" fill="#e0e0e0"/><rect x="15" y="23" width="5" height="5" rx="1" fill="#0078D4"/><rect x="22" y="23" width="5" height="5" rx="1" fill="#666"/><rect x="29" y="23" width="5" height="5" rx="1" fill="#666"/><rect x="15" y="30" width="5" height="5" rx="1" fill="#666"/><rect x="22" y="30" width="5" height="5" rx="1" fill="#666"/><rect x="29" y="30" width="5" height="5" rx="1" fill="#0078D4"/><defs><linearGradient id="gC" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#e8e8e8"/><stop offset="1" stop-color="#c8c8c8"/></linearGradient></defs></svg>`,

            notepad: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gN)"/><path d="M15 12h14l4 4v22H15V12z" fill="#fff"/><path d="M29 12v4h4" stroke="#ccc" stroke-width="1.2"/><path d="M17 22h14M17 26h14M17 30h10" stroke="#0078D4" stroke-width="1.2" opacity=".5"/><defs><linearGradient id="gN" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#0078D4"/><stop offset="1" stop-color="#106ebe"/></linearGradient></defs></svg>`,

            stickyNotes: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gS)"/><path d="M14 14h20v22l-5-3-5 3-5-3-5 3V14z" fill="#fff4ce"/><path d="M17 20h14M17 24h12" stroke="#ca5010" stroke-width="1.2" opacity=".5"/><defs><linearGradient id="gS" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#ffb900"/><stop offset="1" stop-color="#d83b01"/></linearGradient></defs></svg>`,

            systemMonitor: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gM)"/><rect x="12" y="14" width="24" height="20" rx="3" fill="#1e1e1e"/><rect x="16" y="26" width="4" height="5" fill="#107c10"/><rect x="22" y="22" width="4" height="9" fill="#0078D4"/><rect x="28" y="18" width="4" height="13" fill="#8764b8"/><defs><linearGradient id="gM" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#3a3a3c"/><stop offset="1" stop-color="#252526"/></linearGradient></defs></svg>`,

            settings: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gSet)"/><circle cx="24" cy="24" r="5" stroke="#fff" stroke-width="2"/><path d="M24 13v4M24 31v4M13 24h4M31 24h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gSet" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#69797e"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient></defs></svg>`,

            browser: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gB)"/><circle cx="24" cy="24" r="10" fill="#fff"/><path d="M24 14v20M14 24h20" stroke="#0078D4" stroke-width="2"/><circle cx="24" cy="24" r="10" stroke="#0078D4" stroke-width="1.5" fill="none"/><defs><linearGradient id="gB" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#0078D4"/><stop offset="1" stop-color="#00bcf2"/></linearGradient></defs></svg>`,

            lock: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gL)"/><rect x="16" y="22" width="16" height="11" rx="2" fill="#fff"/><path d="M18 22v-3a6 6 0 0112 0v3" stroke="#fff" stroke-width="2.5"/><defs><linearGradient id="gL" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#69797e"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient></defs></svg>`,

            holo: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="8" fill="url(#gH)"/><path d="M24 11l2.2 6.8H33l-5.5 4 2.1 6.8-5.6-4.1-5.6 4.1 2.1-6.8-5.5-4h6.8L24 11z" fill="#fff"/><defs><linearGradient id="gH" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#8764b8"/><stop offset="1" stop-color="#5c2d91"/></linearGradient></defs></svg>`,

            notif: `<svg viewBox="0 0 48 48" fill="none"><path d="M14 32h20l-2-2.5c0-5.5 2.5-8.5 2.5-14a6 6 0 00-12 0c0 5.5 2.5 8.5 2.5 14L14 32z" stroke="currentColor" stroke-width="2.2"/><path d="M20 34a4 4 0 008 0" stroke="currentColor" stroke-width="2.2"/></svg>`,

            weather: `<svg viewBox="0 0 48 48" fill="none"><circle cx="18" cy="18" r="6" stroke="currentColor" stroke-width="2.2"/><path d="M14 32h22a6 6 0 00-1-11.9A8 8 0 0014 32z" stroke="currentColor" stroke-width="2.2"/></svg>`
        },

        /* ——— macOS squircle / Big Sur ——— */
        macos: {
            default: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#636366"/><path d="M16 24h16M24 16v16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,

            files: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gF)"/><path d="M24 14c-6 0-10 4-10 9v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V23c0-5-4-9-10-9z" fill="#fff" opacity=".95"/><path d="M18 20h12M18 24h12M18 28h8" stroke="#1a73e8" stroke-width="1.5" stroke-linecap="round" opacity=".4"/><circle cx="24" cy="19" r="4" fill="#1a73e8" opacity=".2"/><defs><linearGradient id="gF" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#5ac8fa"/><stop offset="1" stop-color="#007aff"/></linearGradient></defs></svg>`,

            terminal: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gT)"/><rect x="12" y="14" width="24" height="20" rx="6" fill="#1d1d1f"/><path d="M16 23l3.5 3.5L16 30M21.5 30h10.5" stroke="#32d74b" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gT" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#48484a"/><stop offset="1" stop-color="#1c1c1e"/></linearGradient></defs></svg>`,

            calculator: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gC)"/><rect x="14" y="12" width="20" height="24" rx="5" fill="#2c2c2e"/><rect x="16" y="14" width="16" height="6" rx="2" fill="#48484a"/><circle cx="19" cy="25" r="2" fill="#636366"/><circle cx="24" cy="25" r="2" fill="#636366"/><circle cx="29" cy="25" r="2" fill="#ff9f0a"/><circle cx="19" cy="31" r="2" fill="#636366"/><circle cx="24" cy="31" r="2" fill="#636366"/><circle cx="29" cy="31" r="2" fill="#ff9f0a"/><defs><linearGradient id="gC" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#8e8e93"/><stop offset="1" stop-color="#636366"/></linearGradient></defs></svg>`,

            notepad: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gN)"/><rect x="15" y="13" width="18" height="22" rx="3" fill="#fff"/><path d="M18 19h12M18 23h12M18 27h8" stroke="#c7c7cc" stroke-width="1.3" stroke-linecap="round"/><defs><linearGradient id="gN" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#ffd60a"/><stop offset="1" stop-color="#ff9f0a"/></linearGradient></defs></svg>`,

            stickyNotes: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gS)"/><path d="M16 15h16l3 3v17l-4-2.5-4 2.5-4-2.5-4 2.5-3-17z" fill="#fff9c4"/><path d="M19 21h10M19 25h8" stroke="#f9a825" stroke-width="1.2" opacity=".5"/><defs><linearGradient id="gS" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#ffcc02"/><stop offset="1" stop-color="#ff9500"/></linearGradient></defs></svg>`,

            systemMonitor: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gM)"/><rect x="13" y="15" width="22" height="18" rx="5" fill="#1c1c1e"/><path d="M17 28V26M22 28V22M27 28V18" stroke="#30d158" stroke-width="2.5" stroke-linecap="round"/><defs><linearGradient id="gM" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#636366"/><stop offset="1" stop-color="#3a3a3c"/></linearGradient></defs></svg>`,

            settings: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gSet)"/><circle cx="24" cy="26" r="6" stroke="#fff" stroke-width="2"/><path d="M24 12v4M24 36v4M12 24h4M32 24h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gSet" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#8e8e93"/><stop offset="1" stop-color="#48484a"/></linearGradient></defs></svg>`,

            browser: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gB)"/><circle cx="24" cy="24" r="11" fill="none" stroke="#fff" stroke-width="2"/><path d="M24 13a11 11 0 010 22c-3 0-5.5-4-5.5-11S21 13 24 13z" fill="#fff"/><path d="M24 13v22" stroke="#fff" stroke-width="1.5"/><defs><linearGradient id="gB" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#64d2ff"/><stop offset="1" stop-color="#0a84ff"/></linearGradient></defs></svg>`,

            lock: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gL)"/><rect x="17" y="23" width="14" height="10" rx="3" fill="#fff"/><path d="M19 23v-3a5 5 0 0110 0v3" stroke="#fff" stroke-width="2.5"/><defs><linearGradient id="gL" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#8e8e93"/><stop offset="1" stop-color="#48484a"/></linearGradient></defs></svg>`,

            holo: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#gH)"/><path d="M24 12l2 6.5H32l-5.2 3.8 2 6.5-4.8-3.5-4.8 3.5 2-6.5L16 18.5h6L24 12z" fill="#fff"/><defs><linearGradient id="gH" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#bf5af2"/><stop offset="1" stop-color="#5e5ce6"/></linearGradient></defs></svg>`,

            notif: `<svg viewBox="0 0 48 48" fill="none"><path d="M14 31h20c0-6-2.5-9-2.5-14a6 6 0 00-12 0c0 5 2.5 8 2.5 14z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 33a4 4 0 008 0" stroke="currentColor" stroke-width="2"/></svg>`,

            weather: `<svg viewBox="0 0 48 48" fill="none"><circle cx="17" cy="17" r="5.5" stroke="currentColor" stroke-width="2"/><path d="M13 31h22a6.5 6.5 0 00-.8-12.9A7.5 7.5 0 0013 31z" stroke="currentColor" stroke-width="2"/></svg>`
        },

        /* ——— Ubuntu Yaru ——— */
        ubuntu: {
            default: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="#5e5c64"/><path d="M16 24h16M24 16v16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,

            files: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gF)"/><path d="M14 17h7l2 2h13c.6 0 1 .4 1 1v15c0 .6-.4 1-1 1H15c-.6 0-1-.4-1-1V17z" fill="#e8b89a"/><path d="M14 17h7l2 2h-9v-2z" fill="#f5d0b8"/><path d="M17 24h14M17 28h10" stroke="#8b6f5e" stroke-width="1.2" opacity=".6"/><defs><linearGradient id="gF" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#99c1f1"/><stop offset="1" stop-color="#62a0ea"/></linearGradient></defs></svg>`,

            terminal: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gT)"/><rect x="12" y="14" width="24" height="20" rx="4" fill="#241f31"/><path d="M16 22l4 4-4 4M22 30h10" stroke="#33d17a" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gT" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#5e5c64"/><stop offset="1" stop-color="#3d3846"/></linearGradient></defs></svg>`,

            calculator: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gC)"/><rect x="14" y="12" width="20" height="24" rx="4" fill="#fafafa"/><rect x="16" y="14" width="16" height="6" rx="1" fill="#deddda"/><rect x="16" y="23" width="4" height="4" rx="1" fill="#77767b"/><rect x="22" y="23" width="4" height="4" rx="1" fill="#77767b"/><rect x="28" y="23" width="4" height="4" rx="1" fill="#e95420"/><rect x="16" y="29" width="4" height="4" rx="1" fill="#77767b"/><rect x="22" y="29" width="4" height="4" rx="1" fill="#77767b"/><rect x="28" y="29" width="4" height="4" rx="1" fill="#e95420"/><defs><linearGradient id="gC" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#deddda"/><stop offset="1" stop-color="#c0bfbc"/></linearGradient></defs></svg>`,

            notepad: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gN)"/><rect x="15" y="13" width="18" height="22" rx="2" fill="#fff"/><path d="M18 19h12M18 23h12M18 27h8" stroke="#62a0ea" stroke-width="1.2" opacity=".5"/><defs><linearGradient id="gN" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#99c1f1"/><stop offset="1" stop-color="#3584e4"/></linearGradient></defs></svg>`,

            stickyNotes: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gS)"/><path d="M15 14h18v20l-5-3-4 3-4-3-5 3V14z" fill="#f9f06b"/><path d="M18 20h12M18 24h10" stroke="#c64600" stroke-width="1.2" opacity=".4"/><defs><linearGradient id="gS" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#f9f06b"/><stop offset="1" stop-color="#e5a50a"/></linearGradient></defs></svg>`,

            systemMonitor: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gM)"/><rect x="13" y="15" width="22" height="18" rx="3" fill="#241f31"/><rect x="17" y="26" width="3" height="4" fill="#33d17a"/><rect x="22" y="22" width="3" height="8" fill="#62a0ea"/><rect x="27" y="19" width="3" height="11" fill="#c061cb"/><defs><linearGradient id="gM" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#5e5c64"/><stop offset="1" stop-color="#3d3846"/></linearGradient></defs></svg>`,

            settings: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gSet)"/><circle cx="24" cy="24" r="5" stroke="#fff" stroke-width="2"/><path d="M24 14v3M24 31v3M14 24h3M31 24h3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="gSet" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#e95420"/><stop offset="1" stop-color="#c64600"/></linearGradient></defs></svg>`,

            browser: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gB)"/><circle cx="24" cy="24" r="10" stroke="#fff" stroke-width="2"/><path d="M24 14c0 5.5-2 10-6 10s-6-4.5-6-10h12z" fill="#fff"/><circle cx="24" cy="24" r="4" fill="#3584e4"/><defs><linearGradient id="gB" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#62a0ea"/><stop offset="1" stop-color="#1c71d8"/></linearGradient></defs></svg>`,

            lock: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gL)"/><rect x="16" y="22" width="16" height="11" rx="2" fill="#fff"/><path d="M18 22v-3a6 6 0 0112 0v3" stroke="#fff" stroke-width="2.5"/><defs><linearGradient id="gL" x1="12" y1="12" x2="36" y2="36"><stop stop-color="#77767b"/><stop offset="1" stop-color="#5e5c64"/></linearGradient></defs></svg>`,

            holo: `<svg viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="10" fill="url(#gH)"/><path d="M24 11l2.5 7.6H34l-6 4.4 2.3 7-6.3-4.6-6.3 4.6 2.3-7-6-4.4h7.5L24 11z" fill="#fff"/><defs><linearGradient id="gH" x1="10" y1="10" x2="38" y2="38"><stop stop-color="#c061cb"/><stop offset="1" stop-color="#813d9c"/></linearGradient></defs></svg>`,

            notif: `<svg viewBox="0 0 48 48" fill="none"><path d="M14 32h20l-2-2.5c0-5.5 2.5-8.5 2.5-14a6 6 0 00-12 0c0 5.5 2.5 8.5 2.5 14L14 32z" stroke="currentColor" stroke-width="2.2"/><path d="M20 34a4 4 0 008 0" stroke="currentColor" stroke-width="2.2"/></svg>`,

            weather: `<svg viewBox="0 0 48 48" fill="none"><circle cx="18" cy="18" r="6" stroke="currentColor" stroke-width="2.2"/><path d="M14 32h22a6 6 0 00-1-11.9A8 8 0 0014 32z" stroke="currentColor" stroke-width="2.2"/></svg>`
        }
    }
};
