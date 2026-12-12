# Sideby landing page

Scroll-driven 3D tour of a neighbourhood (three.js), Sid chat examples, and a contact form. Vite + React 19 + Tailwind 4.

## Run

```sh
pnpm install
pnpm dev        # http://localhost:8443
pnpm build      # outputs dist/ (static, host anywhere)
```

## AWS release

The `Landing page` workflow checks pull requests and releases a `main` commit on manual dispatch. Configure the GitHub `prod` environment with a required reviewer and allow only `main`. Set `AWS_REGION`, `SITE_DOMAIN`, `CERTIFICATE_ARN` (issued in `us-east-1`) and `DEPLOY_ROLE_ARN`. Use a landing-page deployment role trusted only by this repository's production environment; central DNS access belongs to the operator, not the workflow.

For the first release, verify the workflow's direct HTTPS checks before adding traffic records. In the central hosted zone, point only the landing hostname's A alias (and AAAA if IPv6 is enabled) to the distribution in the release summary. Verify `/` and `/privacy/` over public DNS, then retire the legacy Pages configuration. Keep the ACM validation CNAME for renewal. To roll back a later release, revert the change on `main` and dispatch the workflow again.

The central DNS alias persists across normal releases. If SST replaces the distribution, the DNS operator must update the alias to the new target. Each release compares the homepage and privacy page from the public hostname against the deployed distribution; a missing DNS record or a content mismatch fails the release check.

### Contact settings

The landing site is static. Deploy the main application backend first. Set `VITE_CONTACT_ENDPOINT` from that stage’s `contactEndpoint` output and `VITE_APP_ORIGIN` to its canonical application origin. These are public build settings. Never supply an inbox address. A local build without an endpoint shows the unavailable state.

Verify the signed-out form from the welcome origin, then check inbox receipt and Reply-To. A 202 means the mail provider accepted the send. The optional “Try Sideby” link uses ordinary onboarding and carries no enquiry data. For rollback, restore the previous verified static artifact first; keep the API and recipient parameter until the client rollback is confirmed. Review the SST diff before releasing: the existing static distribution and its alias must remain in place. Retire legacy hosting or permissions separately after acceptance.

## Structure

- `src/content.ts`: all copy, scenes and the chat scripts
- `src/world/`: the 3D world (`art.ts` models, `bubble.ts` floating messages, `createWorld.ts` renderer + camera flight)
- `src/components/`: `ChatWindow`, `SceneRail`, `ContactForm`
- `src/index.css`: Sideby design tokens (mirrors the app's `theme.css`) and all styles
- `public/`: Sideby icon, Sid face, Geist font

Visitors with reduced motion enabled, or without WebGL, get a static version of the same content.
