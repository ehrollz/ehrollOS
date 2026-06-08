/**
 * Virtual file explorer
 */

OSFusion.fileExplorer = {
    async render() {
        const files = await OSFusion.db.getDirFiles(OSFusion.state.currentFilePath);
        const path = OSFusion.state.currentFilePath;
        const cards = files.map(f => `
            <div class="file-card" data-path="${OSFusion.utils.escapeHtml(f.path)}" data-type="${f.type}">
                <div class="file-icon">${OSFusion.db.getFileIcon(f.name, f.type)}</div>
                <div class="file-name">${OSFusion.utils.escapeHtml(f.name)}</div>
            </div>`).join('');
        return `
            <div class="file-explorer" data-explorer>
                <div class="file-toolbar">
                    <button class="file-btn" data-action="back">← Back</button>
                    <button class="file-btn" data-action="upload">Upload</button>
                    <button class="file-btn" data-action="newfolder">New Folder</button>
                    <span class="file-path">${OSFusion.utils.escapeHtml(path)}</span>
                </div>
                <div class="file-list">${cards || '<p class="empty-dir">Empty folder</p>'}</div>
            </div>`;
    },

    bindEvents() {
        const win = document.getElementById('fileExplorerWindow');
        if (!win) return;
        const root = win.querySelector('[data-explorer]');
        if (!root || root._bound) return;
        root._bound = true;

        root.querySelector('[data-action="back"]')?.addEventListener('click', () => this.goBack());
        root.querySelector('[data-action="upload"]')?.addEventListener('click', () => this.upload());
        root.querySelector('[data-action="newfolder"]')?.addEventListener('click', () => this.newFolder());

        root.querySelectorAll('.file-card').forEach(card => {
            card.addEventListener('dblclick', () => this.openItem(card.dataset.path, card.dataset.type));
            card.addEventListener('contextmenu', e => {
                e.preventDefault();
                OSFusion.contextMenu.show(e.clientX, e.clientY, [
                    { label: 'Open', action: () => this.openItem(card.dataset.path, card.dataset.type) },
                    { label: 'Delete', action: () => this.deleteItem(card.dataset.path) }
                ]);
            });
        });
    },

    async refresh() {
        const win = document.getElementById('fileExplorerWindow');
        if (!win) return;
        const content = win.querySelector('.window-content');
        content.innerHTML = await this.render();
        this.bindEvents();
    },

    goBack() {
        if (OSFusion.state.currentFilePath === '/') return;
        const parts = OSFusion.state.currentFilePath.split('/').filter(Boolean);
        parts.pop();
        OSFusion.state.currentFilePath = '/' + (parts.length ? parts.join('/') + '/' : '');
        this.refresh();
    },

    async openItem(path, type) {
        if (type === 'folder') {
            OSFusion.state.currentFilePath = path.endsWith('/') ? path : path + '/';
            this.refresh();
            return;
        }
        const file = await OSFusion.db.getFile(path);
        if (!file) return;
        let content = '';
        if (file.fileType === 'image') {
            content = `<div class="media-viewer"><img src="${file.content}" alt="${OSFusion.utils.escapeHtml(file.name)}"/></div>`;
        } else if (file.fileType === 'video') {
            content = `<div class="media-viewer"><video controls src="${file.content}" style="max-width:100%"></video></div>`;
        } else {
            content = `<textarea class="file-editor" data-path="${OSFusion.utils.escapeHtml(path)}">${OSFusion.utils.escapeHtml(file.content || '')}</textarea>
                <button class="file-btn" data-save-file>Save</button>`;
        }
        const w = OSFusion.windowManager.open(file.name, content, { width: 500, height: 400 });
        w.querySelector('[data-save-file]')?.addEventListener('click', async () => {
            const ta = w.querySelector('.file-editor');
            await OSFusion.db.saveFile(path, ta.value, ta.value.length, 'text', 'text');
            OSFusion.sounds.play('success');
        });
    },

    async deleteItem(path) {
        if (!confirm('Delete this item?')) return;
        await OSFusion.db.deleteNode(path);
        this.refresh();
    },

    upload() {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.onchange = async e => {
            for (const file of e.target.files) {
                const reader = new FileReader();
                const filePath = OSFusion.state.currentFilePath + file.name;
                const fileType = file.type.startsWith('image/') ? 'image' : (file.type.startsWith('video/') ? 'video' : 'text');
                reader.onload = async ev => {
                    await OSFusion.db.saveFile(filePath, ev.target.result, file.size, fileType, fileType === 'text' ? 'text' : 'base64');
                    this.refresh();
                };
                if (fileType === 'text') reader.readAsText(file);
                else reader.readAsDataURL(file);
            }
        };
        input.click();
    },

    async newFolder() {
        const name = prompt('Folder name:');
        if (name) {
            await OSFusion.db.createFolder(OSFusion.state.currentFilePath, name);
            this.refresh();
        }
    }
};

