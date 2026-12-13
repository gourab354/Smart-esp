# smart-esp — In-Browser ESP32 Studio, AI Code Chat & Wireless OTA

**Live Website:** [https://smartesp.vercel.app/](https://smartesp.vercel.app/) · **Web Studio:** [https://smartesp.vercel.app/studio](https://smartesp.vercel.app/studio)

**smart-esp** is a Neo-Brutalist Next.js web platform for programming, simulating, and wirelessly OTA-flashing ESP32 boards directly from your browser — with **PlatformIO** integration (`1st Time Setup` over USB + `espota` over Wi-Fi) and an **AI Code Chat** assistant.

---

## Screenshots

### Home Overview
![smart-esp Home](docs/screenshots/home.png)

### Web Studio (In-Browser IDE, AI Chat & Wireless OTA)
![smart-esp Web Studio](docs/screenshots/studio.png)

### Supported ESP32 Boards Catalog
![smart-esp Boards](docs/screenshots/boards.png)

---

## Key Features

- **In-Browser Web Studio (`/studio`)**:
  - Multi-file C++ / Arduino firmware editor with line numbers and Tab support.
  - **AI Code Chat**: Describe the ESP32 program you want (e.g., *Blink*, *BOOT button toggle*, *PWM fade*, *SOS Morse*, *Web Server*) and load/flash it in one click.
  - **1st Time Setup (USB → Wireless OTA)**: Scan local COM ports, enter your 2.4GHz Wi-Fi SSID & Password, and flash an `ArduinoOTA`-enabled bootloader via PlatformIO (`POST /api/esp`).
  - **Wireless OTA Flash**: Automatically wraps your sketch with `WiFi` + `ArduinoOTA.handle()` and uploads wirelessly over `espota`.
  - **Virtual ESP32 Simulator**: Test LED state, clickable `BOOT` button (`GPIO 0`), and Serial logs directly in the browser.
- **Boards & Projects Catalog (`/boards`, `/projects`)**:
  - Real product photos and hardware specs (SoC, Flash, PSRAM, Display, Audio, Battery) across Espressif, DOIT, M5Stack, LILYGO, Waveshare, Seeed Studio, and Adafruit boards.
- **MCP Agent Connector**:
  - Copyable MCP prompts and `SKILL.md` for Claude Code, Codex, Antigravity, Cursor, Grok Bot, Muse, Hermes, and OpenClaw with real brand logos.
- **Device Workspace (`/workspace`)**:
  - Manage connected/virtual devices, rollback OTA releases, and inspect remote console logs.

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (and [http://localhost:3000/studio](http://localhost:3000/studio) for the Web Studio).

### Requirements for Real Hardware USB & Wireless OTA
- Python with `platformio` (`python -m platformio`) installed locally.
- 2.4GHz Wi-Fi network on the same LAN as your ESP32.
- On Windows, allow `python.exe` through Windows Defender Firewall so `espota` can transfer the binary over TCP.
