/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_API_URL: string; // add your custom env variables here
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
