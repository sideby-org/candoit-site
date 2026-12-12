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
    const origin = `https://${name}`
    const parameter = '/sideby-site/prod/contact/recipient'
    const account = (await aws.getCallerIdentity()).accountId
    const prefix = `sideby-site-${$app.stage}`
    const api = new sst.aws.ApiGatewayV2('ContactApi', {
      cors: { allowOrigins: [origin], allowMethods: ['POST'], allowHeaders: ['content-type'] },
      transform: {
        stage(args) {
          args.defaultRouteSettings = { throttlingBurstLimit: 5, throttlingRateLimit: 1 }
          args.accessLogSettings = undefined
        },
      },
    })
    api.route('POST /contact', {
      handler: 'api/contact.handler',
      timeout: '10 seconds',
      environment: { SITE_ORIGIN: origin, RECIPIENT_PARAMETER: parameter },
      // Operator-provisioned: CI can pass this role to Lambda, but can't edit IAM.
      role: `arn:aws:iam::${account}:role/${prefix}-contact-runtime`,
    })

    const alerts = new aws.sns.Topic('ContactAlerts', { name: `${prefix}-contact-alerts` })
    const alarm = {
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      evaluationPeriods: 1, threshold: 1, period: 300, statistic: 'Sum',
      treatMissingData: 'notBreaching', alarmActions: [alerts.arn],
    }
    new aws.cloudwatch.MetricAlarm('ContactFailures', {
      ...alarm, name: `${prefix}-contact-failures`, namespace: 'AWS/ApiGateway', metricName: '5xx', dimensions: { ApiId: api.nodes.api.id },
    })
    new aws.cloudwatch.MetricAlarm('MailBounces', {
      ...alarm, name: `${prefix}-contact-bounces`, namespace: 'AWS/SES', metricName: 'Bounce',
    })

    const site = new sst.aws.StaticSite('Landing', {
      build: { command: 'pnpm build', output: 'dist' },
      environment: { VITE_CONTACT_ENDPOINT: api.url.apply(url => `${url}/contact`) },
      domain: { name, cert, dns: false },
    })
    if (!site.nodes.cdn) throw new Error('Production requires a CloudFront distribution')
    return { url: site.url, distribution: site.nodes.cdn.nodes.distribution.domainName, contactAlerts: alerts.arn }
  },
})
