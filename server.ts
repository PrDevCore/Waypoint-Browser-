import express from "express";
import { createServer as createHttpServer } from "http";
import rateLimit from "express-rate-limit";
import path from "path";
import dotenv from "dotenv";
import { createApp } from "./server/app";
import { handleChatUpgrade } from "./server/ws";

// Bot detection configuration
const BOT_USER_AGENTS = [
  /googlebot/i,
  /bingbot/i,
  /slurp/i,
  /duckduckbot/i,
  /baiduspider/i,
  /yandexbot/i,
  /sosospider/i,
  /teoma/i,
  /explorercrawler/i,
  /netresearcher/i,
  /anarchie/i,
  /httrack/i,
  /fetchseo/i,
  /sitebulb/i,
  /linkchecker/i,
  /validator/i,
];

// Bot score tracking (in-memory for simplicity; use Redis in production)
const botScores: Record<string, number> = {};

// Rate limiting configuration
const rateLimitOpts = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // limit each IP to 60 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
};

/**
 * Bot detection middleware
 * Checks user-agent and request patterns to identify bots
 */
function botBlocker(req: express.Request, res: express.Response, next: express.NextFunction) {
  const userAgent = req.get('user-agent') || '';
  const ip = req.ip || req.socket?.remoteAddress || '';

  // 1. Check user-agent against known bot patterns
  for (const pattern of BOT_USER_AGENTS) {
    if (pattern.test(userAgent)) {
      console.log(`Bot blocked via user-agent: ${userAgent} from ${ip}`);
      return res.status(403).json({ error: 'Access denied - bot detected' });
    }
  }

  // 2. Track request rate per IP
  if (!botScores[ip]) {
    botScores[ip] = 0;
  }
  botScores[ip]++;

  // 3. Simple rate-based blocking (more than 100 requests in window)
  if (botScores[ip] > 100) {
    console.log(`IP rate limited: ${ip}`);
    return res.status(429).json({ error: 'Too many requests, please try again later' });
  }

  next();
}

/**
 * Honey Pot field check - bots often fill hidden fields
 */
function honeyPotCheck(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Check for common honey pot fields
  const suspiciousFields = ['website', 'url', 'homepage', 'link', 'referer'];

  for (const field of suspiciousFields) {
    if (req.body && req.body[field] && typeof req.body[field] === 'string' && req.body[field].trim().length > 0) {
      console.log(`Honeypot triggered: ${field} = "${req.body[field]}"`);
      return res.status(403).json({ error: 'Access denied' });
    }
  }

  next();
}

/**
 * API rate limiter - apply to specific routes
 */
const apiLimiter = rateLimit(rateLimitOpts);

/**
 * Apply bot blocker to all routes
 */
const app = createApp();
app.use(botBlocker);
app.use(honeyPotCheck);

// Apply API rate limiter to all /api routes
app.use('/api/', apiLimiter);
const httpServer = createHttpServer(app);

httpServer.on("upgrade", (req, socket, head) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname === "/ws") handleChatUpgrade(req, socket, head);
  else if (process.env.NODE_ENV === "production") socket.destroy();
  // In dev, leave other paths alone so Vite HMR still works.
});

async function startServer() {
  const PORT = process.env.PORT || 3000;
  const HOST = process.env.HOST || "0.0.0.0";

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = process.env.DIST_DIR ?? path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  httpServer.listen(Number(PORT), HOST, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket at ws://localhost:${PORT}/ws`);
  });
}

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));

startServer();
