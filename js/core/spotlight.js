/**
 * Unified Spotlight-style search (Windows + macOS)
 */
OSFusion.spotlight = {
    panel: null,
    input: null,
    resultsEl: null,

    /** Build searchable items: apps, actions, quick links */
    getAllItems() {
        const items = OSFusion.commonApps.map(a => ({
            type: 'app',
            id: a.id,
            name: a.name,
            iconId: a.id,
            keywords: `${a.name} ${a.id} ${a.category}`.toLowerCase()
        }));
        items.push(
            { type: 'action', id: 'settings', name: 'Settings', iconId: 'settings', keywords: 'settings wallpaper theme' },
            { type: 'action', id: 'lock', name: 'Lock Screen', iconId: 'lock', keywords: 'lock screen sleep' },
            { type: 'action', id: 'holo', name: 'Holographic Launcher', iconId: 'holo', keywords: 'holo launcher apps' },
            { type: 'action', id: 'weather-rain', name: 'Weather: Rain', iconId: 'weather-rain', keywords: 'weather rain' },
            { type: 'action', id: 'weather-snow', name: 'Weather: Snow', iconId: 'weather-snow', keywords: 'weather snow' }
        );
        return items;
    },

    filter(query) {
        const q = query.toLowerCase().trim();
        const all = this.getAllItems();
        if (!q) return all.slice(0, 8);
        return all.filter(item => item.keywords.includes(q) || item.name.toLowerCase().includes(q)).slice(0, 12);
    },

    mount(panelId, inputId, resultsId) {
        this.panel = document.getElementById(panelId);
        this.input = document.getElementById(inputId);
        this.resultsEl = document.getElementById(resultsId);
        if (!this.panel || !this.input || this.input._spotlightBound) return;
        this.input._spotlightBound = true;

        this.input.addEventListener('input', () => this.render(this.input.value));
        this.input.addEventListener('keydown', e => {
            if (e.key === 'Escape') this.close();
            if (e.key === 'Enter') {
                const first = this.resultsEl?.querySelector('.spotlight-result');
                if (first) first.click();
            }
        });

        document.addEventListener('click', e => {
            if (!this.panel || this.panel.classList.contains('hidden')) return;
            if (!this.panel.contains(e.target) && !e.target.closest('[data-spotlight-trigger]')) {
                this.close();
            }
        });
    },

    open() {
        if (!this.panel) return;
        this.panel.classList.remove('hidden');
        if (this.input) {
            this.input.value = '';
            this.input.focus();
            this.render('');
        }
        OSFusion.sounds.play('click');
    },

    close() {
        this.panel?.classList.add('hidden');
    },

    toggle() {
        if (this.panel?.classList.contains('hidden')) this.open();
        else this.close();
    },

    render(query) {
        if (!this.resultsEl) return;
        const matches = this.filter(query);
        if (!matches.length) {
            this.resultsEl.innerHTML = '<p class="spotlight-empty">No results found</p>';
            return;
        }
        this.resultsEl.innerHTML = matches.map(item => `
            <div class="spotlight-result" data-type="${item.type}" data-id="${item.id}">
                ${OSFusion.icons.render(item.iconId || item.id, { size: 28 })}
                <span class="spotlight-result-name">${OSFusion.utils.escapeHtml(item.name)}</span>
            </div>`).join('');

        this.resultsEl.querySelectorAll('.spotlight-result').forEach(row => {
            row.addEventListener('click', () => this.activate(row.dataset.type, row.dataset.id));
        });
    },

    activate(type, id) {
        this.close();
        if (type === 'app') {
            OSFusion.apps.open(id);
            return;
        }
        switch (id) {
            case 'settings': OSFusion.apps.open('settings'); break;
            case 'lock': OSFusion.auth.lock(); break;
            case 'holo': OSFusion.holographicLauncher.toggle(); break;
            case 'weather-rain': OSFusion.weather.setMode('rain'); break;
            case 'weather-snow': OSFusion.weather.setMode('snow'); break;
        }
    }
};
