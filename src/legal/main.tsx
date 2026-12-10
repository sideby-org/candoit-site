import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { Logo, SiteFooter } from '../components/Brand'
import { BRAND } from '../content'
import { COMPANY, LEGAL_PAGES } from './company'
import { DOCS } from './pages'

function LegalPage({ slug }: { slug: string }) {
  const doc = DOCS[slug]

  useEffect(() => {
    document.title = `${doc.title} · ${BRAND.name}`
  }, [doc])

  return (
    <>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header is-static">
        <div className="site-header-inner">
          <Logo />
          <nav className="site-nav" aria-label="Main">
            <a href="/#contact" className="btn btn-primary btn-sm">
              Get in touch
            </a>
          </nav>
        </div>
      </header>

      <main id="content" className="legal">
        <div className="container legal-grid">
          <aside className="legal-nav" aria-label="Legal documents">
            {LEGAL_PAGES.map((p) => (
              <a key={p.href} href={p.href} aria-current={p.href === `/${slug}/` ? 'page' : undefined}>
                {p.label}
              </a>
            ))}
          </aside>
          <article className="legal-doc">
            <p className="legal-updated">Last updated {COMPANY.lastUpdated}</p>
            <h1>{doc.title}</h1>
            <p className="legal-intro">{doc.intro}</p>
            {doc.body}
          </article>
        </div>
      </main>

      <SiteFooter />
    </>
  )
}

const root = document.getElementById('root')!
createRoot(root).render(
  <StrictMode>
    <LegalPage slug={root.dataset.page ?? 'privacy'} />
  </StrictMode>,
)
