import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm'
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'

const ssm = new SSMClient({})
const ses = new SESv2Client({})
export async function handler(event) {
  if (event.headers?.origin !== process.env.SITE_ORIGIN) return { statusCode: 403 }
  if (event.isBase64Encoded || !event.body || event.body.length > 20000) return { statusCode: 400 }
  let data
  try { data = JSON.parse(event.body) } catch { return { statusCode: 400 } }
  const valid = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max
  if (!valid(data?.name, 100) || !valid(data?.message, 3000) || !valid(data?.topic, 100) ||
      !valid(data?.email, 254) || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/u.test(data.email)) return { statusCode: 400 }
  const { Parameter } = await ssm.send(new GetParameterCommand({ Name: process.env.RECIPIENT_PATH }))
  const inbox = Parameter?.Value
  if (!inbox) throw new Error('Missing contact inbox')
  await ses.send(new SendEmailCommand({
    FromEmailAddress: inbox, Destination: { ToAddresses: [inbox] }, ReplyToAddresses: [data.email],
    Content: { Simple: { Subject: { Data: 'Sideby contact submission' },
      Body: { Text: { Data: `${data.name}\n${data.topic}\n\n${data.message}` } } } },
  }))
  return { statusCode: 204 }
}
