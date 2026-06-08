/**
 * Interactive terminal simulation
 */

OSFusion.terminal = {
    history: [],
    histIdx: -1,

    init(win) {
        const output = win.querySelector('#termOutput');
        const input = win.querySelector('#termInput');
        if (!output || !input) return;
        this.print(output, `OS Fusion Terminal — ${OSFusion.getProfile().shellLabel}\nType 'help' for commands.\n`);
        input.focus();
        input.onkeydown = e => {
            if (e.key === 'Enter') {
                const cmd = input.value.trim();
                this.history.push(cmd);
                this.histIdx = this.history.length;
                this.print(output, `> ${cmd}`);
                this.exec(cmd, output);
                input.value = '';
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (this.histIdx > 0) input.value = this.history[--this.histIdx] || '';
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (this.histIdx < this.history.length - 1) input.value = this.history[++this.histIdx] || '';
                else { this.histIdx = this.history.length; input.value = ''; }
            }
        };
    },

    print(out, text) {
        out.innerHTML += OSFusion.utils.escapeHtml(text) + '\n';
        out.scrollTop = out.scrollHeight;
    },

    exec(cmd, output) {
        const parts = cmd.split(/\s+/);
        const c = parts[0]?.toLowerCase();
        const os = OSFusion.state.currentOS;
        switch (c) {
            case 'help':
                this.print(output, 'help | clear | date | echo [text] | ls | whoami | os | open [app] | weather [mode] | neofetch');
                break;
            case 'clear': output.innerHTML = ''; break;
            case 'date': this.print(output, new Date().toString()); break;
            case 'echo': this.print(output, parts.slice(1).join(' ') || ''); break;
            case 'ls':
                OSFusion.db.getDirFiles(OSFusion.state.currentFilePath).then(files => {
                    this.print(output, files.map(f => (f.type === 'folder' ? '📁 ' : '📄 ') + f.name).join('  ') || '(empty)');
                });
                break;
            case 'whoami': this.print(output, 'osfusion-user'); break;
            case 'os': this.print(output, OSFusion.getProfile().name); break;
            case 'open':
                if (parts[1]) OSFusion.apps.open(parts[1], parts[1]);
                else this.print(output, 'Usage: open [appId]');
                break;
            case 'weather':
                if (parts[1]) OSFusion.weather.setMode(parts[1]);
                else this.print(output, `Weather: ${OSFusion.state.weatherMode}`);
                break;
            case 'neofetch':
                this.print(output, `     ██████╗ ███████╗\n    ██╔═══██╗██╔════╝  ${OSFusion.getProfile().name}\n    ██║   ██║███████╗  User: osfusion\n    ██║   ██║╚════██║  Shell: ${OSFusion.getProfile().shellLabel}\n    ╚██████╔╝███████║  Theme: ${os}\n     ╚═════╝ ╚══════╝`);
                break;
            case '':
                break;
            default:
                this.print(output, `Command not found: ${c}`);
        }
    }
};

