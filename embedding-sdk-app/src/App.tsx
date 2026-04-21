import { useCallback, useState } from "react";
import {
  CreateDashboardModal,
  InteractiveDashboard,
  MetabaseProvider,
  type MetabaseDashboard,
} from "@metabase/embedding-sdk-react";
import { hasEmbeddingApiKey, metabaseAuthConfig } from "./metabase-auth";

function parseDashboardQuery(): number | null {
  const raw = new URLSearchParams(window.location.search).get("dashboard");
  if (raw === null || raw === "") {
    return null;
  }
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

function EmbeddedContent() {
  const [dashboardId, setDashboardId] = useState<number | null>(() =>
    parseDashboardQuery(),
  );
  const [idInput, setIdInput] = useState(() =>
    dashboardId === null ? "" : String(dashboardId),
  );
  const [createOpen, setCreateOpen] = useState(false);

  const applyIdFromInput = useCallback(() => {
    const trimmed = idInput.trim();
    if (trimmed === "") {
      setDashboardId(null);
      return;
    }
    const n = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(n)) {
      return;
    }
    setDashboardId(n);
    const url = new URL(window.location.href);
    url.searchParams.set("dashboard", String(n));
    window.history.replaceState({}, "", url.toString());
  }, [idInput]);

  const onCreate = useCallback((dashboard: MetabaseDashboard) => {
    const rawId = (dashboard as { id?: number | string }).id;
    const id =
      typeof rawId === "string" ? Number.parseInt(rawId, 10) : Number(rawId);
    if (Number.isFinite(id)) {
      setDashboardId(id);
      setIdInput(String(id));
      const url = new URL(window.location.href);
      url.searchParams.set("dashboard", String(id));
      window.history.replaceState({}, "", url.toString());
    }
    setCreateOpen(false);
  }, []);

  const canEmbed = dashboardId !== null;

  return (
    <>
      <div className="toolbar">
        <strong>Embedding SDK</strong>
        <label>
          Dashboard ID
          <input
            type="number"
            min={1}
            value={idInput}
            onChange={(e) => setIdInput(e.target.value)}
            placeholder="e.g. 1"
          />
        </label>
        <button type="button" onClick={applyIdFromInput}>
          Load
        </button>
        <button type="button" onClick={() => setCreateOpen(true)}>
          Create dashboard…
        </button>
      </div>
      {!canEmbed && (
        <div className="banner">
          Enter a dashboard ID or create a new dashboard. The SDK uses the same origin as this
          page (<code>{import.meta.env.VITE_METABASE_URL ?? "http://localhost:8080"}</code>); Vite
          proxies <code>/api</code>, <code>/app</code>, <code>/public</code> to Metabase via
          nginx-internal (see <code>vite.config.ts</code>).
        </div>
      )}
      {canEmbed && (
        <div className="embed-region">
          <InteractiveDashboard dashboardId={dashboardId} />
        </div>
      )}
      <CreateDashboardModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={onCreate}
        initialCollectionId="root"
      />
    </>
  );
}

export default function App() {
  if (!hasEmbeddingApiKey()) {
    return (
      <div className="app-shell">
        <div className="banner error" style={{ margin: "1rem" }}>
          Set <code>VITE_METABASE_API_KEY</code> to a Metabase API key from{" "}
          <strong>Admin → Authentication → API keys</strong>. For Docker Compose,
          add <code>VITE_METABASE_API_KEY=...</code> to a <code>.env</code> file in{" "}
          <code>metabase-galera/</code> or export it before{" "}
          <code>docker compose up</code>.
        </div>
      </div>
    );
  }

  return (
    <MetabaseProvider authConfig={metabaseAuthConfig}>
      <div className="app-shell">
        <EmbeddedContent />
      </div>
    </MetabaseProvider>
  );
}
