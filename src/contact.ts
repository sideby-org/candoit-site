export const TOPICS = [
  'Bring Sideby to my neighbourhood',
  'Partnerships & local organisations',
  'Press',
  'Something else',
] as const

export type Values = { name: string; email: string; topic: string; message: string; consent: boolean; company: string }
export type Errors = Partial<Record<keyof Values, string>>

function validAddress(address: string) {
  const [local, domain, extra] = address.split('@')
  if (!domain || extra !== undefined || address.length > 254 || local.length > 64) return false
  const atom = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i
  const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i
  return local.split('.').every(part => atom.test(part)) && domain.includes('.') && domain.split('.').every(part => label.test(part))
}

export function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Please tell us your name.'
  else if (v.name.trim().length > 100) e.name = 'That name is a bit long — 100 characters max.'
  else if (/[\r\n]/.test(v.name)) e.name = 'Use a single line for your name.'
  if (!v.email.trim()) e.email = 'We need an email address to reply to you.'
  else if (!validAddress(v.email.trim())) e.email = 'That doesn’t look like a valid email address.'
  if (!TOPICS.some(topic => topic === v.topic)) e.topic = 'Select a topic.'
  if (v.message.trim().length < 10) e.message = 'Add a little more detail (at least 10 characters).'
  else if (v.message.length > 3000) e.message = 'Please keep it under 3,000 characters.'
  if (v.consent !== true) e.consent = 'Please agree so we can use your details to reply.'
  if (v.company !== '') e.company = 'Leave this field empty.'
  return e
}

export async function sendEnquiry(endpoint: string, values: Values) {
  const response = await fetch(endpoint, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15000),
  })
  if (response.status !== 202) throw new Error('Submission not accepted')
}
