import net from "node:net";
import { createServer } from "./api/server.js";
import { config, isAuthKeyEnabled } from "./services/config.service.js";
import { logger } from "./utils/logger.util.js";
import { accountService } from "./services/account.service.js";

function isPortBusyOnLoopbackOrAny(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    // Check 127.0.0.1 explicitly first: on macOS/BSD, binding 0.0.0.0:<port> can succeed
    // even when another process owns 127.0.0.1:<port>, hijacking http://localhost:<port>!
    const probe = net.createConnection({ host: "127.0.0.1", port });
    probe.setTimeout(250);

    probe.once("connect", () => {
      probe.destroy();
      resolve(true);
    });

    probe.once("timeout", () => {
      probe.destroy();
      resolve(false);
    });

    probe.once("error", () => {
      probe.destroy();
      // No listener on 127.0.0.1; also verify 0.0.0.0 bind availability
      const srv = net.createServer();
      srv.once("error", () => resolve(true));
      srv.once("listening", () => {
        srv.close(() => resolve(false));
      });
      srv.listen(port, "0.0.0.0");
    });
  });
}

async function resolveAvailablePort(preferredPort: number): Promise<number> {
  for (let offset = 0; offset < 20; offset++) {
    const candidate = preferredPort + offset;
    const busy = await isPortBusyOnLoopbackOrAny(candidate);
    if (!busy) {
      if (offset > 0) {
        logger.warn(
          `Port ${preferredPort} is already occupied on 127.0.0.1; automatically switching to port ${candidate}.`
        );
      }
      return candidate;
    }
  }
  return preferredPort;
}

async function main() {
  const resolvedPort = await resolveAvailablePort(config.port);
  config.port = resolvedPort;

  const app = createServer();

  const accounts = accountService.listAccounts();
  logger.info(`Starting chatgpt-re REST API server on port ${config.port}...`);
  logger.info(`Configured account pool size: ${accounts.length}`);
  if (isAuthKeyEnabled()) {
    logger.info(`Master API Key active (saved in data/config.json): ${config.authKey}`);
  } else {
    logger.warn("Auth protection disabled in data/config.json (open local mode).");
  }

  // Start background auto-refresh worker for account tokens
  accountService.startBackgroundRefresh();

  try {
    await app.listen({ port: config.port, host: "0.0.0.0" });
    logger.info(`Web Console:     http://localhost:${config.port}`);
    logger.info(`OpenAI Base URL: http://localhost:${config.port}/v1`);
  } catch (err) {
    logger.error("Failed to start server:", err);
    process.exit(1);
  }

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Gracefully shutting down...`);
    accountService.stopBackgroundRefresh();
    await app.close();
    process.exit(0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main();
