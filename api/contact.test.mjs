import assert from 'node:assert/strict'
import test from 'node:test'
import { SESv2Client } from '@aws-sdk/client-sesv2'
import { SSMClient } from '@aws-sdk/client-ssm'
import { handler } from './contact.ts'

process.env.SITE_ORIGIN = 'https://sideby.community'
process.env.RECIPIENT_PARAMETER = '/contact/recipient'
const headers = { origin: process.env.SITE_ORIGIN, 'content-type': 'application/json' }
const submission = {
  name: 'Alex', email: 'alex+sideby@example.org', topic: 'Press',
  message: 'A question about the launch', consent: true, company: '',
}
const submit = changes => handler({ headers, body: JSON.stringify({ ...submission, ...changes }) })

test('rejects invalid input before reading the private address', async t => {
  const read = t.mock.method(SSMClient.prototype, 'send', async () => ({}))
  for (const change of [{ consent: 'true' }, { company: 'bot' }, { message: [] }, { topic: 'fake' },
    { email: 'alex@example.org\r\nBcc: other@example.org' }, { email: 'a@b.co,c@d.co' }]) {
    assert.equal((await submit(change)).statusCode, 400)
  }
  assert.equal((await handler({ headers: {}, body: '{}' })).statusCode, 403)
  assert.equal(read.mock.callCount(), 0)
})

test('reads the current recipient per submission and only uses visitor email for Reply-To', async t => {
  let recipient
  t.mock.method(SSMClient.prototype, 'send', async ({ input }) => {
    assert.deepEqual(input, { Name: '/contact/recipient', WithDecryption: true })
    return { Parameter: { Value: recipient } }
  })
  const send = t.mock.method(SESv2Client.prototype, 'send', async () => ({}))
  for (recipient of ['first@example.org', 'second@example.org']) {
    assert.deepEqual(await submit({ to: 'untrusted@example.org' }), { statusCode: 202 })
    const mail = send.mock.calls.at(-1).arguments[0].input
    assert.deepEqual(mail.Destination, { ToAddresses: [recipient] })
    assert.deepEqual(mail.ReplyToAddresses, [submission.email])
  }
})

test('missing configuration and SES errors never return success or reveal the recipient', async t => {
  const read = t.mock.method(SSMClient.prototype, 'send', async () => ({}))
  const send = t.mock.method(SESv2Client.prototype, 'send', async () => { throw Error('private@example.org') })
  assert.deepEqual(await submit(), { statusCode: 503 })
  assert.equal(send.mock.callCount(), 0)
  read.mock.mockImplementation(async () => ({ Parameter: { Value: 'private@example.org' } }))
  assert.deepEqual(await submit(), { statusCode: 503 })
  assert.equal(send.mock.callCount(), 1)
})
