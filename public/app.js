/* ChatGPT-Nodejs Fintech Web Console & OpenAI Playground
 * Built strictly following evondevkit/ui-ux design contract & strict-raw-data-integrity.
 */
(function () {
  "use strict";

  // Official Lucide 24x24 stroke=2 icon paths (F15: single icon family, crisp 1px/2px geometry)
  const LUCIDE_PATHS = {
    "message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    "key-round":
      '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    "panel-left-close":
      '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>',
    "panel-left-open":
      '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/>',
    "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    square: '<rect width="14" height="14" x="5" y="5" rx="2" fill="currentColor" stroke="none"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "refresh-cw":
      '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    "rotate-cw": '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    "sliders-horizontal":
      '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "eye-off":
      '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "more-horizontal":
      '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    "trash-2":
      '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    "loader-circle": '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    "external-link":
      '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    activity:
      '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
    "circle-alert":
      '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    "clipboard-paste":
      '<path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10"/><path d="m17 10 4 4-4 4"/>',
  };

  function iconSvg(name, extraClass) {
    const inner = LUCIDE_PATHS[name] || "";
    const cls = extraClass ? ` class="${extraClass}"` : ' class="size-4 shrink-0"';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls}>${inner}</svg>`;
  }

  function hydrateStaticIcons(root) {
    const nodes = (root || document).querySelectorAll("[data-icon]");
    for (const el of nodes) {
      const name = el.getAttribute("data-icon");
      const cls = el.className || "size-4";
      el.outerHTML = iconSvg(name, cls);
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Format relative/list timestamps per T16b: omit current year in lists, keep full timestamp in title
  function formatListTime(isoStr) {
    if (!isoStr) return null;
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const hhmm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const ddmm = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    const full = `${hhmm} · ${ddmm}/${d.getFullYear()}`;
    const short = d.getFullYear() === now.getFullYear() ? `${hhmm} · ${ddmm}` : `${ddmm}/${d.getFullYear()}`;
    return { short, full, iso: d.toISOString() };
  }

  // Middle-truncate email before @ keeping domain intact (overlay.md "Cắt email")
  function renderAccountEmailHtml(email, fallbackLabel) {
    if (!email || !email.includes("@")) {
      const text = escapeHtml(email || fallbackLabel || "Tài khoản không rõ email");
      return `<span class="truncate text-sm font-medium text-foreground" title="${text}">${text}</span>`;
    }
    const atIdx = email.indexOf("@");
    const local = escapeHtml(email.slice(0, atIdx));
    const domain = escapeHtml(email.slice(atIdx));
    const full = escapeHtml(email);
    return `<span class="inline-flex min-w-0 max-w-full text-sm font-medium text-foreground" title="${full}"><span class="min-w-0 truncate">${local}</span><span class="max-w-full shrink-0 truncate">${domain}</span></span>`;
  }

  // Expiry tone per api-keys.md: <=0 expired badge, <=7 days amber-700, >7 days muted
  function computeExpiryState(expiresAtIso, isExpiredFlag) {
    if (!expiresAtIso) {
      return { isExpired: Boolean(isExpiredFlag), label: "Không rõ hạn JWT", tone: "muted" };
    }
    const expMs = new Date(expiresAtIso).getTime();
    if (Number.isNaN(expMs)) {
      return { isExpired: Boolean(isExpiredFlag), label: "Không rõ hạn JWT", tone: "muted" };
    }
    const diffMs = expMs - Date.now();
    if (isExpiredFlag || diffMs <= 0) {
      return { isExpired: true, label: "", tone: "expired" };
    }
    const days = Math.ceil(diffMs / (24 * 3600 * 1000));
    if (days <= 7) {
      return {
        isExpired: false,
        label: `Hết hạn sau ${days} ngày`,
        tone: "warning",
      };
    }
    const d = new Date(expMs);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const ddmm = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    const dateText = d.getFullYear() === now.getFullYear() ? ddmm : `${ddmm}/${d.getFullYear()}`;
    return {
      isExpired: false,
      label: `Hết hạn ${dateText}`,
      tone: "muted",
    };
  }

  // Effective operational status: an expired JWT with no refresh_token is never "normal" (Hoạt động)
  function getEffectiveAccountStatus(acc) {
    if (acc.status === "disabled") return "disabled";
    if (acc.status === "error") return "error";
    if (acc.is_expired && !acc.has_refresh_token) return "error";
    return acc.status || "normal";
  }

  function compactUpstreamErrorText(errStr) {
    if (!errStr) return "";
    const jsonStart = errStr.indexOf("{");
    if (jsonStart >= 0) {
      const prefix = errStr.slice(0, jsonStart).trim().replace(/:$/, "");
      try {
        const parsed = JSON.parse(errStr.slice(jsonStart));
        const msg = parsed?.error?.message || parsed?.detail || parsed?.message;
        if (msg) return prefix ? `${prefix}: ${msg}` : String(msg);
      } catch (_e) {}
    }
    return String(errStr).replace(/\s+/g, " ").trim();
  }
  // Single unified status mapping table (D2, M7)
  const ACCOUNT_STATUS_MAP = {
    normal: {
      label: "Hoạt động",
      badgeClass:
        "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
    limited: {
      label: "Giới hạn",
      badgeClass:
        "rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-orange-400",
    },
    error: {
      label: "Lỗi",
      badgeClass:
        "rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400",
    },
    disabled: {
      label: "Đã tắt",
      badgeClass:
        "rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400",
    },
  };

  // Pure OpenAI API Lab endpoint presets
  const LAB_PRESETS = [
    {
      id: "openai-chat",
      label: "POST /v1/chat/completions (OpenAI Chat)",
      method: "POST",
      path: "/v1/chat/completions",
      supportsStream: true,
      body: {
        model: "gpt-6",
        stream: true,
        messages: [
          { role: "system", content: "Trả lời ngắn gọn, chính xác về mặt kỹ thuật." },
          { role: "user", content: "Phân biệt RS256 và HS256 trong JWT." },
        ],
      },
    },
    {
      id: "openai-responses",
      label: "POST /v1/responses (OpenAI Responses)",
      method: "POST",
      path: "/v1/responses",
      supportsStream: false,
      body: {
        model: "gpt-6",
        input: "Tóm tắt 3 ưu điểm của Fastify so với Express trên Node.js 22.",
      },
    },
    {
      id: "openai-models",
      label: "GET /v1/models (Danh mục model OpenAI)",
      method: "GET",
      path: "/v1/models",
      supportsStream: false,
      body: null,
    },
    {
      id: "openai-search",
      label: "POST /v1/search (OpenAI Search Bridge)",
      method: "POST",
      path: "/v1/search",
      supportsStream: false,
      body: {
        prompt: "Node.js 22 LTS có tính năng mới nào đáng chú ý?",
      },
    },
    {
      id: "openai-embeddings",
      label: "POST /v1/embeddings (OpenAI Embeddings)",
      method: "POST",
      path: "/v1/embeddings",
      supportsStream: false,
      body: {
        model: "text-embedding-3-small",
        input: "Reverse proxy ChatGPT Web sang chuẩn OpenAI REST API",
      },
    },
    {
      id: "openai-moderations",
      label: "POST /v1/moderations (OpenAI Moderations)",
      method: "POST",
      path: "/v1/moderations",
      supportsStream: false,
      body: {
        input: "Kiểm tra phân loại nội dung văn bản mẫu.",
      },
    },
    {
      id: "accounts-status",
      label: "GET /api/accounts/status (Trạng thái Pool)",
      method: "GET",
      path: "/api/accounts/status",
      supportsStream: false,
      body: null,
    },
    {
      id: "system-health",
      label: "GET /health (Health Check)",
      method: "GET",
      path: "/health",
      supportsStream: false,
      body: null,
    },
  ];

  const DEFAULT_MODELS = [
    "gpt-6",
    "gpt-6-t-mini",
    "gpt-6-mini",
    "gpt-5.6-terra-wm",
    "o3",
    "o3-mini",
    "gpt-4o",
    "gpt-4o-mini",
    "auto",
  ];

  const isManualChatModelSaved = localStorage.getItem("cgpt_chat_model_manual") === "1";
  const savedChatModel = localStorage.getItem("cgpt_chat_model") || "";
  const isStaleSavedModel = !savedChatModel || savedChatModel === "gpt-4o-mini" || /^claude-/i.test(savedChatModel);
  const initialChatModel = isManualChatModelSaved && !isStaleSavedModel ? savedChatModel : "gpt-6";

  // Central UI State
  const state = {
    route: normalizeRoute(window.location.pathname),
    sidebarCollapsed: localStorage.getItem("cgpt_sidebar_collapsed") === "1",
    theme: localStorage.getItem("cgpt_theme") || "system",
    authKey: localStorage.getItem("cgpt_auth_key") || "",
    serverInfo: null,
    authState: "checking", // "checking" | "needs_key" | "ok" | "unauthorized" | "error"
    authErrorMsg: "",

    // Accounts state
    accounts: [],
    bestPoolModel: "gpt-6",
    accountsLoadedOnce: false,
    accountsLoading: false,
    accountsError: "",
    accountFilterStatus: "all", // "all" | "normal" | "error" | "disabled"
    accountSearch: "",

    // Models & Chat Playground state (100% OpenAI /v1/chat/completions)
    models: [...DEFAULT_MODELS],
    defaultModelPolicy: "auto", // "auto" = per-account best flagship, or explicit OpenAI model slug in data/config.json
    hydratedFromConfigJson: false,
    chatModelManual: isManualChatModelSaved && !isStaleSavedModel,
    chat: {
      model: initialChatModel,
      systemPrompt: localStorage.getItem("cgpt_chat_system") || "",
      stream: localStorage.getItem("cgpt_chat_stream") !== "0",
      temperature: 0.7,
      maxTokens: 2048,
      turns: [], // Array of { id, userText, status: 'streaming'|'done'|'stopped'|'error', assistantText, errorText, meta, rawWire, traceOpen }
      abortController: null,
    },

    // API Lab state
    lab: {
      presetId: "openai-chat",
      method: "POST",
      path: "/v1/chat/completions",
      supportsStream: true,
      stream: true,
      mobileTab: "req", // "req" | "res"
      hasUnreadRes: false,
      running: false,
      abortController: null,
      resMode: "pretty", // "pretty" | "raw"
      rawResponse: "",
      statusCode: null,
      statusText: "",
      durationMs: null,
      byteCount: 0,
    },
  };

  function normalizeRoute(pathname) {
    if (pathname === "/tokens") return "/tokens";
    if (pathname === "/api-lab") return "/api-lab";
    return "/";
  }

  function getAuthHeaders(includeJsonContentType) {
    const headers = {};
    if (includeJsonContentType) {
      headers["Content-Type"] = "application/json";
    }
    const key = (state.authKey || "").trim();
    if (key) {
      headers["Authorization"] = `Bearer ${key}`;
    }
    return headers;
  }

  // ===== SCROLLBAR AUTOHIDE (I18) =====
  function initScrollbarAutohide() {
    const hideTimers = new WeakMap();
    window.addEventListener(
      "scroll",
      (event) => {
        const el = event.target instanceof Element ? event.target : document.scrollingElement;
        if (!el) return;
        el.classList.add("is-scrolling");
        clearTimeout(hideTimers.get(el));
        hideTimers.set(
          el,
          window.setTimeout(() => el.classList.remove("is-scrolling"), 700)
        );
      },
      { capture: true, passive: true }
    );
  }

  function flashScrollbar(el) {
    if (!el || el.scrollHeight <= el.clientHeight) return;
    el.classList.add("is-scrolling");
    window.setTimeout(() => el.classList.remove("is-scrolling"), 1000);
  }

  // ===== PERSIST SETTINGS TO data/config.json ON SERVER =====
  let sysPromptSaveTimer = null;
  async function persistServerSettings(partial, silent = true) {
    if (state.authState !== "ok") return null;
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify(partial),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (!silent) {
          showToast({
            title: "Không lưu được data/config.json",
            detail: data?.error?.message || `HTTP ${res.status}`,
            tone: "error",
          });
        }
        return null;
      }
      if (data?.config) {
        state.serverInfo = data.config;
      }
      if (!silent) {
        showToast({
          title: "Đã lưu vào data/config.json",
          detail: "Cấu hình sẽ tự khôi phục ở những lần mở sau.",
        });
      }
      return data?.config || null;
    } catch (err) {
      if (!silent) {
        showToast({ title: "Lỗi lưu cấu hình", detail: err.message, tone: "error" });
      }
      return null;
    }
  }

  // ===== THEME MANAGEMENT (M31) =====
  function applyTheme(themePref, saveRemote = false) {
    state.theme = themePref;
    try {
      localStorage.setItem("cgpt_theme", themePref);
    } catch (_e) {}
    if (saveRemote) {
      persistServerSettings({ theme: themePref }, true);
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = themePref === "dark" || (themePref === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.getElementById("meta-theme-color");
    if (meta) {
      meta.setAttribute("content", isDark ? "#05060f" : "#f4f4f6");
    }

    const buttons = document.querySelectorAll("[data-theme-opt]");
    for (const btn of buttons) {
      const selected = btn.getAttribute("data-theme-opt") === themePref;
      btn.setAttribute("aria-checked", selected ? "true" : "false");
      if (selected) {
        btn.className =
          "h-8 cursor-pointer rounded-lg bg-surface px-3 text-sm font-medium text-foreground shadow-(--shadow-segment-thumb) outline-hidden transition-[color,background-color,box-shadow] duration-150";
      } else {
        btn.className =
          "h-8 cursor-pointer rounded-lg px-3 text-sm font-medium text-foreground/70 outline-hidden transition-[color,background-color,box-shadow] duration-150 hover:text-foreground";
      }
    }
  }

  // ===== TOAST SYSTEM (overlay.md: slides in and out cleanly) =====
  let toastContainer = null;
  function ensureToastContainer() {
    if (toastContainer) return toastContainer;
    toastContainer = document.createElement("div");
    toastContainer.className =
      "pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2";
    document.getElementById("portal-root").appendChild(toastContainer);
    return toastContainer;
  }

  function showToast({ title, detail = "", tone = "neutral", actionLabel = "", onAction = null }) {
    const container = ensureToastContainer();
    const el = document.createElement("div");
    const isError = tone === "error";
    el.setAttribute("role", isError ? "alert" : "status");
    el.className =
      "pointer-events-auto flex w-fit max-w-md translate-y-3 items-start gap-3 rounded-2xl border border-border bg-surface-overlay px-4 py-3 opacity-0 shadow-popover transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none";

    const titleClass = isError
      ? "text-sm font-medium text-red-600 dark:text-red-400"
      : "text-sm font-medium text-foreground";

    el.innerHTML = `
      <div class="min-w-0 flex-1">
        <p class="${titleClass}">${escapeHtml(title)}</p>
        ${detail ? `<p class="mt-0.5 text-xs text-muted break-words">${escapeHtml(detail)}</p>` : ""}
      </div>
      <div class="flex shrink-0 items-center gap-1">
        ${
          actionLabel
            ? `<button type="button" data-toast-action class="inline-flex h-8 min-h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-foreground/5">${escapeHtml(actionLabel)}</button>`
            : ""
        }
        <button type="button" data-toast-close aria-label="Đóng thông báo" class="inline-flex size-8 min-h-8 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
          ${iconSvg("x", "size-4")}
        </button>
      </div>
    `;

    container.appendChild(el);
    requestAnimationFrame(() => {
      el.classList.remove("translate-y-3", "opacity-0");
      el.classList.add("translate-y-0", "opacity-100");
    });

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      el.classList.remove("translate-y-0", "opacity-100");
      el.classList.add("translate-y-3", "opacity-0");
      window.setTimeout(() => el.remove(), 200);
    };

    el.querySelector("[data-toast-close]")?.addEventListener("click", close);
    if (actionLabel && onAction) {
      el.querySelector("[data-toast-action]")?.addEventListener("click", () => {
        onAction();
        close();
      });
    }

    if (!isError) {
      window.setTimeout(close, 3800);
    }
  }

  // ===== PORTALED POPOVER / LISTBOX / DROPDOWN MANAGER (I13, I22, overlay.md) =====
  let activePopoverCleanup = null;

  function closeActivePopover(restoreFocus) {
    if (activePopoverCleanup) {
      const fn = activePopoverCleanup;
      activePopoverCleanup = null;
      fn(Boolean(restoreFocus));
    }
  }

  // Custom Select Listbox (choice-controls.md: single highlighted item, collision flip, never covers trigger)
  function openListboxPopover({ triggerEl, options, selectedValue, onSelect, minWidth = 0 }) {
    if (triggerEl.getAttribute("aria-expanded") === "true") {
      closeActivePopover(true);
      return;
    }
    closeActivePopover(false);

    triggerEl.setAttribute("aria-expanded", "true");
    const portal = document.getElementById("portal-root");
    const pop = document.createElement("div");
    pop.setAttribute("role", "listbox");
    pop.tabIndex = -1;
    pop.className =
      "fixed z-50 max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface-overlay p-1 pr-0 opacity-0 scale-95 shadow-popover outline-hidden transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none [scrollbar-gutter:stable] [&::-webkit-scrollbar-track]:my-4";

    let highlightedIdx = Math.max(
      0,
      options.findIndex((o) => o.value === selectedValue)
    );

    const listWrap = document.createElement("div");
    listWrap.className = "flex flex-col gap-1 pr-1";

    options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "option");
      const isSelected = opt.value === selectedValue;
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      btn.dataset.idx = String(idx);
      btn.className =
        "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-foreground outline-hidden transition-colors data-[highlighted=true]:bg-item-hover";
      btn.innerHTML = `
        <span class="min-w-0 flex-1 ${isSelected ? "font-medium" : ""} text-pretty">${escapeHtml(opt.label)}</span>
        <span class="flex shrink-0 items-center gap-2">
          ${opt.count !== undefined ? `<span class="text-xs tabular-nums text-muted">${opt.count}</span>` : ""}
          <span class="size-4 shrink-0 ${isSelected ? "text-foreground" : "invisible"}">${iconSvg("check", "size-4")}</span>
        </span>
      `;
      btn.addEventListener("mouseenter", () => setHighlight(idx));
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const val = opt.value;
        closeActivePopover(true);
        onSelect(val);
      });
      listWrap.appendChild(btn);
    });

    pop.appendChild(listWrap);
    portal.appendChild(pop);

    function setHighlight(nextIdx) {
      highlightedIdx = (nextIdx + options.length) % options.length;
      const children = listWrap.children;
      for (let i = 0; i < children.length; i++) {
        const el = children[i];
        const active = i === highlightedIdx;
        el.setAttribute("data-highlighted", active ? "true" : "false");
      }
    }

    function positionPopover() {
      const rect = triggerEl.getBoundingClientRect();
      const targetWidth = Math.max(rect.width, minWidth, 200);
      pop.style.width = `${Math.min(targetWidth, window.innerWidth - 24)}px`;

      const popRect = pop.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      let top = rect.bottom + 8;
      if (popRect.height > spaceBelow && spaceAbove > spaceBelow) {
        top = Math.max(8, rect.top - popRect.height - 8);
      }
      let left = rect.left;
      if (left + popRect.width > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - popRect.width - 12);
      }
      pop.style.top = `${Math.round(top)}px`;
      pop.style.left = `${Math.round(left)}px`;
    }

    setHighlight(highlightedIdx);
    positionPopover();

    requestAnimationFrame(() => {
      pop.classList.remove("opacity-0", "scale-95");
      pop.classList.add("opacity-100", "scale-100");
      pop.focus();
      const activeOption = listWrap.children[highlightedIdx];
      if (activeOption) {
        activeOption.scrollIntoView({ block: "nearest" });
      }
      flashScrollbar(pop);
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeActivePopover(true);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight(highlightedIdx + 1);
        listWrap.children[highlightedIdx]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight(highlightedIdx - 1);
        listWrap.children[highlightedIdx]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const chosen = options[highlightedIdx];
        if (chosen) {
          closeActivePopover(true);
          onSelect(chosen.value);
        }
      } else if (e.key === "Tab") {
        closeActivePopover(false);
      }
    };

    const onDocPointerDown = (e) => {
      if (!pop.contains(e.target) && !triggerEl.contains(e.target)) {
        closeActivePopover(false);
      }
    };

    const onResizeOrScroll = (e) => {
      if (e && e.target === pop) return;
      positionPopover();
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onDocPointerDown, true);
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, true);

    activePopoverCleanup = (shouldFocusTrigger) => {
      triggerEl.setAttribute("aria-expanded", "false");
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onDocPointerDown, true);
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll, true);
      pop.classList.remove("opacity-100", "scale-100");
      pop.classList.add("opacity-0", "scale-95");
      window.setTimeout(() => pop.remove(), 140);
      if (shouldFocusTrigger) {
        triggerEl.focus();
      }
    };
  }

  // Action Menu Dropdown for Account Row `⋯` (overlay.md: rounded-2xl py-1, items rounded-xl min-h-10, danger separated by hr)
  function openActionMenu({ triggerEl, items }) {
    if (triggerEl.getAttribute("aria-expanded") === "true") {
      closeActivePopover(true);
      return;
    }
    closeActivePopover(false);
    triggerEl.setAttribute("aria-expanded", "true");

    const portal = document.getElementById("portal-root");
    const menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    menu.tabIndex = -1;
    menu.className =
      "fixed z-50 min-w-56 rounded-2xl border border-border bg-surface-overlay py-1 opacity-0 scale-95 shadow-popover outline-hidden transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none";

    const normalItems = items.filter((i) => !i.danger);
    const dangerItems = items.filter((i) => i.danger);
    const allActionable = [];

    function renderGroup(groupItems) {
      const wrap = document.createElement("div");
      wrap.className = "flex flex-col gap-1 px-1";
      for (const item of groupItems) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("role", "menuitem");
        if (item.disabled) {
          btn.disabled = true;
        }
        const idx = allActionable.length;
        allActionable.push({ item, btn });

        if (item.danger) {
          btn.className =
            "group flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-foreground outline-hidden transition-colors data-[highlighted=true]:bg-rose-500/10 data-[highlighted=true]:text-rose-700 dark:data-[highlighted=true]:text-rose-400 disabled:cursor-not-allowed disabled:opacity-50";
          btn.innerHTML = `
            <span class="size-4 shrink-0 text-muted transition-colors group-data-[highlighted=true]:text-rose-700 dark:group-data-[highlighted=true]:text-rose-400">${iconSvg(item.icon, "size-4")}</span>
            <span class="min-w-0 flex-1">${escapeHtml(item.label)}</span>
          `;
        } else {
          btn.className =
            "flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-foreground outline-hidden transition-colors data-[highlighted=true]:bg-item-hover disabled:cursor-not-allowed disabled:opacity-50";
          btn.innerHTML = `
            <span class="size-4 shrink-0 text-muted">${iconSvg(item.icon, "size-4")}</span>
            <span class="min-w-0 flex-1">${escapeHtml(item.label)}</span>
          `;
        }

        btn.addEventListener("mouseenter", () => {
          if (!item.disabled) setHighlight(idx);
        });
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (item.disabled) return;
          closeActivePopover(false);
          item.onClick();
        });
        wrap.appendChild(btn);
      }
      return wrap;
    }

    if (normalItems.length > 0) {
      menu.appendChild(renderGroup(normalItems));
    }
    if (normalItems.length > 0 && dangerItems.length > 0) {
      const hr = document.createElement("hr");
      hr.className = "my-1 border-border";
      menu.appendChild(hr);
    }
    if (dangerItems.length > 0) {
      menu.appendChild(renderGroup(dangerItems));
    }

    portal.appendChild(menu);

    let highlightedIdx = allActionable.findIndex((entry) => !entry.item.disabled);
    if (highlightedIdx < 0) highlightedIdx = 0;

    function setHighlight(nextIdx) {
      if (allActionable.length === 0) return;
      highlightedIdx = (nextIdx + allActionable.length) % allActionable.length;
      allActionable.forEach((entry, i) => {
        entry.btn.setAttribute("data-highlighted", i === highlightedIdx && !entry.item.disabled ? "true" : "false");
      });
    }

    function positionMenu() {
      const rect = triggerEl.getBoundingClientRect();
      const mRect = menu.getBoundingClientRect();
      let top = rect.bottom + 6;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      if (mRect.height > spaceBelow && rect.top > spaceBelow) {
        top = Math.max(8, rect.top - mRect.height - 6);
      }
      let left = rect.right - mRect.width;
      if (left < 12) left = 12;
      if (left + mRect.width > window.innerWidth - 12) {
        left = window.innerWidth - mRect.width - 12;
      }
      menu.style.top = `${Math.round(top)}px`;
      menu.style.left = `${Math.round(left)}px`;
    }

    setHighlight(highlightedIdx);
    positionMenu();

    requestAnimationFrame(() => {
      menu.classList.remove("opacity-0", "scale-95");
      menu.classList.add("opacity-100", "scale-100");
      menu.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeActivePopover(true);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight(highlightedIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight(highlightedIdx - 1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const entry = allActionable[highlightedIdx];
        if (entry && !entry.item.disabled) {
          closeActivePopover(false);
          entry.item.onClick();
        }
      } else if (e.key === "Tab") {
        closeActivePopover(false);
      }
    };

    const onDocPointerDown = (e) => {
      if (!menu.contains(e.target) && !triggerEl.contains(e.target)) {
        closeActivePopover(false);
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onDocPointerDown, true);
    window.addEventListener("resize", positionMenu);

    activePopoverCleanup = (shouldFocusTrigger) => {
      triggerEl.setAttribute("aria-expanded", "false");
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onDocPointerDown, true);
      window.removeEventListener("resize", positionMenu);
      menu.classList.remove("opacity-100", "scale-100");
      menu.classList.add("opacity-0", "scale-95");
      window.setTimeout(() => menu.remove(), 140);
      if (shouldFocusTrigger) triggerEl.focus();
    };
  }

  // ===== MOBILE NAVIGATION SLIDE-OVER DRAWER (<lg, shell.md & locked-rules.md #12: 500ms in / 350ms out) =====
  let closeMobileDrawerFn = null;
  function openMobileDrawer() {
    if (closeMobileDrawerFn) return;
    closeActivePopover(false);

    const menuBtn = document.getElementById("mobile-menu-btn");
    menuBtn?.setAttribute("aria-expanded", "true");

    const portal = document.getElementById("portal-root");
    const wrapper = document.createElement("div");
    wrapper.className = "fixed inset-0 z-40 lg:hidden";

    const countText = state.accounts.length > 0 ? String(state.accounts.length) : "";

    wrapper.innerHTML = `
      <div data-drawer-backdrop class="fixed inset-0 bg-black/15 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"></div>
      <aside aria-label="Điều hướng di động" class="fixed inset-y-0 left-0 flex w-64 max-w-[calc(100vw-3.5rem)] -translate-x-full flex-col border-r border-border bg-surface shadow-modal transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none">
        <button type="button" data-drawer-sr-close class="sr-only">Đóng menu điều hướng</button>
        <div class="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4">
          <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="size-5">
              <path d="M6.5 8.25C6.5 6.73122 7.73122 5.5 9.25 5.5H16.5V8.5H9.5V15.5H14.5V18.5H9.25C7.73122 18.5 6.5 17.2688 6.5 15.75V8.25Z"/>
              <rect x="13" y="10.5" width="5.5" height="3" rx="1.5"/>
            </svg>
          </span>
          <span class="truncate text-sm font-semibold text-foreground">ChatGPT Proxy</span>
        </div>
        <nav class="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          ${renderDrawerNavLink("/", "message-square", "Chat", "")}
          ${renderDrawerNavLink("/tokens", "key-round", "Token Pool", countText)}
          ${renderDrawerNavLink("/api-lab", "terminal", "API Lab", "")}
        </nav>
      </aside>
    `;

    portal.appendChild(wrapper);
    const backdrop = wrapper.querySelector("[data-drawer-backdrop]");
    const panel = wrapper.querySelector("aside");

    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      backdrop.classList.add("opacity-100");
      panel.classList.remove("-translate-x-full");
      panel.classList.add("translate-x-0");
    });

    const close = (restoreFocus = true) => {
      if (!closeMobileDrawerFn) return;
      closeMobileDrawerFn = null;
      menuBtn?.setAttribute("aria-expanded", "false");
      document.removeEventListener("keydown", onKey);
      backdrop.classList.replace("duration-500", "duration-350");
      panel.classList.replace("duration-500", "duration-350");
      backdrop.classList.remove("opacity-100");
      backdrop.classList.add("opacity-0");
      panel.classList.remove("translate-x-0");
      panel.classList.add("-translate-x-full");
      window.setTimeout(() => {
        wrapper.remove();
        if (restoreFocus) menuBtn?.focus();
      }, 350);
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      }
    };
    document.addEventListener("keydown", onKey);

    backdrop.addEventListener("click", () => close(true));
    wrapper.querySelector("[data-drawer-sr-close]")?.addEventListener("click", () => close(true));
    wrapper.querySelectorAll("[data-drawer-route]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const targetRoute = a.getAttribute("data-drawer-route");
        close(false);
        navigateTo(targetRoute);
      });
    });

    closeMobileDrawerFn = close;
  }

  function renderDrawerNavLink(route, iconName, label, count) {
    const isActive = state.route === route;
    const cls = isActive
      ? "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl bg-primary-light px-3 text-sm font-medium text-primary outline-hidden"
      : "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-foreground/70 outline-hidden transition-colors hover:bg-item-hover hover:text-foreground";
    const countCls = isActive ? "text-primary" : "text-muted";
    return `
      <a href="${route}" data-drawer-route="${route}" ${isActive ? 'aria-current="page"' : ""} class="${cls}">
        ${iconSvg(iconName, "size-4 shrink-0")}
        <span class="min-w-0 flex-1 truncate">${escapeHtml(label)}</span>
        ${count ? `<span class="ml-auto shrink-0 text-xs tabular-nums ${countCls}">${escapeHtml(count)}</span>` : ""}
      </a>
    `;
  }

  // ===== CHAT PARAMETERS RIGHT SLIDE-OVER PANEL (overlay.md Panel trượt: 500ms/350ms, bg-black/15) =====
  let closeParamsPanelFn = null;
  function openChatParamsPanel(triggerBtn) {
    if (closeParamsPanelFn) {
      closeParamsPanelFn(true);
      return;
    }
    closeActivePopover(false);

    const portal = document.getElementById("portal-root");
    const wrapper = document.createElement("div");
    wrapper.className = "fixed inset-0 z-40";

    const curlSnippet = buildChatCurlPreview();

    wrapper.innerHTML = `
      <div data-panel-backdrop class="fixed inset-0 bg-black/15 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"></div>
      <section role="dialog" aria-modal="true" aria-labelledby="params-panel-title" class="fixed inset-y-0 right-0 flex w-full sm:w-[27rem] translate-x-full flex-col border-l border-border bg-surface shadow-modal transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none">
        <header class="flex items-center justify-between gap-3 border-b border-border px-6 pt-5 pb-4">
          <div>
            <h2 id="params-panel-title" class="text-lg font-semibold text-foreground">Tham số OpenAI</h2>
            <p class="mt-0.5 text-xs text-muted">Cấu hình model, system prompt và xuất lệnh cURL chuẩn OpenAI</p>
          </div>
          <button type="button" data-panel-close aria-label="Đóng bảng tham số" class="inline-flex size-9 min-h-9 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
            ${iconSvg("x", "size-4")}
          </button>
        </header>

        <div class="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <!-- OpenAI Endpoint Info -->
          <div class="rounded-xl border border-border-strong bg-background px-3.5 py-3">
            <p class="text-xs font-medium text-muted">Endpoint chuẩn OpenAI</p>
            <p class="mt-0.5 font-mono text-xs font-medium text-foreground">POST /v1/chat/completions</p>
          </div>

          <!-- Custom Model Slug Input -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <label for="param-model-input" class="block w-fit cursor-pointer text-sm font-medium text-foreground">Model Slug</label>
              <button type="button" id="param-use-best-model" class="inline-flex h-7 min-h-7 cursor-pointer items-center rounded-lg px-2 text-xs font-medium text-primary outline-hidden transition-colors hover:bg-primary-light">
                Mặc định theo acc (${escapeHtml(state.bestPoolModel)})
              </button>
            </div>
            <input id="param-model-input" type="text" value="${escapeHtml(state.chat.model)}" class="h-11 w-full rounded-xl border border-border-strong bg-surface px-4 font-mono text-base text-foreground outline-hidden transition-colors focus:border-focus focus:ring-2 focus:ring-focus md:h-10 md:text-sm dark:bg-white/4" />
            <p class="text-xs text-muted">Tự động ưu tiên model OpenAI cao nhất của từng tài khoản (<span class="font-mono">gpt-6-pro</span>, <span class="font-mono">gpt-6-thinking</span>, <span class="font-mono">gpt-6</span>, <span class="font-mono">gpt-6-t-mini</span>).</p>
          </div>

          <!-- Stream Toggle -->
          <div class="flex items-center justify-between gap-4 py-1">
            <div class="min-w-0">
              <p id="param-stream-label" class="text-sm font-medium text-foreground">Streaming SSE</p>
              <p class="mt-0.5 text-xs text-muted">Nhận token theo thời gian thực qua text/event-stream</p>
            </div>
            <!-- N9, N11: before:-inset-2 nới vùng chạm lên 40px cho switch -->
            <button type="button" id="param-stream-switch" role="switch" aria-checked="${state.chat.stream ? "true" : "false"}" aria-labelledby="param-stream-label" class="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-muted/40 p-0.5 outline-hidden transition-colors before:absolute before:-inset-2 hover:bg-muted/60 aria-checked:bg-primary aria-checked:hover:bg-primary-hover">
              <span class="size-5 rounded-full bg-surface shadow-sm transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-primary-foreground motion-reduce:transition-none"></span>
            </button>
          </div>

          <!-- System Prompt -->
          <div class="space-y-1.5">
            <label for="param-system-input" class="block w-fit cursor-pointer text-sm font-medium text-foreground">System Prompt</label>
            <textarea id="param-system-input" rows="4" placeholder="Chỉ dẫn hệ thống tuỳ chọn gửi kèm đầu cuộc hội thoại" class="w-full resize-y rounded-xl border border-border-strong bg-surface p-3.5 text-base text-foreground outline-hidden transition-colors placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus md:text-sm dark:bg-white/4">${escapeHtml(state.chat.systemPrompt)}</textarea>
          </div>

          <!-- Live cURL Preview -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-medium text-foreground">Lệnh cURL tương ứng</p>
              <button type="button" id="param-copy-curl-btn" class="inline-flex h-8 min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover">
                ${iconSvg("copy", "size-3.5")}
                Sao chép
              </button>
            </div>
            <pre id="param-curl-preview" class="overflow-x-auto rounded-xl border border-border-strong bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground select-all">${escapeHtml(curlSnippet)}</pre>
          </div>
        </div>

        <footer class="flex justify-end gap-2 border-t border-border px-6 py-4">
          <button type="button" data-panel-done class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-secondary-hover md:min-h-10">
            Đóng
          </button>
        </footer>
      </section>
    `;

    portal.appendChild(wrapper);
    const backdrop = wrapper.querySelector("[data-panel-backdrop]");
    const panel = wrapper.querySelector("section");

    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      backdrop.classList.add("opacity-100");
      panel.classList.remove("translate-x-full");
      panel.classList.add("translate-x-0");
    });

    const updateCurlBox = () => {
      const pre = wrapper.querySelector("#param-curl-preview");
      if (pre) pre.textContent = buildChatCurlPreview();
    };

    const modelInput = wrapper.querySelector("#param-model-input");
    modelInput?.addEventListener("input", () => {
      const val = modelInput.value.trim();
      if (val) {
        state.chat.model = val;
        state.chatModelManual = true;
        state.defaultModelPolicy = val;
        localStorage.setItem("cgpt_chat_model", val);
        localStorage.setItem("cgpt_chat_model_manual", "1");
        renderHeaderActions();
        renderConfigControlsUI();
        updateCurlBox();
        persistServerSettings({ default_model: val }, true);
      }
    });
    wrapper.querySelector("#param-use-best-model")?.addEventListener("click", () => {
      state.chatModelManual = false;
      state.defaultModelPolicy = "auto";
      localStorage.removeItem("cgpt_chat_model_manual");
      state.chat.model = state.bestPoolModel || "gpt-6";
      localStorage.setItem("cgpt_chat_model", state.chat.model);
      if (modelInput) modelInput.value = state.chat.model;
      renderHeaderActions();
      renderConfigControlsUI();
      updateCurlBox();
      persistServerSettings({ default_model: "auto" }, true);
    });

    const streamSwitch = wrapper.querySelector("#param-stream-switch");
    streamSwitch?.addEventListener("click", () => {
      state.chat.stream = !state.chat.stream;
      streamSwitch.setAttribute("aria-checked", state.chat.stream ? "true" : "false");
      localStorage.setItem("cgpt_chat_stream", state.chat.stream ? "1" : "0");
      updateCurlBox();
      persistServerSettings({ stream: state.chat.stream }, true);
    });

    const sysInput = wrapper.querySelector("#param-system-input");
    sysInput?.addEventListener("input", () => {
      state.chat.systemPrompt = sysInput.value;
      localStorage.setItem("cgpt_chat_system", sysInput.value);
      updateCurlBox();
      clearTimeout(sysPromptSaveTimer);
      sysPromptSaveTimer = window.setTimeout(() => {
        persistServerSettings({ system_prompt: state.chat.systemPrompt }, true);
      }, 400);
    });

    wrapper.querySelector("#param-copy-curl-btn")?.addEventListener("click", async () => {
      await copyText(buildChatCurlPreview(), "Đã sao chép lệnh cURL");
    });

    const close = (restoreFocus = true) => {
      if (!closeParamsPanelFn) return;
      closeParamsPanelFn = null;
      document.removeEventListener("keydown", onKey);
      backdrop.classList.replace("duration-500", "duration-350");
      panel.classList.replace("duration-500", "duration-350");
      backdrop.classList.remove("opacity-100");
      backdrop.classList.add("opacity-0");
      panel.classList.remove("translate-x-0");
      panel.classList.add("translate-x-full");
      window.setTimeout(() => {
        wrapper.remove();
        if (restoreFocus) triggerBtn?.focus();
      }, 350);
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      }
    };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", () => close(true));
    wrapper.querySelector("[data-panel-close]")?.addEventListener("click", () => close(true));
    wrapper.querySelector("[data-panel-done]")?.addEventListener("click", () => close(true));

    closeParamsPanelFn = close;
  }

  // ===== SMART TOKEN PARSER, JWT INSPECTOR & 1-CLICK LIVE IMPORT =====
  function decodeJwtClient(token) {
    try {
      const parts = String(token || "").trim().split(".");
      if (parts.length < 2) return null;
      let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const binary = window.atob(b64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const jsonStr = new TextDecoder("utf-8").decode(bytes);
      return JSON.parse(jsonStr);
    } catch (_e) {
      return null;
    }
  }

  function cleanRawTokenText(raw) {
    let text = String(raw || "").trim();
    // Strip Chrome built-in JSON viewer toolbar label ("Pretty-print") when user presses Cmd+A, Cmd+C
    text = text.replace(/^Pretty-print\s*/i, "").trim();
    return text;
  }

  // Smart parser supporting session.json, accounts.json, Bearer headers/cURL, rt_... refresh tokens, pipe access|refresh, or newline JWTs
  function parseTokenInputPayload(rawInput, extraRt, extraProxy) {
    const raw = cleanRawTokenText(rawInput);
    const cleanRt = String(extraRt || "").trim();
    const cleanProxy = String(extraProxy || "").trim();

    if (!raw && cleanRt) {
      return {
        accounts: [{ refresh_token: cleanRt, proxy: cleanProxy || undefined }],
      };
    }

    // 1. JSON Object or Array (session.json / token.json / accounts.json)
    if (raw.startsWith("{") || raw.startsWith("[")) {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (_e) {
        throw new Error("Chuỗi JSON không hợp lệ. Kiểm tra dấu ngoặc hoặc dấu phẩy.");
      }

      if (Array.isArray(parsed)) {
        const accounts = parsed
          .map((item) => {
            if (typeof item === "string") {
              const s = item.trim();
              if (!s) return null;
              if (s.startsWith("rt_")) {
                return { refresh_token: s, proxy: cleanProxy || undefined };
              }
              return { access_token: s, refresh_token: cleanRt || undefined, proxy: cleanProxy || undefined };
            }
            const at = item?.access_token || item?.accessToken || "";
            const rt = item?.refresh_token || item?.refreshToken || cleanRt || "";
            if (!at && !rt) return null;
            return {
              access_token: at ? String(at).trim() : undefined,
              refresh_token: rt ? String(rt).trim() : undefined,
              session_token: item.session_token || item.sessionToken || undefined,
              email: item.email || item.user?.email || undefined,
              user_id: item.user_id || item.user?.id || undefined,
              type: item.type || item.account?.planType || undefined,
              proxy: item.proxy || cleanProxy || undefined,
            };
          })
          .filter(Boolean);
        if (accounts.length === 0) {
          throw new Error("Mảng JSON không chứa accessToken, access_token hoặc refresh_token nào.");
        }
        return { accounts };
      }

      const at = parsed.accessToken || parsed.access_token || "";
      const rt = parsed.refreshToken || parsed.refresh_token || cleanRt || "";
      if (!at && !rt) {
        throw new Error("JSON chưa có accessToken (hãy đăng nhập chatgpt.com trước khi mở /api/auth/session).");
      }
      return {
        accounts: [
          {
            access_token: at ? String(at).trim() : undefined,
            refresh_token: rt ? String(rt).trim() : undefined,
            session_token: parsed.sessionToken || parsed.session_token || undefined,
            email: parsed.email || parsed.user?.email || undefined,
            user_id: parsed.user_id || parsed.user?.id || undefined,
            type: parsed.type || parsed.account?.planType || undefined,
            proxy: parsed.proxy || cleanProxy || undefined,
          },
        ],
      };
    }

    // 2. Pasted cURL / Authorization: Bearer eyJ... header extraction
    if (/bearer\s+eyJ/i.test(raw) || /^curl\s+/i.test(raw)) {
      const jwtMatches = Array.from(
        new Set(raw.match(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) || [])
      );
      if (jwtMatches.length > 0) {
        return {
          accounts: jwtMatches.map((jwt) => ({
            access_token: jwt,
            refresh_token: cleanRt || undefined,
            proxy: cleanProxy || undefined,
          })),
        };
      }
    }

    // 3. Line-by-line JWTs, rt_... refresh tokens, or access_token|refresh_token
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/^["']|["'],?$/g, ""))
      .filter(Boolean);
    const accounts = [];
    for (const line of lines) {
      const cleanedLine = line.replace(/^authorization:\s*bearer\s+/i, "").replace(/^bearer\s+/i, "").trim();
      const parts = cleanedLine.includes("|") ? cleanedLine.split("|") : [cleanedLine];
      const first = (parts[0] || "").trim();
      const second = (parts[1] || "").trim() || cleanRt;
      if (!first) continue;

      if (first.startsWith("rt_") && !first.includes(".")) {
        accounts.push({
          refresh_token: first,
          proxy: cleanProxy || undefined,
        });
      } else if (first.startsWith("eyJ") && first.split(".").length >= 3) {
        accounts.push({
          access_token: first,
          refresh_token: second || undefined,
          proxy: cleanProxy || undefined,
        });
      } else {
        throw new Error("Định dạng chưa khớp. Hãy dán JSON từ /api/auth/session, chuỗi JWT eyJ... hoặc Refresh Token rt_...");
      }
    }
    if (accounts.length === 0) {
      throw new Error("Không tìm thấy token hợp lệ.");
    }
    return { accounts };
  }

  function describeDetectedPayload(rawInput, extraRt) {
    const clean = cleanRawTokenText(rawInput);
    if (!clean && !String(extraRt || "").trim()) {
      return null;
    }
    try {
      const payload = parseTokenInputPayload(clean, extraRt, "");
      const list = payload.accounts || [];
      if (list.length === 0) return null;

      if (list.length > 1) {
        return { tone: "ok", text: `Đã nhận diện ${list.length} tài khoản hợp lệ sẵn sàng nạp vào pool.` };
      }

      const acc = list[0];
      if (!acc.access_token && acc.refresh_token) {
        return { tone: "ok", text: "Đã nhận diện Refresh Token (hệ thống sẽ tự đổi sang Access Token mới)." };
      }

      const jwtInfo = decodeJwtClient(acc.access_token);
      const email =
        acc.email ||
        jwtInfo?.["https://api.openai.com/profile"]?.email ||
        jwtInfo?.email ||
        "";
      const plan = String(
        acc.type || jwtInfo?.["https://api.openai.com/auth"]?.chatgpt_plan_type || "free"
      ).toUpperCase();
      const expSec = typeof jwtInfo?.exp === "number" ? jwtInfo.exp : null;
      if (expSec && expSec * 1000 <= Date.now()) {
        return {
          tone: "warn",
          text: `Token của ${email || "tài khoản này"} đã hết hạn JWT. Hãy tải lại trang /api/auth/session để lấy phiên mới.`,
        };
      }
      const kind = acc.session_token ? "Session JSON" : "Access Token";
      return {
        tone: "ok",
        text: `Đã nhận diện ${kind}${email ? `: ${email}` : ""} · ${plan}`,
      };
    } catch (err) {
      return { tone: "error", text: err.message };
    }
  }

  async function importRawTokensAndVerify(rawText, extraRt = "", extraProxy = "") {
    const payload = parseTokenInputPayload(rawText, extraRt, extraProxy);
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      const error = new Error(msg);
      error.status = res.status;
      throw error;
    }

    const addedList = Array.isArray(data.accounts) ? data.accounts : [];
    await fetchAccountsAndSettings(false);

    // Automatically run live upstream verification for 1..3 newly imported accounts
    if (addedList.length >= 1 && addedList.length <= 3) {
      const checks = await Promise.all(
        addedList.map(async (acc) => {
          try {
            const tRes = await fetch("/api/accounts/test", {
              method: "POST",
              headers: getAuthHeaders(true),
              body: JSON.stringify({ id: acc.id }),
            });
            const tData = await tRes.json().catch(() => ({}));
            return { ok: tRes.ok && Boolean(tData.ok), email: tData?.user_info?.email || acc.email || acc.id };
          } catch (_e) {
            return { ok: false, email: acc.email || acc.id };
          }
        })
      );
      await fetchAccountsAndSettings(false);
      const okOnes = checks.filter((c) => c.ok);
      if (okOnes.length === checks.length) {
        showToast({
          title:
            okOnes.length === 1
              ? `Đã kết nối: ${okOnes[0].email}`
              : `Đã kết nối và xác thực ${okOnes.length} tài khoản`,
          detail: "Xác thực live với máy chủ ChatGPT thành công.",
        });
        return data;
      }
    }

    showToast({
      title: "Đã nạp token vào pool",
      detail: `Cập nhật ${data.count ?? 1} tài khoản.`,
    });
    return data;
  }

  async function handleQuickClipboardImport(fallbackTriggerBtn) {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
      openAddTokenModal(fallbackTriggerBtn);
      return;
    }
    try {
      const clipText = await navigator.clipboard.readText();
      const cleaned = cleanRawTokenText(clipText);
      if (!cleaned) {
        showToast({
          title: "Clipboard đang trống",
          detail: "Sao chép JSON từ chatgpt.com/api/auth/session hoặc dán vào hộp thoại.",
        });
        openAddTokenModal(fallbackTriggerBtn);
        return;
      }
      // Validate format first; if clipboard contains unrelated text, open modal with guidance instead of throwing cryptic error
      try {
        parseTokenInputPayload(cleaned, "", "");
      } catch (_parseErr) {
        showToast({
          title: "Clipboard chưa chứa token ChatGPT",
          detail: "Mở chatgpt.com/api/auth/session, bấm Cmd+A rồi Cmd+C hoặc dán thủ công.",
        });
        openAddTokenModal(fallbackTriggerBtn);
        return;
      }
      showToast({ title: "Đang nạp và kiểm tra kết nối..." });
      await importRawTokensAndVerify(cleaned);
    } catch (err) {
      if (err?.name === "NotAllowedError" || /clipboard|permission/i.test(err?.message || "")) {
        openAddTokenModal(fallbackTriggerBtn);
        return;
      }
      showToast({ title: "Không nạp được token", detail: err.message, tone: "error" });
    }
  }

  async function handleTokenFileObject(file) {
    if (!file) return;
    try {
      const text = await file.text();
      showToast({ title: "Đang đọc tệp và xác thực token...", detail: file.name });
      await importRawTokensAndVerify(text);
    } catch (err) {
      showToast({ title: "Không nạp được tệp token", detail: err.message, tone: "error" });
    }
  }

  // ===== MODAL: THÊM TOKEN / SESSION JSON / OAUTH PKCE (overlay.md, I20: backdrop does NOT close) =====
  function openAddTokenModal(triggerBtn) {
    closeActivePopover(false);

    const portal = document.getElementById("portal-root");
    const wrapper = document.createElement("div");
    wrapper.className = "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:pt-[8vh]";

    let activeTab = "paste"; // "paste" | "oauth"
    let oauthSessionId = "";

    wrapper.innerHTML = `
      <div class="fixed inset-0 bg-black/30 opacity-0 transition-opacity duration-200 motion-reduce:transition-none" data-modal-backdrop></div>
      <div role="dialog" aria-modal="true" aria-labelledby="add-token-title" class="relative z-10 w-full max-w-lg scale-95 rounded-2xl border border-border bg-surface p-5 sm:p-6 opacity-0 shadow-modal transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 pr-2">
            <h2 id="add-token-title" class="text-lg font-semibold text-foreground">Thêm tài khoản ChatGPT</h2>
            <p class="mt-2 text-sm/6 text-pretty text-muted">
              Mở <a href="https://chatgpt.com/api/auth/session" target="_blank" rel="noopener noreferrer" class="font-mono text-foreground underline underline-offset-4 hover:text-primary">chatgpt.com/api/auth/session</a>, sao chép toàn bộ JSON rồi dán vào ô dưới.
            </p>
          </div>
          <button type="button" data-modal-close aria-label="Đóng hộp thoại" class="inline-flex size-9 min-h-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
            ${iconSvg("x", "size-4")}
          </button>
        </div>

        <!-- Modal Mode Tabs (underline, --tab-rail) -->
        <div class="mt-4 shadow-[inset_0_-1px_0_var(--tab-rail)]">
          <div role="tablist" aria-label="Phương thức nạp token" class="flex gap-4">
            <button type="button" role="tab" data-add-tab="paste" aria-selected="true" class="relative box-content h-10 cursor-pointer px-1 pb-px text-sm font-medium text-foreground outline-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground">
              Session JSON / Token
            </button>
            <button type="button" role="tab" data-add-tab="oauth" aria-selected="false" class="relative box-content h-10 cursor-pointer px-1 pb-px text-sm font-medium text-foreground/70 outline-hidden hover:text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent">
              OAuth PKCE
            </button>
          </div>
        </div>

        <!-- Inline Master API Key prompt when not authenticated yet (N6: no dead-end without losing pasted JWT) -->
        <div id="modal-inline-auth-wrap" class="mt-4 ${state.authState === "ok" ? "hidden" : ""} space-y-1.5 rounded-xl border border-border-strong bg-background p-3.5">
          <label for="modal-auth-key-input" class="block w-fit cursor-pointer text-sm font-medium text-foreground">
            Master API Key <span class="text-red-600">*</span>
          </label>
          <div class="relative">
            <input
              id="modal-auth-key-input"
              type="password"
              value="${escapeHtml(state.authKey)}"
              placeholder="Khoá trong tệp .env"
              class="h-11 w-full rounded-xl border border-border-strong bg-surface pr-11 pl-3.5 font-mono text-base text-foreground outline-hidden transition-colors placeholder:font-sans placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus md:h-10 md:text-sm dark:bg-white/4"
            />
            <button
              type="button"
              id="modal-toggle-auth-btn"
              aria-label="Hiện khoá"
              title="Hiện khoá"
              class="absolute inset-y-0 right-1 my-auto flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:text-foreground"
            >
              ${iconSvg("eye", "size-4")}
            </button>
          </div>
        </div>

        <!-- TAB 1: PASTE SESSION.JSON / JWT -->
        <form id="add-token-paste-form" class="mt-5 space-y-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <label for="token-raw-textarea" class="w-fit cursor-pointer text-sm font-medium text-foreground">
                Session JSON hoặc Token <span class="text-red-600">*</span>
              </label>
              <label for="token-file-picker" class="inline-flex h-8 min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-foreground/70 transition-colors hover:bg-foreground/5 hover:text-foreground">
                ${iconSvg("upload", "size-3.5")}
                Tải tệp
              </label>
              <input id="token-file-picker" type="file" accept=".json,.txt,application/json,text/plain" class="sr-only" />
            </div>
            <textarea
              id="token-raw-textarea"
              rows="5"
              spellcheck="false"
              placeholder="Dán JSON hoặc chuỗi eyJ..."
              class="w-full resize-y rounded-xl border border-border-strong bg-surface p-3.5 font-mono text-base leading-relaxed text-foreground outline-hidden transition-colors placeholder:font-sans placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus md:text-xs dark:bg-white/4"
            ></textarea>
            <p id="token-detect-preview" class="hidden text-xs"></p>
            <p id="token-raw-error" class="min-h-4 text-xs text-red-600 dark:text-red-400"></p>
          </div>

          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" data-modal-cancel class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-secondary-hover md:min-h-10">
              Huỷ
            </button>
            <button type="submit" id="token-paste-submit" class="relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover md:min-h-10">
              <span data-btn-label>Thêm và kết nối</span>
              <span data-btn-spinner class="pointer-events-none absolute inset-0 m-auto hidden size-4 items-center justify-center">
                ${iconSvg("loader-circle", "size-4 animate-spin motion-reduce:animate-none")}
              </span>
            </button>
          </div>
        </form>

        <!-- TAB 2: OAUTH PKCE FLOW -->
        <div id="add-token-oauth-pane" class="mt-5 hidden space-y-4">
          <div class="space-y-1.5">
            <label for="oauth-email-hint" class="block w-fit cursor-pointer text-sm font-medium text-foreground">
              Email gợi ý (tuỳ chọn)
            </label>
            <div class="flex flex-col gap-2 sm:flex-row">
              <input
                id="oauth-email-hint"
                type="email"
                autocomplete="email"
                class="h-11 min-w-0 flex-1 rounded-xl border border-border-strong bg-surface px-4 text-base text-foreground outline-hidden transition-colors focus:border-focus focus:ring-2 focus:ring-focus md:h-10 md:text-sm dark:bg-white/4"
              />
              <button type="button" id="oauth-start-btn" class="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover md:min-h-10">
                Tạo link đăng nhập
              </button>
            </div>
          </div>

          <div id="oauth-url-box" class="hidden space-y-2 rounded-xl border border-border-strong bg-background p-3.5">
            <p class="text-xs font-medium text-foreground">Mở liên kết để đăng nhập OpenAI, sau đó dán URL callback vào ô dưới:</p>
            <p id="oauth-url-text" class="break-all font-mono text-xs text-muted select-all"></p>
            <div class="flex flex-wrap gap-2 pt-1">
              <a id="oauth-open-link" href="#" target="_blank" rel="noopener noreferrer" class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover">
                ${iconSvg("external-link", "size-3.5")}
                Mở đăng nhập
              </a>
              <button type="button" id="oauth-copy-link" class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover">
                ${iconSvg("copy", "size-3.5")}
                Sao chép
              </a>
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="oauth-callback-input" class="block w-fit cursor-pointer text-sm font-medium text-foreground">
              Callback URL hoặc Code <span class="text-red-600">*</span>
            </label>
            <input
              id="oauth-callback-input"
              type="text"
              placeholder="URL chứa ?code=..."
              class="h-11 w-full rounded-xl border border-border-strong bg-surface px-4 font-mono text-base text-foreground outline-hidden transition-colors placeholder:font-sans placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus md:h-10 md:text-sm dark:bg-white/4"
            />
            <p id="oauth-error-line" class="min-h-4 text-xs text-red-600 dark:text-red-400"></p>
          </div>

          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" data-modal-cancel class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-secondary-hover md:min-h-10">
              Huỷ
            </button>
            <button type="button" id="oauth-finish-btn" class="relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover md:min-h-10">
              <span data-oauth-label>Hoàn tất xác thực</span>
              <span data-oauth-spinner class="pointer-events-none absolute inset-0 m-auto hidden size-4 items-center justify-center">
                ${iconSvg("loader-circle", "size-4 animate-spin motion-reduce:animate-none")}
              </span>
            </button>
          </div>
        </div>
      </div>
    `;

    portal.appendChild(wrapper);
    const backdrop = wrapper.querySelector("[data-modal-backdrop]");
    const dialog = wrapper.querySelector('[role="dialog"]');
    const rawTextarea = wrapper.querySelector("#token-raw-textarea");
    const detectEl = wrapper.querySelector("#token-detect-preview");
    const errEl = wrapper.querySelector("#token-raw-error");

    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      backdrop.classList.add("opacity-100");
      dialog.classList.remove("opacity-0", "scale-95");
      dialog.classList.add("opacity-100", "scale-100");
      rawTextarea?.focus();
    });

    const close = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.classList.remove("opacity-100");
      backdrop.classList.add("opacity-0");
      dialog.classList.remove("opacity-100", "scale-100");
      dialog.classList.add("opacity-0", "scale-95");
      window.setTimeout(() => {
        wrapper.remove();
        triggerBtn?.focus();
      }, 180);
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);

    wrapper.querySelector("[data-modal-close]")?.addEventListener("click", close);
    wrapper.querySelectorAll("[data-modal-cancel]").forEach((b) => b.addEventListener("click", close));

    // Live payload detection feedback as user pastes or edits
    const syncDetectionPreview = () => {
      errEl.textContent = "";
      const info = describeDetectedPayload(rawTextarea.value, "");
      if (!info) {
        detectEl.className = "hidden text-xs";
        detectEl.textContent = "";
        return;
      }
      if (info.tone === "ok") {
        detectEl.className = "text-xs font-medium text-emerald-700 dark:text-emerald-400";
      } else if (info.tone === "warn") {
        detectEl.className = "text-xs font-medium text-amber-700 dark:text-orange-400";
      } else {
        detectEl.className = "text-xs text-muted";
      }
      detectEl.textContent = info.text;
    };

    rawTextarea?.addEventListener("input", syncDetectionPreview);

    // Drag-and-drop file onto textarea
    rawTextarea?.addEventListener("dragover", (e) => {
      e.preventDefault();
      rawTextarea.classList.add("border-focus");
    });
    rawTextarea?.addEventListener("dragleave", () => {
      rawTextarea.classList.remove("border-focus");
    });
    rawTextarea?.addEventListener("drop", async (e) => {
      e.preventDefault();
      rawTextarea.classList.remove("border-focus");
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      try {
        rawTextarea.value = cleanRawTokenText(await file.text());
        syncDetectionPreview();
      } catch (err) {
        errEl.textContent = `Không đọc được tệp: ${err.message}`;
      }
    });

    // Switch modal tabs
    const tabBtns = wrapper.querySelectorAll("[data-add-tab]");
    const pasteForm = wrapper.querySelector("#add-token-paste-form");
    const oauthPane = wrapper.querySelector("#add-token-oauth-pane");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-add-tab");
        tabBtns.forEach((b) => {
          const sel = b.getAttribute("data-add-tab") === activeTab;
          b.setAttribute("aria-selected", sel ? "true" : "false");
          b.className = sel
            ? "relative box-content h-10 cursor-pointer px-1 pb-px text-sm font-medium text-foreground outline-hidden after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground"
            : "relative box-content h-10 cursor-pointer px-1 pb-px text-sm font-medium text-foreground/70 outline-hidden hover:text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent";
        });
        pasteForm.classList.toggle("hidden", activeTab !== "paste");
        oauthPane.classList.toggle("hidden", activeTab !== "oauth");
        if (activeTab === "paste") rawTextarea?.focus();
        else wrapper.querySelector("#oauth-email-hint")?.focus();
      });
    });

    // Inline Master API Key inside modal
    const modalAuthInput = wrapper.querySelector("#modal-auth-key-input");
    const modalAuthWrap = wrapper.querySelector("#modal-inline-auth-wrap");
    const modalAuthToggle = wrapper.querySelector("#modal-toggle-auth-btn");
    modalAuthInput?.addEventListener("input", () => {
      state.authKey = modalAuthInput.value.trim();
      localStorage.setItem("cgpt_auth_key", state.authKey);
      const mainKeyInput = document.getElementById("admin-key-input");
      if (mainKeyInput) mainKeyInput.value = state.authKey;
    });
    modalAuthToggle?.addEventListener("click", () => {
      const hidden = modalAuthInput.type === "password";
      modalAuthInput.type = hidden ? "text" : "password";
      const lbl = hidden ? "Ẩn khoá" : "Hiện khoá";
      modalAuthToggle.setAttribute("aria-label", lbl);
      modalAuthToggle.setAttribute("title", lbl);
      modalAuthToggle.innerHTML = iconSvg(hidden ? "eye-off" : "eye", "size-4");
    });

    // File upload reader (.json / .txt)
    const fileInput = wrapper.querySelector("#token-file-picker");
    fileInput?.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        rawTextarea.value = cleanRawTokenText(text);
        syncDetectionPreview();
      } catch (err) {
        errEl.textContent = `Không đọc được tệp: ${err.message}`;
      }
    });

    // Submit Paste Form
    let isSubmitting = false;
    pasteForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const raw = cleanRawTokenText(rawTextarea.value);
      errEl.textContent = "";

      if (modalAuthWrap && !modalAuthWrap.classList.contains("hidden") && !state.authKey.trim()) {
        errEl.textContent = "Nhập Master API Key ở ô phía trên trước khi thêm token.";
        modalAuthInput?.focus();
        return;
      }

      if (!raw) {
        errEl.textContent = "Dán JSON từ /api/auth/session hoặc ít nhất một Access Token.";
        rawTextarea.focus();
        return;
      }

      isSubmitting = true;
      const submitBtn = wrapper.querySelector("#token-paste-submit");
      submitBtn.setAttribute("aria-disabled", "true");
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.querySelector("[data-btn-label]").classList.add("invisible");
      submitBtn.querySelector("[data-btn-spinner]").classList.remove("hidden");
      submitBtn.querySelector("[data-btn-spinner]").classList.add("flex");

      try {
        await importRawTokensAndVerify(raw);
        close();
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          modalAuthWrap?.classList.remove("hidden");
          modalAuthInput?.focus();
          errEl.textContent = `Sai hoặc thiếu Master API Key (CHATGPT2API_AUTH_KEY): ${err.message}`;
        } else {
          errEl.textContent = err.message;
        }
      } finally {
        isSubmitting = false;
        submitBtn.removeAttribute("aria-disabled");
        submitBtn.removeAttribute("aria-busy");
        submitBtn.querySelector("[data-btn-label]").classList.remove("invisible");
        submitBtn.querySelector("[data-btn-spinner]").classList.add("hidden");
        submitBtn.querySelector("[data-btn-spinner]").classList.remove("flex");
      }
    });

    // OAuth PKCE Start
    let currentAuthUrl = "";
    wrapper.querySelector("#oauth-start-btn")?.addEventListener("click", async () => {
      const hint = wrapper.querySelector("#oauth-email-hint").value.trim();
      const oauthErrEl = wrapper.querySelector("#oauth-error-line");
      oauthErrEl.textContent = "";
      try {
        const res = await fetch("/api/accounts/oauth/start", {
          method: "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify({ email_hint: hint }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        oauthSessionId = data.session_id || "";
        currentAuthUrl = data.authorize_url || "";
        const box = wrapper.querySelector("#oauth-url-box");
        box.classList.remove("hidden");
        wrapper.querySelector("#oauth-url-text").textContent = currentAuthUrl;
        wrapper.querySelector("#oauth-open-link").setAttribute("href", currentAuthUrl);
      } catch (err) {
        oauthErrEl.textContent = err.message;
      }
    });

    wrapper.querySelector("#oauth-copy-link")?.addEventListener("click", () => {
      if (currentAuthUrl) copyText(currentAuthUrl, "Đã sao chép liên kết OAuth");
    });

    // OAuth PKCE Finish
    let oauthFinishing = false;
    wrapper.querySelector("#oauth-finish-btn")?.addEventListener("click", async () => {
      if (oauthFinishing) return;
      const cbVal = wrapper.querySelector("#oauth-callback-input").value.trim();
      const oauthErrEl = wrapper.querySelector("#oauth-error-line");
      oauthErrEl.textContent = "";
      if (!cbVal) {
        oauthErrEl.textContent = "Dán URL callback hoặc mã code nhận được sau khi đăng nhập.";
        wrapper.querySelector("#oauth-callback-input").focus();
        return;
      }

      oauthFinishing = true;
      const btn = wrapper.querySelector("#oauth-finish-btn");
      btn.setAttribute("aria-disabled", "true");
      btn.setAttribute("aria-busy", "true");
      btn.querySelector("[data-oauth-label]").classList.add("invisible");
      btn.querySelector("[data-oauth-spinner]").classList.remove("hidden");
      btn.querySelector("[data-oauth-spinner]").classList.add("flex");

      try {
        const res = await fetch("/api/accounts/oauth/finish", {
          method: "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify({ session_id: oauthSessionId, callback: cbVal }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        close();
        showToast({ title: "Xác thực OAuth thành công", detail: "Tài khoản đã được thêm vào pool." });
        await fetchAccountsAndSettings();
      } catch (err) {
        oauthErrEl.textContent = err.message;
      } finally {
        oauthFinishing = false;
        btn.removeAttribute("aria-disabled");
        btn.removeAttribute("aria-busy");
        btn.querySelector("[data-oauth-label]").classList.remove("invisible");
        btn.querySelector("[data-oauth-spinner]").classList.add("hidden");
        btn.querySelector("[data-oauth-spinner]").classList.remove("flex");
      }
    });
  }

  // ===== DESTRUCTIVE CONFIRMATION ALERTDIALOG (overlay.md, I4, I31) =====
  function openDeleteAccountConfirm(account, focusFallbackSelector) {
    closeActivePopover(false);

    const portal = document.getElementById("portal-root");
    const wrapper = document.createElement("div");
    wrapper.className = "fixed inset-0 z-50 flex items-center justify-center p-4";

    const displayTarget = account.email || account.access_token;

    wrapper.innerHTML = `
      <div class="fixed inset-0 bg-black/30 opacity-0 transition-opacity duration-200 motion-reduce:transition-none" data-confirm-backdrop></div>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-del-title" aria-describedby="confirm-del-desc" class="relative z-10 w-full max-w-md scale-95 rounded-2xl border border-border bg-surface p-6 opacity-0 shadow-modal transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none">
        <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4">
          <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-500/10">
            ${iconSvg("trash-2", "size-5 text-rose-700 dark:text-rose-400")}
          </div>
          <h2 id="confirm-del-title" class="text-lg font-semibold text-foreground">Xoá token khỏi pool?</h2>
          <div class="col-span-2 mt-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:mt-0.5">
            <p id="confirm-del-desc" class="text-sm/6 text-muted">
              Tài khoản <span class="font-medium text-foreground break-words">${escapeHtml(displayTarget)}</span> sẽ bị gỡ khỏi vòng xoay round-robin ngay lập tức.
            </p>
          </div>
        </div>
        <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" data-confirm-cancel class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-secondary-hover md:min-h-10">
            Huỷ
          </button>
          <button type="button" data-confirm-delete class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-700 outline-hidden transition-colors hover:bg-rose-500/15 md:min-h-10 dark:text-rose-400">
            Xoá token
          </button>
        </div>
      </div>
    `;

    portal.appendChild(wrapper);
    const backdrop = wrapper.querySelector("[data-confirm-backdrop]");
    const dialog = wrapper.querySelector('[role="alertdialog"]');
    const cancelBtn = wrapper.querySelector("[data-confirm-cancel]");

    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      backdrop.classList.add("opacity-100");
      dialog.classList.remove("opacity-0", "scale-95");
      dialog.classList.add("opacity-100", "scale-100");
      // Initial focus on Cancel so accidental Enter doesn't destroy data (overlay.md)
      cancelBtn?.focus();
    });

    const close = (restoreToRow = true) => {
      document.removeEventListener("keydown", onKey);
      backdrop.classList.remove("opacity-100");
      backdrop.classList.add("opacity-0");
      dialog.classList.remove("opacity-100", "scale-100");
      dialog.classList.add("opacity-0", "scale-95");
      window.setTimeout(() => {
        wrapper.remove();
        if (restoreToRow && focusFallbackSelector) {
          document.querySelector(focusFallbackSelector)?.focus();
        }
      }, 180);
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      }
    };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", () => close(true));
    cancelBtn?.addEventListener("click", () => close(true));

    wrapper.querySelector("[data-confirm-delete]")?.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/accounts", {
          method: "DELETE",
          headers: getAuthHeaders(true),
          body: JSON.stringify({ ids: [account.id] }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        close(false);
        showToast({ title: "Đã xoá token khỏi pool", detail: displayTarget });
        await fetchAccountsAndSettings();
        // Focus next available action button or heading (I31)
        const nextBtn =
          document.querySelector("[data-acc-menu-btn]") || document.getElementById("token-search-input");
        nextBtn?.focus();
      } catch (err) {
        showToast({ title: "Không xoá được token", detail: err.message, tone: "error" });
      }
    });
  }

  // ===== ROUTING & HEADER RENDERING =====
  function navigateTo(route, pushHistory = true) {
    const clean = normalizeRoute(route);
    state.route = clean;
    if (pushHistory && window.location.pathname !== clean) {
      window.history.pushState({}, "", clean);
    }
    closeActivePopover(false);
    renderShellState();
  }

  function renderShellState() {
    // Toggle active view section
    const viewChat = document.getElementById("view-chat");
    const viewTokens = document.getElementById("view-tokens");
    const viewLab = document.getElementById("view-api-lab");

    viewChat.classList.toggle("hidden", state.route !== "/");
    viewChat.classList.toggle("flex", state.route === "/");

    viewTokens.classList.toggle("hidden", state.route !== "/tokens");
    viewTokens.classList.toggle("block", state.route === "/tokens");

    viewLab.classList.toggle("hidden", state.route !== "/api-lab");
    viewLab.classList.toggle("flex", state.route === "/api-lab");

    // Update single <h1> title
    const pageTitle = document.getElementById("page-title");
    const titles = {
      "/": "Chat",
      "/tokens": "Token Pool",
      "/api-lab": "API Lab",
    };
    pageTitle.textContent = titles[state.route] || "Chat";
    document.title = `${pageTitle.textContent} · ChatGPT Proxy`;

    // Update desktop sidebar collapse geometry (w-60 <-> w-16, stationary icon centers at 32px)
    const sidebar = document.getElementById("desktop-sidebar");
    const collapseBtn = document.getElementById("desktop-collapse-btn");
    sidebar.classList.toggle("w-60", !state.sidebarCollapsed);
    sidebar.classList.toggle("w-16", state.sidebarCollapsed);
    collapseBtn.setAttribute("aria-expanded", state.sidebarCollapsed ? "false" : "true");
    collapseBtn.setAttribute(
      "aria-label",
      state.sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"
    );
    collapseBtn.setAttribute(
      "title",
      state.sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"
    );
    collapseBtn.innerHTML = iconSvg(
      state.sidebarCollapsed ? "panel-left-open" : "panel-left-close",
      "size-4"
    );

    sidebar.querySelectorAll("[data-sidebar-text]").forEach((el) => {
      el.classList.toggle("opacity-0", state.sidebarCollapsed);
    });

    // Update desktop nav active link styling (Clean white bg-surface sidebar -> bg-primary-light text-primary per shell.md line 28)
    sidebar.querySelectorAll("nav [data-nav-link]").forEach((link) => {
      const href = link.getAttribute("data-nav-link");
      const active = href === state.route;
      if (active) {
        link.setAttribute("aria-current", "page");
        link.className =
          "relative flex h-10 w-full items-center gap-2.5 rounded-xl bg-primary-light px-3 text-sm font-medium whitespace-nowrap text-primary outline-hidden transition-colors";
      } else {
        link.removeAttribute("aria-current");
        link.className =
          "relative flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm whitespace-nowrap text-foreground/70 outline-hidden transition-colors hover:bg-item-hover hover:text-foreground";
      }
      if (state.sidebarCollapsed) {
        const label =
          href === "/"
            ? "Chat"
            : href === "/tokens"
              ? `Token Pool${state.accounts.length ? `, ${state.accounts.length} tài khoản` : ""}`
              : "API Lab";
        link.setAttribute("aria-label", label);
        link.setAttribute("title", label);
      } else {
        link.removeAttribute("aria-label");
        link.removeAttribute("title");
      }
    });

    const countSpan = document.getElementById("sidebar-token-count");
    const dotSpan = document.getElementById("sidebar-token-dot");
    if (countSpan) {
      countSpan.textContent = state.accounts.length > 0 ? String(state.accounts.length) : "";
      countSpan.className = `shrink-0 text-xs tabular-nums transition-opacity duration-150 ${
        state.route === "/tokens" ? "text-primary" : "text-muted"
      } ${state.sidebarCollapsed ? "opacity-0" : ""}`;
    }
    if (dotSpan) {
      const hasErrorAcc = state.accounts.some((a) => a.status === "error");
      dotSpan.classList.toggle("hidden", !(state.sidebarCollapsed && hasErrorAcc));
    }

    renderHeaderActions();
    renderChatPoolBanner();
  }

  // Uniform h-9 min-h-9 controls in top header (shell.md: all header buttons share identical height)
  function renderHeaderActions() {
    const slot = document.getElementById("header-actions");
    if (!slot) return;

    if (state.route === "/") {
      slot.innerHTML = `
        <button
          type="button"
          id="hdr-model-btn"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded="false"
          aria-label="Chọn model OpenAI"
          class="group inline-flex h-9 min-h-9 max-w-44 sm:max-w-60 cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground outline-hidden transition-colors focus-visible:border-focus aria-expanded:border-focus aria-expanded:ring-2 aria-expanded:ring-focus dark:bg-white/4"
        >
          <span class="truncate font-mono text-xs sm:text-sm">${escapeHtml(state.chat.model)}</span>
          ${iconSvg("chevron-down", "size-3.5 shrink-0 text-muted transition-transform duration-150 group-aria-expanded:rotate-180")}
        </button>

        <button
          type="button"
          id="hdr-params-btn"
          aria-label="Tham số Playground"
          title="Tham số Playground"
          class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
        >
          ${iconSvg("sliders-horizontal", "size-4 shrink-0")}
          <span class="hidden sm:inline">Tham số</span>
        </button>

        <button
          type="button"
          id="hdr-new-chat-btn"
          aria-label="Đoạn chat mới"
          title="Đoạn chat mới"
          class="inline-flex size-9 min-h-9 sm:w-auto sm:px-3 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground"
        >
          ${iconSvg("plus", "size-4 shrink-0")}
          <span class="hidden sm:inline">Mới</span>
        </button>
      `;

      document.getElementById("hdr-model-btn")?.addEventListener("click", (e) => {
        const modelSet = Array.from(new Set([state.chat.model, ...state.models]));
        openListboxPopover({
          triggerEl: e.currentTarget,
          minWidth: 256,
          selectedValue: state.chat.model,
          options: modelSet.map((m) => ({ value: m, label: m })),
          onSelect: (val) => {
            state.chat.model = val;
            if (val === state.bestPoolModel) {
              state.chatModelManual = false;
              state.defaultModelPolicy = "auto";
              localStorage.removeItem("cgpt_chat_model_manual");
              persistServerSettings({ default_model: "auto" }, true);
            } else {
              state.chatModelManual = true;
              state.defaultModelPolicy = val;
              localStorage.setItem("cgpt_chat_model_manual", "1");
              persistServerSettings({ default_model: val }, true);
            }
            localStorage.setItem("cgpt_chat_model", val);
            renderHeaderActions();
            renderConfigControlsUI();
          },
        });
      });

      document.getElementById("hdr-params-btn")?.addEventListener("click", (e) => {
        openChatParamsPanel(e.currentTarget);
      });

      document.getElementById("hdr-new-chat-btn")?.addEventListener("click", () => {
        if (state.chat.abortController) {
          state.chat.abortController.abort();
          state.chat.abortController = null;
        }
        state.chat.turns = [];
        renderChatTurns();
        document.getElementById("chat-input")?.focus();
      });
    } else if (state.route === "/tokens") {
      if (state.authState !== "ok" || state.accounts.length === 0) {
        slot.innerHTML = "";
      } else {
        const anyRefreshable = state.accounts.some((a) => a.has_refresh_token);
        slot.innerHTML = `
          <button
            type="button"
            id="hdr-quick-paste-btn"
            aria-label="Dán nhanh token từ clipboard"
            class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
          >
            ${iconSvg("clipboard-paste", "size-4 shrink-0")}
            <span class="hidden sm:inline">Dán nhanh</span>
          </button>
          ${
            anyRefreshable
              ? `
            <button
              type="button"
              id="hdr-refresh-all-btn"
              aria-label="Làm mới tất cả token"
              class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
            >
              ${iconSvg("refresh-cw", "size-4 shrink-0")}
              <span class="hidden md:inline">Làm mới tất cả</span>
            </button>
          `
              : ""
          }
          <button
            type="button"
            id="hdr-add-token-btn"
            class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover"
          >
            ${iconSvg("plus", "size-4 shrink-0")}
            <span>Thêm token</span>
          </button>
        `;

        document.getElementById("hdr-quick-paste-btn")?.addEventListener("click", (e) => {
          handleQuickClipboardImport(e.currentTarget);
        });
        document.getElementById("hdr-refresh-all-btn")?.addEventListener("click", handleRefreshAllTokens);
        document.getElementById("hdr-add-token-btn")?.addEventListener("click", (e) => {
          openAddTokenModal(e.currentTarget);
        });
      }
    } else if (state.route === "/api-lab") {
      slot.innerHTML = `
        <button
          type="button"
          id="hdr-lab-curl-btn"
          class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
        >
          ${iconSvg("copy", "size-4 shrink-0")}
          <span>Sao chép cURL</span>
        </button>
      `;
      document.getElementById("hdr-lab-curl-btn")?.addEventListener("click", () => {
        copyText(buildLabCurlPreview(), "Đã sao chép lệnh cURL");
      });
    }
  }

  // ===== BACKEND DATA SYNC (100% real upstream/server data, zero mock responses) =====
  async function fetchAccountsAndSettings(isManualVerify = false) {
    state.accountsLoading = true;
    renderAccountsSection();

    try {
      const healthRes = await fetch("/health");
      const healthData = await healthRes.json().catch(() => null);

      // Avoid blind unauthenticated requests when no key is entered yet (N7 + zero spurious 403 console noise)
      if (healthData?.requires_auth && !state.authKey.trim() && !isManualVerify) {
        state.serverInfo = healthData;
        state.authState = "needs_key";
        state.authErrorMsg = "";
        state.accounts = [];
        state.accountsLoadedOnce = true;
        state.accountsError = "";
        updateSidebarHealthUI(healthData, false);
        updateAuthStatusLine(false);
        return;
      }

      const [settingsRes, accountsRes] = await Promise.all([
        fetch("/api/settings", { headers: getAuthHeaders(false) }),
        fetch("/api/accounts", { headers: getAuthHeaders(false) }),
      ]);

      if (settingsRes.status === 401 || settingsRes.status === 403 || accountsRes.status === 401 || accountsRes.status === 403) {
        const errPayload = await accountsRes.json().catch(() => ({}));
        state.authState = "unauthorized";
        state.authErrorMsg = errPayload?.error?.message || "Master API Key không khớp với máy chủ.";
        state.accounts = [];
        state.accountsError = state.authErrorMsg;
        updateSidebarHealthUI(healthData, false);
        updateAuthStatusLine(isManualVerify);
        return;
      }

      if (!accountsRes.ok) {
        const errPayload = await accountsRes.json().catch(() => ({}));
        throw new Error(errPayload?.error?.message || `HTTP ${accountsRes.status}`);
      }

      const settingsData = await settingsRes.json().catch(() => ({}));
      const accountsData = await accountsRes.json();

      const cfg = settingsData?.config || healthData || {};
      state.serverInfo = cfg;
      state.authState = "ok";
      state.authErrorMsg = "";
      state.accounts = Array.isArray(accountsData?.accounts) ? accountsData.accounts : [];

      // Hydrate persisted preferences from server data/config.json on initial connection
      if (!state.hydratedFromConfigJson && settingsData?.config) {
        state.hydratedFromConfigJson = true;
        if (cfg.theme) applyTheme(cfg.theme, false);
        if (typeof cfg.sidebar_collapsed === "boolean") {
          state.sidebarCollapsed = cfg.sidebar_collapsed;
          localStorage.setItem("cgpt_sidebar_collapsed", cfg.sidebar_collapsed ? "1" : "0");
        }
        if (typeof cfg.system_prompt === "string") {
          state.chat.systemPrompt = cfg.system_prompt;
          localStorage.setItem("cgpt_chat_system", cfg.system_prompt);
        }
        if (typeof cfg.stream === "boolean") {
          state.chat.stream = cfg.stream;
          localStorage.setItem("cgpt_chat_stream", cfg.stream ? "1" : "0");
        }
        if (typeof cfg.default_model === "string" && cfg.default_model.trim()) {
          state.defaultModelPolicy = cfg.default_model.trim();
          if (state.defaultModelPolicy === "auto") {
            state.chatModelManual = false;
            localStorage.removeItem("cgpt_chat_model_manual");
          } else {
            state.chatModelManual = true;
            state.chat.model = state.defaultModelPolicy;
            localStorage.setItem("cgpt_chat_model", state.defaultModelPolicy);
            localStorage.setItem("cgpt_chat_model_manual", "1");
          }
        }
      }

      if (accountsData?.best_default_model) {
        syncBestPoolModel(accountsData.best_default_model);
      }
      state.accountsLoadedOnce = true;
      state.accountsError = "";

      renderConfigControlsUI();
      updateSidebarHealthUI(healthData, true);
      updateAuthStatusLine(isManualVerify);
      fetchLiveModelsQuietly();
    } catch (err) {
      state.authState = "error";
      state.authErrorMsg = err.message;
      state.accountsError = err.message;
      updateSidebarHealthUI(null, false);
      updateAuthStatusLine(isManualVerify);
    } finally {
      state.accountsLoading = false;
      renderAccountsSection();
      renderShellState();
    }
  }

  function syncBestPoolModel(bestSlug) {
    const cleanBest = String(bestSlug || "").trim();
    if (!cleanBest || cleanBest === "auto") return;
    state.bestPoolModel = cleanBest;

    // Keep OpenAI presets in API Lab defaulted to the active pool's flagship model
    for (const preset of LAB_PRESETS) {
      if ((preset.id === "openai-chat" || preset.id === "openai-responses") && preset.body) {
        preset.body.model = cleanBest;
      }
    }

    if (!state.chatModelManual) {
      state.chat.model = cleanBest;
      localStorage.setItem("cgpt_chat_model", cleanBest);
      renderHeaderActions();
    }
    renderConfigControlsUI();
  }

  function renderConfigControlsUI() {
    const isOk = state.authState === "ok";
    const modelRow = document.getElementById("config-model-row");
    const proxyRow = document.getElementById("config-proxy-row");
    const modelText = document.getElementById("config-default-model-text");
    const proxyInput = document.getElementById("config-proxy-input");
    const adminKeyInput = document.getElementById("admin-key-input");

    if (modelRow) {
      modelRow.classList.toggle("hidden", !isOk);
      modelRow.classList.toggle("grid", isOk);
    }
    if (proxyRow) {
      proxyRow.classList.toggle("hidden", !isOk);
      proxyRow.classList.toggle("grid", isOk);
    }
    if (isOk) {
      if (modelText) {
        const policy = state.defaultModelPolicy || "auto";
        modelText.textContent =
          policy === "auto"
            ? `Tự động cao nhất (${state.bestPoolModel || "gpt-6"})`
            : policy;
      }
      if (proxyInput && document.activeElement !== proxyInput && state.serverInfo?.proxy_url !== undefined) {
        proxyInput.value = state.serverInfo.proxy_url || "";
      }
      if (adminKeyInput && document.activeElement !== adminKeyInput && state.serverInfo?.auth_key !== undefined) {
        adminKeyInput.value = state.serverInfo.auth_key || "";
      }
    }
  }

  async function fetchLiveModelsQuietly() {
    try {
      const res = await fetch("/v1/models", { headers: getAuthHeaders(false) });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.data) && data.data.length > 0) {
        const ids = data.data.map((m) => m.id).filter(Boolean);
        state.models = Array.from(new Set([...ids, ...DEFAULT_MODELS]));
        const topLive = ids.find((id) => id !== "auto" && !id.startsWith("chatgpt_alpha_"));
        if (topLive) {
          syncBestPoolModel(topLive);
          renderTokensKpiStrip();
        }
      }
    } catch (_e) {}
  }

  function updateSidebarHealthUI(healthData, authOk) {
    const dot = document.getElementById("sidebar-health-dot");
    const label = document.getElementById("sidebar-health-label");
    if (!dot || !label) return;

    if (!healthData) {
      dot.className = "ml-1 mr-1 size-2 shrink-0 rounded-full bg-red-500";
      label.textContent = "Mất kết nối máy chủ";
      return;
    }
    if (!authOk) {
      dot.className = "ml-1 mr-1 size-2 shrink-0 rounded-full bg-amber-500";
      label.textContent = `Cần xác thực khoá · v${healthData.version || "1.0.0"}`;
      return;
    }
    const activeCount = state.accounts.filter((a) => getEffectiveAccountStatus(a) === "normal").length;
    dot.className =
      activeCount > 0
        ? "ml-1 mr-1 size-2 shrink-0 rounded-full bg-emerald-600"
        : "ml-1 mr-1 size-2 shrink-0 rounded-full bg-amber-500";
    label.textContent = `v${healthData.version || "1.0.0"} · ${activeCount} token sẵn sàng`;
  }

  function updateAuthStatusLine(_showSavedToast) {
    const line = document.getElementById("auth-status-line");
    const meta = document.getElementById("server-meta-summary");
    const saveBadge = document.getElementById("auth-save-indicator");
    const verifyBtn = document.getElementById("verify-auth-btn");
    const copyKeyBtn = document.getElementById("copy-admin-key-btn");
    if (!line) return;

    const isOk = state.authState === "ok";

    if (verifyBtn) {
      verifyBtn.textContent = isOk ? "Lưu khoá" : "Mở khoá";
      verifyBtn.className = isOk
        ? "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover md:min-h-10"
        : "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover md:min-h-10";
    }

    if (copyKeyBtn) {
      copyKeyBtn.classList.toggle("hidden", !(isOk && Boolean(state.authKey.trim())));
      copyKeyBtn.classList.toggle("inline-flex", isOk && Boolean(state.authKey.trim()));
    }

    if (saveBadge) {
      if (isOk) {
        saveBadge.innerHTML = `${iconSvg("check", "size-3")} ${state.serverInfo?.has_auth_key === false ? "Không khoá" : "Đã mở"}`;
        saveBadge.classList.remove("hidden");
        saveBadge.classList.add("inline-flex");
      } else {
        saveBadge.classList.add("hidden");
        saveBadge.classList.remove("inline-flex");
      }
    }

    if (isOk) {
      const cfg = state.serverInfo || {};
      const cfgFile = cfg.config_file || "data/config.json";
      line.className = "min-h-4 text-xs text-muted";
      line.textContent = `Đang lưu tại ${cfgFile} · Cổng ${cfg.port || window.location.port || 3040}${cfg.has_proxy ? " · Đang bật Proxy" : ""} · Để trống rồi bấm Lưu khoá nếu muốn tắt khoá bảo vệ.`;
      if (meta) {
        meta.textContent = `${cfgFile} · v${cfg.version || "1.0.0"}`;
      }
    } else if (state.authState === "needs_key") {
      line.className = "min-h-4 text-xs text-muted";
      line.textContent = "Dán CHATGPT2API_AUTH_KEY trong tệp .env để tự động mở khoá quản trị.";
      if (meta && state.serverInfo?.version) {
        meta.textContent = `Phiên bản v${state.serverInfo.version}`;
      }
    } else if (state.authState === "unauthorized") {
      line.className = "min-h-4 text-xs text-red-600 dark:text-red-400";
      line.textContent = `Khoá chưa đúng: ${state.authErrorMsg}`;
    } else if (state.authState === "error") {
      line.className = "min-h-4 text-xs text-red-600 dark:text-red-400";
      line.textContent = `Lỗi kết nối: ${state.authErrorMsg}`;
    }
  }

  // ===== TOKEN POOL RENDERING (api-keys.md, data-table.md, list-row.md) =====
  function getAccountCounts() {
    const all = state.accounts;
    return {
      all: all.length,
      normal: all.filter((a) => getEffectiveAccountStatus(a) === "normal").length,
      error: all.filter((a) => {
        const s = getEffectiveAccountStatus(a);
        return s === "error" || s === "limited";
      }).length,
      disabled: all.filter((a) => getEffectiveAccountStatus(a) === "disabled").length,
    };
  }

  function renderTokensKpiStrip() {
    const strip = document.getElementById("tokens-kpi-strip");
    if (!strip) return;

    // charts.md line 348: hide 4-cell KPI grid when pool is empty (never show four 0/— boxes)
    if (state.authState !== "ok" || state.accounts.length === 0) {
      strip.classList.add("hidden");
      strip.classList.remove("grid");
      strip.innerHTML = "";
      return;
    }

    const counts = getAccountCounts();
    let totalSuccess = 0;
    let totalFail = 0;
    for (const acc of state.accounts) {
      totalSuccess += Number(acc.success || 0);
      totalFail += Number(acc.fail || 0);
    }
    const totalRequests = totalSuccess + totalFail;

    let stabilityValueHtml = '<span class="font-normal text-muted">—</span>';
    let stabilitySub = "Hiện sau lượt gọi đầu tiên";
    if (totalRequests > 0) {
      const ratio = (totalSuccess / totalRequests) * 100;
      const pctText = Number.isInteger(ratio) ? String(ratio) : ratio.toFixed(1).replace(".", ",");
      stabilityValueHtml = `${pctText}<span class="text-muted">%</span>`;
      stabilitySub = `Tổng ${totalRequests.toLocaleString("vi-VN")} request qua proxy`;
    }

    const bestModel = state.bestPoolModel || "gpt-6";
    const poolSub =
      counts.error > 0 ? `${counts.error} tài khoản cần kiểm tra` : "Xoay vòng round-robin tự động";
    const reqSub =
      totalRequests > 0 ? `${totalFail.toLocaleString("vi-VN")} lượt lỗi ghi nhận` : "Chưa phát sinh lượt gọi";

    strip.classList.remove("hidden");
    strip.classList.add("grid");
    strip.innerHTML = `
      <div class="min-w-0 bg-surface p-4 sm:p-5">
        <p class="truncate text-xs font-medium text-muted">Tài khoản sẵn sàng</p>
        <p class="mt-1 text-xl font-semibold tracking-tight tabular-nums text-foreground sm:text-2xl">
          ${counts.normal}<span class="ml-1 text-base font-normal text-muted">/ ${counts.all}</span>
        </p>
        <p class="mt-1 truncate text-xs text-muted">${escapeHtml(poolSub)}</p>
      </div>
      <div class="min-w-0 bg-surface p-4 sm:p-5">
        <p class="truncate text-xs font-medium text-muted">Lượt thành công</p>
        <p class="mt-1 text-xl font-semibold tracking-tight tabular-nums text-foreground sm:text-2xl">
          ${totalSuccess.toLocaleString("vi-VN")}
        </p>
        <p class="mt-1 truncate text-xs text-muted">${escapeHtml(reqSub)}</p>
      </div>
      <div class="min-w-0 bg-surface p-4 sm:p-5">
        <p class="truncate text-xs font-medium text-muted">Tỉ lệ ổn định</p>
        <p class="mt-1 text-xl font-semibold tracking-tight tabular-nums text-foreground sm:text-2xl">
          ${stabilityValueHtml}
        </p>
        <p class="mt-1 truncate text-xs text-muted">${escapeHtml(stabilitySub)}</p>
      </div>
      <div class="min-w-0 bg-surface p-4 sm:p-5">
        <p class="truncate text-xs font-medium text-muted">Model mặc định</p>
        <p class="mt-1 truncate font-mono text-lg font-semibold text-foreground sm:text-xl" title="${escapeHtml(bestModel)}">
          ${escapeHtml(bestModel)}
        </p>
        <p class="mt-1 truncate text-xs text-muted">Cao nhất theo gói tài khoản</p>
      </div>
    `;
  }

  function renderAccountsSection() {
    renderTokensKpiStrip();
    const filterToolbar = document.getElementById("tokens-filter-toolbar");
    const tabsEl = document.getElementById("token-status-tabs");
    const mobileLabel = document.getElementById("mobile-status-filter-label");
    const reloadBar = document.getElementById("accounts-reload-bar");
    const bodyEl = document.getElementById("accounts-list-body");
    if (!bodyEl) return;

    // Hide dead filter tabs & search input when pool is completely empty (N2)
    if (filterToolbar) {
      const showFilters = state.accounts.length > 0;
      filterToolbar.classList.toggle("hidden", !showFilters);
      filterToolbar.classList.toggle("flex", showFilters);
    }

    const counts = getAccountCounts();
    const filterViews = [
      { value: "all", label: "Tất cả", count: counts.all },
      { value: "normal", label: "Hoạt động", count: counts.normal },
      { value: "error", label: "Lỗi", count: counts.error },
      { value: "disabled", label: "Đã tắt", count: counts.disabled },
    ];

    // Desktop boxed tabs (small-controls.md: always has border so switching doesn't shift pixels)
    if (tabsEl) {
      tabsEl.innerHTML = filterViews
        .map((v) => {
          const sel = v.value === state.accountFilterStatus;
          const cls = sel
            ? "inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent bg-tab-selected px-3 text-sm font-medium text-foreground outline-hidden transition-colors"
            : "inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-3 text-sm font-medium text-foreground/70 outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground";
          return `<button type="button" role="tab" data-status-tab="${v.value}" aria-selected="${sel ? "true" : "false"}" class="${cls}"><span>${v.label}</span><span class="text-xs font-normal tabular-nums text-foreground/70">${v.count}</span></button>`;
        })
        .join("");

      tabsEl.querySelectorAll("[data-status-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.accountFilterStatus = btn.getAttribute("data-status-tab");
          renderAccountsSection();
        });
      });
    }

    if (mobileLabel) {
      const currentView = filterViews.find((v) => v.value === state.accountFilterStatus) || filterViews[0];
      mobileLabel.textContent = `${currentView.label} · ${currentView.count}`;
    }

    // Secondary reload indicator (loading.md: keep existing rows, slide thin bar on top)
    if (reloadBar) {
      reloadBar.classList.toggle("hidden", !(state.accountsLoading && state.accountsLoadedOnce));
    }

    // First-load skeleton
    if (state.accountsLoading && !state.accountsLoadedOnce) {
      bodyEl.innerHTML = `
        <ul aria-busy="true" class="divide-y divide-border-strong">
          ${[1, 2, 3]
            .map(
              () => `
            <li class="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div class="min-w-0 flex-1 space-y-2">
                <div class="h-3.5 w-2/5 animate-pulse rounded-full bg-foreground/5 motion-reduce:animate-none"></div>
                <div class="h-3 w-3/5 animate-pulse rounded-full bg-foreground/5 motion-reduce:animate-none"></div>
              </div>
              <div class="size-10 shrink-0 animate-pulse rounded-xl bg-foreground/5 motion-reduce:animate-none"></div>
            </li>
          `
            )
            .join("")}
        </ul>
        <span class="sr-only" role="status">Đang tải danh sách tài khoản</span>
      `;
      return;
    }

    // Error loading accounts
    if (state.accountsError && !state.accountsLoadedOnce) {
      bodyEl.innerHTML = `
        <div role="alert" class="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <div>
            <p class="text-sm font-medium text-red-600 dark:text-red-400">Không tải được danh sách token</p>
            <p class="mt-1 text-sm text-muted">${escapeHtml(state.accountsError)}</p>
          </div>
          <button type="button" id="accounts-retry-btn" class="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover">
            ${iconSvg("rotate-cw", "size-4")}
            Thử lại
          </button>
        </div>
      `;
      document.getElementById("accounts-retry-btn")?.addEventListener("click", () => fetchAccountsAndSettings(false));
      return;
    }

    // Empty pool: clean 2-button Quick Connect + drag-and-drop on frame (N6)
    if (state.accounts.length === 0) {
      if (state.authState !== "ok") {
        bodyEl.innerHTML = `
          <p class="px-4 py-8 text-center text-sm text-muted">
            Nhập Master API Key ở mục trên để mở khoá và nạp tài khoản ChatGPT.
          </p>
        `;
        return;
      }

      bodyEl.innerHTML = `
        <div id="empty-quick-connect" class="flex flex-col items-center gap-4 px-4 py-8 text-center">
          <p class="max-w-[50ch] text-sm text-pretty text-muted">
            Mở <a href="https://chatgpt.com/api/auth/session" target="_blank" rel="noopener noreferrer" class="font-mono text-foreground underline underline-offset-4 hover:text-primary">chatgpt.com/api/auth/session</a> để chép JSON phiên đăng nhập, hoặc thả tệp <span class="font-mono">session.json</span> vào đây.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              id="empty-paste-connect-btn"
              class="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover md:min-h-10"
            >
              ${iconSvg("clipboard-paste", "size-4 shrink-0")}
              <span>Dán từ Clipboard</span>
            </button>
            <button
              type="button"
              id="empty-open-modal-btn"
              class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover md:min-h-10"
            >
              Thêm thủ công
            </button>
          </div>
        </div>
      `;

      document.getElementById("empty-paste-connect-btn")?.addEventListener("click", (e) => {
        handleQuickClipboardImport(e.currentTarget);
      });
      document.getElementById("empty-open-modal-btn")?.addEventListener("click", (e) => {
        openAddTokenModal(e.currentTarget);
      });

      const quickBox = document.getElementById("empty-quick-connect");
      quickBox?.addEventListener("dragover", (e) => {
        e.preventDefault();
        quickBox.classList.add("bg-item-hover");
      });
      quickBox?.addEventListener("dragleave", () => {
        quickBox.classList.remove("bg-item-hover");
      });
      quickBox?.addEventListener("drop", (e) => {
        e.preventDefault();
        quickBox.classList.remove("bg-item-hover");
        const f = e.dataTransfer?.files?.[0];
        if (f) handleTokenFileObject(f);
      });
      return;
    }

    // Filter by status & search query
    const q = state.accountSearch.trim().toLowerCase();
    const filtered = state.accounts.filter((acc) => {
      const effStatus = getEffectiveAccountStatus(acc);
      if (state.accountFilterStatus === "normal" && effStatus !== "normal") return false;
      if (state.accountFilterStatus === "error" && effStatus !== "error" && effStatus !== "limited") return false;
      if (state.accountFilterStatus === "disabled" && effStatus !== "disabled") return false;
      if (q) {
        const hay = `${acc.email || ""} ${acc.type || ""} ${acc.access_token || ""} ${acc.user_id || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort expired accounts to bottom, newest first (api-keys.md)
    filtered.sort((a, b) => {
      if (Boolean(a.is_expired) !== Boolean(b.is_expired)) {
        return a.is_expired ? 1 : -1;
      }
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });

    // Filtered empty state with clear escape link (empty-state.md)
    if (filtered.length === 0) {
      const truncatedQ = q.length > 24 ? `${q.slice(0, 24)}…` : q;
      const hasStatusFilter = state.accountFilterStatus !== "all";
      const clearLabel = hasStatusFilter ? "Xoá lọc" : "Xoá tìm kiếm";
      const msg =
        q && !hasStatusFilter
          ? `Không có tài khoản nào khớp "${escapeHtml(truncatedQ)}". Thử từ khoá khác.`
          : !q && hasStatusFilter
            ? "Không có tài khoản nào ở trạng thái này."
            : `Không có tài khoản nào khớp bộ lọc hiện tại.`;

      bodyEl.innerHTML = `
        <p class="px-4 py-8 text-center text-sm text-muted">
          ${msg}
          <button type="button" id="clear-account-filters-btn" class="ml-1 inline cursor-pointer font-medium text-foreground underline-offset-4 outline-hidden hover:underline">
            ${clearLabel}
          </button>
        </p>
      `;
      document.getElementById("clear-account-filters-btn")?.addEventListener("click", () => {
        state.accountSearch = "";
        state.accountFilterStatus = "all";
        const searchInput = document.getElementById("token-search-input");
        if (searchInput) {
          searchInput.value = "";
          document.getElementById("token-search-clear")?.classList.add("hidden");
          searchInput.focus();
        }
        renderAccountsSection();
      });
      return;
    }

    // Render account rows (api-keys.md: no repetitive leading key icon, split subtitle on <sm so · never wraps at start)
    bodyEl.innerHTML = `
      <ul class="divide-y divide-border-strong">
        ${filtered
          .map((acc) => {
            const effStatus = getEffectiveAccountStatus(acc);
            const st = ACCOUNT_STATUS_MAP[effStatus] || ACCOUNT_STATUS_MAP.normal;
            const expiry = computeExpiryState(acc.expires_at, acc.is_expired);
            const lastUsed = formatListTime(acc.last_used_at);
            const lastUsedHtml = lastUsed
              ? `Dùng <time datetime="${lastUsed.iso}" title="${escapeHtml(lastUsed.full)}">${escapeHtml(lastUsed.short)}</time>`
              : "Chưa dùng lần nào";

            const expiryHtml = expiry.isExpired
              ? ' · <span class="font-medium text-red-600 dark:text-red-400">JWT hết hạn</span>'
              : ` · <span class="${expiry.tone === "warning" ? "text-amber-700 dark:text-orange-400 font-medium" : ""}">${escapeHtml(expiry.label)}</span>`;

            const planLabel = String(acc.type || "free").toUpperCase();
            const bestAccModel =
              acc.default_model_slug && acc.default_model_slug !== "auto" ? acc.default_model_slug : "gpt-6";
            const ariaName = acc.email || acc.id;
            const cleanErr = compactUpstreamErrorText(acc.last_refresh_error);
            const credentialKind = acc.has_refresh_token
              ? "Có Refresh Token"
              : acc.has_session_token
                ? "Session JSON"
                : "Chỉ Access Token";

            return `
              <li class="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:px-5">
                <div class="min-w-0 flex-1">
                  <div class="flex min-w-0 flex-wrap items-center gap-2">
                    ${renderAccountEmailHtml(acc.email, acc.user_id || `acc_${acc.id.slice(0, 8)}`)}
                    <span class="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400">${escapeHtml(planLabel)}</span>
                    <span class="shrink-0 rounded-md border border-border-strong bg-background px-2 py-0.5 font-mono text-xs text-foreground" title="Model mặc định cao nhất của tài khoản">${escapeHtml(bestAccModel)}</span>
                    <span class="shrink-0 ${st.badgeClass}">${st.label}</span>
                  </div>
                  <p class="mt-1 text-xs text-muted">
                    <span class="block sm:inline">
                      <span class="font-mono">${escapeHtml(acc.access_token)}</span> · ${credentialKind} · <span class="tabular-nums">${acc.success || 0} OK / ${acc.fail || 0} lỗi</span>
                    </span>
                    <span aria-hidden="true" class="hidden sm:inline"> · </span>
                    <span class="block sm:inline">${lastUsedHtml}${expiryHtml}</span>
                  </p>
                  ${
                    cleanErr
                      ? `<p class="mt-1 text-xs text-pretty text-red-600 dark:text-red-400">${escapeHtml(cleanErr)}</p>`
                      : ""
                  }
                </div>

                <button
                  type="button"
                  data-acc-menu-btn="${escapeHtml(acc.id)}"
                  aria-haspopup="menu"
                  aria-expanded="false"
                  aria-label="Thao tác cho ${escapeHtml(ariaName)}"
                  title="Thao tác"
                  class="inline-flex size-10 min-h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted outline-hidden transition-colors hover:bg-foreground/8 hover:text-foreground aria-expanded:bg-foreground/8 aria-expanded:text-foreground"
                >
                  ${iconSvg("more-horizontal", "size-4")}
                </button>
              </li>
            `;
          })
          .join("")}
      </ul>
    `;

    bodyEl.querySelectorAll("[data-acc-menu-btn]").forEach((btn) => {
      const id = btn.getAttribute("data-acc-menu-btn");
      const acc = state.accounts.find((a) => a.id === id);
      if (!acc) return;

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isDisabled = acc.status === "disabled";
        openActionMenu({
          triggerEl: btn,
          items: [
            {
              label: "Kiểm tra kết nối OpenAI",
              icon: "activity",
              onClick: () => handleTestSingleAccount(acc),
            },
            {
              label: acc.has_refresh_token ? "Làm mới token (OAuth)" : "Làm mới token (thiếu RT)",
              icon: "refresh-cw",
              disabled: !acc.has_refresh_token,
              onClick: () => handleRefreshSingleAccount(acc),
            },
            {
              label: isDisabled ? "Bật lại tài khoản" : "Tạm tắt xoay vòng",
              icon: "power",
              onClick: () => handleToggleAccountStatus(acc),
            },
            {
              label: "Xoá khỏi pool",
              icon: "trash-2",
              danger: true,
              onClick: () => openDeleteAccountConfirm(acc, `[data-acc-menu-btn="${acc.id}"]`),
            },
          ],
        });
      });
    });
  }

  async function handleTestSingleAccount(acc) {
    showToast({ title: "Đang kiểm tra kết nối...", detail: acc.email || acc.access_token });
    try {
      const res = await fetch("/api/accounts/test", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ id: acc.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error?.message || data?.error || `HTTP ${res.status}`);
      }
      const email = data?.user_info?.email || acc.email || "Kết nối hợp lệ";
      showToast({
        title: "Token hoạt động tốt",
        detail: `Upstream xác nhận: ${email}`,
      });
      await fetchAccountsAndSettings(false);
    } catch (err) {
      showToast({
        title: "Kiểm tra token thất bại",
        detail: err.message,
        tone: "error",
      });
    }
  }

  async function handleRefreshSingleAccount(acc) {
    try {
      const res = await fetch("/api/accounts/refresh", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ ids: [acc.id] }),
      });
      const data = await res.json();
      const first = data?.results?.[0];
      if (!res.ok || first?.status === "failed") {
        throw new Error(first?.error || data?.error?.message || `HTTP ${res.status}`);
      }
      showToast({ title: "Đã làm mới Access Token", detail: acc.email || acc.access_token });
      await fetchAccountsAndSettings(false);
    } catch (err) {
      showToast({ title: "Làm mới token thất bại", detail: err.message, tone: "error" });
    }
  }

  async function handleRefreshAllTokens() {
    try {
      const res = await fetch("/api/accounts/refresh", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ access_tokens: [] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      showToast({
        title: "Hoàn tất làm mới pool",
        detail: `Thành công: ${data.success ?? 0} · Thất bại: ${data.failed ?? 0}`,
      });
      await fetchAccountsAndSettings(false);
    } catch (err) {
      showToast({ title: "Không thể làm mới pool", detail: err.message, tone: "error" });
    }
  }

  async function handleToggleAccountStatus(acc) {
    const nextStatus = acc.status === "disabled" ? "normal" : "disabled";
    try {
      const res = await fetch(`/api/accounts/${encodeURIComponent(acc.id)}`, {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      showToast({
        title: nextStatus === "disabled" ? "Đã tạm tắt tài khoản" : "Đã bật lại tài khoản",
        detail: acc.email || acc.access_token,
      });
      await fetchAccountsAndSettings(false);
    } catch (err) {
      showToast({ title: "Không đổi được trạng thái", detail: err.message, tone: "error" });
    }
  }

  // ===== CHAT PLAYGROUND LOGIC (OpenAI Chat Completions, components/chat.md, real SSE streaming) =====
  function renderChatPoolBanner() {
    const banner = document.getElementById("chat-pool-banner");
    if (!banner) return;

    // Inline Step 1: Unlock Master API Key right on / without forcing navigation away
    if (state.authState === "needs_key" || state.authState === "unauthorized") {
      const isErr = state.authState === "unauthorized";
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <div class="space-y-3 rounded-2xl border border-border-strong bg-surface p-4">
          <div class="min-w-0">
            <p class="text-sm font-medium text-foreground">Bước 1: Mở khoá Proxy</p>
            <p class="mt-0.5 text-xs text-pretty ${isErr ? "text-red-600 dark:text-red-400" : "text-muted"}">
              ${
                isErr
                  ? `Khoá chưa khớp: ${escapeHtml(state.authErrorMsg)}`
                  : "Dán giá trị CHATGPT2API_AUTH_KEY trong tệp .env để kết nối ngay tại đây."
              }
            </p>
          </div>
          <div class="flex flex-col gap-2 sm:flex-row">
            <div class="relative min-w-0 flex-1">
              <label for="chat-inline-key-input" class="sr-only">Master API Key</label>
              <input
                id="chat-inline-key-input"
                type="password"
                value="${escapeHtml(state.authKey)}"
                placeholder="Nhập khoá quản trị"
                class="h-11 w-full rounded-xl border border-border-strong bg-surface pr-11 pl-3.5 font-mono text-base text-foreground outline-hidden transition-colors placeholder:font-sans placeholder:text-muted focus:border-focus focus:ring-2 focus:ring-focus md:h-10 md:text-sm dark:bg-white/4"
              />
              <button
                type="button"
                id="chat-inline-key-eye"
                aria-label="Hiện khoá"
                title="Hiện khoá"
                class="absolute inset-y-0 right-1 my-auto flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:text-foreground"
              >
                ${iconSvg("eye", "size-4")}
              </button>
            </div>
            <button
              type="button"
              id="chat-inline-key-submit"
              class="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover md:min-h-10"
            >
              Mở khoá
            </button>
          </div>
        </div>
      `;

      const inlineInput = banner.querySelector("#chat-inline-key-input");
      const inlineEye = banner.querySelector("#chat-inline-key-eye");
      const syncKey = () => {
        state.authKey = (inlineInput?.value || "").trim();
        localStorage.setItem("cgpt_auth_key", state.authKey);
        const mainInput = document.getElementById("admin-key-input");
        if (mainInput) mainInput.value = state.authKey;
      };
      inlineInput?.addEventListener("input", syncKey);
      inlineInput?.addEventListener("paste", () => {
        window.setTimeout(() => {
          syncKey();
          if (state.authKey) fetchAccountsAndSettings(true);
        }, 60);
      });
      inlineInput?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          syncKey();
          fetchAccountsAndSettings(true);
        }
      });
      inlineEye?.addEventListener("click", () => {
        const hidden = inlineInput.type === "password";
        inlineInput.type = hidden ? "text" : "password";
        const lbl = hidden ? "Ẩn khoá" : "Hiện khoá";
        inlineEye.setAttribute("aria-label", lbl);
        inlineEye.setAttribute("title", lbl);
        inlineEye.innerHTML = iconSvg(hidden ? "eye-off" : "eye", "size-4");
      });
      banner.querySelector("#chat-inline-key-submit")?.addEventListener("click", () => {
        syncKey();
        fetchAccountsAndSettings(true);
      });
      return;
    }

    // Inline Step 2: 1-click ChatGPT Session JSON connect right on / when pool has 0 active accounts
    const activeCount = state.accounts.filter((a) => getEffectiveAccountStatus(a) === "normal").length;
    if (state.accountsLoadedOnce && activeCount === 0) {
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <div class="flex flex-col gap-3 rounded-2xl border border-border-strong bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <p class="text-sm font-medium text-foreground">Chưa có tài khoản ChatGPT</p>
            <p class="mt-0.5 text-xs text-pretty text-muted">
              Chép JSON từ <a href="https://chatgpt.com/api/auth/session" target="_blank" rel="noopener noreferrer" class="font-mono text-foreground underline underline-offset-4">chatgpt.com/api/auth/session</a> rồi bấm Dán từ Clipboard.
            </p>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              id="chat-banner-paste-btn"
              class="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
            >
              ${iconSvg("clipboard-paste", "size-3.5")}
              Dán từ Clipboard
            </button>
            <button
              type="button"
              id="chat-banner-modal-btn"
              class="inline-flex h-9 min-h-9 cursor-pointer items-center rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover"
            >
              Thêm thủ công
            </button>
          </div>
        </div>
      `;
      banner.querySelector("#chat-banner-paste-btn")?.addEventListener("click", (e) => {
        handleQuickClipboardImport(e.currentTarget);
      });
      banner.querySelector("#chat-banner-modal-btn")?.addEventListener("click", (e) => {
        openAddTokenModal(e.currentTarget);
      });
      return;
    }

    banner.classList.add("hidden");
    banner.innerHTML = "";
  }

  function formatInlineMarkdown(rawLine) {
    const codeSnippets = [];
    let safe = escapeHtml(rawLine).replace(/`([^`\n]+)`/g, (_m, innerCode) => {
      const idx = codeSnippets.length;
      codeSnippets.push(
        `<code class="rounded-md border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-sm text-foreground">${innerCode}</code>`
      );
      return `\u0000CODE_${idx}\u0000`;
    });
    safe = safe.replace(/\*\*([^*\n]+)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');
    safe = safe.replace(/\u0000CODE_(\d+)\u0000/g, (_m, idx) => codeSnippets[Number(idx)] || "");
    return safe;
  }

  function renderFormattedAssistantText(text, isStreaming) {
    if (!text && isStreaming) {
      return '<span class="inline-block h-[1.1em] w-2 rounded-sm bg-foreground/30 align-text-bottom" aria-hidden="true"></span>';
    }

    // Split by fenced code blocks ```lang ... ```
    const parts = String(text || "").split(/(```[\s\S]*?```)/g);
    let html = "";

    parts.forEach((part, idx) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const inner = part.slice(3, -3);
        const firstNewline = inner.indexOf("\n");
        const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : "";
        const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;
        html += `
          <div class="my-3 overflow-hidden rounded-xl border border-border-strong bg-surface">
            <div class="flex items-center justify-between border-b border-border-strong px-3.5 py-1.5">
              <span class="font-mono text-xs text-muted">${escapeHtml(lang || "code")}</span>
              <button type="button" data-copy-code="${encodeURIComponent(code)}" class="inline-flex h-7 min-h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
                ${iconSvg("copy", "size-3.5")}
                Sao chép
              </button>
            </div>
            <pre class="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-foreground"><code>${escapeHtml(code)}</code></pre>
          </div>
        `;
      } else if (part.trim() || idx === parts.length - 1) {
        const blocks = part.split(/\n{2,}/);
        blocks.forEach((block, pIdx) => {
          const isTailBlock = isStreaming && idx === parts.length - 1 && pIdx === blocks.length - 1;
          if (!block && !isTailBlock) return;
          const cursor = isTailBlock
            ? '<span class="ml-0.5 inline-block h-[1.1em] w-2 rounded-sm bg-foreground/30 align-text-bottom" aria-hidden="true"></span>'
            : "";

          const lines = block.split("\n");
          const nonEmptyLines = lines.filter((l) => l.trim().length > 0);

          // Heading block (# / ## / ###)
          if (nonEmptyLines.length === 1 && /^#{1,3}\s+/.test(nonEmptyLines[0].trim())) {
            const headingText = nonEmptyLines[0].trim().replace(/^#{1,3}\s+/, "");
            html += `<h3 class="text-base font-semibold text-foreground [overflow-wrap:anywhere]">${formatInlineMarkdown(headingText)}${cursor}</h3>`;
            return;
          }

          // Unordered bullet list (- or *)
          if (nonEmptyLines.length > 0 && nonEmptyLines.every((l) => /^\s*[-*]\s+/.test(l))) {
            const itemsHtml = nonEmptyLines
              .map((l, lIdx) => {
                const body = l.replace(/^\s*[-*]\s+/, "");
                const itemCursor = lIdx === nonEmptyLines.length - 1 ? cursor : "";
                return `<li class="text-base/7 text-pretty text-foreground [overflow-wrap:anywhere]">${formatInlineMarkdown(body)}${itemCursor}</li>`;
              })
              .join("");
            html += `<ul class="list-disc space-y-1.5 pl-5">${itemsHtml}</ul>`;
            return;
          }

          // Ordered numbered list (1. 2. 3.)
          if (nonEmptyLines.length > 0 && nonEmptyLines.every((l) => /^\s*\d+\.\s+/.test(l))) {
            const itemsHtml = nonEmptyLines
              .map((l, lIdx) => {
                const body = l.replace(/^\s*\d+\.\s+/, "");
                const itemCursor = lIdx === nonEmptyLines.length - 1 ? cursor : "";
                return `<li class="text-base/7 text-pretty text-foreground [overflow-wrap:anywhere]">${formatInlineMarkdown(body)}${itemCursor}</li>`;
              })
              .join("");
            html += `<ol class="list-decimal space-y-1.5 pl-5">${itemsHtml}</ol>`;
            return;
          }

          const formattedLines = lines.map((l) => formatInlineMarkdown(l)).join("<br />");
          html += `<p class="text-base/7 text-pretty text-foreground [overflow-wrap:anywhere]">${formattedLines}${cursor}</p>`;
        });
      }
    });

    return html || '<span class="inline-block h-[1.1em] w-2 rounded-sm bg-foreground/30 align-text-bottom" aria-hidden="true"></span>';
  }

  function renderChatTurns() {
    const listEl = document.getElementById("chat-messages");
    const startersEl = document.getElementById("chat-starters");
    const submitBtn = document.getElementById("chat-submit-btn");
    const chatInput = document.getElementById("chat-input");
    if (!listEl || !startersEl) return;

    const isStreamingAny = Boolean(state.chat.abortController);
    startersEl.classList.toggle("hidden", state.chat.turns.length > 0);

    // Update send vs stop button (chat.md: exact same slot, Square icon while running, ArrowUp otherwise)
    if (submitBtn) {
      if (isStreamingAny) {
        submitBtn.disabled = false;
        submitBtn.setAttribute("aria-label", "Dừng trả lời");
        submitBtn.setAttribute("title", "Dừng trả lời");
        submitBtn.innerHTML = iconSvg("square", "size-3.5");
      } else {
        const hasText = Boolean(chatInput?.value.trim());
        submitBtn.disabled = !hasText;
        submitBtn.setAttribute("aria-label", "Gửi");
        submitBtn.setAttribute("title", "Gửi");
        submitBtn.innerHTML = iconSvg("arrow-up", "size-4");
      }
    }

    listEl.innerHTML = state.chat.turns
      .map((turn, idx) => {
        const isLast = idx === state.chat.turns.length - 1;
        const isRunning = turn.status === "streaming";
        const isError = turn.status === "error";
        const isStopped = turn.status === "stopped";

        // Collapsible protocol trace row (chat.md: grid-rows 0fr <-> 1fr, lighter than answer)
        const traceSummary = isRunning
          ? `Đang gọi ${turn.meta.endpoint} · ${turn.meta.model}`
          : `${turn.meta.endpoint} · ${turn.meta.model}${turn.meta.durationMs ? ` · ${turn.meta.durationMs} ms` : ""}`;

        const traceHtml = `
          <div>
            <button
              type="button"
              data-toggle-trace="${turn.id}"
              aria-expanded="${turn.traceOpen ? "true" : "false"}"
              class="flex h-8 min-h-8 cursor-pointer items-center gap-2 rounded-lg text-sm text-muted outline-hidden transition-colors hover:text-foreground"
            >
              ${
                isRunning && !turn.traceOpen
                  ? iconSvg("loader-circle", "size-4 shrink-0 animate-spin motion-reduce:animate-none")
                  : iconSvg(
                      "chevron-right",
                      `size-4 shrink-0 transition-transform duration-200 ${turn.traceOpen ? "rotate-90" : ""}`
                    )
              }
              <span class="truncate font-mono text-xs">${escapeHtml(traceSummary)}</span>
            </button>
            <div
              ${turn.traceOpen ? "" : "inert"}
              class="grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                turn.traceOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }"
            >
              <div class="min-h-0 overflow-hidden">
                <div class="mt-2 ml-[7px] space-y-2 border-l border-border-strong pl-4 text-xs text-muted">
                  <p>HTTP Status: <span class="font-mono text-foreground">${escapeHtml(turn.meta.httpStatus || "pending")}</span> · Chế độ: <span class="font-mono text-foreground">${turn.meta.stream ? "SSE stream" : "JSON"}</span></p>
                  ${
                    turn.rawWire
                      ? `<pre class="max-h-44 overflow-auto rounded-xl border border-border-strong bg-background p-3 font-mono text-xs text-foreground">${escapeHtml(turn.rawWire.slice(0, 4000))}</pre>`
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
        `;

        let assistantBlock = "";
        if (isError) {
          // Two-tier left-aligned error block (chat.md line 78)
          assistantBlock = `
            <div class="max-w-[55ch] space-y-3">
              ${traceHtml}
              <div role="alert" class="space-y-2">
                <div>
                  <p class="text-sm font-medium text-red-600 dark:text-red-400">Upstream chưa trả lời được</p>
                  <p class="mt-1 font-mono text-xs text-muted break-words">${escapeHtml(turn.errorText || "Lỗi kết nối")}</p>
                </div>
                <button type="button" data-retry-turn="${turn.id}" class="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-sm font-medium text-foreground outline-hidden transition-colors hover:bg-button-hover">
                  ${iconSvg("rotate-cw", "size-4")}
                  Thử lại
                </button>
              </div>
            </div>
          `;
        } else {
          const actionsVisibility = isLast
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100";

          assistantBlock = `
            <div class="group max-w-[55ch] space-y-3">
              ${traceHtml}
              <div class="space-y-3">
                ${renderFormattedAssistantText(turn.assistantText, isRunning)}
              </div>
              ${
                !isRunning
                  ? `
                <!-- -ml-2 bù px-2 của nút ghost để icon đầu thẳng cột mép trái câu trả lời (chat.md, N11 bước 4) -->
                <div class="-ml-2 flex items-center gap-1 transition-opacity ${actionsVisibility}">
                  <button type="button" data-copy-turn="${turn.id}" aria-label="Sao chép câu trả lời" title="Sao chép" class="inline-flex size-8 min-h-8 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
                    ${iconSvg("copy", "size-4")}
                  </button>
                  <button type="button" data-retry-turn="${turn.id}" aria-label="Tạo lại câu trả lời" title="Tạo lại" class="inline-flex size-8 min-h-8 cursor-pointer items-center justify-center rounded-lg text-muted outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground">
                    ${iconSvg("rotate-cw", "size-4")}
                  </button>
                  ${isStopped ? '<span class="ml-1 text-xs text-muted">Đã dừng giữa chừng</span>' : ""}
                </div>
              `
                  : ""
              }
            </div>
          `;
        }

        // User bubble uses bg-surface on Clean bg-background canvas (chat.md line 58)
        return `
          <li class="space-y-6">
            <p class="ml-auto w-fit max-w-[85%] rounded-3xl border border-border-strong bg-surface px-4 py-2.5 text-base whitespace-pre-wrap text-foreground [overflow-wrap:anywhere] sm:max-w-[80%]">${escapeHtml(turn.userText)}</p>
            ${assistantBlock}
          </li>
        `;
      })
      .join("");

    // Wire turn actions
    listEl.querySelectorAll("[data-toggle-trace]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-trace");
        const t = state.chat.turns.find((x) => x.id === id);
        if (t) {
          t.traceOpen = !t.traceOpen;
          renderChatTurns();
        }
      });
    });

    listEl.querySelectorAll("[data-copy-turn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-copy-turn");
        const t = state.chat.turns.find((x) => x.id === id);
        if (t) copyText(t.assistantText, "Đã sao chép câu trả lời");
      });
    });

    listEl.querySelectorAll("[data-retry-turn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-retry-turn");
        const idx = state.chat.turns.findIndex((x) => x.id === id);
        if (idx >= 0 && !state.chat.abortController) {
          const promptText = state.chat.turns[idx].userText;
          state.chat.turns = state.chat.turns.slice(0, idx);
          sendChatTurn(promptText);
        }
      });
    });

    listEl.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = decodeURIComponent(btn.getAttribute("data-copy-code") || "");
        copyText(raw, "Đã sao chép đoạn mã");
      });
    });
  }

  function buildConversationMessages(upToTurns, latestUserText) {
    const msgs = [];
    for (const t of upToTurns) {
      if (t.status === "done" || t.status === "stopped") {
        msgs.push({ role: "user", content: t.userText });
        if (t.assistantText) {
          msgs.push({ role: "assistant", content: t.assistantText });
        }
      }
    }
    msgs.push({ role: "user", content: latestUserText });
    return msgs;
  }

  function buildChatRequestSpec(messages) {
    const endpoint = "/v1/chat/completions";
    const sys = state.chat.systemPrompt.trim();
    const openAiMessages = sys ? [{ role: "system", content: sys }, ...messages] : messages;
    return {
      endpoint,
      payload: {
        model: state.chat.model,
        stream: state.chat.stream,
        messages: openAiMessages,
      },
    };
  }

  function buildChatCurlPreview() {
    const sampleMsgs =
      state.chat.turns.length > 0
        ? state.chat.turns.map((t) => ({ role: "user", content: t.userText })).slice(-1)
        : [{ role: "user", content: "Xin chào!" }];
    const { endpoint, payload } = buildChatRequestSpec(sampleMsgs);
    const origin = window.location.origin;
    const key = (state.authKey || "").trim() || "<CHATGPT2API_AUTH_KEY>";
    const flagN = payload.stream ? "-N " : "";
    return `curl ${flagN}-X POST "${origin}${endpoint}" \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer ${key}" \\\n  -d '${JSON.stringify(payload, null, 2)}'`;
  }

  async function sendChatTurn(userText) {
    const clean = String(userText || "").trim();
    if (!clean || state.chat.abortController) return;

    const historyMessages = buildConversationMessages(state.chat.turns, clean);
    const { endpoint, payload } = buildChatRequestSpec(historyMessages);
    const abortController = new AbortController();
    state.chat.abortController = abortController;

    const turn = {
      id: `turn_${Date.now()}`,
      userText: clean,
      status: "streaming",
      assistantText: "",
      errorText: "",
      rawWire: "",
      traceOpen: false,
      meta: {
        endpoint,
        model: state.chat.model,
        stream: state.chat.stream,
        httpStatus: "",
        durationMs: 0,
      },
    };

    state.chat.turns.push(turn);
    renderChatTurns();
    scrollChatToBottom(true);

    const startedAt = performance.now();

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
        signal: abortController.signal,
      });

      turn.meta.httpStatus = `${res.status} ${res.statusText || ""}`.trim();

      if (!res.ok) {
        const rawErr = await res.text();
        turn.rawWire = rawErr;
        let errMessage = rawErr;
        try {
          const parsedErr = JSON.parse(rawErr);
          errMessage = parsedErr?.error?.message || rawErr;
        } catch (_e) {}
        turn.status = "error";
        turn.errorText = `HTTP ${res.status}: ${errMessage}`;
        turn.meta.durationMs = Math.round(performance.now() - startedAt);
        return;
      }

      if (!payload.stream) {
        const rawText = await res.text();
        turn.rawWire = rawText;
        const json = JSON.parse(rawText);
        turn.assistantText = json?.choices?.[0]?.message?.content || "";
        turn.status = "done";
        turn.meta.durationMs = Math.round(performance.now() - startedAt);
        return;
      }

      // Real SSE Stream Reader
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunkStr = decoder.decode(value, { stream: true });
        turn.rawWire += chunkStr;
        buffer += chunkStr;

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const dataStr = line.slice(5).trim();
          if (!dataStr || dataStr === "[DONE]") continue;

          let evt;
          try {
            evt = JSON.parse(dataStr);
          } catch (_e) {
            continue;
          }

          // Upstream error event inside SSE stream
          if (evt?.error || evt?.type === "error") {
            const msg = evt?.error?.message || JSON.stringify(evt.error || evt);
            throw new Error(msg);
          }

          // OpenAI chat.completion.chunk
          if (evt?.choices?.[0]?.delta?.content) {
            turn.assistantText += evt.choices[0].delta.content;
          }
        }

        turn.meta.durationMs = Math.round(performance.now() - startedAt);
        renderChatTurns();
        scrollChatIfNearBottom();
      }

      turn.status = "done";
      turn.meta.durationMs = Math.round(performance.now() - startedAt);
    } catch (err) {
      turn.meta.durationMs = Math.round(performance.now() - startedAt);
      if (err.name === "AbortError") {
        turn.status = "stopped";
      } else {
        turn.status = "error";
        turn.errorText = err.message || "Lỗi không xác định từ upstream";
      }
    } finally {
      state.chat.abortController = null;
      renderChatTurns();
      fetchAccountsAndSettings(false);
    }
  }

  function scrollChatToBottom(smooth) {
    const listEl = document.getElementById("chat-messages");
    if (!listEl) return;
    listEl.scrollTo({ top: listEl.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }

  function scrollChatIfNearBottom() {
    const listEl = document.getElementById("chat-messages");
    if (!listEl) return;
    const distance = listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight;
    if (distance < 120) {
      listEl.scrollTop = listEl.scrollHeight;
    }
  }

  // ===== API LAB LOGIC (two-panel.md, 100% verbatim raw wire passthrough) =====
  function applyLabPreset(presetId) {
    const preset = LAB_PRESETS.find((p) => p.id === presetId) || LAB_PRESETS[0];
    state.lab.presetId = preset.id;
    state.lab.method = preset.method;
    state.lab.path = preset.path;
    state.lab.supportsStream = preset.supportsStream;
    state.lab.stream = preset.supportsStream ? Boolean(preset.body?.stream) : false;

    document.getElementById("lab-preset-text").textContent = preset.label;
    document.getElementById("lab-method-text").textContent = preset.method;
    document.getElementById("lab-path-input").value = preset.path;
    const reqSum = document.getElementById("lab-req-summary");
    if (reqSum) reqSum.textContent = `${preset.method} ${preset.path}`;

    const streamRow = document.getElementById("lab-stream-row");
    const streamSwitch = document.getElementById("lab-stream-switch");
    const bodyGroup = document.getElementById("lab-body-group");
    const bodyInput = document.getElementById("lab-body-input");
    document.getElementById("lab-body-error").textContent = "";

    streamRow.classList.toggle("hidden", !preset.supportsStream);
    streamRow.classList.toggle("flex", preset.supportsStream);
    streamSwitch.setAttribute("aria-checked", state.lab.stream ? "true" : "false");

    const hasBody = preset.method !== "GET" && preset.method !== "HEAD";
    bodyGroup.classList.toggle("hidden", !hasBody);
    bodyInput.value = preset.body ? JSON.stringify(preset.body, null, 2) : "";
  }

  function setLabMobileTab(tab) {
    state.lab.mobileTab = tab;
    if (tab === "res") {
      state.lab.hasUnreadRes = false;
      document.getElementById("lab-res-unread-dot")?.classList.add("hidden");
    }

    const reqBtn = document.getElementById("lab-tab-req");
    const resBtn = document.getElementById("lab-tab-res");
    const reqPanel = document.getElementById("lab-panel-req");
    const resPanel = document.getElementById("lab-panel-res");

    const isReq = tab === "req";
    reqBtn.setAttribute("aria-selected", isReq ? "true" : "false");
    resBtn.setAttribute("aria-selected", !isReq ? "true" : "false");

    reqBtn.className = isReq
      ? "relative box-content h-10 cursor-pointer px-3 pb-px text-sm font-medium text-foreground outline-hidden after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground"
      : "relative box-content h-10 cursor-pointer px-3 pb-px text-sm font-medium text-foreground/70 outline-hidden hover:text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent";

    resBtn.className = !isReq
      ? "relative box-content inline-flex h-10 cursor-pointer items-center gap-1.5 px-3 pb-px text-sm font-medium text-foreground outline-hidden after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground"
      : "relative box-content inline-flex h-10 cursor-pointer items-center gap-1.5 px-3 pb-px text-sm font-medium text-foreground/70 outline-hidden hover:text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent";

    if (isReq) {
      reqPanel.classList.remove("hidden");
      reqPanel.classList.add("flex");
      resPanel.classList.add("hidden");
      resPanel.classList.remove("flex");
    } else {
      reqPanel.classList.add("hidden");
      reqPanel.classList.remove("flex");
      reqPanel.classList.add("lg:flex");
      resPanel.classList.remove("hidden");
      resPanel.classList.add("flex");
    }
  }

  function buildLabCurlPreview() {
    const method = state.lab.method;
    const path = document.getElementById("lab-path-input")?.value.trim() || "/";
    const origin = window.location.origin;
    const key = (state.authKey || "").trim() || "<CHATGPT2API_AUTH_KEY>";
    const bodyRaw = document.getElementById("lab-body-input")?.value.trim() || "";
    const flagN = state.lab.supportsStream && state.lab.stream ? "-N " : "";
    let cmd = `curl ${flagN}-X ${method} "${origin}${path.startsWith("/") ? path : `/${path}`}" \\\n  -H "Authorization: Bearer ${key}"`;
    if (method !== "GET" && method !== "HEAD" && bodyRaw) {
      cmd += ` \\\n  -H "Content-Type: application/json" \\\n  -d '${bodyRaw}'`;
    }
    return cmd;
  }

  function renderLabResponsePanel() {
    const metaEl = document.getElementById("lab-res-meta");
    const emptyEl = document.getElementById("lab-res-empty");
    const outEl = document.getElementById("lab-res-output");
    const actionsEl = document.getElementById("lab-res-actions");
    const sendBtn = document.getElementById("lab-send-btn");

    // Update Send vs Danger Stop button (two-panel.md + locked-rules.md #1 & #2)
    if (sendBtn) {
      if (state.lab.running) {
        sendBtn.className =
          "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-500/10 px-5 py-2 text-sm font-medium text-rose-700 outline-hidden transition-colors hover:bg-rose-500/15 md:min-h-10 dark:text-rose-400";
        sendBtn.textContent = "Dừng request";
      } else {
        sendBtn.className =
          "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground outline-hidden transition-colors hover:bg-primary-hover md:min-h-10";
        sendBtn.textContent = "Gửi request";
      }
    }

    if (state.lab.statusCode === null && !state.lab.running && !state.lab.rawResponse) {
      emptyEl.classList.remove("hidden");
      outEl.classList.add("hidden");
      actionsEl?.classList.add("hidden");
      actionsEl?.classList.remove("flex");
      metaEl.innerHTML = '<span class="text-xs font-medium text-muted">Phản hồi nguyên bản</span>';
      return;
    }

    emptyEl.classList.add("hidden");
    outEl.classList.remove("hidden");
    if (state.lab.rawResponse) {
      actionsEl?.classList.remove("hidden");
      actionsEl?.classList.add("flex");
    } else {
      actionsEl?.classList.add("hidden");
      actionsEl?.classList.remove("flex");
    }

    let badgeHtml = "";
    if (state.lab.statusCode !== null) {
      const ok = state.lab.statusCode >= 200 && state.lab.statusCode < 300;
      const cls = ok
        ? "rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
        : "rounded-full bg-red-50 px-2.5 py-0.5 font-mono text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400";
      badgeHtml = `<span class="${cls}">${state.lab.statusCode} ${escapeHtml(state.lab.statusText)}</span>`;
    } else if (state.lab.running) {
      badgeHtml =
        '<span class="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-500/15 dark:text-zinc-400">Đang kết nối...</span>';
    }

    const durHtml =
      state.lab.durationMs !== null
        ? `<span class="text-xs tabular-nums text-muted">${state.lab.durationMs} ms</span>`
        : "";
    const bytesHtml =
      state.lab.byteCount > 0
        ? `<span class="text-xs tabular-nums text-muted">· ${state.lab.byteCount.toLocaleString("vi-VN")} B</span>`
        : "";

    metaEl.innerHTML = `${badgeHtml}${durHtml}${bytesHtml}`;

    if (state.lab.resMode === "pretty") {
      try {
        const parsed = JSON.parse(state.lab.rawResponse);
        outEl.textContent = JSON.stringify(parsed, null, 2);
      } catch (_e) {
        outEl.textContent = state.lab.rawResponse;
      }
    } else {
      outEl.textContent = state.lab.rawResponse;
    }
  }

  async function executeLabRequest() {
    if (state.lab.running && state.lab.abortController) {
      state.lab.abortController.abort();
      return;
    }

    const method = state.lab.method;
    const rawPath = document.getElementById("lab-path-input").value.trim() || "/";
    const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    const bodyEl = document.getElementById("lab-body-input");
    const errEl = document.getElementById("lab-body-error");
    errEl.textContent = "";

    let bodyToSend = undefined;
    if (method !== "GET" && method !== "HEAD") {
      const rawJson = bodyEl.value.trim();
      if (rawJson) {
        try {
          JSON.parse(rawJson);
          bodyToSend = rawJson;
        } catch (parseErr) {
          errEl.textContent = `JSON không hợp lệ: ${parseErr.message}`;
          bodyEl.focus();
          return;
        }
      }
    }

    const abortController = new AbortController();
    state.lab.abortController = abortController;
    state.lab.running = true;
    state.lab.rawResponse = "";
    state.lab.statusCode = null;
    state.lab.statusText = "";
    state.lab.durationMs = null;
    state.lab.byteCount = 0;
    renderLabResponsePanel();

    const startedAt = performance.now();

    try {
      const res = await fetch(path, {
        method,
        headers: getAuthHeaders(Boolean(bodyToSend)),
        body: bodyToSend,
        signal: abortController.signal,
      });

      state.lab.statusCode = res.status;
      state.lab.statusText = res.statusText || (res.ok ? "OK" : "Error");

      const contentType = res.headers.get("content-type") || "";
      const isEventStream = contentType.includes("text/event-stream");

      if (isEventStream && res.body) {
        state.lab.resMode = "raw";
        syncLabViewModeButtons();
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          state.lab.byteCount += value.byteLength;
          state.lab.rawResponse += decoder.decode(value, { stream: true });
          state.lab.durationMs = Math.round(performance.now() - startedAt);
          renderLabResponsePanel();
        }
      } else {
        const text = await res.text();
        state.lab.rawResponse = text;
        state.lab.byteCount = new TextEncoder().encode(text).byteLength;
        state.lab.durationMs = Math.round(performance.now() - startedAt);
      }

      if (window.innerWidth < 1024 && state.lab.mobileTab === "req") {
        state.lab.hasUnreadRes = true;
        document.getElementById("lab-res-unread-dot")?.classList.remove("hidden");
      }
    } catch (err) {
      state.lab.durationMs = Math.round(performance.now() - startedAt);
      if (err.name !== "AbortError") {
        state.lab.statusCode = 0;
        state.lab.statusText = "Network Error";
        state.lab.rawResponse = err.message;
      }
    } finally {
      state.lab.running = false;
      state.lab.abortController = null;
      renderLabResponsePanel();
    }
  }

  function syncLabViewModeButtons() {
    document.querySelectorAll("[data-res-mode]").forEach((btn) => {
      const sel = btn.getAttribute("data-res-mode") === state.lab.resMode;
      btn.setAttribute("aria-checked", sel ? "true" : "false");
      btn.className = sel
        ? "h-7 cursor-pointer rounded-lg bg-surface px-2.5 text-xs font-medium text-foreground shadow-(--shadow-segment-thumb) outline-hidden transition-[color,background-color,box-shadow] duration-150"
        : "h-7 cursor-pointer rounded-lg px-2.5 text-xs font-medium text-foreground/70 outline-hidden transition-[color,background-color,box-shadow] duration-150 hover:text-foreground";
    });
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast({ title: successMsg });
    } catch (_e) {
      showToast({ title: "Không thể truy cập clipboard", tone: "error" });
    }
  }

  // ===== INITIALIZATION & EVENT WIRING =====
  function init() {
    hydrateStaticIcons(document);
    initScrollbarAutohide();
    applyTheme(state.theme);

    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (state.theme === "system") applyTheme("system");
    });

    // SPA navigation links
    document.querySelectorAll("[data-nav-link]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(link.getAttribute("data-nav-link"));
      });
    });

    window.addEventListener("popstate", () => {
      state.route = normalizeRoute(window.location.pathname);
      renderShellState();
    });

    // Desktop sidebar collapse toggle
    document.getElementById("desktop-collapse-btn")?.addEventListener("click", () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem("cgpt_sidebar_collapsed", state.sidebarCollapsed ? "1" : "0");
      renderShellState();
      persistServerSettings({ sidebar_collapsed: state.sidebarCollapsed }, true);
    });

    // Mobile hamburger drawer
    document.getElementById("mobile-menu-btn")?.addEventListener("click", openMobileDrawer);

    // Sidebar footer server button jumps to Token Pool / Connection config
    document.getElementById("sidebar-server-btn")?.addEventListener("click", () => {
      navigateTo("/tokens");
      document.getElementById("admin-key-input")?.focus();
    });

    // Theme segmented radio buttons
    document.querySelectorAll("[data-theme-opt]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-theme-opt"), true));
    });

    // Master API Key input & Eye toggle (I27)
    const adminKeyInput = document.getElementById("admin-key-input");
    const toggleKeyBtn = document.getElementById("toggle-admin-key-btn");
    const handleUnlockOrSaveKey = async () => {
      const typedKey = (adminKeyInput?.value || "").trim();
      if (state.authState === "ok") {
        const updated = await persistServerSettings({ auth_key: typedKey }, false);
        if (updated) {
          state.authKey = typedKey;
          localStorage.setItem("cgpt_auth_key", typedKey);
          updateAuthStatusLine(false);
          renderConfigControlsUI();
        }
        return;
      }
      state.authKey = typedKey;
      localStorage.setItem("cgpt_auth_key", state.authKey);
      fetchAccountsAndSettings(true);
    };

    if (adminKeyInput) {
      adminKeyInput.value = state.authKey;
      const syncAdminKeyWhenLocked = () => {
        if (state.authState !== "ok") {
          state.authKey = adminKeyInput.value.trim();
          localStorage.setItem("cgpt_auth_key", state.authKey);
        }
      };
      adminKeyInput.addEventListener("input", syncAdminKeyWhenLocked);
      adminKeyInput.addEventListener("change", syncAdminKeyWhenLocked);
      adminKeyInput.addEventListener("paste", () => {
        window.setTimeout(() => {
          if (state.authState !== "ok") {
            syncAdminKeyWhenLocked();
            if (state.authKey) fetchAccountsAndSettings(true);
          }
        }, 60);
      });
      adminKeyInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleUnlockOrSaveKey();
        }
      });
    }
    toggleKeyBtn?.addEventListener("click", () => {
      const isHidden = adminKeyInput.type === "password";
      adminKeyInput.type = isHidden ? "text" : "password";
      const nextLabel = isHidden ? "Ẩn khoá" : "Hiện khoá";
      toggleKeyBtn.setAttribute("aria-label", nextLabel);
      toggleKeyBtn.setAttribute("title", nextLabel);
      toggleKeyBtn.innerHTML = iconSvg(isHidden ? "eye-off" : "eye", "size-4");
    });

    document.getElementById("verify-auth-btn")?.addEventListener("click", handleUnlockOrSaveKey);

    // Persisted Default Model policy selector (data/config.json)
    document.getElementById("config-default-model-btn")?.addEventListener("click", (e) => {
      const modelCandidates = Array.from(new Set(state.models.filter((m) => m !== "auto")));
      const options = [
        { value: "auto", label: `Tự động cao nhất theo acc (${state.bestPoolModel || "gpt-6"})` },
        ...modelCandidates.map((m) => ({ value: m, label: m })),
      ];
      openListboxPopover({
        triggerEl: e.currentTarget,
        minWidth: 280,
        selectedValue: state.defaultModelPolicy || "auto",
        options,
        onSelect: async (val) => {
          state.defaultModelPolicy = val;
          if (val === "auto") {
            state.chatModelManual = false;
            localStorage.removeItem("cgpt_chat_model_manual");
            state.chat.model = state.bestPoolModel || "gpt-6";
          } else {
            state.chatModelManual = true;
            state.chat.model = val;
            localStorage.setItem("cgpt_chat_model_manual", "1");
          }
          localStorage.setItem("cgpt_chat_model", state.chat.model);
          renderConfigControlsUI();
          renderHeaderActions();
          renderTokensKpiStrip();
          await persistServerSettings({ default_model: val }, false);
        },
      });
    });

    // Persisted Upstream Proxy input (data/config.json)
    const saveProxyFn = async () => {
      const val = (document.getElementById("config-proxy-input")?.value || "").trim();
      await persistServerSettings({ proxy_url: val }, false);
      updateAuthStatusLine(false);
    };
    document.getElementById("save-proxy-btn")?.addEventListener("click", saveProxyFn);
    document.getElementById("config-proxy-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveProxyFn();
      }
    });

    // Mobile status dropdown (<sm, locked-rules.md #7)
    document.getElementById("mobile-status-filter-btn")?.addEventListener("click", (e) => {
      const counts = getAccountCounts();
      openListboxPopover({
        triggerEl: e.currentTarget,
        minWidth: 220,
        selectedValue: state.accountFilterStatus,
        options: [
          { value: "all", label: "Tất cả", count: counts.all },
          { value: "normal", label: "Hoạt động", count: counts.normal },
          { value: "error", label: "Lỗi", count: counts.error },
          { value: "disabled", label: "Đã tắt", count: counts.disabled },
        ],
        onSelect: (val) => {
          state.accountFilterStatus = val;
          renderAccountsSection();
        },
      });
    });

    // Account Search input & custom clear button (input.md)
    const searchInput = document.getElementById("token-search-input");
    const searchClear = document.getElementById("token-search-clear");
    searchInput?.addEventListener("input", () => {
      state.accountSearch = searchInput.value;
      searchClear?.classList.toggle("hidden", !searchInput.value);
      searchClear?.classList.toggle("inline-flex", Boolean(searchInput.value));
      renderAccountsSection();
    });
    searchClear?.addEventListener("click", () => {
      searchInput.value = "";
      state.accountSearch = "";
      searchClear.classList.add("hidden");
      searchClear.classList.remove("inline-flex");
      renderAccountsSection();
      searchInput.focus();
    });

    // Chat Playground composer auto-resize & Enter/Shift+Enter (chat.md)
    const chatInput = document.getElementById("chat-input");
    const chatForm = document.getElementById("chat-form");
    const chatMessages = document.getElementById("chat-messages");
    const scrollDownWrap = document.getElementById("chat-scroll-down-wrap");

    const syncComposerHeight = () => {
      if (!chatInput) return;
      chatInput.style.height = "auto";
      chatInput.style.height = `${Math.min(chatInput.scrollHeight, 240)}px`;
      if (!state.chat.abortController) {
        const submitBtn = document.getElementById("chat-submit-btn");
        if (submitBtn) submitBtn.disabled = !chatInput.value.trim();
      }
    };

    chatInput?.addEventListener("input", syncComposerHeight);
    chatInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (state.chat.abortController) return;
        const val = chatInput.value.trim();
        if (val) {
          chatInput.value = "";
          syncComposerHeight();
          sendChatTurn(val);
        }
      }
    });

    chatForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.chat.abortController) {
        state.chat.abortController.abort();
        return;
      }
      const val = chatInput.value.trim();
      if (val) {
        chatInput.value = "";
        syncComposerHeight();
        sendChatTurn(val);
      }
    });

    document.querySelectorAll("[data-starter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prompt = btn.getAttribute("data-starter");
        if (prompt) sendChatTurn(prompt);
      });
    });

    chatMessages?.addEventListener("scroll", () => {
      const dist = chatMessages.scrollHeight - chatMessages.scrollTop - chatMessages.clientHeight;
      const showBtn = dist > 160 && state.chat.turns.length > 0;
      scrollDownWrap?.classList.toggle("hidden", !showBtn);
      scrollDownWrap?.classList.toggle("flex", showBtn);
    });
    document.getElementById("chat-scroll-down-btn")?.addEventListener("click", () => scrollChatToBottom(true));

    // API Lab Controls
    applyLabPreset(state.lab.presetId);

    document.getElementById("lab-preset-btn")?.addEventListener("click", (e) => {
      openListboxPopover({
        triggerEl: e.currentTarget,
        selectedValue: state.lab.presetId,
        options: LAB_PRESETS.map((p) => ({ value: p.id, label: p.label })),
        onSelect: (val) => applyLabPreset(val),
      });
    });

    document.getElementById("lab-method-btn")?.addEventListener("click", (e) => {
      openListboxPopover({
        triggerEl: e.currentTarget,
        selectedValue: state.lab.method,
        options: ["GET", "POST", "PATCH", "DELETE"].map((m) => ({ value: m, label: m })),
        onSelect: (m) => {
          state.lab.method = m;
          document.getElementById("lab-method-text").textContent = m;
          const hasBody = m !== "GET" && m !== "HEAD";
          document.getElementById("lab-body-group").classList.toggle("hidden", !hasBody);
          const reqSum = document.getElementById("lab-req-summary");
          const curPath = document.getElementById("lab-path-input")?.value.trim() || "/";
          if (reqSum) reqSum.textContent = `${m} ${curPath}`;
        },
      });
    });

    document.getElementById("lab-path-input")?.addEventListener("input", (e) => {
      const reqSum = document.getElementById("lab-req-summary");
      if (reqSum) reqSum.textContent = `${state.lab.method} ${e.target.value.trim() || "/"}`;
    });

    document.getElementById("lab-stream-switch")?.addEventListener("click", (e) => {
      state.lab.stream = !state.lab.stream;
      e.currentTarget.setAttribute("aria-checked", state.lab.stream ? "true" : "false");
      const bodyEl = document.getElementById("lab-body-input");
      try {
        const parsed = JSON.parse(bodyEl.value);
        if (typeof parsed === "object" && parsed !== null) {
          parsed.stream = state.lab.stream;
          bodyEl.value = JSON.stringify(parsed, null, 2);
        }
      } catch (_e) {}
    });

    document.getElementById("lab-format-json-btn")?.addEventListener("click", () => {
      const bodyEl = document.getElementById("lab-body-input");
      const errEl = document.getElementById("lab-body-error");
      try {
        const parsed = JSON.parse(bodyEl.value);
        bodyEl.value = JSON.stringify(parsed, null, 2);
        errEl.textContent = "";
      } catch (err) {
        errEl.textContent = `JSON không hợp lệ: ${err.message}`;
      }
    });

    document.getElementById("lab-reset-btn")?.addEventListener("click", () => applyLabPreset(state.lab.presetId));
    document.getElementById("lab-send-btn")?.addEventListener("click", executeLabRequest);
    document.getElementById("lab-tab-req")?.addEventListener("click", () => setLabMobileTab("req"));
    document.getElementById("lab-tab-res")?.addEventListener("click", () => setLabMobileTab("res"));

    document.querySelectorAll("[data-res-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lab.resMode = btn.getAttribute("data-res-mode");
        syncLabViewModeButtons();
        renderLabResponsePanel();
      });
    });

    document.getElementById("lab-copy-res-btn")?.addEventListener("click", () => {
      if (state.lab.rawResponse) copyText(state.lab.rawResponse, "Đã sao chép dữ liệu phản hồi");
    });

    renderShellState();
    renderChatTurns();
    renderLabResponsePanel();
    fetchAccountsAndSettings(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
