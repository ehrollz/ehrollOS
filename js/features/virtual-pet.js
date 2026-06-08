/**
 * Interactive Virtual Desktop Pet
 */

OSFusion.virtualPet = {
    el: null,
    x: 200,
    y: 300,
    dir: 1,
    state: 'walk',
    idleTimer: null,
    moveInterval: null,

    init() {
        if (this.el?.isConnected) return;
        this.el = null;
        this.el = OSFusion.utils.createEl('div', 'virtual-pet', `
            <div class="pet-body" id="petBody">🤖</div>
            <div class="pet-bubble hidden" id="petBubble">Tip: Try the holographic launcher!</div>`);
        document.body.appendChild(this.el);
        this.body = this.el.querySelector('#petBody');
        this.bubble = this.el.querySelector('#petBubble');
        this.el.style.left = this.x + 'px';
        this.el.style.top = this.y + 'px';

        this.body.onclick = () => this.onClick();
        this.startWalking();
        this.idleTimer = setInterval(() => this.checkIdle(), 5000);
        setInterval(() => this.randomTip(), 45000);
    },

    startWalking() {
        if (this.moveInterval) clearInterval(this.moveInterval);
        this.state = 'walk';
        this.body.classList.remove('sleeping');
        this.moveInterval = setInterval(() => {
            const desktop = document.getElementById('desktop');
            const maxX = desktop.clientWidth - 80;
            const maxY = desktop.clientHeight - 120;
            this.x += this.dir * 2;
            if (this.x < 60 || this.x > maxX) this.dir *= -1;
            this.el.style.left = this.x + 'px';
            this.el.style.top = this.y + 'px';
            this.el.style.transform = `scaleX(${this.dir})`;
        }, 80);
    },

    onClick() {
        OSFusion.sounds.play('pet');
        this.body.textContent = ['🤖', '✨', '💫', '🎉'][Math.floor(Math.random() * 4)];
        setTimeout(() => { this.body.textContent = '🤖'; }, 600);
        this.showBubble(['Nice click!', 'I love exploring!', 'Try Neo AI!', 'Weather looks cool today!'][Math.floor(Math.random() * 4)]);
    },

    checkIdle() {
        if (OSFusion.state.windowsList.length === 0 && this.state === 'walk') {
            this.state = 'sleep';
            this.body.classList.add('sleeping');
            clearInterval(this.moveInterval);
            this.body.textContent = '😴';
        } else if (this.state === 'sleep' && OSFusion.state.windowsList.length > 0) {
            this.body.textContent = '🤖';
            this.startWalking();
        }
    },

    randomTip() {
        const tips = [
            'Press ⊕ on taskbar for holographic apps',
            'Neo AI can open apps by voice-style chat',
            'Upload custom wallpapers in Settings',
            'Change weather in Settings for cool effects'
        ];
        this.showBubble(tips[Math.floor(Math.random() * tips.length)]);
        OSFusion.sounds.play('notify');
    },

    showBubble(text) {
        this.bubble.textContent = text;
        this.bubble.classList.remove('hidden');
        setTimeout(() => this.bubble.classList.add('hidden'), 3500);
    }
};

