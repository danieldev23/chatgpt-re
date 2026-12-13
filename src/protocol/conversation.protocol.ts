import { randomUUID } from "node:crypto";
import { OpenAIBackendAPI, type ConversationMessage } from "../services/openai-backend.service.js";

function sanitizeOutputText(text: string): string {
  let cleaned = text;
  // ChatGPT web sometimes returns rich annotation markers with private-use characters \ue200...\ue201
  cleaned = cleaned.replace(/\ue200([^\ue201]*)\ue201/g, (_match, p1) => {
    const parts = p1.split("\ue202").map((s: string) => s.trim());
    const kind = parts[0]?.toLowerCase() || "";
    const data = parts.slice(1);
    if (kind === "url") {
      const label = data[0] || "";
      const url = data[1] || "";
      if (label && (url.startsWith("http://") || url.startsWith("https://"))) {
        return `${label} (${url})`;
      }
      return label || url;
    }
    return data.find((d: string) => d.length > 0) || "";
  });
  cleaned = cleaned.replace(/\ue200[^\ue201]*$/g, "");
  return cleaned;
}

function extractMessageText(message: Record<string, unknown>): string {
  const content = message.content as Record<string, unknown> | undefined;
  if (!content) return "";
  const parts = content.parts;
  if (Array.isArray(parts) && parts.length > 0) {
    return parts.filter((p) => typeof p === "string").join("");
  }
  if (typeof content.text === "string") {
    return content.text;
  }
  return "";
}

function applyPatchOp(operation: Record<string, unknown>, currentText: string): string {
  const op = operation.o;
  const value = String(operation.v ?? "");
  if (op === "append") {
    return currentText + value;
  }
  if (op === "replace") {
    return value;
  }
  return currentText;
}

function applyTextPatch(event: Record<string, unknown>, currentText: string): string {
  if (event.p === "/message/content/parts/0") {
    return applyPatchOp(event, currentText);
  }

  const operations = event.v;
  if (typeof operations === "string" && !event.p && (!event.o || event.o === "append")) {
    return currentText + operations;
  }

  if (Array.isArray(operations)) {
    let text = currentText;
    for (const item of operations) {
      if (item && typeof item === "object") {
        text = applyTextPatch(item as Record<string, unknown>, text);
      }
    }
    return text;
  }

  return currentText;
}

function inspectMessageCandidate(
  event: Record<string, unknown>
): Record<string, unknown> | null {
  const candidates = [event, event.v as Record<string, unknown> | undefined];
  for (const cand of candidates) {
    if (!cand || typeof cand !== "object") continue;
    const message = cand.message as Record<string, unknown> | undefined;
    if (message && typeof message === "object") {
      return message;
    }
  }
  return null;
}

function commonPrefixLength(a: string, b: string): number {
  const limit = Math.min(a.length, b.length);
  let i = 0;
  while (i < limit && a.charCodeAt(i) === b.charCodeAt(i)) {
    i++;
  }
  return i;
}

export async function* streamConversationDeltas(
  backend: OpenAIBackendAPI,
  messages: ConversationMessage[],
  model = "auto"
): AsyncGenerator<string, void, unknown> {
  // Tag every outgoing history message with a deterministic UUID so echoed input messages
  // from /backend-api/conversation (including prior assistant turns) are never re-emitted!
  const preparedMessages: ConversationMessage[] = messages.map((m) => ({
    ...m,
    id: m.id || randomUUID(),
  }));
  const inputMessageIds = new Set<string>(
    preparedMessages.map((m) => m.id!).filter(Boolean)
  );

  let activeAssistantId = "";
  let activeAssistantEligible = false;
  let hasCompletedPreviousBlock = false;
  let fullRawText = "";
  let emittedText = "";

  for await (const payload of backend.streamConversation(preparedMessages, model)) {
    if (!payload) continue;
    if (payload === "[DONE]") break;

    let event: Record<string, unknown>;
    try {
      event = JSON.parse(payload);
    } catch {
      continue;
    }

    if (event.type === "input_message") {
      continue;
    }

    const msgObj = inspectMessageCandidate(event);
    let nextRawText = fullRawText;

    if (msgObj) {
      const msgId = typeof msgObj.id === "string" ? msgObj.id : "";

      // Skip any echoed input message (user, system, or historical assistant turns)
      if (msgId && inputMessageIds.has(msgId)) {
        continue;
      }

      const author = msgObj.author as Record<string, unknown> | undefined;
      const role = typeof author?.role === "string" ? author.role : "";
      if (role !== "assistant") {
        activeAssistantEligible = false;
        continue;
      }

      // Skip internal tool-routing messages (e.g. recipient: "python", "web.run", "bio")
      const recipient = typeof msgObj.recipient === "string" ? msgObj.recipient : "all";
      if (recipient !== "all") {
        activeAssistantEligible = false;
        continue;
      }

      // Only stream user-visible text content, skipping model_editable_context / thoughts / code
      const content = msgObj.content as Record<string, unknown> | undefined;
      const contentType = typeof content?.content_type === "string" ? content.content_type : "";
      if (contentType !== "text" && contentType !== "multimodal_text") {
        activeAssistantEligible = false;
        continue;
      }

      activeAssistantEligible = true;
      if (msgId && msgId !== activeAssistantId) {
        if (emittedText.length > 0) {
          hasCompletedPreviousBlock = true;
        }
        activeAssistantId = msgId;
        fullRawText = "";
        emittedText = "";
      }

      nextRawText = extractMessageText(msgObj);
    } else {
      if (!activeAssistantEligible) {
        continue;
      }
      nextRawText = applyTextPatch(event, fullRawText);
    }

    fullRawText = nextRawText;
    const nextCleanText = sanitizeOutputText(nextRawText);

    if (nextCleanText !== emittedText) {
      if (hasCompletedPreviousBlock && emittedText.length === 0 && nextCleanText.length > 0) {
        hasCompletedPreviousBlock = false;
        yield "\n\n";
      }

      let delta = "";
      if (nextCleanText.startsWith(emittedText)) {
        delta = nextCleanText.slice(emittedText.length);
      } else {
        const prefixLen = commonPrefixLength(emittedText, nextCleanText);
        delta = nextCleanText.slice(prefixLen);
      }

      emittedText = nextCleanText;
      if (delta) {
        yield delta;
      }
    }
  }
}

export async function collectConversationText(
  backend: OpenAIBackendAPI,
  messages: ConversationMessage[],
  model = "auto"
): Promise<string> {
  let result = "";
  for await (const delta of streamConversationDeltas(backend, messages, model)) {
    result += delta;
  }
  return result;
}
