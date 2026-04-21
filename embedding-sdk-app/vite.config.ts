import type { ProxyServer } from "node:http-proxy";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Browser uses VITE_METABASE_URL=http://localhost:8080 (same origin as Vite dev server).
 * Docker Compose: proxy /api, /app, /public to http://nginx-internal:80.
 * Host-only Vite: proxy to https://localhost:8443 (nginx-border; Node uses secure: false).
 */
function configureMetabaseProxy(proxy: ProxyServer, proxyTarget: string) {
  proxy.on("proxyReq", (proxyReq) => {
    if (proxyTarget.includes("nginx-internal")) {
      proxyReq.setHeader("Host", "nginx-internal");
      proxyReq.setHeader("X-Forwarded-Host", "localhost:8080");
      proxyReq.setHeader("X-Forwarded-Proto", "http");
      proxyReq.setHeader("X-Forwarded-Port", "8080");
    } else {
      proxyReq.setHeader("Host", "localhost");
    }
  });
}

/**
 * Always resolve to same-origin http://localhost:8080 in dev so the SDK hits
 * Vite's proxy rather than Metabase directly. Stale .env files may contain
 * https://localhost:8443 — remap that automatically.
 */
function resolveViteMetabaseUrl(
  mode: string,
  env: Record<string, string>,
): string {
  const merged =
    process.env.VITE_METABASE_URL?.trim() || env.VITE_METABASE_URL?.trim() || "";
  if (mode === "development") {
    if (merged === "" || merged === "https://localhost:8443") {
      return "http://localhost:8080";
    }
    return merged;
  }
  return merged || "http://localhost:8080";
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const viteMetabaseUrl = resolveViteMetabaseUrl(mode, env);
  const proxyTarget =
    process.env.VITE_EMBEDDING_PROXY_TARGET ||
    env.VITE_EMBEDDING_PROXY_TARGET ||
    "https://localhost:8443";

  const toMetabase = {
    target: proxyTarget,
    changeOrigin: true,
    secure: proxyTarget.startsWith("https"),
    configure: (proxy: ProxyServer, _options: unknown) => {
      configureMetabaseProxy(proxy, proxyTarget);
    },
  };

  return {
    define: {
      "import.meta.env.VITE_METABASE_URL": JSON.stringify(viteMetabaseUrl),
    },
    plugins: [react()],
    server: {
      host: true,
      port: 8080,
      watch: {
        usePolling: true,
      },
      proxy: {
        "/api": toMetabase,
        "/app": toMetabase,
        "/public": toMetabase,
      },
    },
  };
});
