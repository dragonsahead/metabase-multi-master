# Metabase embedding SDK (dev)

Minimal Vite + React app using `@metabase/embedding-sdk-react@59-stable` against the [metabase-galera](../docker-compose.yaml) stack.

## Traffic

- This app is served at **`http://localhost:8080`** (directly from the `embedding-sdk` Compose service). It is **not** behind nginx.
- **`VITE_METABASE_URL`** is **`http://localhost:8080`** (same origin as the Vite dev server). The SDK calls `/api`, `/app`, and `/public` on that origin; **Vite proxies** those paths to Metabase using **`VITE_EMBEDDING_PROXY_TARGET`**. In Docker Compose this is **`http://nginx-internal:80`** (plain HTTP to the internal nginx that load-balances Metabase). When running Vite on the host, use **`https://localhost:8443`** so the proxy hits **nginx-border**; Node uses `secure: false` for the self-signed cert.

## One-time Metabase setup

1. Start the stack from `metabase-galera/`: `docker compose up -d` (include `embedding-sdk` or run it separately).
2. In Metabase: **Admin → Embedding → Modular** — enable **SDK for React**.
3. Under **Cross-Origin Resource Sharing (CORS)**, add `http://localhost:8080`.
4. **Admin → Authentication → API keys** — create a key (e.g. Admin group for local testing).

## Configure API key

Set `VITE_METABASE_API_KEY` so the Vite dev server injects it into the client (see [Modular embedding SDK quickstart](https://www.metabase.com/docs/latest/embedding/sdk/quickstart.html)).

Examples:

```bash
# From metabase-galera/
echo 'VITE_METABASE_API_KEY=mb_your...' >> .env
docker compose up -d embedding-sdk
```

Or export for a single run:

```bash
export VITE_METABASE_API_KEY=mb_your...
docker compose up embedding-sdk
```

`.env` in `metabase-galera/` is picked up automatically by Docker Compose for variable substitution.

## Use

1. Open `http://localhost:8080`.
2. Enter a **dashboard ID** and click **Load**, or use **Create dashboard…** and embed the new dashboard after it is created.

Optional query param: `?dashboard=1`.

## Version

Align `@metabase/embedding-sdk-react` with the Metabase image (e.g. `59-stable` for Metabase Enterprise 1.59.x).
