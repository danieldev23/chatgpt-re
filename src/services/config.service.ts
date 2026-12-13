import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

dotenv.config();

export type ThemePreference = "light" | "dark" | "system";

export interface PersistedConfig {
  auth_key?: string;
  proxy_url?: string;
  default_model?: string;
  system_prompt?: string;
  stream?: boolean;
  theme?: ThemePreference;
  sidebar_collapsed?: boolean;
  updated_at?: string;
}

export interface AppConfig {
  port: number;
  authKey: string;
  storageBackend: "json" | "memory";
  dataDir: string;
  accountsFile: string;
  configFile: string;
  proxyUrl: string;
  defaultModel: string;
  systemPrompt: string;
  stream: boolean;
  theme: ThemePreference;
  sidebarCollapsed: boolean;
  appVersion: string;
}

const dataDir = process.env.DATA_DIR || path.resolve(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const configFile = path.join(dataDir, "config.json");

function normalizeTheme(val: unknown): ThemePreference {
  if (val === "light" || val === "dark" || val === "system") return val;
  return "system";
}

function loadOrInitPersistedConfig(): Required<PersistedConfig> {
  const envAuthKey =
    process.env.CHATGPT2API_AUTH_KEY !== undefined
      ? process.env.CHATGPT2API_AUTH_KEY.trim()
      : "chatgpt2api_secret_key_change_me";
  const envProxy = (process.env.PROXY_URL || process.env.HTTP_PROXY || process.env.HTTPS_PROXY || "").trim();

  const defaults: Required<PersistedConfig> = {
    auth_key: envAuthKey === "your_secure_admin_api_key_here" ? "" : envAuthKey,
    proxy_url: envProxy,
    default_model: "auto",
    system_prompt: "",
    stream: true,
    theme: "system",
    sidebar_collapsed: false,
    updated_at: new Date().toISOString(),
  };

  try {
    if (fs.existsSync(configFile)) {
      const raw = fs.readFileSync(configFile, "utf-8").trim();
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedConfig;
        return {
          auth_key: parsed.auth_key !== undefined ? String(parsed.auth_key).trim() : defaults.auth_key,
          proxy_url: parsed.proxy_url !== undefined ? String(parsed.proxy_url).trim() : defaults.proxy_url,
          default_model:
            parsed.default_model !== undefined && String(parsed.default_model).trim()
              ? String(parsed.default_model).trim()
              : defaults.default_model,
          system_prompt:
            parsed.system_prompt !== undefined ? String(parsed.system_prompt) : defaults.system_prompt,
          stream: typeof parsed.stream === "boolean" ? parsed.stream : defaults.stream,
          theme: normalizeTheme(parsed.theme),
          sidebar_collapsed:
            typeof parsed.sidebar_collapsed === "boolean"
              ? parsed.sidebar_collapsed
              : defaults.sidebar_collapsed,
          updated_at: parsed.updated_at || defaults.updated_at,
        };
      }
    }
  } catch {
    // Fall back to defaults and rewrite valid JSON below
  }

  try {
    fs.writeFileSync(configFile, JSON.stringify(defaults, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem edge case
  }
  return defaults;
}

const initial = loadOrInitPersistedConfig();

export const config: AppConfig = {
  port: parseInt(process.env.PORT || "3040", 10),
  authKey: initial.auth_key,
  storageBackend: (process.env.STORAGE_BACKEND as "json" | "memory") || "json",
  dataDir,
  accountsFile: path.join(dataDir, "accounts.json"),
  configFile,
  proxyUrl: initial.proxy_url,
  defaultModel: initial.default_model,
  systemPrompt: initial.system_prompt,
  stream: initial.stream,
  theme: initial.theme,
  sidebarCollapsed: initial.sidebar_collapsed,
  appVersion: "1.0.0",
};

export function isAuthKeyEnabled(): boolean {
  return Boolean(config.authKey && config.authKey !== "your_secure_admin_api_key_here");
}

export function savePersistedConfig(updates: Partial<PersistedConfig>): AppConfig {
  if (updates.auth_key !== undefined) {
    config.authKey = String(updates.auth_key).trim();
  }
  if (updates.proxy_url !== undefined) {
    config.proxyUrl = String(updates.proxy_url).trim();
  }
  if (updates.default_model !== undefined) {
    const cleanModel = String(updates.default_model).trim();
    config.defaultModel = cleanModel || "auto";
  }
  if (updates.system_prompt !== undefined) {
    config.systemPrompt = String(updates.system_prompt);
  }
  if (typeof updates.stream === "boolean") {
    config.stream = updates.stream;
  }
  if (updates.theme !== undefined) {
    config.theme = normalizeTheme(updates.theme);
  }
  if (typeof updates.sidebar_collapsed === "boolean") {
    config.sidebarCollapsed = updates.sidebar_collapsed;
  }

  const toWrite: Required<PersistedConfig> = {
    auth_key: config.authKey,
    proxy_url: config.proxyUrl,
    default_model: config.defaultModel,
    system_prompt: config.systemPrompt,
    stream: config.stream,
    theme: config.theme,
    sidebar_collapsed: config.sidebarCollapsed,
    updated_at: new Date().toISOString(),
  };

  fs.writeFileSync(config.configFile, JSON.stringify(toWrite, null, 2), "utf-8");
  return config;
}
