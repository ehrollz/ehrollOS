/**
 * Utility helpers
 */

OSFusion.utils = {
    escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, m =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
        );
    },

    formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    },

    formatTime(d = new Date()) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },

    formatDate(d = new Date()) {
        return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    },

    debounce(fn, ms = 200) {
        let t;
        return (...args) => {
            clearTimeout(t);
            t = setTimeout(() => fn(...args), ms);
        };
    },

    safeEvalMath(expr) {
        const cleaned = expr.replace(/[^0-9+\-*/().%\s]/g, '');
        if (!cleaned.trim()) return null;
        try {
            const fn = new Function(`"use strict"; return (${cleaned})`);
            const result = fn();
            return Number.isFinite(result) ? result : null;
        } catch {
            return null;
        }
    },

    $(id) {
        return document.getElementById(id);
    },

    createEl(tag, className, html) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (html != null) el.innerHTML = html;
        return el;
    },

    /** Safe CSS background-image value for paths and data/blob URLs */
    toCssUrl(url) {
        if (!url) return 'none';
        return `url(${JSON.stringify(String(url))})`;
    },

    /** Blob URL for large data URLs so CSS is not truncated */
    toDisplayUrl(dataUrlOrPath) {
        if (!dataUrlOrPath || !String(dataUrlOrPath).startsWith('data:')) {
            return dataUrlOrPath;
        }
        if (dataUrlOrPath.length > 50000) {
            return this.dataUrlToBlobUrl(dataUrlOrPath);
        }
        return dataUrlOrPath;
    },

    dataUrlToBlobUrl(dataUrl) {
        try {
            const [header, data] = dataUrl.split(',');
            const mime = (header.match(/:(.*?);/) || [])[1] || 'image/png';
            const binary = atob(data);
            const arr = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
            return URL.createObjectURL(new Blob([arr], { type: mime }));
        } catch {
            return dataUrl;
        }
    }
};

