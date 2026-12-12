// Generate policies for an operator to review and install. No AWS credentials needed.
const [, , stage, account, bucket, document] = process.argv
if (!['prod', 'dev'].includes(stage) || !/^\d{12}$/.test(account) || !/^sst-asset-[a-z0-9-]+$/.test(bucket)) {
  throw Error('Usage: node ops/contact-policies.mjs <dev|prod> <account ID> <SST asset bucket> <trust|runtime|deploy>')
}

const prefix = `sideby-site-${stage}`
const arn = (service, resource) => `arn:aws:${service}:eu-central-1:${account}:${resource}`
const role = `arn:aws:iam::${account}:role/${prefix}-contact-runtime`
const api = 'arn:aws:apigateway:eu-central-1::'
const tags = type => ({ StringEquals: {
  [`aws:${type}Tag/sst:app`]: 'sideby-site',
  [`aws:${type}Tag/sst:stage`]: stage,
} })
const log = arn('logs', `log-group:/aws/lambda/${prefix}-ContactApi*`)
const allow = (Action, Resource, Condition) => ({ Effect: 'Allow', Action, Resource, Condition })
const policies = {
  trust: [{ Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole' }],
  runtime: [
    allow('ssm:GetParameter', arn('ssm', `parameter/sideby-site/${stage}/contact/recipient`)),
    allow('ses:SendEmail', arn('ses', 'identity/sideby.community'), {
      StringEquals: { 'ses:FromAddress': 'notifications@sideby.community' },
      ...(stage === 'dev' && { 'ForAllValues:StringEquals': { 'ses:Recipients': 'success@simulator.amazonses.com' } }),
    }),
    allow(['logs:CreateLogStream', 'logs:PutLogEvents'], `${log}:log-stream:*`),
  ],
  deploy: [
    allow(['iam:GetRole', 'iam:ListRolePolicies', 'iam:ListAttachedRolePolicies', 'iam:GetRolePolicy'], role),
    allow('iam:PassRole', role, { StringEquals: { 'iam:PassedToService': 'lambda.amazonaws.com' } }),
    allow(['lambda:CreateFunction', 'lambda:GetFunction', 'lambda:GetFunctionConfiguration',
      'lambda:UpdateFunctionCode', 'lambda:UpdateFunctionConfiguration', 'lambda:GetPolicy',
      'lambda:AddPermission', 'lambda:RemovePermission', 'lambda:ListVersionsByFunction',
      'lambda:ListTags', 'lambda:TagResource', 'lambda:UntagResource', 'lambda:GetFunctionCodeSigningConfig',
      'lambda:GetRuntimeManagementConfig', 'lambda:GetFunctionConcurrency'],
    arn('lambda', `function:${prefix}-ContactApi*`)),
    allow(['s3:PutObject', 's3:GetObject', 's3:GetObjectTagging', 's3:PutObjectTagging', 's3:DeleteObject'], [
      `arn:aws:s3:::${bucket}/assets/ContactApiRoute*Handler-code-*.zip`,
      `arn:aws:s3:::${bucket}/sourcemap/${log}`,
    ]),
    allow('logs:DescribeLogGroups', '*'),
    allow(['logs:CreateLogGroup', 'logs:PutRetentionPolicy', 'logs:ListTagsForResource',
      'logs:ListTagsLogGroup', 'logs:TagResource', 'logs:TagLogGroup'],
    [log, arn('logs', `log-group:/aws/vendedlogs/apis/${prefix}-ContactApi*`)]),
    allow('apigateway:POST', [`${api}/apis`, `${api}/tags/arn%3Aaws%3Aapigateway%3Aeu-central-1%3A%3A%2Fv2%2Fapis%2F*`], tags('Request')),
    allow(['apigateway:GET', 'apigateway:POST', 'apigateway:PATCH', 'apigateway:PUT'],
      `${api}/apis/*`, tags('Resource')),
    allow(['sns:CreateTopic', 'sns:GetTopicAttributes', 'sns:SetTopicAttributes',
      'sns:ListTagsForResource', 'sns:TagResource'], arn('sns', `${prefix}-contact-alerts`)),
    allow(['cloudwatch:PutMetricAlarm', 'cloudwatch:DescribeAlarms', 'cloudwatch:ListTagsForResource',
      'cloudwatch:TagResource'], arn('cloudwatch', `alarm:${prefix}-contact-*`)),
  ],
}
if (!Object.hasOwn(policies, document)) throw Error('Expected trust, runtime or deploy')
console.log(JSON.stringify({ Version: '2012-10-17', Statement: policies[document] }, null, 2))
