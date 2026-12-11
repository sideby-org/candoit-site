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
    const recipientPath = `/${$app.name}/${$app.stage}/contact/testRecipient`
    const { accountId } = await aws.getCallerIdentity({})
    const region = process.env.AWS_REGION
    const api = new sst.aws.ApiGatewayV2('ContactApi', {
      cors: { allowOrigins: [`https://${name}`], allowMethods: ['POST'], allowHeaders: ['content-type'] },
      transform: { stage(args) { args.defaultRouteSettings = { throttlingBurstLimit: 3, throttlingRateLimit: 0.1 } } },
    })
    api.route('POST /contact', {
      handler: 'backend/contact.handler',
      environment: { RECIPIENT_PATH: recipientPath, SITE_ORIGIN: `https://${name}` },
      permissions: [
        { actions: ['ssm:GetParameter'], resources: [`arn:aws:ssm:${region}:${accountId}:parameter${recipientPath}`] },
        { actions: ['ses:SendEmail'], resources: [`arn:aws:ses:${region}:${accountId}:identity/*`] },
      ],
    })
    const site = new sst.aws.StaticSite('Landing', {
      environment: { VITE_CONTACT_ENDPOINT: $interpolate`${api.url}/contact` },
      build: { command: 'pnpm build', output: 'dist' },
      domain: { name, cert, dns: false },
    })
    return { url: site.url, distribution: site.nodes.cdn.nodes.distribution.domainName }
  },
})
