import type { MouseEvent } from 'react'
import { BRAND } from '../content'
import { LEGAL_PAGES } from '../legal/company'

export function Logo({ href = '/', onClick }: { href?: string; onClick?: () => void }) {
  return (
    <a
      href={href}
      className="logo"
      aria-label={`${BRAND.name} home`}
      onClick={
        onClick
          ? (e) => {
              e.preventDefault()
              onClick()
            }
          : undefined
      }
    >
      <img src="/sideby-icon.svg" alt="" width={32} height={32} />
      {BRAND.name}
    </a>
  )
}

type FooterProps = {
  /** On the home page, scroll in place instead of navigating. */
  onTop?: () => void
  onContact?: (e: MouseEvent) => void
}

export function SiteFooter({ onTop, onContact }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo onClick={onTop} />
          <p>{BRAND.tagline}</p>
        </div>
        <nav aria-label="Site">
          <h2>Sideby</h2>
          <a href="/" onClick={onTop ? (e) => { e.preventDefault(); onTop() } : undefined}>
            Home
          </a>
          <a href="/#contact" onClick={onContact}>
            Contact us
          </a>
        </nav>
        <nav aria-label="Legal">
          <h2>Legal</h2>
          {LEGAL_PAGES.map((p) => (
            <a key={p.href} href={p.href}>
              {p.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} {BRAND.name}. Made in Brussels.
        </p>
      </div>
    </footer>
  )
}
