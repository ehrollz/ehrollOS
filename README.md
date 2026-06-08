# OS Fusion — Next-Gen Desktop Simulation

A futuristic, fully **offline** operating system simulation supporting **Windows 11**, **macOS**, and **Ubuntu** interfaces.

## Quick Start

1. Place the project in XAMPP: `c:\xampp\htdocs\OperatingSystem`
2. Open: [http://localhost/OperatingSystem/](http://localhost/OperatingSystem/)
3. Enter your password (default `osfusion` until you change it in **Settings**)
4. Select an OS, then enter the desktop

## Unique Features

| Feature | Description |
|---------|-------------|
| **Neo AI Assistant** | Floating AI orb — open apps, change weather, get tips |
| **Weather-Reactive Desktop** | Rain, snow, sunset, night — affects lighting & particles |
| **Holographic Launcher** | 3D orbital app ring — `Ctrl+H` or taskbar ✦ |
| **Virtual Desktop Pet** | Robot companion that walks, sleeps, and gives tips |

## Keyboard Shortcuts

- `Enter` — Unlock (on lock screen)
- `Ctrl+L` — Lock screen
- `Escape` — Close top window
- `Ctrl+H` — Holographic launcher

## Wallpapers

All wallpapers are stored locally in `assets/wallpapers/`. Change via **Settings** app.

## Project Structure

```
OperatingSystem/
├── index.html
├── css/
├── js/
│   ├── core/
│   ├── apps/
│   ├── os/
│   └── features/
├── assets/wallpapers/
└── php/          (optional session API)
```

## Tech Stack

HTML, CSS, JavaScript, PHP (optional). No frameworks. IndexedDB for virtual filesystem.
