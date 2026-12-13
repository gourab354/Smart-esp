import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";

const execFileAsync = promisify(execFile);

const BUILD_DIR = path.join(process.cwd(), ".smart-esp-build");

function getPlatformIoBoard(soc: string, boardSlug: string): string {
  if (boardSlug.includes("esp32-s3") || soc === "ESP32-S3") return "esp32-s3-devkitc-1";
  if (boardSlug.includes("esp32-c6") || soc === "ESP32-C6") return "esp32-c6-devkitc-1";
  return "esp32dev";
}

function wrapUserCodeWithOta(
  rawCode: string,
  ssid: string,
  password: string,
  hostname = "smart-esp"
): string {
  const safeSsid = ssid.replace(/"/g, '\\"');
  const safePass = password.replace(/"/g, '\\"');

  // If user code already includes ArduinoOTA, pass it through with #include <Arduino.h>
  if (rawCode.includes("ArduinoOTA")) {
    return rawCode.includes("#include <Arduino.h>")
      ? rawCode
      : `#include <Arduino.h>\n${rawCode}`;
  }

  // If user wrote Arduino setup()/loop(), inject WiFi + ArduinoOTA non-invasively
  if (rawCode.includes("void setup(") && rawCode.includes("void loop(")) {
    const otaHeader = `#include <Arduino.h>
#include <WiFi.h>
#include <ArduinoOTA.h>
#include <Preferences.h>

static void _smartEspOtaInit() {
  if (WiFi.status() != WL_CONNECTED) {
    String s = "${safeSsid}";
    String p = "${safePass}";
    Preferences prefs;
    if (s.length() == 0) {
      prefs.begin("smartesp", true);
      s = prefs.getString("ssid", "");
      p = prefs.getString("pass", "");
      prefs.end();
    } else {
      prefs.begin("smartesp", false);
      prefs.putString("ssid", s);
      prefs.putString("pass", p);
      prefs.end();
    }
    WiFi.mode(WIFI_STA);
    WiFi.setSleep(false);
    if (s.length() > 0) {
      WiFi.begin(s.c_str(), p.c_str());
    } else {
      WiFi.begin();
    }
    unsigned long start = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
      delay(250);
    }
  }
  ArduinoOTA.setHostname("${hostname}");
  ArduinoOTA.begin();
}
`;
    let modified = rawCode.replace(
      /void\s+setup\s*\(\s*(?:void)?\s*\)\s*\{/,
      "void setup() {\n  _smartEspOtaInit();"
    );
    modified = modified.replace(
      /void\s+loop\s*\(\s*(?:void)?\s*\)\s*\{/,
      "void loop() {\n  ArduinoOTA.handle();"
    );
    return `${otaHeader}\n${modified}`;
  }

  // Fallback: wrap ESP-IDF style or snippet inside Arduino setup/loop with OTA active
  return `#include <Arduino.h>
#include <WiFi.h>
#include <ArduinoOTA.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("${safeSsid}", "${safePass}");
  while (WiFi.status() != WL_CONNECTED) { delay(250); }
  ArduinoOTA.setHostname("${hostname}");
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();
}
`;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Private-Network": "true",
};

function jsonCors(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: CORS_HEADERS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function isCloudRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.cwd().startsWith("/var/task")
  );
}

export async function GET() {
  if (isCloudRuntime()) {
    return jsonCors({
      ok: false,
      cloudMode: true,
      ports: [],
      error: "Vercel cloud cannot scan local USB ports. Use Browser Web Serial or run `npm run dev` locally.",
    });
  }

  try {
    const { stdout } = await execFileAsync(
      "python",
      [
        "-c",
        "import json, serial.tools.list_ports; print(json.dumps([{'port': p.device, 'description': p.description, 'hwid': p.hwid} for p in serial.tools.list_ports.comports()]))",
      ],
      { timeout: 10000 }
    );
    const ports = JSON.parse(stdout || "[]");
    return jsonCors({ ok: true, ports });
  } catch (err) {
    return jsonCors(
      {
        ok: false,
        ports: [],
        error: err instanceof Error ? err.message : "Failed to list serial ports",
      },
      200
    );
  }
}

export async function POST(req: NextRequest) {
  if (isCloudRuntime()) {
    return jsonCors(
      {
        ok: false,
        cloudMode: true,
        error:
          "Vercel cloud servers cannot access your local USB COM port or Wi-Fi LAN. Run `npm run dev` locally on your PC for one-click PlatformIO USB & Wireless OTA flashing.",
      },
      200
    );
  }

  try {
    const body = (await req.json()) as {
      action: "first-time-usb" | "ota-flash";
      soc?: string;
      boardSlug?: string;
      port?: string;
      otaHost?: string;
      ssid?: string;
      password?: string;
      code?: string;
      ledPin?: number;
    };

    const pioBoard = getPlatformIoBoard(body.soc || "ESP32", body.boardSlug || "");
    const ssid = (body.ssid || "").trim();
    const password = body.password || "";
    const ledPin = body.ledPin ?? 2;

    if (!ssid && body.action === "first-time-usb") {
      return NextResponse.json(
        { ok: false, error: "Wi-Fi SSID is required for 1st-time setup." },
        { status: 400 }
      );
    }

    await fs.mkdir(path.join(BUILD_DIR, "src"), { recursive: true });

    let ini = `[env:${pioBoard}]
platform = espressif32
board = ${pioBoard}
framework = arduino
monitor_speed = 115200
`;

    if (body.action === "ota-flash") {
      const targetHost = (body.otaHost || "").trim();
      if (!targetHost) {
        return NextResponse.json(
          { ok: false, error: "Enter the ESP32 IP address (or smart-esp.local) for Wireless OTA." },
          { status: 400 }
        );
      }
      ini += `upload_protocol = espota\nupload_port = ${targetHost}\nupload_flags =\n  --timeout=30\n`;
    } else if (body.port) {
      ini += `upload_port = ${body.port}\n`;
    }

    await fs.writeFile(path.join(BUILD_DIR, "platformio.ini"), ini, "utf8");

    const safeSsid = ssid.replace(/"/g, '\\"');
    const safePass = password.replace(/"/g, '\\"');

    const mainCpp =
      body.action === "first-time-usb"
        ? `#include <Arduino.h>
#include <WiFi.h>
#include <ArduinoOTA.h>

const char* WIFI_SSID = "${safeSsid}";
const char* WIFI_PASS = "${safePass}";

void setup() {
  Serial.begin(115200);
  pinMode(${ledPin}, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    digitalWrite(${ledPin}, !digitalRead(${ledPin}));
    Serial.print(".");
  }

  ArduinoOTA.setHostname("smart-esp");
  ArduinoOTA.begin();
  digitalWrite(${ledPin}, HIGH);
  Serial.println();
  Serial.print("[smart-esp] Connected! OTA IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  ArduinoOTA.handle();
}
`
        : wrapUserCodeWithOta(body.code || "", ssid, password);

    await fs.writeFile(path.join(BUILD_DIR, "src", "main.cpp"), mainCpp, "utf8");

    const { stdout, stderr } = await execFileAsync(
      "python",
      ["-m", "platformio", "run", "-t", "upload"],
      {
        cwd: BUILD_DIR,
        timeout: 180000,
        maxBuffer: 1024 * 1024 * 4,
        env: {
          ...process.env,
          PLATFORMIO_SETTING_ENABLE_TELEMETRY: "0",
        },
      }
    );

    return jsonCors({
      ok: true,
      log: `${stdout}\n${stderr}`.trim(),
      generatedMainCpp: mainCpp,
    });
  } catch (err: unknown) {
    const e = err as { stdout?: string; stderr?: string; message?: string };
    return jsonCors(
      {
        ok: false,
        error: e.message || "PlatformIO upload failed",
        log: `${e.stdout || ""}\n${e.stderr || ""}`.trim(),
      },
      200
    );
  }
}
