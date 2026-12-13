"use client";

import { ESPLoader, Transport } from "esptool-js";

export interface WebSerialPort {
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  getInfo?: () => { usbVendorId?: number; usbProductId?: number };
}

export interface WebSerial {
  requestPort: () => Promise<WebSerialPort>;
}

export interface BrowserFlashCallbacks {
  onLog: (msg: string) => void;
  onProgress?: (pct: number, stage?: string) => void;
}

async function fetchBin(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function flashEsp32InBrowser(
  ssid: string,
  password: string,
  cb: BrowserFlashCallbacks,
  existingPort?: WebSerialPort | null
): Promise<WebSerialPort> {
  const nav = navigator as Navigator & { serial?: WebSerial };
  if (!nav.serial) {
    throw new Error("Web Serial is not supported in this browser. Use Chrome or Edge.");
  }

  const port = existingPort ?? (await nav.serial.requestPort());
  if (port.readable || port.writable) {
    try {
      await port.close();
    } catch {
      // ignore if already closing
    }
  }

  cb.onLog("[WebSerial] Loading prebuilt ESP32 OTA bootloader binaries...");
  const [bootloader, partitions, firmware] = await Promise.all([
    fetchBin("/firmware/esp32/bootloader.bin"),
    fetchBin("/firmware/esp32/partitions.bin"),
    fetchBin("/firmware/esp32/firmware.bin"),
  ]);

  const transport = new Transport(port as unknown as ConstructorParameters<typeof Transport>[0], true);
  const terminal = {
    clean() {},
    writeLine(data: string) {
      if (data.trim()) cb.onLog(data.trim());
    },
    write(data: string) {
      if (data.trim()) cb.onLog(data.trim());
    },
  };

  try {
    cb.onProgress?.(5, "Connecting to ESP32...");
    cb.onLog("[esptool-js] Connecting to ESP32 over USB (hold BOOT if it stalls)...");
    const loader = new ESPLoader({
      transport,
      baudrate: 115200,
      romBaudrate: 115200,
      terminal,
    });

    const chip = await loader.main();
    cb.onLog(`[esptool-js] Connected! Chip: ${chip}`);
    cb.onProgress?.(10, `Connected (${chip}) · Writing flash...`);

    const partNames = ["Bootloader (1/3)", "Partitions (2/3)", "OTA Firmware (3/3)"];
    const partWeights = [
      { start: 10, span: 10 },
      { start: 20, span: 5 },
      { start: 25, span: 68 },
    ];

    await loader.writeFlash({
      fileArray: [
        { data: bootloader, address: 0x1000 },
        { data: partitions, address: 0x8000 },
        { data: firmware, address: 0x10000 },
      ],
      flashSize: "keep",
      flashMode: "dio",
      flashFreq: "40m",
      eraseAll: false,
      compress: true,
      reportProgress(fileIndex, written, total) {
        const w = partWeights[fileIndex] ?? { start: 25, span: 68 };
        const ratio = total > 0 ? Math.min(1, written / total) : 0;
        const pct = Math.min(93, Math.round(w.start + ratio * w.span));
        cb.onProgress?.(pct, `Flashing ${partNames[fileIndex] ?? "firmware"}...`);
      },
    });

    cb.onProgress?.(95, "Hard resetting ESP32...");
    cb.onLog("[esptool-js] Flash complete! Hard resetting ESP32...");
    await loader.after("hard_reset");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("Failed to open serial port")) {
      throw new Error(
        "COM5 is busy/locked by another tab or app (Arduino IDE / Serial Monitor). Close other tabs/monitors or unplug & replug the USB cable, then try again."
      );
    }
    throw err;
  } finally {
    try {
      await transport.disconnect();
    } catch {
      // ignore
    }
  }

  // Provision Wi-Fi credentials over 115200 baud Serial right after reset
  cb.onProgress?.(97, `Saving Wi-Fi "${ssid}" to NVS...`);
  cb.onLog(`[Wi-Fi Provisioning] Sending SSID "${ssid}" to ESP32 NVS...`);
  await new Promise((r) => setTimeout(r, 1200));

  await port.open({ baudRate: 115200 });
  const writer = port.writable?.getWriter();
  if (writer) {
    const payload = `WIFI_CFG:${JSON.stringify({ ssid, pass: password })}\n`;
    await writer.write(new TextEncoder().encode(payload));
    writer.releaseLock();
  }

  // Read a few seconds of serial output with line buffering to capture full IP
  const reader = port.readable?.getReader();
  if (reader) {
    const decoder = new TextDecoder();
    const deadline = Date.now() + 8000;
    let lineBuf = "";
    try {
      while (Date.now() < deadline) {
        const result = await Promise.race([
          reader.read(),
          new Promise<{ value?: Uint8Array; done: boolean }>((resolve) =>
            setTimeout(() => resolve({ done: true }), 1000)
          ),
        ]);
        if (result.value) {
          lineBuf += decoder.decode(result.value, { stream: true });
          const parts = lineBuf.split(/\r?\n/);
          lineBuf = parts.pop() ?? "";
          let gotIp = false;
          for (const line of parts) {
            const clean = line.trim();
            if (clean) {
              cb.onLog(`[ESP32 Serial] ${clean}`);
              if (clean.includes("CONNECTED!") && clean.includes("IP=")) {
                gotIp = true;
              }
            }
          }
          if (gotIp) break;
        }
        if (result.done) break;
      }
      if (lineBuf.trim()) {
        cb.onLog(`[ESP32 Serial] ${lineBuf.trim()}`);
      }
    } finally {
      reader.releaseLock();
    }
  }

  try {
    await port.close();
  } catch {
    // ignore
  }

  cb.onProgress?.(100, "Complete!");
  return port;
}
