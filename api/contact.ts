import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'
import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm'
import { validAddress, validate, type Values } from '../src/contact.ts'

const ssm = new SSMClient({})
// SES has no idempotency key. Don't retry a potentially accepted send.
const ses = new SESv2Client({ maxAttempts: 1 })

type Request = { headers: Record<string, string>; body?: string; isBase64Encoded?: boolean }

function isSubmission(value: unknown): value is Values {
  if (!value || typeof value !== 'object') return false
  const fields = value as Record<string, unknown>
  return fields.consent === true && fields.company === '' &&
    ['name', 'email', 'topic', 'message'].every(key => typeof fields[key] === 'string')
}

export async function handler({ headers, body, isBase64Encoded }: Request) {
  if (!process.env.SITE_ORIGIN || headers.origin !== process.env.SITE_ORIGIN) return { statusCode: 403 }
  if (isBase64Encoded || headers['content-type']?.split(';')[0] !== 'application/json') return { statusCode: 415 }
  if (!body || Buffer.byteLength(body) > 24 * 1024) return { statusCode: 400 }
  let data: unknown
  try {
    data = JSON.parse(body)
  } catch {
    return { statusCode: 400 }
  }
  if (!isSubmission(data) || Object.keys(validate(data)).length) return { statusCode: 400 }

  try {
    const { Parameter } = await ssm.send(new GetParameterCommand({
      Name: process.env.RECIPIENT_PARAMETER, WithDecryption: true,
    }))
    const recipient = Parameter?.Value
    if (!recipient || !validAddress(recipient)) throw new Error('Invalid recipient')
    const email = data.email.trim()
    await ses.send(new SendEmailCommand({
      FromEmailAddress: 'Sideby Website <notifications@sideby.community>',
      Destination: { ToAddresses: [recipient] },
      ReplyToAddresses: [email],
      Content: {
        Simple: {
          Subject: { Data: `[Sideby] New enquiry — ${data.topic}`, Charset: 'UTF-8' },
          Body: { Text: { Data: `${data.name.trim()} (${email})\n\n${data.message.trim()}`, Charset: 'UTF-8' } },
        },
      },
    }))
    return { statusCode: 202 }
  } catch {
    // SES exceptions may contain private addresses. Monitor gateway 5xx instead.
    return { statusCode: 503 }
  }
}
