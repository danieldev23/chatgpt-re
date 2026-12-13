import path from "node:path";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
  config,
  isAuthKeyEnabled,
  savePersistedConfig,
  type PersistedConfig,
} from "../../services/config.service.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware.js";

function serializeSettings() {
  const relConfig = path.relative(process.cwd(), config.configFile) || "data/config.json";
  const relAccounts = path.relative(process.cwd(), config.accountsFile) || "data/accounts.json";
  return {
    port: config.port,
    storage_backend: config.storageBackend,
    config_file: relConfig,
    accounts_file: relAccounts,
    has_auth_key: isAuthKeyEnabled(),
    auth_key: config.authKey,
    has_proxy: Boolean(config.proxyUrl),
    proxy_url: config.proxyUrl,
    default_model: config.defaultModel,
    system_prompt: config.systemPrompt,
    stream: config.stream,
    theme: config.theme,
    sidebar_collapsed: config.sidebarCollapsed,
    version: config.appVersion,
  };
}

export async function systemRoutes(fastify: FastifyInstance): Promise<void> {
  // 1. Version
  fastify.get("/version", async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({ version: config.appVersion });
  });

  // 2. Health check (includes non-sensitive theme & auth requirement flag)
  fastify.get("/health", async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      status: "healthy",
      version: config.appVersion,
      requires_auth: isAuthKeyEnabled(),
      theme: config.theme,
    });
  });

  // 3. Admin login check
  fastify.post("/auth/login", { preHandler: requireAuth }, async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      ok: true,
      version: config.appVersion,
      role: "admin",
      name: "Admin",
    });
  });

  // 4. Get persisted JSON settings (data/config.json)
  fastify.get("/api/settings", { preHandler: requireAdmin }, async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      config: serializeSettings(),
    });
  });

  // 5. Update and persist settings to data/config.json
  fastify.patch("/api/settings", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const body = (req.body || {}) as PersistedConfig;
    savePersistedConfig(body);
    return reply.send({
      ok: true,
      config: serializeSettings(),
    });
  });
}
