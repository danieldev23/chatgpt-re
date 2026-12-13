import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { accountService } from "../../services/account.service.js";
import { oauthService } from "../../services/oauth.service.js";
import type { AccountData } from "../../services/storage.service.js";
import { OpenAIBackendAPI } from "../../services/openai-backend.service.js";

function serializeAccount(acc: AccountData) {
  return {
    id: accountService.getAccountId(acc.access_token),
    email: acc.email || "",
    user_id: acc.user_id || null,
    access_token: acc.access_token.slice(0, 15) + "..." + acc.access_token.slice(-10),
    has_refresh_token: Boolean(acc.refresh_token),
    has_session_token: Boolean(acc.session_token),
    status: acc.status,
    type: acc.type || "free",
    quota: acc.quota,
    proxy: acc.proxy || "",
    default_model_slug:
      acc.default_model_slug && acc.default_model_slug !== "auto" ? acc.default_model_slug : "gpt-6",
    available_models: Array.isArray(acc.available_models) ? acc.available_models : [],
    success: acc.success || 0,
    fail: acc.fail || 0,
    expires_at: accountService.getTokenExpiry(acc.access_token),
    is_expired: accountService.isTokenExpired(acc.access_token, 0),
    created_at: acc.created_at,
    last_used_at: acc.last_used_at,
    last_token_refresh_at: acc.last_token_refresh_at || null,
    last_refresh_error: acc.last_refresh_error,
  };
}

export async function accountRoutes(fastify: FastifyInstance): Promise<void> {
  // 1. List accounts
  fastify.get("/api/accounts", { preHandler: requireAdmin }, async (_req: FastifyRequest, reply: FastifyReply) => {
    const accounts = accountService.listAccounts();
    return reply.send({
      total: accounts.length,
      best_default_model: accountService.getBestPoolModel(),
      accounts: accounts.map(serializeAccount),
    });
  });

  // 2. Add accounts / tokens / refresh_tokens / ChatGPT auth session JSON
  fastify.post("/api/accounts", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as {
      tokens?: string[];
      refresh_tokens?: string[];
      accounts?: Array<{
        access_token?: string;
        refresh_token?: string;
        session_token?: string;
        email?: string;
        user_id?: string | null;
        type?: string;
        proxy?: string;
      }>;
      session?: {
        accessToken?: string;
        refreshToken?: string;
        sessionToken?: string;
        user?: { email?: string; id?: string };
        account?: { planType?: string };
      };
    };

    let count = 0;
    const touchedTokens: string[] = [];

    if (Array.isArray(body?.tokens) && body.tokens.length > 0) {
      const cleanTokens = body.tokens.map((t) => String(t || "").trim()).filter(Boolean);
      count += accountService.addTokens(cleanTokens);
      touchedTokens.push(...cleanTokens);
    }

    if (Array.isArray(body?.refresh_tokens) && body.refresh_tokens.length > 0) {
      for (const rawRt of body.refresh_tokens) {
        const rt = String(rawRt || "").trim();
        if (!rt) continue;
        const exchanged = await oauthService.refreshAccessToken(rt);
        count += accountService.addAccounts([
          {
            access_token: exchanged.access_token,
            refresh_token: exchanged.refresh_token || rt,
          },
        ]);
        touchedTokens.push(exchanged.access_token);
      }
    }

    if (Array.isArray(body?.accounts) && body.accounts.length > 0) {
      const readyAccounts: Array<Partial<AccountData> & { access_token: string }> = [];
      for (const item of body.accounts) {
        if (item.access_token && item.access_token.trim()) {
          const clean = item.access_token.trim();
          readyAccounts.push({ ...item, access_token: clean });
          touchedTokens.push(clean);
        } else if (item.refresh_token && item.refresh_token.trim()) {
          const exchanged = await oauthService.refreshAccessToken(item.refresh_token.trim());
          readyAccounts.push({
            ...item,
            access_token: exchanged.access_token,
            refresh_token: exchanged.refresh_token || item.refresh_token.trim(),
          });
          touchedTokens.push(exchanged.access_token);
        }
      }
      if (readyAccounts.length > 0) {
        count += accountService.addAccounts(readyAccounts);
      }
    }

    if (body?.session?.accessToken) {
      const clean = body.session.accessToken.trim();
      count += accountService.addAccounts([
        {
          access_token: clean,
          refresh_token: body.session.refreshToken || "",
          session_token: body.session.sessionToken || "",
          email: body.session.user?.email || "",
          user_id: body.session.user?.id || null,
          type: body.session.account?.planType || undefined,
        },
      ]);
      touchedTokens.push(clean);
    }

    const uniqueTokens = Array.from(new Set(touchedTokens));
    if (uniqueTokens.length > 0 && uniqueTokens.length <= 5) {
      await Promise.all(
        uniqueTokens.map((t) =>
          !accountService.isTokenExpired(t, 0) ? accountService.syncAccountModels(t) : Promise.resolve()
        )
      );
    }

    const addedAccounts = uniqueTokens
      .map((t) => accountService.getAccount(t))
      .filter((a): a is AccountData => Boolean(a))
      .map(serializeAccount);

    return reply.send({
      ok: true,
      message: `Added/updated ${count} account(s).`,
      count,
      best_default_model: accountService.getBestPoolModel(),
      accounts: addedAccounts,
    });
  });

  // 2b. Update mutable account properties by id (status toggle, proxy, refresh_token)
  fastify.patch("/api/accounts/:id", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = req.params as { id: string };
    const body = (req.body || {}) as {
      status?: "normal" | "limited" | "error" | "disabled";
      proxy?: string;
      refresh_token?: string;
      email?: string;
    };

    const allowedStatuses = new Set(["normal", "limited", "error", "disabled"]);
    const updates: Partial<AccountData> = {};

    if (body.status !== undefined) {
      if (!allowedStatuses.has(body.status)) {
        return reply.status(400).send({ error: { message: "Invalid account status" } });
      }
      updates.status = body.status;
      if (body.status === "normal") {
        updates.invalid_count = 0;
        updates.last_refresh_error = null;
      }
    }
    if (typeof body.proxy === "string") {
      updates.proxy = body.proxy.trim();
    }
    if (typeof body.refresh_token === "string") {
      updates.refresh_token = body.refresh_token.trim();
    }
    if (typeof body.email === "string") {
      updates.email = body.email.trim();
    }

    const updated = accountService.updateAccountById(id, updates);
    if (!updated) {
      return reply.status(404).send({ error: { message: "Account not found" } });
    }

    return reply.send({
      ok: true,
      account: serializeAccount(updated),
    });
  });

  // 3. Delete accounts / tokens (supports both raw tokens[] and hashed ids[])
  fastify.delete("/api/accounts", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as { tokens?: string[]; ids?: string[] };
    const hasTokens = Array.isArray(body?.tokens) && body.tokens.length > 0;
    const hasIds = Array.isArray(body?.ids) && body.ids.length > 0;

    if (!hasTokens && !hasIds) {
      return reply.status(400).send({ error: { message: "tokens or ids array is required" } });
    }

    let removed = 0;
    if (hasTokens && body.tokens) {
      removed += accountService.removeTokens(body.tokens);
    }
    if (hasIds && body.ids) {
      removed += accountService.removeByIds(body.ids);
    }

    return reply.send({
      ok: true,
      message: `Removed ${removed} account(s).`,
      removed,
    });
  });

  // 4. Refresh account tokens (supports access_tokens[], ids[], or empty for all)
  fastify.post("/api/accounts/refresh", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as { access_tokens?: string[]; ids?: string[] };
    const tokens = [...(body?.access_tokens || [])];

    if (Array.isArray(body?.ids) && body.ids.length > 0) {
      for (const id of body.ids) {
        const acc = accountService.getAccountById(id);
        if (acc) tokens.push(acc.access_token);
      }
    }

    if (tokens.length === 0 && (!body?.ids || body.ids.length === 0)) {
      const result = await accountService.refreshAllAccounts();
      return reply.send({
        ok: true,
        message: "Refreshed all accounts",
        ...result,
      });
    }

    const results = [];
    for (const t of tokens) {
      const acc = accountService.getAccount(t);
      const id = accountService.getAccountId(t);
      if (!acc) {
        results.push({ id, status: "failed", error: "Account not found" });
        continue;
      }
      if (!acc.refresh_token) {
        results.push({ id, status: "failed", error: "Account has no refresh_token" });
        continue;
      }
      try {
        const refreshed = await accountService.refreshToken(t, true);
        results.push({
          id: refreshed ? accountService.getAccountId(refreshed.access_token) : id,
          status: "success",
        });
      } catch (err) {
        results.push({ id, status: "failed", error: (err as Error).message });
      }
    }

    return reply.send({
      ok: true,
      results,
    });
  });

  // 5. Account pool status summary
  fastify.get("/api/accounts/status", { preHandler: requireAdmin }, async (_req: FastifyRequest, reply: FastifyReply) => {
    const all = accountService.listAccounts();
    const normal = all.filter((a) => a.status === "normal").length;
    const limited = all.filter((a) => a.status === "limited").length;
    const error = all.filter((a) => a.status === "error").length;
    const disabled = all.filter((a) => a.status === "disabled").length;

    return reply.send({
      total: all.length,
      normal,
      limited,
      error,
      disabled,
    });
  });

  // 6. Test account connectivity against live OpenAI backend
  fastify.post("/api/accounts/test", { preHandler: requireAdmin }, async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as { access_token?: string; id?: string };
    let token = body?.access_token || "";
    let proxy: string | undefined;

    if (!token && body?.id) {
      const acc = accountService.getAccountById(body.id);
      if (!acc) {
        return reply.status(404).send({ error: { message: "Account not found" } });
      }
      token = acc.access_token;
      proxy = acc.proxy || undefined;
    }

    if (!token) {
      return reply.status(400).send({ error: { message: "access_token or id is required" } });
    }

    try {
      const backend = new OpenAIBackendAPI(token, proxy);
      const userInfo = await backend.getUserInfo();
      accountService.updateAccount(token, {
        email: (userInfo.email as string) || undefined,
        user_id: (userInfo.user_id as string) || undefined,
        default_model_slug: (userInfo.default_model_slug as string) || "gpt-6",
        available_models: Array.isArray(userInfo.available_models)
          ? (userInfo.available_models as string[])
          : undefined,
        limits_progress: Array.isArray(userInfo.limits_progress) ? userInfo.limits_progress : undefined,
      });
      accountService.markAccountUsed(token, true);
      return reply.send({
        ok: true,
        user_info: userInfo,
      });
    } catch (err) {
      return reply.status(502).send({
        ok: false,
        error: (err as Error).message,
      });
    }
  });
}
