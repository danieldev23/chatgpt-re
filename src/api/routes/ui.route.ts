import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

function resolvePublicDir(): string {
  const candidates = [
    path.resolve(__dirname, "../../public"),
    path.resolve(__dirname, "../../../public"),
    path.resolve(process.cwd(), "public"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return dir;
    }
  }
  return candidates[1];
}

export async function uiRoutes(fastify: FastifyInstance): Promise<void> {
  const publicDir = resolvePublicDir();

  const sendIndexHtml = (_req: FastifyRequest, reply: FastifyReply) => {
    const indexPath = path.join(publicDir, "index.html");
    if (!fs.existsSync(indexPath)) {
      return reply.status(404).send({
        error: {
          message: "Web UI assets not found.",
          type: "not_found_error",
          code: "ui_not_found",
        },
      });
    }
    const content = fs.readFileSync(indexPath);
    reply.header("Content-Type", MIME_TYPES[".html"]);
    reply.header("Cache-Control", "no-cache");
    return reply.send(content);
  };

  // SPA screens
  fastify.get("/", sendIndexHtml);
  fastify.get("/tokens", sendIndexHtml);
  fastify.get("/api-lab", sendIndexHtml);

  // Static UI assets
  const staticFiles = ["styles.css", "app.js", "favicon.svg"];
  for (const fileName of staticFiles) {
    fastify.get(`/${fileName}`, (_req: FastifyRequest, reply: FastifyReply) => {
      const fullPath = path.resolve(publicDir, fileName);
      if (!fullPath.startsWith(publicDir + path.sep) || !fs.existsSync(fullPath)) {
        return reply.status(404).send({
          error: { message: `Asset /${fileName} not found`, type: "invalid_request_error", code: "not_found" },
        });
      }
      const ext = path.extname(fileName).toLowerCase();
      reply.header("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
      reply.header("Cache-Control", "no-cache");
      return reply.send(fs.readFileSync(fullPath));
    });
  }
}

