import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { BRAND, SCENES, type Scene } from './content'
import { ChatWindow } from './components/ChatWindow'
import { ContactForm } from './components/ContactForm'
import { SceneRail } from './components/SceneRail'
import { Logo, SiteFooter } from './components/Brand'

const N = SCENES.length
const RAIL_STOPS = [...SCENES.map((s) => ({ id: s.id, label: s.label })), { id: 'contact', label: 'Contact us' }]

function canUse3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    const probe = document.createElement('canvas')
    return !!(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const [use3D] = useState(canUse3D)
  const [loaded, setLoaded] = useState(!use3D)
  const [scene, setScene] = useState(0)
  const [railProgress, setRailProgress] = useState(0)
  const [pastFlight, setPastFlight] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const contactRef = useRef<HTMLElement>(null)
  const progressRef = useRef(0)

  // Scroll → flight progress (read by the 3D loop) + rail state.
  useEffect(() => {
    if (!use3D) return
    let raf = 0
    const measure = () => {
      raf = 0
      const track = trackRef.current
      if (!track) return
      const max = track.offsetHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      progressRef.current = p
      const past = scrollY > max + innerHeight * 0.25
      setPastFlight(past)
      // Rail: N-1 segments through the flight, one more to the contact section.
      const contactTop = contactRef.current?.offsetTop ?? max + innerHeight
      const toContact = Math.min(1, Math.max(0, (scrollY - max) / Math.max(1, contactTop - max)))
      setRailProgress((p * (N - 1) + toContact) / N)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [use3D])

  // Build the 3D world once the brand font is ready (it's drawn into the bubbles).
  useEffect(() => {
    if (!use3D || !canvasRef.current) return
    let disposed = false
    let world: { dispose: () => void } | undefined
    const canvas = canvasRef.current
    // Never hold visitors on the loader: the copy works without the world.
    const failSafe = window.setTimeout(() => setLoaded(true), 3000)
    Promise.all([import('./world/createWorld'), document.fonts.load('600 44px Geist').catch(() => undefined)]).then(([{ createWorld }]) => {
      if (disposed) return
      try {
        world = createWorld({ canvas, scenes: SCENES, getProgress: () => progressRef.current, onSceneChange: setScene })
      } catch (error) {
        console.error('3D world failed to start', error)
      }
      setTimeout(() => setLoaded(true), 250)
    })
    return () => {
      disposed = true
      clearTimeout(failSafe)
      world?.dispose()
    }
  }, [use3D])

  const scrollToTop = useCallback(() => window.scrollTo({ top: 0, behavior: 'smooth' }), [])

  const goTo = useCallback((i: number) => {
    if (i >= N) {
      contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    const track = trackRef.current
    if (!track) return
    const max = track.offsetHeight - innerHeight
    window.scrollTo({ top: (i / (N - 1)) * max, behavior: 'smooth' })
  }, [])

  const goToContact = (e: MouseEvent) => {
    e.preventDefault()
    goTo(N)
  }

  const railCurrent = pastFlight ? N : scene

  return (
    <>
      <a href="#contact" className="skip-link">
        Skip to contact form
      </a>

      {use3D && (
        <div className="loader" data-done={loaded} aria-hidden="true">
          <img src="/sideby-icon.svg" alt="" width={56} height={56} />
        </div>
      )}

      <header className="site-header">
        <div className="site-header-inner">
          <Logo onClick={scrollToTop} />
          <nav className="site-nav" aria-label="Main">
            <a href="#how" onClick={(e) => { if (use3D) { e.preventDefault(); goTo(1) } }}>
              How it works
            </a>
            <a href="#contact" onClick={goToContact}>
              Contact
            </a>
            <a href="#contact" className="btn btn-primary btn-sm" onClick={goToContact}>
              Get in touch
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {use3D ? (
          <>
            <canvas ref={canvasRef} className="world-canvas" aria-hidden="true" />
            <div className="world-fade" aria-hidden="true" />

            <div className="overlays" data-hidden={pastFlight}>
              {SCENES.map((s, i) => (
                <ScenePanel key={s.id} scene={s} index={i} active={!pastFlight && scene === i} onTour={() => goTo(1)} onContact={goToContact} />
              ))}
            </div>

            <SceneRail stops={RAIL_STOPS} current={railCurrent} progress={railProgress} onSelect={goTo} />

            <div ref={trackRef} id="how" className="flight-track" style={{ height: `${N * 100}vh` }} />
          </>
        ) : (
          <StaticStories />
        )}

        <section ref={contactRef} id="contact" className="page-section contact" aria-labelledby="contact-title">
          <div className="container contact-grid">
            <div className="contact-intro">
              <p className="eyebrow">Contact us</p>
              <h2 id="contact-title">Let’s bring your street together.</h2>
              <p>
                Want Sideby in your neighbourhood, run a local organisation, or just have a question? Send us a message and a real person
                will get back to you.
              </p>
              <ul className="contact-points">
                <li>
                  <span className="ic tone-brand" aria-hidden="true">🏘️</span>
                  <div>
                    <b>Neighbourhoods</b>
                    <span>Tell us where you live and we’ll help you get started.</span>
                  </div>
                </li>
                <li>
                  <span className="ic tone-teal" aria-hidden="true">🤝</span>
                  <div>
                    <b>Local organisations</b>
                    <span>Community centres, associations and councils welcome.</span>
                  </div>
                </li>
                <li>
                  <span className="ic tone-sun" aria-hidden="true">📰</span>
                  <div>
                    <b>Press</b>
                    <span>Interviews, assets and the story behind {BRAND.assistant}.</span>
                  </div>
                </li>
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <SiteFooter onTop={scrollToTop} onContact={goToContact} />
    </>
  )
}

type PanelProps = {
  scene: Scene
  index: number
  active: boolean
  onTour: () => void
  onContact: (e: MouseEvent) => void
}

function ScenePanel({ scene: s, index, active, onTour, onContact }: PanelProps) {
  const hero = index === 0
  const last = index === N - 1
  const Title = hero ? 'h1' : 'h2'
  return (
    <section
      className={`scene-panel${hero ? ' is-hero' : ''}${s.chat ? ' has-chat' : ''}`}
      data-active={active}
      aria-hidden={!active}
      inert={!active}
    >
      <div className="scene-copy">
        <Title className="scene-title">{s.title}</Title>
        <p className="scene-body">{s.body}</p>
        {(hero || last) && (
          <div className="scene-actions">
            <a href="#contact" className="btn btn-primary" onClick={onContact}>
              {hero ? 'Get in touch' : 'Contact us'}
            </a>
            {hero && (
              <button type="button" className="btn btn-ghost" onClick={onTour}>
                See how it works
              </button>
            )}
          </div>
        )}
        {hero && (
          <p className="scroll-cue" aria-hidden="true">
            <span /> Scroll to explore the neighbourhood
          </p>
        )}
      </div>
      {s.chat && <ChatWindow messages={s.chat} active={active} />}
    </section>
  )
}

/** Shown with reduced motion or without WebGL: same story, no 3D. */
function StaticStories() {
  return (
    <section className="page-section stories" id="how">
      <div className="container">
        <h1>{SCENES[0].title}</h1>
        <p className="lead">{SCENES[0].body}</p>
        {SCENES.filter((s) => s.chat).map((s) => (
          <article key={s.id} className="story">
            <div>
              <h2 className="scene-title">{s.title}</h2>
              <p className="scene-body">{s.body}</p>
            </div>
            <ChatWindow messages={s.chat!} active instant />
          </article>
        ))}
      </div>
    </section>
  )
}
