/**
 * Notification center
 */

OSFusion.notifications = {
    items: [],
    el: null,

    init() {
        if (this.el?.isConnected) return;
        this.el = null;
        this.el = OSFusion.utils.createEl('div', 'notification-center hidden', `
            <div class="notif-header">Notifications <button id="notifClose">✕</button></div>
            <div class="notif-list" id="notifList"></div>`);
        document.body.appendChild(this.el);
        this.el.querySelector('#notifClose').onclick = () => this.toggle();
    },

    push(title, body) {
        this.items.unshift({ title, body, time: new Date() });
        if (this.items.length > 20) this.items.pop();
        this.render();
        OSFusion.sounds.play('notify');
        this.showToast(title, body);
    },

    showToast(title, body) {
        const t = OSFusion.utils.createEl('div', 'notif-toast');
        t.innerHTML = `<strong>${OSFusion.utils.escapeHtml(title)}</strong><span>${OSFusion.utils.escapeHtml(body)}</span>`;
        document.body.appendChild(t);
        requestAnimationFrame(() => t.classList.add('visible'));
        setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 400); }, 3500);
    },

    toggle() {
        this.el.classList.toggle('hidden');
        this.render();
    },

    render() {
        const list = this.el.querySelector('#notifList');
        list.innerHTML = this.items.length ? this.items.map(n => `
            <div class="notif-item">
                <strong>${OSFusion.utils.escapeHtml(n.title)}</strong>
                <p>${OSFusion.utils.escapeHtml(n.body)}</p>
                <small>${n.time.toLocaleTimeString()}</small>
            </div>`).join('') : '<p class="notif-empty">No notifications</p>';
    }
};

