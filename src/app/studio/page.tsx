"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  EyeOff,
  FilePlus,
  MessageSquare,
  Play,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Terminal,
  UploadCloud,
  Usb,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { BOARDS, PROJECTS, ProjectFile } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";
import { flashEsp32InBrowser, WebSerial, WebSerialPort } from "@/lib/web-serial-flasher";

interface SerialPortInfo {
  port: string;
  description?: string;
  hwid?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  code?: string;
  fileName?: string;
}

function generateChatProgram(
  prompt: string,
  boardName: string,
  ledPin: number,
  btnPin: number
): { reply: string; fileName: string; code: string } {
  const lower = prompt.toLowerCase();

  if (lower.includes("boot") || lower.includes("button") || lower.includes("toggle")) {
    return {
      reply: `Generated a debounced BOOT button (GPIO ${btnPin}) -> LED (GPIO ${ledPin}) toggle sketch for ${boardName}. Each press flips the LED state and logs over Serial.`,
      fileName: "main/boot_toggle.ino",
      code: `// ${boardName}: BOOT button (GPIO ${btnPin}) toggles LED (GPIO ${ledPin})
#define LED_PIN  ${ledPin}
#define BOOT_PIN ${btnPin}

bool ledState = false;
int lastBtn = HIGH;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BOOT_PIN, INPUT_PULLUP);
  digitalWrite(LED_PIN, LOW);
  Serial.println("[smart-esp] Press BOOT button to toggle LED");
}

void loop() {
  int btn = digitalRead(BOOT_PIN);
  if (lastBtn == HIGH && btn == LOW) {
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState ? HIGH : LOW);
    Serial.printf("LED -> %s\\n", ledState ? "ON" : "OFF");
    delay(50);
  }
  lastBtn = btn;
  delay(20);
}`,
    };
  }

  if (lower.includes("fade") || lower.includes("pwm") || lower.includes("breath")) {
    return {
      reply: `Generated a smooth PWM breathing LED effect on GPIO ${ledPin} for ${boardName}.`,
      fileName: "main/pwm_fade.ino",
      code: `// ${boardName}: Smooth PWM Breathing LED on GPIO ${ledPin}
#define LED_PIN ${ledPin}

int brightness = 0;
int fadeStep = 5;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  analogWrite(LED_PIN, brightness);
  brightness += fadeStep;
  if (brightness <= 0 || brightness >= 255) {
    fadeStep = -fadeStep;
  }
  delay(25);
}`,
    };
  }

  if (lower.includes("http") || lower.includes("web") || lower.includes("server")) {
    return {
      reply: `Generated a Wi-Fi Web Server for ${boardName} on port 80 with /on, /off, and /status routes to control GPIO ${ledPin}.`,
      fileName: "main/web_led.ino",
      code: `// ${boardName}: Wi-Fi Web Server LED Controller (GPIO ${ledPin})
#include <WiFi.h>
#include <WebServer.h>

#define LED_PIN ${ledPin}
WebServer server(80);
bool ledState = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  server.on("/", []() {
    server.send(200, "text/html",
      "<h1>smart-esp LED Control</h1><a href='/on'>ON</a> | <a href='/off'>OFF</a>");
  });
  server.on("/on", []() {
    ledState = true;
    digitalWrite(LED_PIN, HIGH);
    server.send(200, "text/plain", "LED ON");
  });
  server.on("/off", []() {
    ledState = false;
    digitalWrite(LED_PIN, LOW);
    server.send(200, "text/plain", "LED OFF");
  });
  server.begin();
}

void loop() {
  server.handleClient();
}`,
    };
  }

  if (lower.includes("sos") || lower.includes("morse")) {
    return {
      reply: `Generated an SOS Morse code blinker on GPIO ${ledPin} for ${boardName}.`,
      fileName: "main/sos_blink.ino",
      code: `// ${boardName}: SOS Morse Code on GPIO ${ledPin}
#define LED_PIN ${ledPin}

void pulse(int ms) {
  digitalWrite(LED_PIN, HIGH);
  delay(ms);
  digitalWrite(LED_PIN, LOW);
  delay(180);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) pulse(180); // S
  delay(250);
  for (int i = 0; i < 3; i++) pulse(500); // O
  delay(250);
  for (int i = 0; i < 3; i++) pulse(180); // S
  delay(1200);
}`,
    };
  }

  const msMatch = prompt.match(/(\d+)\s*ms/i);
  const secMatch = prompt.match(/(\d+)\s*s\b/i);
  const delayMs = msMatch
    ? Math.max(80, Math.min(5000, Number(msMatch[1])))
    : secMatch
    ? Math.max(100, Math.min(5000, Number(secMatch[1]) * 1000))
    : 500;

  return {
    reply: `Generated a clean Blink sketch for ${boardName} toggling GPIO ${ledPin} every ${delayMs}ms (non-blocking OTA-safe).`,
    fileName: "main/blink.ino",
    code: `// ${boardName}: Simple Blink on GPIO ${ledPin} (${delayMs}ms)
#define LED_PIN ${ledPin}

unsigned long lastToggle = 0;
bool ledState = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("[smart-esp] Blink started on GPIO ${ledPin}");
}

void loop() {
  if (millis() - lastToggle >= ${delayMs}) {
    lastToggle = millis();
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState ? HIGH : LOW);
    Serial.printf("LED -> %s\\n", ledState ? "ON" : "OFF");
  }
}`,
  };
}

function StudioWorkspace() {
  const searchParams = useSearchParams();
  const { devices, flashDeviceFirmware, appendDeviceLog } = useEspHub();

  const initialProjectSlug = searchParams.get("project") || "doit-devkit-v1-blink";
  const initialBoardSlug = searchParams.get("board") || "";
  const initialDeviceId = searchParams.get("device") || "";

  const [selectedDeviceId, setSelectedDeviceId] = useState(
    () =>
      devices.find((d) => d.id === initialDeviceId)?.id ||
      devices.find((d) => d.boardSlug === initialBoardSlug)?.id ||
      devices[1]?.id ||
      devices[0]?.id ||
      ""
  );

  const activeDevice = devices.find((d) => d.id === selectedDeviceId) ?? devices[0];
  const activeBoard =
    BOARDS.find((b) => b.slug === (initialBoardSlug || activeDevice?.boardSlug)) ?? BOARDS[1];

  const [selectedProjectSlug, setSelectedProjectSlug] = useState(initialProjectSlug);
  const [files, setFiles] = useState<ProjectFile[]>(() => {
    const p = PROJECTS.find((pr) => pr.slug === initialProjectSlug) ?? PROJECTS[1];
    return p.files;
  });
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [vibePrompt, setVibePrompt] = useState("");
  const [rightTab, setRightTab] = useState<"chat" | "pipeline" | "serial">("chat");
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([
    "smart-esp Web Studio ready. Use 1st Time Setup (USB + Wi-Fi) once, then Wireless OTA Flash.",
  ]);
  const [isFlashing, setIsFlashing] = useState(false);
  const [buildOk, setBuildOk] = useState<boolean | null>(null);
  const [simRunning, setSimRunning] = useState(true);
  const [simLedOn, setSimLedOn] = useState(false);

  // Real hardware USB / OTA state
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [wifiSsid, setWifiSsid] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("smartesp_ssid") || "" : ""
  );
  const [wifiPassword, setWifiPassword] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("smartesp_pass") || "" : ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [comPorts, setComPorts] = useState<SerialPortInfo[]>([]);
  const [selectedComPort, setSelectedComPort] = useState("");
  const [loadingPorts, setLoadingPorts] = useState(false);
  const [otaHost, setOtaHost] = useState(() =>
    typeof window !== "undefined"
      ? localStorage.getItem("smartesp_ota_host") || "smart-esp.local"
      : "smart-esp.local"
  );
  const [setupFlashing, setSetupFlashing] = useState(false);
  const [setupDone, setSetupDone] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [cloudMode, setCloudMode] = useState(false);
  const [browserPortLabel, setBrowserPortLabel] = useState<string | null>(null);
  const [pairedSerialPort, setPairedSerialPort] = useState<WebSerialPort | null>(null);
  const [flashProgress, setFlashProgress] = useState<number | null>(null);
  const [flashStage, setFlashStage] = useState<string>("Preparing...");
  const [espApiUrl, setEspApiUrl] = useState("/api/esp");

  // AI Code Chat state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi! Tell me what program you want to run on ${activeBoard.name} (e.g. "simple blink program", "BOOT button toggle LED", "PWM breathing fade", or "Wi-Fi web server"), and I will generate the code for you.`,
    },
  ]);

  const currentFile = files[activeFileIdx] ?? files[0];
  const codeText = files.map((f) => f.content).join("\n");
  const isBootToggleMode =
    codeText.includes("BOOT_PIN") ||
    codeText.includes("BOOT_GPIO") ||
    codeText.includes("gpio_get_level") ||
    codeText.includes("digitalRead(BOOT");
  const isHttpMode =
    codeText.includes("httpd_start") ||
    codeText.includes("WebServer") ||
    codeText.includes("/api/status");

  const blinkDelayMs = useMemo(() => {
    const m =
      codeText.match(/pdMS_TO_TICKS\((\d+)\)/) ||
      codeText.match(/lastToggle\s*>=\s*(\d+)/) ||
      codeText.match(/delay\((\d+)\)/);
    return m ? Math.max(120, Math.min(2000, Number(m[1]))) : 500;
  }, [codeText]);

  useEffect(() => {
    if (!simRunning || isBootToggleMode || isHttpMode) return;
    const id = setInterval(() => {
      setSimLedOn((prev) => !prev);
    }, blinkDelayMs);
    return () => clearInterval(id);
  }, [simRunning, isBootToggleMode, isHttpMode, blinkDelayMs]);

  const refreshComPorts = async () => {
    setLoadingPorts(true);
    try {
      const res = await fetch("/api/esp");
      const data = (await res.json()) as {
        ok: boolean;
        cloudMode?: boolean;
        error?: string;
        ports: SerialPortInfo[];
      };

      if (data.ok && Array.isArray(data.ports)) {
        setEspApiUrl("/api/esp");
        setCloudMode(false);
        setComPorts(data.ports);
        if (data.ports.length > 0 && !selectedComPort) {
          setSelectedComPort(data.ports[0].port);
        }
        return;
      }

      // If deployed on Vercel cloud, try bridging to local dev server on localhost:3000
      if (data.cloudMode || data.error?.includes("python") || data.error?.includes("ENOENT")) {
        try {
          const localRes = await fetch("http://localhost:3000/api/esp");
          const localData = (await localRes.json()) as {
            ok: boolean;
            ports: SerialPortInfo[];
          };
          if (localData.ok && Array.isArray(localData.ports)) {
            setEspApiUrl("http://localhost:3000/api/esp");
            setCloudMode(false);
            setComPorts(localData.ports);
            if (localData.ports.length > 0 && !selectedComPort) {
              setSelectedComPort(localData.ports[0].port);
            }
            return;
          }
        } catch {
          // localhost:3000 bridge not running
        }
        setCloudMode(true);
      }
    } catch {
      // ignore
    } finally {
      setLoadingPorts(false);
    }
  };

  const handleBrowserSerialPair = async () => {
    setSetupError(null);
    const nav = navigator as Navigator & { serial?: WebSerial };
    if (!nav.serial) {
      setSetupError("Web Serial requires Chrome or Edge over HTTPS.");
      return;
    }
    try {
      const port = await nav.serial.requestPort();
      const info = port.getInfo?.();
      const label = info?.usbVendorId
        ? `USB VID:0x${info.usbVendorId.toString(16)} PID:0x${(info.usbProductId ?? 0).toString(16)}`
        : "Browser USB Serial Port Paired";
      setPairedSerialPort(port);
      setBrowserPortLabel(label);
      setPipelineLogs((prev) => [
        ...prev,
        `[Web Serial] Paired ${label} in browser!`,
      ]);
    } catch {
      // user cancelled port picker
    }
  };

  useEffect(() => {
    try {
      if (wifiSsid) localStorage.setItem("smartesp_ssid", wifiSsid);
      if (wifiPassword) localStorage.setItem("smartesp_pass", wifiPassword);
      if (otaHost) localStorage.setItem("smartesp_ota_host", otaHost);
    } catch {
      // ignore
    }
  }, [wifiSsid, wifiPassword, otaHost]);

  useEffect(() => {
    if (setupModalOpen) {
      refreshComPorts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupModalOpen]);

  const handleLoadProject = (slug: string) => {
    setSelectedProjectSlug(slug);
    const p = PROJECTS.find((pr) => pr.slug === slug);
    if (p) {
      setFiles(p.files);
      setActiveFileIdx(0);
      setBuildOk(null);
      setPipelineLogs((prev) => [...prev, `Loaded template "${p.name}" into Web Studio.`]);
    }
  };

  const handleUpdateCode = (next: string) => {
    setFiles((prev) =>
      prev.map((f, idx) => (idx === activeFileIdx ? { ...f, content: next } : f))
    );
    setBuildOk(null);
  };

  const handleAddFile = () => {
    const name = `main/module_${files.length + 1}.ino`;
    setFiles((prev) => [
      ...prev,
      { path: name, language: "cpp", content: `// ${name}\n` },
    ]);
    setActiveFileIdx(files.length);
  };

  const loadCodeIntoEditor = (fileName: string, code: string) => {
    setFiles((prev) => {
      const idx = prev.findIndex((f) => f.path === fileName);
      if (idx >= 0) {
        setActiveFileIdx(idx);
        return prev.map((f, i) => (i === idx ? { ...f, content: code } : f));
      }
      setActiveFileIdx(0);
      return [{ path: fileName, language: "cpp", content: code }, ...prev.slice(1)];
    });
    setBuildOk(true);
  };

  const handleVibeGenerate = (promptText?: string) => {
    const q = (promptText ?? vibePrompt).trim();
    if (!q) return;
    const res = generateChatProgram(
      q,
      activeBoard.name,
      activeBoard.gpioLed,
      activeBoard.gpioButton
    );
    loadCodeIntoEditor(res.fileName, res.code);
    setPipelineLogs((prev) => [...prev, `[Vibe Code] ${res.reply}`]);
    if (!promptText) setVibePrompt("");
  };

  const handleSendChat = (customText?: string) => {
    const q = (customText ?? chatInput).trim();
    if (!q) return;
    const userMsg: ChatMessage = { id: `u_${Date.now()}`, role: "user", text: q };
    const gen = generateChatProgram(
      q,
      activeBoard.name,
      activeBoard.gpioLed,
      activeBoard.gpioButton
    );
    const botMsg: ChatMessage = {
      id: `a_${Date.now() + 1}`,
      role: "assistant",
      text: gen.reply,
      code: gen.code,
      fileName: gen.fileName,
    };
    setChatMessages((prev) => [...prev, userMsg, botMsg]);
    if (!customText) setChatInput("");
  };

  const handleCompileCheck = () => {
    const src = currentFile?.content ?? "";
    const openBraces = (src.match(/\{/g) || []).length;
    const closeBraces = (src.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      setBuildOk(false);
      setRightTab("pipeline");
      setPipelineLogs((prev) => [
        ...prev,
        `[Build Error] Unbalanced braces in ${currentFile.path} ('{'=${openBraces}, '}'=${closeBraces})`,
      ]);
      return false;
    }
    if (!src.includes("app_main") && !src.includes("setup(")) {
      setBuildOk(false);
      setRightTab("pipeline");
      setPipelineLogs((prev) => [
        ...prev,
        `[Build Error] Missing entry point: setup() or app_main()`,
      ]);
      return false;
    }
    setBuildOk(true);
    setRightTab("pipeline");
    setPipelineLogs((prev) => [
      ...prev,
      `[Syntax Check] Target=${activeBoard.soc} · ${currentFile.path} looks valid.`,
    ]);
    return true;
  };

  const handleFirstTimeFlash = async () => {
    setSetupError(null);
    const ssid = wifiSsid.trim();
    if (!ssid) {
      setSetupError("Please enter your Wi-Fi SSID first.");
      return;
    }

    setSetupFlashing(true);
    setSetupDone(false);
    setFlashProgress(null);
    setRightTab("pipeline");

    // Use pure-browser esptool-js Web Serial when in cloudMode OR when user paired Browser USB
    if (cloudMode || pairedSerialPort) {
      try {
        setFlashProgress(0);
        const usedPort = await flashEsp32InBrowser(
          ssid,
          wifiPassword,
          {
            onLog: (msg) => {
              setPipelineLogs((prev) => [...prev, msg]);
              const ipMatch = msg.match(/IP=([0-9.]+)/);
              if (ipMatch?.[1]) {
                setOtaHost(ipMatch[1]);
              }
            },
            onProgress: (pct, stage) => {
              setFlashProgress(pct);
              if (stage) setFlashStage(stage);
            },
          },
          pairedSerialPort
        );
        setPairedSerialPort(usedPort);
        setBrowserPortLabel("Browser USB Serial Port Paired");
        setSetupDone(true);
        if (activeDevice) {
          flashDeviceFirmware(
            activeDevice.id,
            "smart-esp-ota-bootloader",
            `Wi-Fi: ${ssid}`,
            797280,
            `[${new Date().toISOString().slice(11, 19)}] I (webserial_flash) Flashed via esptool-js & provisioned Wi-Fi "${ssid}"!`
          );
        }
      } catch (e) {
        setSetupError(
          e instanceof Error
            ? e.message
            : "Browser Web Serial flash failed. Hold BOOT while connecting if it stalls."
        );
      } finally {
        setSetupFlashing(false);
      }
      return;
    }

    setFlashProgress(10);
    setFlashStage("Compiling OTA Bootloader (PlatformIO)...");
    const pioTicker = setInterval(() => {
      setFlashProgress((prev) => {
        if (prev === null || prev >= 90) return prev;
        const next = prev + 4;
        if (next >= 45) setFlashStage("Uploading via USB (esptool)...");
        return next;
      });
    }, 900);

    setPipelineLogs((prev) => [
      ...prev,
      `[1st Time Setup] Compiling & uploading via PlatformIO to ${
        selectedComPort || "auto-detected USB port"
      } (Wi-Fi="${ssid}")...`,
    ]);

    try {
      const res = await fetch(espApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "first-time-usb",
          soc: activeBoard.soc,
          boardSlug: activeBoard.slug,
          port: selectedComPort || undefined,
          ssid,
          password: wifiPassword,
          ledPin: activeBoard.gpioLed,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        log?: string;
        generatedMainCpp?: string;
      };

      if (data.generatedMainCpp) {
        loadCodeIntoEditor("main/first_time_ota.ino", data.generatedMainCpp);
      }

      if (data.log) {
        setPipelineLogs((prev) => [...prev, ...data.log!.split("\n").slice(-18)]);
      }

      if (!data.ok) {
        setFlashProgress(null);
        setSetupError(
          data.error ||
            "Upload failed. Make sure your ESP32 is plugged in via USB and no other Serial Monitor is using the COM port."
        );
      } else {
        setFlashProgress(100);
        setFlashStage("Flashed 100% — Ready for Wireless OTA!");
        setSetupDone(true);
        if (activeDevice) {
          flashDeviceFirmware(
            activeDevice.id,
            "smart-esp-ota-bootloader",
            `Wi-Fi: ${ssid}`,
            614400,
            `[${new Date().toISOString().slice(11, 19)}] I (usb_flash) Real OTA bootloader flashed! Check Serial 115200 for IP or use smart-esp.local.`
          );
        }
      }
    } catch (e) {
      setFlashProgress(null);
      setSetupError(e instanceof Error ? e.message : "Network error calling /api/esp");
    } finally {
      clearInterval(pioTicker);
      setSetupFlashing(false);
    }
  };

  const handleOtaFlash = async (overrideCode?: string) => {
    const codeToFlash = overrideCode ?? currentFile?.content ?? "";
    if (!overrideCode && !handleCompileCheck()) return;

    setIsFlashing(true);
    setRightTab("pipeline");
    setPipelineLogs((prev) => [
      ...prev,
      `[Wireless OTA] Compiling & uploading to "${otaHost}" via PlatformIO espota...`,
    ]);

    try {
      const payload = JSON.stringify({
        action: "ota-flash",
        soc: activeBoard.soc,
        boardSlug: activeBoard.slug,
        otaHost,
        ssid: wifiSsid,
        password: wifiPassword,
        code: codeToFlash,
        ledPin: activeBoard.gpioLed,
      });

      let res = await fetch(espApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      let data = (await res.json()) as {
        ok: boolean;
        cloudMode?: boolean;
        error?: string;
        log?: string;
      };

      if (data.cloudMode && espApiUrl === "/api/esp") {
        try {
          res = await fetch("http://localhost:3000/api/esp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });
          data = (await res.json()) as {
            ok: boolean;
            cloudMode?: boolean;
            error?: string;
            log?: string;
          };
          if (!data.cloudMode) setEspApiUrl("http://localhost:3000/api/esp");
        } catch {
          // local bridge not running
        }
      }
      if (data.log) {
        setPipelineLogs((prev) => [...prev, ...data.log!.split("\n").slice(-18)]);
      }
      if (data.ok) {
        if (activeDevice) {
          flashDeviceFirmware(
            activeDevice.id,
            selectedProjectSlug || "studio-ota",
            currentFile?.path || "main.ino",
            912000
          );
        }
        setPipelineLogs((prev) => [
          ...prev,
          `[Wireless OTA] VERIFIED · Firmware flashed wirelessly to ${otaHost}!`,
        ]);
      } else {
        setPipelineLogs((prev) => [
          ...prev,
          `[Wireless OTA Error] ${data.error || "Failed to reach ESP32 over Wi-Fi."}`,
        ]);
      }
    } catch (e) {
      setPipelineLogs((prev) => [
        ...prev,
        `[Wireless OTA Error] ${e instanceof Error ? e.message : "Request failed"}`,
      ]);
    } finally {
      setIsFlashing(false);
    }
  };

  const handleVirtualBootPress = () => {
    if (!activeDevice) return;
    const next = !simLedOn;
    setSimLedOn(next);
    appendDeviceLog(
      activeDevice.id,
      `[${new Date().toISOString().slice(11, 19)}] I (boot_toggle) BOOT (GPIO ${
        activeBoard.gpioButton
      }) pressed -> LED (GPIO ${activeBoard.gpioLed}) ${next ? "ON" : "OFF"}`
    );
    setRightTab("serial");
  };

  const downloadSource = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = currentFile.path.split("/").pop() || "main.ino";
    a.click();
    URL.revokeObjectURL(url);
  };

  const lines = (currentFile?.content ?? "").split("\n");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Top Studio Header & Actions */}
      <div className="neo-card flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="border-2 border-black bg-[#ff3b30] px-2.5 py-1 font-mono text-xs font-black text-white">
            WEB STUDIO
          </span>

          <select
            aria-label="Target Device"
            value={activeDevice?.id ?? ""}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="border-2 border-black bg-[#fdfaf6] px-3 py-1.5 font-mono text-xs font-bold text-black"
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                Target: {d.name} ({d.soc})
              </option>
            ))}
          </select>

          <select
            aria-label="Starter Project"
            value={selectedProjectSlug}
            onChange={(e) => handleLoadProject(e.target.value)}
            className="border-2 border-black bg-[#fdfaf6] px-3 py-1.5 font-mono text-xs font-bold text-black"
          >
            {PROJECTS.map((p) => (
              <option key={p.slug} value={p.slug}>
                Template: {p.name}
              </option>
            ))}
          </select>

          <input
            aria-label="OTA Target IP or Hostname"
            value={otaHost}
            onChange={(e) => setOtaHost(e.target.value)}
            placeholder="ESP32 IP (e.g. 192.168.1.45)"
            className="w-44 border-2 border-black bg-[#fdfaf6] px-2.5 py-1.5 font-mono text-xs font-bold text-black"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCompileCheck}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-2 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#fff085]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-[#00c758]" />
            Check
          </button>

          <button
            onClick={() => {
              setSetupDone(false);
              setSetupError(null);
              setSetupModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-[#ffcc00] px-3.5 py-2 font-mono text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#ffe02a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <Usb className="h-3.5 w-3.5" />
            1st Time Setup
          </button>

          <button
            onClick={() => handleOtaFlash()}
            disabled={isFlashing}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-[#ff3b30] px-4 py-2 font-mono text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000000] hover:bg-[#e40014] disabled:opacity-60"
          >
            <UploadCloud className="h-4 w-4" />
            {isFlashing ? "Uploading OTA..." : "Wireless OTA Flash"}
          </button>
        </div>
      </div>

      {/* Quick Vibe Bar */}
      <div className="mt-4 border-4 border-black bg-white p-3.5 shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2 border-2 border-black bg-[#fdfaf6] px-3 py-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#ff3b30]" />
            <input
              value={vibePrompt}
              onChange={(e) => setVibePrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleVibeGenerate();
              }}
              placeholder={`Quick code for ${activeBoard.name} (e.g. "Blink LED every 300ms" or "BOOT button toggle LED")...`}
              className="w-full bg-transparent font-mono text-xs font-bold text-black placeholder-gray-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => handleVibeGenerate()}
            className="neo-btn-secondary shrink-0 text-xs"
          >
            Generate Code
          </button>
        </div>
      </div>

      {/* Main Split: Code Editor (Left 7 cols) + AI Chat / Simulator / Console (Right 5 cols) */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Code Editor */}
        <div className="flex flex-col overflow-hidden border-4 border-black bg-[#1c1c1e] shadow-[6px_6px_0px_0px_#000000] lg:col-span-7">
          <div className="flex items-center justify-between border-b-4 border-black bg-white px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {files.map((f, idx) => (
                <button
                  key={f.path}
                  onClick={() => setActiveFileIdx(idx)}
                  className={`border-2 border-black px-3 py-1 font-mono text-xs font-black transition ${
                    idx === activeFileIdx
                      ? "bg-[#ffcc00] text-black"
                      : "bg-[#fdfaf6] text-black hover:bg-[#fff085]"
                  }`}
                >
                  {f.path}
                </button>
              ))}
              <button
                onClick={handleAddFile}
                title="Add file"
                className="border-2 border-black bg-white p-1.5 text-black hover:bg-[#ffcc00]"
              >
                <FilePlus className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {buildOk === true && (
                <span className="border-2 border-black bg-[#00c758] px-2 py-0.5 font-mono text-[10px] font-black text-black">
                  OK
                </span>
              )}
              {buildOk === false && (
                <span className="border-2 border-black bg-[#ff3b30] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                  ERROR
                </span>
              )}
              <button
                onClick={downloadSource}
                title="Download file"
                className="border-2 border-black bg-white p-1.5 text-black hover:bg-[#ffcc00]"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative flex min-h-[460px] flex-1 font-mono text-xs leading-6">
            <div className="select-none border-r-2 border-black bg-[#141416] px-3 py-4 text-right text-gray-500">
              {lines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={currentFile?.content ?? ""}
              onChange={(e) => handleUpdateCode(e.target.value)}
              spellCheck={false}
              aria-label="Firmware C++ Editor"
              onKeyDown={(e) => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const start = target.selectionStart;
                  const end = target.selectionEnd;
                  const val = target.value;
                  handleUpdateCode(val.substring(0, start) + "  " + val.substring(end));
                  setTimeout(() => {
                    target.selectionStart = target.selectionEnd = start + 2;
                  }, 0);
                }
              }}
              className="w-full flex-1 resize-none bg-[#1c1c1e] p-4 font-mono text-xs leading-6 text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Right Pane: Virtual Hardware + AI Chat / Build & OTA / Serial Monitor */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Compact Virtual Hardware */}
          <div className="neo-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs font-black uppercase text-black">
                <Cpu className="h-4 w-4" />
                VIRTUAL {activeBoard.soc} · GPIO {activeBoard.gpioLed}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleVirtualBootPress}
                  className="inline-flex items-center gap-1 border-2 border-black bg-[#ffcc00] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-black"
                >
                  <Zap className="h-3 w-3" />
                  BOOT
                </button>
                <button
                  onClick={() => setSimRunning((s) => !s)}
                  className="inline-flex items-center gap-1 border-2 border-black bg-[#fdfaf6] px-2.5 py-1 font-mono text-[11px] font-black text-black"
                >
                  <Play className="h-3 w-3" />
                  {simRunning ? "ON" : "OFF"}
                </button>
                <div
                  className={`h-6 w-6 rounded-full border-2 border-black ${
                    simLedOn ? "bg-[#00c758]" : "bg-gray-300"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Tabbed AI Chat + Build/OTA Logs + Serial */}
          <div className="flex flex-1 flex-col overflow-hidden border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000]">
            <div className="flex items-center justify-between border-b-4 border-black bg-[#fdfaf6] px-3 py-2 font-mono text-xs font-black">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setRightTab("chat")}
                  className={`inline-flex items-center gap-1.5 border-2 border-black px-2.5 py-1 uppercase ${
                    rightTab === "chat" ? "bg-[#ffcc00] text-black" : "bg-white text-black"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  AI Chat
                </button>
                <button
                  onClick={() => setRightTab("pipeline")}
                  className={`inline-flex items-center gap-1.5 border-2 border-black px-2.5 py-1 uppercase ${
                    rightTab === "pipeline" ? "bg-[#ffcc00] text-black" : "bg-white text-black"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Build &amp; OTA
                </button>
                <button
                  onClick={() => setRightTab("serial")}
                  className={`inline-flex items-center gap-1.5 border-2 border-black px-2.5 py-1 uppercase ${
                    rightTab === "serial" ? "bg-[#ffcc00] text-black" : "bg-white text-black"
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  Serial
                </button>
              </div>
            </div>

            {rightTab === "chat" ? (
              <div className="flex flex-1 flex-col">
                <div className="max-h-[310px] min-h-[260px] flex-1 space-y-3 overflow-y-auto bg-[#fdfaf6] p-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`border-2 border-black p-3 text-xs ${
                        msg.role === "user"
                          ? "ml-6 bg-[#ffcc00] font-bold text-black shadow-[3px_3px_0px_0px_#000000]"
                          : "mr-4 bg-white font-medium text-black shadow-[3px_3px_0px_0px_#000000]"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-black uppercase">
                        {msg.role === "assistant" ? (
                          <>
                            <Bot className="h-3.5 w-3.5 text-[#ff3b30]" />
                            smart-esp AI
                          </>
                        ) : (
                          "You"
                        )}
                      </div>
                      <p className="leading-relaxed">{msg.text}</p>
                      {msg.code && msg.fileName && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            onClick={() => loadCodeIntoEditor(msg.fileName!, msg.code!)}
                            className="border-2 border-black bg-[#ffcc00] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-black hover:bg-[#ffe02a]"
                          >
                            Load in Editor
                          </button>
                          <button
                            onClick={() => {
                              loadCodeIntoEditor(msg.fileName!, msg.code!);
                              handleOtaFlash(msg.code!);
                            }}
                            className="border-2 border-black bg-[#ff3b30] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-white hover:bg-[#e40014]"
                          >
                            Load &amp; OTA Flash →
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Chat Quick Chips & Input */}
                <div className="border-t-4 border-black bg-white p-3">
                  <div className="mb-2 flex flex-wrap gap-1.5 font-mono text-[10px] font-black">
                    {[
                      "Simple blink program",
                      "BOOT button toggle LED",
                      "PWM breathing LED",
                      "SOS Morse blink",
                    ].map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSendChat(chip)}
                        className="border-2 border-black bg-[#fdfaf6] px-2 py-0.5 uppercase hover:bg-[#ffcc00]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendChat();
                      }}
                      placeholder="Describe the ESP32 program to generate..."
                      className="neo-input py-2 font-mono text-xs"
                    />
                    <button
                      onClick={() => handleSendChat()}
                      aria-label="Send chat message"
                      className="border-4 border-black bg-[#007aff] px-3 text-white shadow-[3px_3px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-h-[380px] min-h-[300px] flex-1 space-y-1.5 overflow-y-auto bg-[#1c1c1e] p-4 font-mono text-[11px] leading-relaxed text-gray-200">
                {rightTab === "pipeline"
                  ? pipelineLogs.map((line, i) => (
                      <div
                        key={i}
                        className={
                          line.includes("Error") || line.includes("failed")
                            ? "text-[#ff3b30] font-bold"
                            : line.includes("VERIFIED") || line.includes("SUCCESS")
                            ? "text-[#05df72] font-bold"
                            : ""
                        }
                      >
                        {line}
                      </div>
                    ))
                  : (activeDevice?.logs ?? []).map((line, i) => <div key={i}>{line}</div>)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 1st Time Setup Modal (Real PlatformIO USB + Wi-Fi SSID/Password) */}
      {setupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="neo-card relative w-full max-w-lg p-6 sm:p-8">
            <button
              onClick={() => setSetupModalOpen(false)}
              aria-label="Close 1st Time Setup"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border-4 border-black bg-[#ff3b30] text-white shadow-[3px_3px_0px_0px_#000000]"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>

            <div className="inline-block border-2 border-black bg-[#ffcc00] px-2.5 py-0.5 font-mono text-xs font-black uppercase">
              1ST TIME SETUP · REAL USB → WIRELESS OTA
            </div>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-black">
              Flash 1st-Time Firmware
            </h2>
            <p className="mt-1 border-b-4 border-black pb-2 text-xs font-bold text-gray-800">
              Plug your {activeBoard.name} ({activeBoard.soc}) into USB once, enter your 2.4GHz
              Wi-Fi SSID &amp; Password, and PlatformIO will flash the OTA bootloader.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-xs font-black uppercase text-black">
                  Wi-Fi SSID (2.4GHz)
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Enter your Wi-Fi name"
                  className="neo-input mt-1.5 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-black uppercase text-black">
                  Wi-Fi Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    placeholder="Enter Wi-Fi password"
                    className="neo-input pr-12 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-black"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="border-4 border-black bg-[#fdfaf6] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black uppercase text-black">
                    USB COM Port
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleBrowserSerialPair}
                      className="inline-flex items-center gap-1 border-2 border-black bg-[#ffcc00] px-2 py-0.5 font-mono text-[10px] font-black uppercase hover:bg-[#ffe02a]"
                    >
                      <Usb className="h-3 w-3" />
                      {browserPortLabel ? "Browser USB ✓" : "Pair Browser USB"}
                    </button>
                    {!cloudMode && (
                      <button
                        type="button"
                        onClick={refreshComPorts}
                        className="inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 font-mono text-[10px] font-black uppercase hover:bg-[#ffcc00]"
                      >
                        <RefreshCw className={`h-3 w-3 ${loadingPorts ? "animate-spin" : ""}`} />
                        Scan Ports
                      </button>
                    )}
                  </div>
                </div>
                {browserPortLabel && (
                  <div className="mt-2 border-2 border-black bg-[#dcfce7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#016630]">
                    Paired: {browserPortLabel}
                  </div>
                )}
                {cloudMode ? (
                  <div className="mt-2 border-2 border-black bg-[#fefce8] px-2.5 py-2 font-mono text-[11px] font-bold text-black">
                    Cloud Mode (Browser Web Serial): Click <strong>Pair Browser USB</strong> or
                    click <strong>Flash 1st-Time Firmware</strong> below — <code>esptool-js</code>{" "}
                    will flash your ESP32 directly from Chrome/Edge and save your Wi-Fi!
                  </div>
                ) : (
                  <select
                    value={selectedComPort}
                    onChange={(e) => setSelectedComPort(e.target.value)}
                    className="mt-2 w-full border-2 border-black bg-white px-2.5 py-2 font-mono text-xs font-bold text-black"
                  >
                    {comPorts.length === 0 ? (
                      <option value="">Auto-detect (plug ESP32 in &amp; click Scan Ports)</option>
                    ) : (
                      comPorts.map((p) => (
                        <option key={p.port} value={p.port}>
                          {p.port} — {p.description || "USB Serial"}
                        </option>
                      ))
                    )}
                  </select>
                )}
              </div>

              {flashProgress !== null && (
                <div className="border-4 border-black bg-white p-2.5 shadow-[4px_4px_0px_0px_#000000]">
                  <div className="mb-1.5 flex justify-between font-mono text-[11px] font-black uppercase">
                    <span className="truncate pr-2">{flashStage}</span>
                    <span className="shrink-0 bg-[#ffcc00] border border-black px-1.5">{flashProgress}%</span>
                  </div>
                  <div className="h-4 w-full border-2 border-black bg-[#fdfaf6]">
                    <div
                      className="h-full bg-[#00c758] transition-all duration-200"
                      style={{ width: `${flashProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {setupError && (
                <div className="border-4 border-black bg-[#ffe2e2] px-3 py-2 font-mono text-xs font-bold text-[#9f0712]">
                  {setupError}
                </div>
              )}

              {setupDone && (
                <div className="border-4 border-black bg-[#dcfce7] px-3 py-2.5 font-mono text-xs font-bold text-[#016630]">
                  ✓ Real 1st-Time OTA Firmware flashed! Unplug the USB cable, power your ESP32,
                  and use <strong>Wireless OTA Flash</strong> (host: <code>smart-esp.local</code> or
                  its IP).
                </div>
              )}

              <button
                type="button"
                onClick={handleFirstTimeFlash}
                disabled={setupFlashing}
                className="neo-btn flex w-full items-center justify-center gap-2 text-sm disabled:opacity-60"
              >
                <Wifi className="h-4 w-4" />
                {setupFlashing ? "Compiling & Flashing USB..." : "Flash 1st-Time Firmware (USB) →"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-16 font-mono text-xs text-gray-700">
          Loading smart-esp Web Studio...
        </div>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
