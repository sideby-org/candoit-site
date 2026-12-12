import assert from 'node:assert/strict'
import test from 'node:test'
import { sendEnquiry } from '../src/contact.ts'

const values = { name: 'Alex', email: 'alex@example.org', topic: 'Press', message: 'A question about the launch', consent: true, company: '' }

test('submits once without credentials or redirects and accepts only 202', async t => {
  const endpoint = 'https://api.example.test/contact'
  let status
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ status }))
  for (status of [200, 400, 429, 503]) await assert.rejects(sendEnquiry(endpoint, values))
  status = 202
  await sendEnquiry(endpoint, values)
  assert.equal(fetch.mock.callCount(), 5)
  const [url, options] = fetch.mock.calls.at(-1).arguments
  assert.equal(url, endpoint)
  assert.equal(options.credentials, 'omit')
  assert.equal(options.redirect, 'error')
  assert.deepEqual(JSON.parse(options.body), values)
})
