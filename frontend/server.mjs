import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import { fileURLToPath } from "node:url";
import next from "next";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const certsDir = path.join(rootDir, "certs");

const certPath = path.join(certsDir, "ispeak-cert.pem");
const keyPath = path.join(certsDir, "ispeak-key.pem");

if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error(
    `[iSpeak HTTPS] Missing TLS certs in ${certsDir}. Run: python scripts/generate_certs.py`
  );
  process.exit(1);
}

const dev = process.argv.includes("--dev");
const hostname = "0.0.0.0";
const port = Number(process.env.PORT || 3000);
const backendPort = Number(process.env.ISPEAK_BACKEND_PORT || 8000);

// Loopback-only HTTPS agent for proxying /api/* to local FastAPI (127.0.0.1:8000)
const localBackendAgent = new https.Agent({ rejectUnauthorized: false });

const app = next({ dev, hostname: "localhost", port });
const handle = app.getRequestHandler();

function proxyApiToBackend(req, res) {
  const options = {
    hostname: "127.0.0.1",
    port: backendPort,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `127.0.0.1:${backendPort}`,
    },
    agent: localBackendAgent,
  };

  const proxyReq = https.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
    }
    res.end(
      JSON.stringify({
        error: "Local FastAPI HTTPS engine unreachable",
        detail: err.message,
      })
    );
  });

  req.pipe(proxyReq, { end: true });
}

await app.prepare();

const tlsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

https
  .createServer(tlsOptions, (req, res) => {
    if (req.url && req.url.startsWith("/api/")) {
      proxyApiToBackend(req, res);
      return;
    }
    handle(req, res);
  })
  .listen(port, hostname, () => {
    console.log(`[iSpeak HTTPS] Ready on https://localhost:${port}`);
    console.log(`[iSpeak HTTPS] LAN access enabled on https://<your-pc-ip>:${port}`);
    console.log(`[iSpeak HTTPS] Proxying /api/* -> https://127.0.0.1:${backendPort}`);
  });
