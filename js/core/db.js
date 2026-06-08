/**
 * IndexedDB virtual filesystem
 */
const { CONFIG } = OSFusion;

OSFusion.db = {
    async init() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(CONFIG.dbName, CONFIG.dbVersion);
            req.onerror = () => reject(req.error);
            req.onsuccess = () => {
                OSFusion.state.db = req.result;
                resolve();
            };
            req.onupgradeneeded = (e) => {
                const database = e.target.result;
                if (!database.objectStoreNames.contains('files')) {
                    const store = database.createObjectStore('files', { keyPath: 'path' });
                    store.createIndex('parent', 'parentPath', { unique: false });
                }
                if (!database.objectStoreNames.contains('notes')) {
                    database.createObjectStore('notes', { keyPath: 'id' });
                }
                const tx = e.target.transaction;
                const store = tx.objectStore('files');
                const sampleSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%230078d4'/%3E%3Ctext x='60' y='75' text-anchor='middle' fill='white' font-size='48'%3E🖥️%3C/text%3E%3C/svg%3E";
                const defaults = [
                    { path: '/Documents/', name: 'Documents', type: 'folder', parentPath: '/', fileType: 'folder' },
                    { path: '/Pictures/', name: 'Pictures', type: 'folder', parentPath: '/', fileType: 'folder' },
                    { path: '/Downloads/', name: 'Downloads', type: 'folder', parentPath: '/', fileType: 'folder' },
                    { path: '/Documents/welcome.txt', name: 'welcome.txt', type: 'file', parentPath: '/Documents/', fileType: 'text', dataType: 'text',
                      content: 'Welcome to OS Fusion!\n\nUpload files, create folders, and explore your virtual filesystem.\n\nAll data is stored locally in your browser.', size: 120 },
                    { path: '/Pictures/os-logo.svg', name: 'os-logo.svg', type: 'file', parentPath: '/Pictures/', fileType: 'image', dataType: 'base64',
                      content: sampleSvg, size: 320 }
                ];
                defaults.forEach(f => {
                    store.put({ ...f, modified: new Date().toISOString(), content: f.content || null, size: f.size || 0 });
                });
            };
        });
    },

    async getDirFiles(path) {
        const tx = OSFusion.state.db.transaction('files', 'readonly');
        const store = tx.objectStore('files');
        return new Promise(res => {
            const req = store.index('parent').getAll(path);
            req.onsuccess = () => res(req.result || []);
        });
    },

    async getFile(path) {
        const tx = OSFusion.state.db.transaction('files', 'readonly');
        return new Promise(res => {
            const req = tx.objectStore('files').get(path);
            req.onsuccess = () => res(req.result);
        });
    },

    async createFolder(parentPath, name) {
        const folderPath = parentPath + name + '/';
        const tx = OSFusion.state.db.transaction('files', 'readwrite');
        return new Promise((res, rej) => {
            const req = tx.objectStore('files').put({
                path: folderPath, name, type: 'folder', parentPath, fileType: 'folder',
                modified: new Date().toISOString(), content: null, size: 0
            });
            req.onsuccess = () => res();
            req.onerror = () => rej(req.error);
        });
    },

    async saveFile(filePath, content, size, fileType, dataType = 'text') {
        const parentPath = filePath.substring(0, filePath.lastIndexOf('/') + 1);
        const name = filePath.split('/').pop();
        const tx = OSFusion.state.db.transaction('files', 'readwrite');
        return new Promise((res, rej) => {
            const req = tx.objectStore('files').put({
                path: filePath, name, type: 'file', content, size, parentPath,
                modified: new Date().toISOString(), fileType, dataType
            });
            req.onsuccess = () => res();
            req.onerror = () => rej(req.error);
        });
    },

    async deleteNode(path) {
        const children = await this.getDirFiles(path);
        for (const c of children) await this.deleteNode(c.path);
        const tx = OSFusion.state.db.transaction('files', 'readwrite');
        return new Promise(res => {
            tx.objectStore('files').delete(path).onsuccess = () => res();
        });
    },

    getFileIcon(name, type) {
        if (type === 'folder') return '📁';
        const ext = name.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'svg', 'gif', 'webp', 'bmp'].includes(ext)) return '🖼️';
        if (['mp4', 'webm', 'ogg'].includes(ext)) return '🎬';
        if (['mp3', 'wav'].includes(ext)) return '🎵';
        return '📄';
    }
};

