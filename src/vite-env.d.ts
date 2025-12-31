/// <reference types="vite/client" />

type ViteEnvString = string;

declare interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: ViteEnvString;
  readonly VITE_API_KEY: ViteEnvString;
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
}
