# Sideby landing page

Scroll-driven 3D tour of a neighbourhood (three.js), Sid chat examples, and a contact form. Vite + React 19 + Tailwind 4.

## Run

```sh
pnpm install
pnpm dev        # http://localhost:8443
pnpm build      # outputs dist/ (static, host anywhere)
```

## Contact form

The form needs somewhere to send messages. Set one of these at build time (e.g. in `.env.production`):

| Variable | What it does |
| --- | --- |
| `VITE_CONTACT_ENDPOINT` | Preferred. The form POSTs JSON `{ name, email, topic, message, source }` with `Accept: application/json`. Works as-is with Formspree, or any endpoint returning 2xx. |
| `VITE_CONTACT_EMAIL` | Fallback. Opens the visitor's email app addressed to this inbox. |

If neither is set, submissions show an error and log a configuration message.

## Structure

- `src/content.ts`: all copy, scenes and the chat scripts
- `src/world/`: the 3D world (`art.ts` models, `bubble.ts` floating messages, `createWorld.ts` renderer + camera flight)
- `src/components/`: `ChatWindow`, `SceneRail`, `ContactForm`
- `src/index.css`: Sideby design tokens (mirrors the app's `theme.css`) and all styles
- `public/`: Sideby icon, Sid face, Geist font

Visitors with reduced motion enabled, or without WebGL, get a static version of the same content.
