/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_METABASE_URL: string;
  readonly VITE_METABASE_API_KEY: string;
  readonly VITE_EMBEDDING_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
