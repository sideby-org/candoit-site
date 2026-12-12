/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public API Gateway route. The recipient stays in SSM. */
  readonly VITE_CONTACT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
