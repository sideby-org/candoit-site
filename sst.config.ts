/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  async app(input) {
    const pkg = await import('./package.json')
    if ((input.stage !== 'prod' && input.stage !== 'dev') || !process.env.AWS_REGION) {
      throw new Error('Deployment requires stage dev or prod and AWS_REGION')
    }
    return { name: pkg.name, home: 'aws', protect: true, removal: 'retain', providers: { aws: { region: process.env.AWS_REGION } } }
  },
  async run() {
    const name = process.env.SITE_DOMAIN
    const cert = process.env.CERTIFICATE_ARN
    const expected = $app.stage === 'prod' ? 'welcome.sideby.community' : 'welcome-dev.sideby.community'
    if (name !== expected || !cert) throw new Error(`Set SITE_DOMAIN=${expected} and CERTIFICATE_ARN`)
    const endpoint = process.env.VITE_CONTACT_ENDPOINT
    const app = process.env.VITE_APP_ORIGIN
    if (!endpoint || !app) throw new Error('Set VITE_CONTACT_ENDPOINT and VITE_APP_ORIGIN for the stage')
    const apiUrl = new URL(endpoint)
    const appUrl = new URL(app)
    if (apiUrl.protocol !== 'https:' || endpoint !== `${apiUrl.origin}/contact` || appUrl.protocol !== 'https:' || app !== appUrl.origin) {
      throw new Error('Expected an HTTPS /contact endpoint and a bare HTTPS app origin')
    }
    const site = new sst.aws.StaticSite('Landing', {
      build: { command: 'pnpm build', output: 'dist' },
      environment: { VITE_CONTACT_ENDPOINT: endpoint, VITE_APP_ORIGIN: app },
      domain: { name, cert, dns: false },
    })
    if (!site.nodes.cdn) throw new Error('Landing site requires a CloudFront distribution')
    return { url: site.url, distribution: site.nodes.cdn.nodes.distribution.domainName }
  },
})
