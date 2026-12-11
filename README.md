# Sideby landing page

Scroll-driven 3D tour of a neighbourhood (three.js), Sid chat examples, and a contact form. Vite + React 19 + Tailwind 4.

## Run

```sh
pnpm install
pnpm dev        # http://localhost:8443
pnpm build      # outputs dist/ (static, host anywhere)
```

## AWS release

The `Landing page` workflow checks pull requests and releases a `main` commit on manual dispatch. Configure the GitHub `prod` environment with a required reviewer and allow only `main`. Set `AWS_REGION`, `SITE_DOMAIN`, `CERTIFICATE_ARN` (issued in `us-east-1`), `DEPLOY_ROLE_ARN`, and one of the public contact settings below. Use a landing-page deployment role trusted only by this repository's production environment; central DNS access belongs to the operator, not the workflow.

For the first release, verify the workflow's direct HTTPS checks before adding traffic records. In the central hosted zone, point only the landing hostname's A alias (and AAAA if IPv6 is enabled) to the distribution in the release summary. Verify `/` and `/privacy/` over public DNS, then retire the legacy Pages configuration. Keep the ACM validation CNAME for renewal. To roll back a later release, revert the change on `main` and dispatch the workflow again.

The central DNS alias persists across normal releases. If SST replaces the distribution, the DNS operator must update the alias to the new target. Each release compares the homepage and privacy page from the public hostname against the deployed distribution; a missing DNS record or a content mismatch fails the release check.

### Contact settings

The form needs somewhere to send messages. Set one of these at build time (e.g. in `.env.production`):

| Variable | What it does |
| --- | --- |
| `VITE_CONTACT_ENDPOINT` | Preferred. The form POSTs JSON `{ name, email, topic, message, source }` with `Accept: application/json`. Works as-is with Formspree, or any endpoint returning 2xx. |
| `VITE_CONTACT_EMAIL` | Fallback. Opens the visitor's email app addressed to this inbox. |

If neither is set, visitors see a short notice instead of a form. Contact settings are optional for launch.

## Structure

- `src/content.ts`: all copy, scenes and the chat scripts
- `src/world/`: the 3D world (`art.ts` models, `bubble.ts` floating messages, `createWorld.ts` renderer + camera flight)
- `src/components/`: `ChatWindow`, `SceneRail`, `ContactForm`
- `src/index.css`: Sideby design tokens (mirrors the app's `theme.css`) and all styles
- `public/`: Sideby icon, Sid face, Geist font

Visitors with reduced motion enabled, or without WebGL, get a static version of the same content.
