export interface BoardSpec {
  slug: string; // e.g. "espressif/esp32-s3-box-3"
  vendor: "Espressif" | "M5Stack" | "Waveshare" | "LILYGO" | "Seeed Studio" | "Adafruit" | "DOIT";
  vendorSlug: string;
  modelSlug: string;
  name: string;
  soc: "ESP32-S3" | "ESP32" | "ESP32-C6" | "ESP32-C3" | "ESP32-S2" | "ESP32-C5";
  flash: string;
  psram: string;
  form: string;
  usb: string;
  battery: string;
  wireless: string;
  display: string;
  audio: string;
  gpioLed: number;
  gpioButton: number;
  pastel: string;
  projectCount: number;
  featured?: boolean;
  productUrl: string;
  summary: string;
}

export interface ProjectFile {
  path: string;
  language: "cpp" | "cmake" | "csv" | "json" | "md";
  content: string;
}

export interface ProjectSpec {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  tag: "Factory" | "Examples";
  vendor: BoardSpec["vendor"];
  soc: BoardSpec["soc"];
  upstream: string;
  repoUrl: string;
  supportedBoardSlugs: string[];
  files: ProjectFile[];
}

export interface DeviceRelease {
  hash: string;
  label: string;
  timestamp: string;
  sizeBytes: number;
}

export interface WorkspaceDevice {
  id: string;
  slug: string;
  name: string;
  boardSlug: string;
  boardName: string;
  soc: BoardSpec["soc"];
  online: boolean;
  mode: "app" | "bootloader";
  ip: string;
  rssi: number;
  appSlotMb: string;
  firmwareName: string;
  firmwareHash: string;
  publicUrl: string;
  isVirtual: boolean;
  batteryPct?: number;
  releases: DeviceRelease[];
  logs: string[];
}

export interface CodingAgent {
  id: string;
  name: string;
  badge: string;
  logo: string;
  accent: string;
  tagline: string;
}

export const CODING_AGENTS: CodingAgent[] = [
  { id: "claude-code", name: "Claude Code", badge: "CC", logo: "/agents/claude-code.svg", accent: "#d97757", tagline: "Anthropic CLI & MCP" },
  { id: "codex", name: "Codex", badge: "CX", logo: "/agents/codex.svg", accent: "#10a37f", tagline: "OpenAI Coding Agent" },
  { id: "antigravity", name: "Antigravity", badge: "AG", logo: "/agents/antigravity.svg", accent: "#6366f1", tagline: "Google Deepmind IDE" },
  { id: "cursor", name: "Cursor", badge: "CR", logo: "/agents/cursor.svg", accent: "#38bdf8", tagline: "AI Code Editor" },
  { id: "grok-bot", name: "Grok Bot", badge: "GK", logo: "/agents/grok-bot.svg", accent: "#e5e7eb", tagline: "xAI Agent" },
  { id: "muse", name: "Muse", badge: "MS", logo: "/agents/muse.svg", accent: "#c084fc", tagline: "Hardware Studio Agent" },
  { id: "hermes", name: "Hermes", badge: "HM", logo: "/agents/hermes.png", accent: "#fbbf24", tagline: "Autonomous Runner" },
  { id: "openclaw", name: "OpenClaw", badge: "OC", logo: "/agents/openclaw.svg", accent: "#fb7185", tagline: "Open MCP Agent" },
];

export const HARDWARE_VENDORS = [
  { name: "Adafruit", short: "ADAFRUIT" },
  { name: "Espressif", short: "ESPRESSIF" },
  { name: "LILYGO", short: "LILYGO" },
  { name: "M5Stack", short: "M5STACK" },
  { name: "Seeed Studio", short: "SEEED" },
  { name: "Waveshare", short: "WAVESHARE" },
] as const;

export const BOARDS: BoardSpec[] = [
  {
    slug: "espressif/esp32-s3-box-3",
    vendor: "Espressif",
    vendorSlug: "espressif",
    modelSlug: "esp32-s3-box-3",
    name: "ESP32-S3-BOX-3",
    soc: "ESP32-S3",
    flash: "16 MB · Quad",
    psram: "16 MB · Octal",
    form: "Desktop Voice Box",
    usb: "USB-C (OTG + JTAG)",
    battery: "Dock / USB-C",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '2.4" 320×240 IPS Touch',
    audio: "Dual Mic + Speaker",
    gpioLed: 47,
    gpioButton: 0,
    pastel: "#d9f99d",
    projectCount: 7,
    featured: true,
    productUrl: "https://github.com/espressif/esp-box",
    summary: "Flagship AI voice assistant & edge-AI dev kit with capacitive touch screen, dual microphones, and speaker.",
  },
  {
    slug: "doit/esp32-devkit-v1",
    vendor: "DOIT",
    vendorSlug: "doit",
    modelSlug: "esp32-devkit-v1",
    name: "DOIT ESP32 DevKit V1",
    soc: "ESP32",
    flash: "4 MB · QIO",
    psram: "None",
    form: "30-Pin Breadboard",
    usb: "Micro-USB (CP2102)",
    battery: "VIN 5V / USB",
    wireless: "Wi-Fi 4 · BT 4.2",
    display: "None",
    audio: "None",
    gpioLed: 2,
    gpioButton: 0,
    pastel: "#bae6fd",
    projectCount: 14,
    featured: true,
    productUrl: "https://docs.espressif.com",
    summary: "Classic 30-pin ESP32 development board with onboard blue LED on GPIO 2 and BOOT button on GPIO 0.",
  },
  {
    slug: "espressif/esp-mosaico",
    vendor: "Espressif",
    vendorSlug: "espressif",
    modelSlug: "esp-mosaico",
    name: "ESP-Mosaico",
    soc: "ESP32-S3",
    flash: "16 MB · Quad",
    psram: "8 MB · Octal",
    form: "Handheld Arcade",
    usb: "USB-C",
    battery: "Built-in LiPo 1200mAh",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '2.0" IPS + RGB Matrix',
    audio: "Buzzer + I2S DAC",
    gpioLed: 21,
    gpioButton: 0,
    pastel: "#fbcfe8",
    projectCount: 9,
    featured: true,
    productUrl: "https://espressif.com",
    summary: "Battery-powered handheld ESP32-S3 board ideal for wireless Vibe OTA games and portable widgets.",
  },
  {
    slug: "m5stack/cardputer-adv",
    vendor: "M5Stack",
    vendorSlug: "m5stack",
    modelSlug: "cardputer-adv",
    name: "Cardputer-Adv",
    soc: "ESP32-S3",
    flash: "16 MB · QIO",
    psram: "8 MB · Octal",
    form: "Pocket QWERTY",
    usb: "USB-C",
    battery: "1400mAh LiPo",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '1.14" 240×135 TFT',
    audio: "Mic + Speaker",
    gpioLed: 21,
    gpioButton: 0,
    pastel: "#e9d5ff",
    projectCount: 20,
    featured: true,
    productUrl: "https://shop.m5stack.com",
    summary: "Credit-card sized ESP32-S3 computer with 56-key keyboard, IR blaster, microSD, and built-in battery.",
  },
  {
    slug: "m5stack/sticks3",
    vendor: "M5Stack",
    vendorSlug: "m5stack",
    modelSlug: "sticks3",
    name: "StickS3",
    soc: "ESP32-S3",
    flash: "8 MB · QIO",
    psram: "8 MB · Octal",
    form: "Compact Stick",
    usb: "USB-C",
    battery: "200mAh LiPo",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '1.14" TFT',
    audio: "Speaker + Mic",
    gpioLed: 19,
    gpioButton: 0,
    pastel: "#fef08a",
    projectCount: 10,
    featured: true,
    productUrl: "https://shop.m5stack.com",
    summary: "Pocket-sized ESP32-S3 stick with IMU, IR emitter, RTC, and Grove expansion port.",
  },
  {
    slug: "lilygo/t-display-s3",
    vendor: "LILYGO",
    vendorSlug: "lilygo",
    modelSlug: "t-display-s3",
    name: "T-Display-S3",
    soc: "ESP32-S3",
    flash: "16 MB · QIO",
    psram: "8 MB · Octal",
    form: "Display Dev Board",
    usb: "USB-C",
    battery: "JST-GH LiPo",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '1.9" 320×170 AMOLED/IPS',
    audio: "None",
    gpioLed: 38,
    gpioButton: 0,
    pastel: "#fed7aa",
    projectCount: 8,
    featured: true,
    productUrl: "https://www.lilygo.cc",
    summary: "Popular slim ESP32-S3 board with vibrant 1.9-inch parallel IPS display and dual user buttons.",
  },
  {
    slug: "waveshare/esp32-s3-touch-lcd-1-28",
    vendor: "Waveshare",
    vendorSlug: "waveshare",
    modelSlug: "esp32-s3-touch-lcd-1-28",
    name: "ESP32-S3-Touch-LCD-1.28",
    soc: "ESP32-S3",
    flash: "16 MB · QIO",
    psram: "2 MB · Quad",
    form: "Round Smart Dial",
    usb: "USB-C",
    battery: "MX1.25 LiPo",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '1.28" 240×240 Round Touch',
    audio: "None",
    gpioLed: 2,
    gpioButton: 0,
    pastel: "#a7f3d0",
    projectCount: 6,
    featured: true,
    productUrl: "https://www.waveshare.com",
    summary: "Circular capacitive touch display with 6-axis IMU, ideal for smart home dials and wearables.",
  },
  {
    slug: "seeed-studio/xiao-esp32s3",
    vendor: "Seeed Studio",
    vendorSlug: "seeed-studio",
    modelSlug: "xiao-esp32s3",
    name: "XIAO ESP32S3",
    soc: "ESP32-S3",
    flash: "8 MB · QIO",
    psram: "8 MB · Octal",
    form: "Thumb-Sized Stamp",
    usb: "USB-C",
    battery: "LiPo Charger Pads",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: "None (Expandable)",
    audio: "Sense Mic Optional",
    gpioLed: 21,
    gpioButton: 0,
    pastel: "#d9f99d",
    projectCount: 12,
    featured: true,
    productUrl: "https://www.seeedstudio.com",
    summary: "Ultra-compact 21×17.5mm ESP32-S3 board with onboard battery charging and U.FL antenna.",
  },
  {
    slug: "adafruit/feather-esp32-s3",
    vendor: "Adafruit",
    vendorSlug: "adafruit",
    modelSlug: "feather-esp32-s3",
    name: "Feather ESP32-S3",
    soc: "ESP32-S3",
    flash: "8 MB · QIO",
    psram: "2 MB · Quad",
    form: "Adafruit Feather",
    usb: "USB-C",
    battery: "JST-PH LiPo + Fuel Gauge",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: "Optional STEMMA QT",
    audio: "None",
    gpioLed: 13,
    gpioButton: 0,
    pastel: "#e9d5ff",
    projectCount: 5,
    featured: true,
    productUrl: "https://www.adafruit.com",
    summary: "Feather-compatible ESP32-S3 with NeoPixel, LC709203F battery monitor, and STEMMA QT I2C.",
  },
  {
    slug: "waveshare/esp32-s3-epaper-1-54",
    vendor: "Waveshare",
    vendorSlug: "waveshare",
    modelSlug: "esp32-s3-epaper-1-54",
    name: "ESP32-S3-ePaper-1.54",
    soc: "ESP32-S3",
    flash: "16 MB · QIO",
    psram: "8 MB · Octal",
    form: "E-Ink Badge",
    usb: "USB-C",
    battery: "LiPo + Deep Sleep",
    wireless: "Wi-Fi 4 · BLE 5.0",
    display: '1.54" 200×200 E-Paper',
    audio: "None",
    gpioLed: 2,
    gpioButton: 0,
    pastel: "#fef08a",
    projectCount: 4,
    featured: true,
    productUrl: "https://www.waveshare.com",
    summary: "Ultra-low-power e-ink dashboard and smart badge powered by ESP32-S3.",
  },
  {
    slug: "espressif/esp32-c6-devkitc-1",
    vendor: "Espressif",
    vendorSlug: "espressif",
    modelSlug: "esp32-c6-devkitc-1",
    name: "ESP32-C6-DevKitC-1",
    soc: "ESP32-C6",
    flash: "8 MB · QIO",
    psram: "None",
    form: "40-Pin DevKit",
    usb: "Dual USB-C",
    battery: "USB 5V",
    wireless: "Wi-Fi 6 · BLE 5.3 · Zigbee/Thread",
    display: "RGB Addressable LED",
    audio: "None",
    gpioLed: 8,
    gpioButton: 9,
    pastel: "#bae6fd",
    projectCount: 5,
    featured: true,
    productUrl: "https://docs.espressif.com",
    summary: "RISC-V ESP32-C6 board with Wi-Fi 6, IEEE 802.15.4 Thread/Zigbee, and Matter readiness.",
  },
  {
    slug: "lilygo/t-deck-plus",
    vendor: "LILYGO",
    vendorSlug: "lilygo",
    modelSlug: "t-deck-plus",
    name: "T-Deck Plus",
    soc: "ESP32-S3",
    flash: "16 MB · QIO",
    psram: "8 MB · Octal",
    form: "LoRa Communicator",
    usb: "USB-C",
    battery: "2000mAh LiPo",
    wireless: "Wi-Fi 4 · BLE 5.0 · LoRa 915MHz",
    display: '2.8" 320×240 IPS',
    audio: "Mic + Speaker",
    gpioLed: 4,
    gpioButton: 0,
    pastel: "#fbcfe8",
    projectCount: 6,
    featured: true,
    productUrl: "https://www.lilygo.cc",
    summary: "Standalone QWERTY + trackball + GPS + LoRa handheld communicator.",
  },
];

export const PROJECTS: ProjectSpec[] = [
  {
    slug: "xiaozhi-ai-voice-assistant",
    name: "Xiaozhi AI Voice Assistant",
    tagline: "Wake-word AI voice assistant with live web control panel & MCP tools",
    description:
      "Full-featured conversational voice assistant for ESP32-S3 boards. Includes 'Hi, ESP' wake word detection, streaming audio, volume control, and an EspHub-tunneled web control panel.",
    tag: "Factory",
    vendor: "Espressif",
    soc: "ESP32-S3",
    upstream: "78/xiaozhi-esp32",
    repoUrl: "https://github.com/78/xiaozhi-esp32",
    supportedBoardSlugs: [
      "espressif/esp32-s3-box-3",
      "m5stack/cardputer-adv",
      "m5stack/sticks3",
      "waveshare/esp32-s3-touch-lcd-1-28",
    ],
    files: [
      {
        path: "main/web_panel.cc",
        language: "cpp",
        content: `#include "esp_http_server.h"
#include "esp_log.h"
#include "cJSON.h"

static const char* TAG = "web_panel";
static int s_volume = 70;
static bool s_listening = true;

esp_err_t status_get_handler(httpd_req_t *req) {
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "status", s_listening ? "Listening" : "Muted");
    cJSON_AddStringToObject(root, "wake_word", "Hi, ESP");
    cJSON_AddNumberToObject(root, "volume", s_volume);
    cJSON_AddNumberToObject(root, "rssi", -52);

    const char *json = cJSON_PrintUnformatted(root);
    httpd_resp_set_type(req, "application/json");
    httpd_resp_sendstr(req, json);
    cJSON_free((void*)json);
    cJSON_Delete(root);
    return ESP_OK;
}

void start_web_panel(void) {
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    httpd_handle_t server = NULL;
    if (httpd_start(&server, &config) == ESP_OK) {
        httpd_uri_t status_uri = { .uri = "/api/status", .method = HTTP_GET, .handler = status_get_handler };
        httpd_register_uri_handler(server, &status_uri);
        ESP_LOGI(TAG, "Xiaozhi Web Panel ready at :80/api/status");
    }
}`,
      },
      {
        path: "CMakeLists.txt",
        language: "cmake",
        content: `cmake_minimum_required(VERSION 3.16)
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(xiaozhi_voice_assistant)`,
      },
    ],
  },
  {
    slug: "doit-devkit-v1-blink",
    name: "DOIT ESP32 DevKit V1 Blink",
    tagline: "Wireless Vibe OTA starter blinking the onboard GPIO 2 blue LED",
    description:
      "Clean ESP-IDF / Arduino starter firmware for DOIT ESP32 DevKit V1. Blinks the onboard blue LED on GPIO 2 every 500ms while keeping the EspHub OTA heartbeat active.",
    tag: "Examples",
    vendor: "DOIT",
    soc: "ESP32",
    upstream: "esphub-examples/blink",
    repoUrl: "https://github.com/esphub-ai/examples",
    supportedBoardSlugs: ["doit/esp32-devkit-v1", "espressif/esp32-s3-box-3"],
    files: [
      {
        path: "main/app_main.cpp",
        language: "cpp",
        content: `#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_log.h"

#define LED_GPIO GPIO_NUM_2
static const char *TAG = "vibe_blink";

extern "C" void app_main(void) {
    gpio_reset_pin(LED_GPIO);
    gpio_set_direction(LED_GPIO, GPIO_MODE_OUTPUT);
    ESP_LOGI(TAG, "EspHub Blink started on GPIO %d", LED_GPIO);

    bool state = false;
    while (true) {
        state = !state;
        gpio_set_level(LED_GPIO, state);
        ESP_LOGI(TAG, "LED -> %s", state ? "ON" : "OFF");
        vTaskDelay(pdMS_TO_TICKS(500));
    }
}`,
      },
    ],
  },
  {
    slug: "boot-button-led-toggle",
    name: "BOOT Button LED Toggle",
    tagline: "Toggle the onboard LED on each press of the physical BOOT button (GPIO 0)",
    description:
      "Featured in the techiesms Vibe OTA demo: debounces GPIO 0 (BOOT) and toggles the onboard blue LED (GPIO 2) on every press, with instant serial & remote console telemetry.",
    tag: "Examples",
    vendor: "DOIT",
    soc: "ESP32",
    upstream: "esphub-examples/boot-toggle",
    repoUrl: "https://github.com/esphub-ai/examples",
    supportedBoardSlugs: ["doit/esp32-devkit-v1", "espressif/esp-mosaico", "seeed-studio/xiao-esp32s3"],
    files: [
      {
        path: "main/app_main.cpp",
        language: "cpp",
        content: `#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_log.h"

#define LED_GPIO  GPIO_NUM_2
#define BOOT_GPIO GPIO_NUM_0
static const char *TAG = "boot_toggle";

extern "C" void app_main(void) {
    gpio_reset_pin(LED_GPIO);
    gpio_set_direction(LED_GPIO, GPIO_MODE_OUTPUT);

    gpio_reset_pin(BOOT_GPIO);
    gpio_set_direction(BOOT_GPIO, GPIO_MODE_INPUT);
    gpio_set_pull_mode(BOOT_GPIO, GPIO_PULLUP_ONLY);

    bool led_on = false;
    int last_btn = 1;
    ESP_LOGI(TAG, "Press BOOT (GPIO 0) to toggle LED (GPIO 2)");

    while (true) {
        int btn = gpio_get_level(BOOT_GPIO);
        if (last_btn == 1 && btn == 0) {
            led_on = !led_on;
            gpio_set_level(LED_GPIO, led_on);
            ESP_LOGI(TAG, "BOOT pressed! LED toggled -> %s", led_on ? "ON" : "OFF");
            vTaskDelay(pdMS_TO_TICKS(50)); // debounce
        }
        last_btn = btn;
        vTaskDelay(pdMS_TO_TICKS(20));
    }
}`,
      },
    ],
  },
  {
    slug: "esp-mosaico-pixel-arcade",
    name: "ESP-Mosaico Pixel Arcade",
    tagline: "Battery-powered wireless mini-game pushed completely cable-free over OTA",
    description:
      "Lightweight Snake & Matrix mini-game designed for the battery-powered ESP-Mosaico. Demonstrates zero-cable Vibe OTA flashing.",
    tag: "Factory",
    vendor: "Espressif",
    soc: "ESP32-S3",
    upstream: "espressif/esp-mosaico-games",
    repoUrl: "https://github.com/espressif/esp-bsp",
    supportedBoardSlugs: ["espressif/esp-mosaico", "m5stack/cardputer-adv"],
    files: [
      {
        path: "main/arcade_game.cpp",
        language: "cpp",
        content: `#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

static const char *TAG = "mosaico_arcade";

extern "C" void app_main(void) {
    ESP_LOGI(TAG, "ESP-Mosaico Pixel Arcade booted (Battery 94%%)");
    int score = 0;
    while (true) {
        score += 10;
        ESP_LOGI(TAG, "Frame tick | Score: %d", score);
        vTaskDelay(pdMS_TO_TICKS(1000));
    }
}`,
      },
    ],
  },
  {
    slug: "cardputer-adv-terminal",
    name: "Cardputer-Adv Pocket Terminal",
    tagline: "Standalone Wi-Fi scanner & MQTT pocket console for M5Stack Cardputer-Adv",
    description:
      "Turns the M5Stack Cardputer-Adv into a pocket IoT diagnostics terminal with keyboard input, battery readout, and EspHub cloud logging.",
    tag: "Factory",
    vendor: "M5Stack",
    soc: "ESP32-S3",
    upstream: "m5stack/M5Cardputer-UserDemo",
    repoUrl: "https://github.com/m5stack/M5Cardputer",
    supportedBoardSlugs: ["m5stack/cardputer-adv", "m5stack/sticks3"],
    files: [
      {
        path: "main/app_main.cpp",
        language: "cpp",
        content: `#include "esp_log.h"
static const char *TAG = "cardputer_term";
extern "C" void app_main(void) {
    ESP_LOGI(TAG, "Cardputer-Adv Terminal Ready");
}`,
      },
    ],
  },
  {
    slug: "waveshare-epaper-weather",
    name: "E-Paper Weather & Desk Clock",
    tagline: "Low-power e-ink weather station with deep sleep and OTA wake window",
    description:
      "Refreshes local forecast and battery telemetry on Waveshare 1.54-inch e-paper every 15 minutes, checking EspHub for pending OTA releases on wake.",
    tag: "Examples",
    vendor: "Waveshare",
    soc: "ESP32-S3",
    upstream: "waveshare/esp32-s3-epaper",
    repoUrl: "https://github.com/waveshare",
    supportedBoardSlugs: ["waveshare/esp32-s3-epaper-1-54"],
    files: [
      {
        path: "main/app_main.cpp",
        language: "cpp",
        content: `#include "esp_log.h"
static const char *TAG = "epaper_weather";
extern "C" void app_main(void) {
    ESP_LOGI(TAG, "Refreshing E-Ink forecast... Temp: 24C | Clear");
}`,
      },
    ],
  },
];

export const INITIAL_DEVICES: WorkspaceDevice[] = [
  {
    id: "dev_box3_01",
    slug: "xiaozhi-box3",
    name: "ESP32-S3-BOX-3 (Desk)",
    boardSlug: "espressif/esp32-s3-box-3",
    boardName: "ESP32-S3-BOX-3",
    soc: "ESP32-S3",
    online: true,
    mode: "app",
    ip: "192.168.1.42",
    rssi: -52,
    appSlotMb: "3.750 MB",
    firmwareName: "xiaozhi-ai-voice-assistant",
    firmwareHash: "8efa4f8",
    publicUrl: "https://xiaozhi-box3.smart-esp.dev",
    isVirtual: false,
    releases: [
      { hash: "8efa4f8", label: "xiaozhi @ 8efa4f8 (web_panel.cc)", timestamp: "2m ago", sizeBytes: 2803792 },
      { hash: "3c1d2e0", label: "xiaozhi @ 3c1d2e0 (wake word tuning)", timestamp: "2h ago", sizeBytes: 2791420 },
      { hash: "a91f7b2", label: "xiaozhi @ a91f7b2 (factory)", timestamp: "1d ago", sizeBytes: 2650112 },
      { hash: "5be04c9", label: "esphub-starter @ 5be04c9", timestamp: "3d ago", sizeBytes: 1120400 },
    ],
    logs: [
      "[00:00:01.120] I (1120) esphub_ota: Connected to Wi-Fi (RSSI -52 dBm, IP 192.168.1.42)",
      "[00:00:01.480] I (1480) web_panel: Xiaozhi Web Panel ready at :80/api/status",
      "[00:00:02.005] I (2005) wake_net: Listening for wake word \"Hi, ESP\"",
    ],
  },
  {
    id: "dev_doit_01",
    slug: "doit-lab-v1",
    name: "DOIT DevKit V1 (Lab)",
    boardSlug: "doit/esp32-devkit-v1",
    boardName: "DOIT ESP32 DevKit V1",
    soc: "ESP32",
    online: true,
    mode: "bootloader",
    ip: "192.168.1.88",
    rssi: -64,
    appSlotMb: "1.875 MB",
    firmwareName: "boot-button-led-toggle",
    firmwareHash: "4c92a11",
    publicUrl: "https://doit-lab-v1.smart-esp.dev",
    isVirtual: false,
    releases: [
      { hash: "4c92a11", label: "boot-toggle @ 4c92a11", timestamp: "14m ago", sizeBytes: 912384 },
      { hash: "1a08f3d", label: "blink @ 1a08f3d", timestamp: "1h ago", sizeBytes: 845120 },
    ],
    logs: [
      "[00:00:00.410] I (410) esphub_boot: EspHub Bootloader v1.4.2 (role=bootloader)",
      "[00:00:01.020] I (1020) wifi: Connected IP=192.168.1.88 RSSI=-64 dBm",
      "[00:00:01.050] I (1050) ota_agent: Ready for wireless OTA (slot=1.875 MB)",
    ],
  },
  {
    id: "dev_mosaico_virt",
    slug: "mosaico-sim",
    name: "ESP-Mosaico (Virtual)",
    boardSlug: "espressif/esp-mosaico",
    boardName: "ESP-Mosaico",
    soc: "ESP32-S3",
    online: true,
    mode: "app",
    ip: "10.24.0.17",
    rssi: -46,
    appSlotMb: "3.750 MB",
    firmwareName: "esp-mosaico-pixel-arcade",
    firmwareHash: "9d77e2b",
    publicUrl: "https://mosaico-sim.smart-esp.dev",
    isVirtual: true,
    batteryPct: 94,
    releases: [
      { hash: "9d77e2b", label: "pixel-arcade @ 9d77e2b", timestamp: "5m ago", sizeBytes: 1540200 },
      { hash: "0f3b11a", label: "esphub-starter @ 0f3b11a", timestamp: "2d ago", sizeBytes: 980100 },
    ],
    logs: [
      "[00:00:00.310] I (310) virtual_esp32: Simulated ESP32-S3 booted (Battery 94%)",
      "[00:00:00.890] I (890) mosaico_arcade: ESP-Mosaico Pixel Arcade booted",
    ],
  },
];

export const SKILL_MD_CONTENT = `---
name: smart-esp
description: Build, wirelessly OTA flash, roll back, and code 270+ ESP32 boards via smart-esp MCP & Web Studio.
---

# smart-esp MCP & Wireless OTA Skill

Endpoint: \`https://api.smart-esp.dev/mcp\`
Auth: OAuth 2.0 Authorization Code + PKCE (S256) with CIMD (\`devices:read\`, \`devices:write\`).

## 1. First-Time USB Binding
1. Call \`boards_search\` to match the connected ESP32 hardware (e.g. \`doit/esp32-devkit-v1\`).
2. Call \`devices_create\` to register the board and receive a device ID + NVS provisioning payload.
3. Flash the shared **smart-esp Bootloader**, partition table, and private \`nvs.bin\` once via \`esptool\` or Web Serial (115200 baud).
4. Delete \`nvs.bin\` locally after flashing. The board boots into \`info.role=bootloader\` and connects over Wi-Fi.

## 2. Wireless OTA Workflow
1. Write or edit firmware locally (or directly in **smart-esp Studio** at \`/studio\`).
2. Build firmware binary (\`idf.py build\`) and verify it fits the target \`app0\` slot (e.g. \`1.875 MB\`).
3. Call \`ota_prepare_upload\` to stage the binary in smart-esp Cloud (24h staged retention).
4. Call \`bootloader_enter\` to reboot the target device into OTA-ready mode over MQTT.
5. Call \`ota_install\` and poll \`commands_get\` until verification succeeds.

## 3. Rollback & Remote Access
- Roll back anytime to any prior release hash via \`ota_install(release_hash=...)\`.
- Stream serial output remotely with \`logs_set\` and \`logs_read\`.
- Access device HTTP endpoints securely via \`https://<device-slug>.smart-esp.dev\`.
`;

export function buildAgentPrompt(agentName: string, boardSlug?: string, projectSlug?: string) {
  if (boardSlug && projectSlug) {
    return `Connect to smart-esp at https://api.smart-esp.dev/mcp using OAuth with CIMD and PKCE. Call devices_list, projects_get("${projectSlug}"), bootloader_enter, and ota_install for board "${boardSlug}". Verify via commands_get.`;
  }
  if (boardSlug) {
    return `Connect to smart-esp at https://api.smart-esp.dev/mcp using OAuth with CIMD and PKCE. Follow https://smart-esp.dev/SKILL.md. Inspect my "${boardSlug}" device, check online status and app slot, and prepare it for wireless OTA.`;
  }
  return `Connect to smart-esp at https://api.smart-esp.dev/mcp using OAuth with CIMD and PKCE. Follow https://smart-esp.dev/SKILL.md. After I sign in, list my ESP32 devices.`;
}
