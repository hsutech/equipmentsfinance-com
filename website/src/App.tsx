import { useState, useRef, useEffect } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Star,
  Menu,
  X,
  ShieldCheck,
  MapPin,
  Mail,
  Plus,
} from 'lucide-react'
import {
  Store,
  Banknote,
  Landmark,
  WalletCards,
  Building2,
  Truck,
  HardHat,
  Tractor,
  Files,
  Stethoscope,
  BriefcaseBusiness,
} from 'lucide-react'
import { createContext, useContext } from 'react'
import Funding from './Funding'
import reviews from './reviews.json'
import Calculator from './Calculator'
import { missing, type Site, type Page } from './types'
const Context = createContext<Site>(null!)
const icons: Record<string, typeof Star> = {
  Store,
  Banknote,
  Landmark,
  WalletCards,
  Building2,
  Truck,
  HardHat,
  Tractor,
  Files,
  Stethoscope,
  BriefcaseBusiness,
}
function Brand() {
  const { brand, mark } = useContext(Context)
  return (
    <a href="/" className="brand" aria-label={brand.name + ' home'}>
      <img width="40" height="40" src={mark} alt="" />
      {brand.name}
    </a>
  )
}
function Header({ home }: { home: boolean }) {
  const { brand: b } = useContext(Context)
  const products = b.products.map(([title, path, , icon]) => ({ title, path, icon: icons[icon] }))
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const close = () => {
    setOpen(false)
    setExpanded(false)
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!bar.current?.contains(e.target as Node)) close()
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (expanded) {
          setExpanded(false)
          document.getElementById('funding-menu')?.focus()
        } else if (open) {
          close()
          document.getElementById('nav-toggle')?.focus()
        }
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open, expanded])
  return (
    <header
      ref={bar}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) close()
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav id="navigation" className={open ? 'active' : ''} aria-label="Main">
          <div className="dropdown">
            <button id="funding-menu" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              Funding Options <ChevronDown size={15} />
            </button>
            {expanded && (
              <div className="pop">
                {products.map((p) => (
                  <a key={p.path} href={p.path}>
                    <p.icon size={19} />
                    {p.title}
                  </a>
                ))}
                <a href="/#options">
                  View all options <ArrowRight size={16} />
                </a>
              </div>
            )}
          </div>
          <a href="/#process">How It Works</a>
          <a href="/#reviews">Reviews</a>
          <a href={b.blog}>Resources</a>
          <a href={b.contact}>Contact</a>
        </nav>
        <div className="actions">
          <a
            href={home ? '#finder' : '/#finder'}
            className="primary"
            onClick={() => {
              if (home)
                document.querySelector<HTMLAnchorElement>('#finder a')?.focus({ preventScroll: true })
            }}
          >
            See My Options <ArrowRight size={17} />
          </a>
          <button
            id="nav-toggle"
            className="toggle"
            aria-controls="navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => {
              if (open) close()
              else {
                setOpen(true)
                requestAnimationFrame(() => document.getElementById('funding-menu')?.focus())
              }
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Footer() {
  const { brand: b } = useContext(Context)
  return (
    <footer>
      <div className="wrap">
        <div className="footgrid">
          <div>
            <Brand />
            <p>{b.address || b.eyebrow}</p>
          </div>
          <div>
            <strong>Funding options</strong>
            {b.products.map(([title, path]) => (
              <a key={path} href={path}>
                {title}
              </a>
            ))}
          </div>
          <div>
            <strong>Explore</strong>
            <a href="/#process">How it works</a>
            <a href="/#reviews">Reviews</a>
            <a href={b.blog}>Resources</a>
            {b.links.map(([title, path]) => (
              <a key={path} href={path}>
                {title}
              </a>
            ))}
          </div>
          <div>
            <strong>Get in touch</strong>
            <a href={b.contact}>Contact {b.name}</a>
            {b.email && <a href={'mailto:' + b.email}>{b.email}</a>}
            <a href={b.apply}>Explore funding</a>
          </div>
        </div>
        <div className="fine">
          © {new Date().getFullYear()} {b.name}.
        </div>
      </div>
    </footer>
  )
}
function Hero({ homepage }: { homepage: boolean }) {
  const { brand: b } = useContext(Context)
  return (
    <section className="intro">
      <div className="wrap introGrid">
        <div className="headline">
          <div className="kicker">{b.eyebrow}</div>
          <h1>
            {b.line1}
            <br />
            <em>
              {b.line2}
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M4 16Q130 -2 291 11Q137 3 15 17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h1>
          <p>{b.sub}</p>
        </div>
        <Funding homepageUrl={homepage ? b.homepageFundingUrl : undefined} />
        <div className="portrait">
          <div className="photo" aria-hidden="true" />
          <svg
            className="rays"
            viewBox="0 0 90 86"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
          >
            <path d="M11 62 39 67M25 21 54 46M69 7 73 30" />
          </svg>
          <div className="photoNote">
            <span>
              <ShieldCheck size={27} strokeWidth={1.8} />
            </span>
            <div>
              <strong>No credit check</strong>
              <small>to choose an amount</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
function Reviews() {
  const { reviewPhotos } = useContext(Context)
  const [expanded, setExpanded] = useState<number[]>([])
  return (
    <section className="reviews" id="reviews" aria-labelledby="review-heading">
      <div className="wrap">
        <div className="reviewHead">
          <h2 id="review-heading">Borrower reviews</h2>
          <a className="source" href="https://wiselending.io/" target="_blank" rel="noopener noreferrer">
            Review summaries from our partner <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="reviewGrid">
          {reviews.map((r, i) => (
            <article key={r.name}>
              <div className="reviewTop">
                <img
                  className="reviewPhoto"
                  src={reviewPhotos?.[r.photo] ?? r.photo}
                  width="56"
                  height="56"
                  alt=""
                  loading="lazy"
                />
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.role}</small>
                </div>
                <div className="stars" role="img" aria-label="5 out of 5 stars on the source site">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={16} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
              </div>
              <p id={'review-' + i}>“{expanded.includes(i) ? r.full : r.short}”</p>
              <button
                type="button"
                aria-expanded={expanded.includes(i)}
                aria-controls={'review-' + i}
                onClick={() =>
                  setExpanded((ids) => (ids.includes(i) ? ids.filter((id) => id !== i) : [...ids, i]))
                }
              >
                {expanded.includes(i) ? 'Show less' : 'Read more'} <ChevronDown size={15} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
function Options() {
  const { brand: b } = useContext(Context)
  return (
    <section className="wrap block" id="options">
      <div className="center">
        <div className="kicker">Funding options</div>
        <h2>{b.options}</h2>
      </div>
      <div className="options">
        {b.products.map(([title, path, desc, icon]) => {
          const Icon = icons[icon]
          return (
            <a key={path} href={path}>
              <div className="symbol">
                <Icon size={32} strokeWidth={1.55} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span className="textlink">
                Learn more <ArrowRight size={17} />
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
function Home({ homepage }: { homepage: boolean }) {
  const { brand: b } = useContext(Context)
  const steps = [
    [
      'Choose a range',
      'Start with the amount your business needs. An estimate is enough to take the first step.',
    ],
    [
      'Share your business details',
      'Your amount carries over to the application partner. Add your business details and review the request before sending it.',
    ],
    [
      'Compare the terms',
      'If you receive an offer, look at the cash you’ll get, the total you’ll repay and when each payment is due.',
    ],
  ]
  const faq = [
    b.faq,
    [
      'Does choosing an amount affect my credit?',
      'Choosing a range here doesn’t run a credit check. Read the credit authorization on the next site before you submit any information.',
    ],
    [
      'Can I get started without paperwork?',
      'Yes. Pick a range to begin. The application partner will tell you what documents are needed for a full review.',
    ],
    [
      'How soon could I receive funds?',
      'Timing depends on the provider, your documents and the review. Check the expected deposit date before making commitments to a supplier.',
    ],
  ]
  return (
    <>
      <Hero homepage={homepage} />
      <Reviews />
      <Options />
      <section id="advantages" className="story">
        <div className="wrap block split">
          <div>
            <div className="kicker">Before you borrow</div>
            <h2>{b.why}</h2>
          </div>
          <div>
            <p>{b.example}</p>
            <p>{b.tip}</p>
            <a className="textlink" href={b.key === 'flexi' ? '/loan-programs/' : b.blog}>
              {b.key === 'flexi' ? 'Review property programs' : 'Read the financing guides'}{' '}
              <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>
      <section id="process">
        <div className="wrap block" id="how-it-works">
          <div className="kicker">How it works</div>
          <h2>What happens after you choose an amount?</h2>
          <div className="steps">
            {steps.map(([title, body], i) => (
              <div key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <a className="primary" href="#finder">
            See My Options <ArrowRight size={17} />
          </a>
        </div>
      </section>
      <section className="wrap block split">
        <div>
          <div className="kicker">FAQ</div>
          <h2>Common questions</h2>
          <a className="textlink" href={b.contact}>
            Contact {b.name} <ArrowRight size={17} />
          </a>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={20} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      {b.key === 'lift' && (
        <section className="wrap partner" id="broker">
          <h2>Refer a business owner</h2>
          <p>
            For referral partnerships, introduce your firm and the types of businesses you work with.
            Leave client details out of the first email.
          </p>
          <a href={'mailto:' + b.email + '?subject=Referral%20partner%20inquiry'} className="textlink">
            Contact broker support <ArrowRight size={16} />
          </a>
        </section>
      )}
    </>
  )
}
function Banner({ page }: { page: Page }) {
  const { brand: b } = useContext(Context)
  return (
    <section className="banner">
      <div className="city" aria-hidden="true" />
      <div className="wrap">
        <div className="kicker">{b.name}</div>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>
    </section>
  )
}
function Blog({ page }: { page: Page }) {
  const { pages, brand: b } = useContext(Context)
  return (
    <>
      <Banner page={page} />
      <section className="wrap block guides">
        {b.key === 'dream' && (
          <a className="textlink" href="/business-term-loan/#calculator">
            Estimate monthly loan payments <ArrowRight size={17} />
          </a>
        )}
        {Object.entries(pages)
          .filter(([, v]) => v.kind === 'post')
          .map(([url, p]) => (
            <a className="guide" href={url} key={url}>
              <div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
              </div>
              <ArrowUpRight />
            </a>
          ))}
      </section>
    </>
  )
}
function Contact({ page }: { page: Page }) {
  const { brand: b } = useContext(Context)
  return (
    <>
      <Banner page={page} />
      <div className="wrap block steps contact">
        {b.email && (
          <div>
            <Mail />
            <h3>Write to us</h3>
            <a href={'mailto:' + b.email}>{b.email}</a>
          </div>
        )}
        {b.address && (
          <div>
            <MapPin />
            <h3>Office</h3>
            <p>{b.address}</p>
          </div>
        )}
        {b.key === 'blue' && (
          <>
            <div>
              <h3>Office hours</h3>
              <p>Monday to Friday, 9 am to 5 pm Eastern. Saturday by appointment.</p>
            </div>
            <div>
              <h3>Stay in touch</h3>
              <a href="https://www.linkedin.com/in/johnkimatl/">John Kim on LinkedIn</a>
            </div>
          </>
        )}
      </div>
      <div className="wrap notice">
        <p>Ready to explore funding?</p>
        <a href="/#finder" className="primary">
          See My Options <ArrowRight size={17} />
        </a>
      </div>
    </>
  )
}
function Content({ page, path }: { page: Page; path: string }) {
  const { brand: b } = useContext(Context)
  return (
    <div className="wrap block reading post">
      <article>
        <a className="kicker" href={page.kind === 'post' ? b.blog : '/'}>
          {page.kind === 'post' ? 'Resources' : b.name}
        </a>
        <h1>{page.title}</h1>
        {page.date && (
          <small>
            {b.name} Editorial Team · {page.date}
          </small>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: page.body || '' }} />
        {path === '/business-term-loan/' && <Calculator />}
        <a className="textlink" href={b.blog}>
          More resources <ArrowRight size={17} />
        </a>
      </article>
      <aside>
        <h3>Explore business funding</h3>
        <p>Start with the amount your business needs.</p>
        <a className="primary" href="/#finder">
          See My Options <ArrowRight size={17} />
        </a>
      </aside>
    </div>
  )
}
export default function App({ site, path }: { site: Site; path: string }) {
  const page = site.pages[path] || missing
  const home = ['home', 'apply'].includes(page.kind)
  return (
    <Context.Provider value={site}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header home={home} />
      <main id="main">
        {home ? (
          <Home homepage={path === '/'} />
        ) : page.kind === 'contact' ? (
          <Contact page={page} />
        ) : page.kind === 'blog' ? (
          <Blog page={page} />
        ) : page === missing ? (
          <div className="wrap block">
            <h1>Page not found</h1>
            <a href="/" className="primary">
              Return home
            </a>
          </div>
        ) : (
          <Content page={page} path={path} />
        )}
      </main>
      <div id="contact">
        <Footer />
      </div>
    </Context.Provider>
  )
}
