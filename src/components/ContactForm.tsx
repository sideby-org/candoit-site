import { useId, useRef, useState, type FormEvent } from 'react'

/**
 * Where submissions go, set at build time:
 *   VITE_CONTACT_ENDPOINT  POST JSON endpoint (Formspree, a Lambda, etc.). Preferred.
 *   VITE_CONTACT_EMAIL     Fallback: opens the visitor's email app addressed here.
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
const EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined

const TOPICS = [
  'Bring Sideby to my neighbourhood',
  'Partnerships & local organisations',
  'Press',
  'Something else',
] as const

type Values = { name: string; email: string; topic: string; message: string; consent: boolean; company: string }
type Errors = Partial<Record<keyof Values, string>>
type Status = 'idle' | 'sending' | 'sent' | 'error'

const EMPTY: Values = { name: '', email: '', topic: TOPICS[0], message: '', consent: false, company: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Please tell us your name.'
  else if (v.name.trim().length > 100) e.name = 'That name is a bit long — 100 characters max.'
  if (!v.email.trim()) e.email = 'We need an email address to reply to you.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'That doesn’t look like a valid email address.'
  if (v.message.trim().length < 10) e.message = 'Add a little more detail (at least 10 characters).'
  else if (v.message.length > 3000) e.message = 'Please keep it under 3,000 characters.'
  if (!v.consent) e.consent = 'Please agree so we can use your details to reply.'
  return e
}

async function send(v: Values): Promise<'sent' | 'mail'> {
  const payload = { name: v.name.trim(), email: v.email.trim(), topic: v.topic, message: v.message.trim(), source: 'sideby-landing' }
  if (ENDPOINT) {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 15000)
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      })
      if (!res.ok) throw new Error(`Contact endpoint responded ${res.status}`)
      return 'sent'
    } finally {
      clearTimeout(timer)
    }
  }
  if (EMAIL) {
    const body = `${payload.message}\n\n— ${payload.name} (${payload.email})`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`[Sideby] ${payload.topic}`)}&body=${encodeURIComponent(body)}`
    return 'mail'
  }
  throw new Error('Contact form is not configured: set VITE_CONTACT_ENDPOINT or VITE_CONTACT_EMAIL.')
}

export function ContactForm() {
  const id = useId()
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [mode, setMode] = useState<'sent' | 'mail'>('sent')
  const formRef = useRef<HTMLFormElement>(null)

  if (!ENDPOINT && !EMAIL) {
    return <p className="form-card">Contact options are coming soon.</p>
  }

  const set = <K extends keyof Values>(key: K, val: Values[K]) => {
    const next = { ...values, [key]: val }
    setValues(next)
    if (touched[key]) setErrors(validate(next))
  }
  const blur = (key: keyof Values) => {
    setTouched((t) => ({ ...t, [key]: true }))
    setErrors(validate(values))
  }
  const err = (key: keyof Values) => (touched[key] ? errors[key] : undefined)
  const fid = (key: string) => `${id}-${key}`

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(values)
    setErrors(found)
    setTouched({ name: true, email: true, message: true, consent: true })
    const first = (Object.keys(found) as (keyof Values)[])[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    // Bots fill the hidden field; pretend it worked.
    if (values.company) {
      setStatus('sent')
      return
    }
    setStatus('sending')
    try {
      setMode(await send(values))
      setStatus('sent')
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-card" role="status" aria-live="polite">
        <div className="form-success">
          <img src="/sideby-icon.svg" alt="" width={64} height={64} />
          <h3>{mode === 'sent' ? 'Message sent — thank you!' : 'Your email app should be opening'}</h3>
          <p>
            {mode === 'sent'
              ? `We’ll get back to you at ${values.email.trim()}, usually within two working days.`
              : 'Just press send there and we’ll reply as soon as we can.'}
          </p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setValues(EMPTY)
              setTouched({})
              setErrors({})
              setStatus('idle')
            }}
          >
            Send another message
          </button>
        </div>
      </div>
    )
  }

  return (
    <form ref={formRef} className="form-card" onSubmit={onSubmit} noValidate aria-describedby={status === 'error' ? fid('alert') : undefined}>
      {status === 'error' && (
        <div className="form-alert error" role="alert" id={fid('alert')}>
          <span aria-hidden="true">⚠️</span>
          <span>
            Sorry, your message didn’t go through. Please try again in a moment
            {EMAIL ? (
              <>
                , or email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </>
            ) : null}
            .
          </span>
        </div>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor={fid('name')}>Your name</label>
          <input
            id={fid('name')}
            name="name"
            className="input"
            autoComplete="name"
            maxLength={100}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={!!err('name')}
            aria-describedby={err('name') ? fid('name-err') : undefined}
            placeholder="Alex Martin"
          />
          {err('name') && <p className="field-error" id={fid('name-err')}>{err('name')}</p>}
        </div>

        <div className="field">
          <label htmlFor={fid('email')}>Email</label>
          <input
            id={fid('email')}
            name="email"
            type="email"
            inputMode="email"
            className="input"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={!!err('email')}
            aria-describedby={err('email') ? fid('email-err') : undefined}
            placeholder="you@example.com"
          />
          {err('email') && <p className="field-error" id={fid('email-err')}>{err('email')}</p>}
        </div>

        <div className="field full">
          <label htmlFor={fid('topic')}>What’s it about?</label>
          <select id={fid('topic')} name="topic" className="input" value={values.topic} onChange={(e) => set('topic', e.target.value)}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="field full">
          <label htmlFor={fid('message')}>Message</label>
          <textarea
            id={fid('message')}
            name="message"
            className="input"
            maxLength={3000}
            value={values.message}
            onChange={(e) => set('message', e.target.value)}
            onBlur={() => blur('message')}
            aria-invalid={!!err('message')}
            aria-describedby={err('message') ? fid('message-err') : fid('message-hint')}
            placeholder="Tell us about your street, your idea, or your question…"
          />
          {err('message') ? (
            <p className="field-error" id={fid('message-err')}>{err('message')}</p>
          ) : (
            <p className="field-hint" id={fid('message-hint')}>{values.message.length}/3000</p>
          )}
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor={fid('company')}>Company</label>
          <input id={fid('company')} name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set('company', e.target.value)} />
        </div>

        <div className="field full">
          <label className="consent">
            <input
              type="checkbox"
              name="consent"
              checked={values.consent}
              onChange={(e) => {
                set('consent', e.target.checked)
                setTouched((t) => ({ ...t, consent: true }))
              }}
              aria-invalid={!!err('consent')}
              aria-describedby={err('consent') ? fid('consent-err') : undefined}
            />
            <span>
              I agree that Sideby may use these details to reply to my message, as described in the{' '}
              <a href="/privacy/" target="_blank" rel="noopener">
                privacy policy
              </a>
              . We never add you to a mailing list.
            </span>
          </label>
          {err('consent') && <p className="field-error" id={fid('consent-err')}>{err('consent')}</p>}
        </div>

        <div className="form-footer full">
          <small>We usually reply within two working days.</small>
          <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
            {status === 'sending' ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending…
              </>
            ) : (
              'Send message'
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
