/**
 * Live system monitor with canvas chart
 */

OSFusion.systemMonitor = {
    interval: null,

    init(win) {
        const canvas = win.querySelector('#monitorCanvas');
        const cpuBar = win.querySelector('#cpuBar');
        const ramBar = win.querySelector('#ramBar');
        const cpuVal = win.querySelector('#cpuVal');
        const ramVal = win.querySelector('#ramVal');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const points = [];

        if (this.interval) clearInterval(this.interval);
        this.interval = setInterval(() => {
            const cpu = Math.floor(Math.random() * 35 + 15);
            const ram = (Math.random() * 4 + 4).toFixed(1);
            cpuVal.textContent = cpu + '%';
            ramVal.textContent = ram + ' / 16 GB';
            cpuBar.style.width = cpu + '%';
            ramBar.style.width = (parseFloat(ram) / 16 * 100) + '%';
            points.push(cpu);
            if (points.length > 50) points.shift();
            ctx.fillStyle = '#111';
            ctx.fillRect(0, 0, 500, 140);
            ctx.beginPath();
            ctx.strokeStyle = OSFusion.getAccent();
            ctx.lineWidth = 2;
            points.forEach((p, i) => {
                const x = i * 10;
                const y = 140 - p * 1.2;
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            });
            ctx.stroke();
        }, 600);

        win.addEventListener('DOMNodeRemoved', () => {
            if (this.interval) clearInterval(this.interval);
        }, { once: true });
    }
};

