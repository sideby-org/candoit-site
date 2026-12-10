/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** POST JSON endpoint for the contact form (e.g. Formspree or an API Gateway route). */
  readonly VITE_CONTACT_ENDPOINT?: string
  /** Fallback address for the contact form when no endpoint is set (opens the visitor's email app). */
  readonly VITE_CONTACT_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
