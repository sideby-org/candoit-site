/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  async app(input) {
    const pkg = await import('./package.json')
    if (input.stage !== 'prod' || !process.env.AWS_REGION) {
      throw new Error('Production deployment requires stage prod and AWS_REGION')
    }
    return { name: pkg.name, home: 'aws', protect: true, removal: 'retain', providers: { aws: { region: process.env.AWS_REGION } } }
  },
  async run() {
    const name = process.env.SITE_DOMAIN
    const cert = process.env.CERTIFICATE_ARN
    if (!name || !cert) throw new Error('Set SITE_DOMAIN and CERTIFICATE_ARN')
    const site = new sst.aws.StaticSite('Landing', {
      build: { command: 'pnpm build', output: 'dist' },
      domain: { name, cert, dns: false },
    })
    return { url: site.url, distribution: site.nodes.cdn.nodes.distribution.domainName }
  },
})
