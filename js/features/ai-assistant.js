/**
 * AI Desktop Assistant — floating interactive helper
 */

OSFusion.aiAssistant = {
    el: null,
    panel: null,
    open: false,

    init() {
        if (this.el?.isConnected) return;
        this.el = null;
        this.el = OSFusion.utils.createEl('div', 'ai-assistant', `
            <div class="ai-orb" id="aiOrb" title="Neo AI Assistant">✦</div>
            <div class="ai-panel hidden" id="aiPanel">
                <div class="ai-header"><span>NEO AI</span><button id="aiClose">✕</button></div>
                <div class="ai-messages" id="aiMessages"></div>
                <input type="text" class="ai-input" id="aiInput" placeholder="Ask me anything..."/>
            </div>`);
        document.body.appendChild(this.el);
        this.panel = this.el.querySelector('#aiPanel');
        this.el.querySelector('#aiOrb').onclick = () => this.toggle();
        this.el.querySelector('#aiClose').onclick = () => this.toggle();
        this.el.querySelector('#aiInput').onkeydown = e => {
            if (e.key === 'Enter') this.handleInput(e.target.value);
        };
        this.respond('Hello! I am Neo, your desktop AI. Try: "open files", "weather rain", "launch calculator"');
    },

    toggle() {
        this.open = !this.open;
        this.panel.classList.toggle('hidden', !this.open);
        OSFusion.sounds.play('open');
        if (this.open) this.el.querySelector('#aiInput').focus();
    },

    handleInput(text) {
        const q = text.trim().toLowerCase();
        if (!q) return;
        this.addMessage('user', text);
        this.el.querySelector('#aiInput').value = '';

        if (q.includes('open') || q.includes('launch')) {
            const apps = ['files', 'terminal', 'calculator', 'notepad', 'settings', 'browser', 'sticky', 'monitor', 'system'];
            const found = apps.find(a => q.includes(a.replace('system', 'monitor')));
            if (found) {
                const id = found === 'sticky' ? 'stickyNotes' : (found === 'monitor' ? 'systemMonitor' : found);
                OSFusion.apps.open(id);
                this.respond(`Opening ${id} for you.`);
                return;
            }
        }
        if (q.includes('weather')) {
            const modes = ['rain', 'snow', 'sunset', 'night', 'clear'];
            const m = modes.find(x => q.includes(x)) || 'clear';
            OSFusion.weather.setMode(m);
            this.respond(`Weather set to ${m}. Desktop adapting...`);
            return;
        }
        if (q.includes('lock')) { OSFusion.auth.lock(); this.respond('Locking system...'); return; }
        if (q.includes('launcher') || q.includes('hologram')) {
            OSFusion.holographicLauncher.toggle();
            this.respond('Activating holographic launcher.');
            return;
        }
        if (q.includes('help')) {
            this.respond('I can: open apps, change weather, launch holographic menu, lock screen.');
            return;
        }
        this.respond(this.getRandomResponse());
    },

    respond(text) {
        this.addMessage('ai', text);
    },

    addMessage(role, text) {
        const box = this.el.querySelector('#aiMessages');
        const msg = OSFusion.utils.createEl('div', `ai-msg ai-${role}`, OSFusion.utils.escapeHtml(text));
        box.appendChild(msg);
        box.scrollTop = box.scrollHeight;
        if (role === 'ai') {
            msg.classList.add('ai-typing');
            OSFusion.sounds.play('notify');
        }
    },

    getRandomResponse() {
        const r = [
            'Analyzing quantum desktop state... All systems nominal.',
            'I detect high creativity levels. Try the holographic launcher (Ctrl+H).',
            'Your virtual pet is waiting for attention on the desktop.',
            'Pro tip: Press Ctrl+L to lock, Escape to close top window.',
            'The holographic launcher responds to mouse movement. Try it!'
        ];
        return r[Math.floor(Math.random() * r.length)];
    }
};

