import { defineMetabaseAuthConfig } from "@metabase/embedding-sdk-react";

// Same origin as the Vite dev server (see vite.config.ts proxy to nginx / Metabase).
const metabaseUrl =
  import.meta.env.VITE_METABASE_URL ?? "http://localhost:8080";
const apiKey = import.meta.env.VITE_METABASE_API_KEY ?? "";

export const metabaseAuthConfig = defineMetabaseAuthConfig({
  metabaseInstanceUrl: metabaseUrl,
  apiKey,
});

export function hasEmbeddingApiKey(): boolean {
  return apiKey.length > 0;
}
