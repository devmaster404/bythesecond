import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useSettings, useToast, useTheme, useFrame, Live, valueAt, fmtCounter, LOADED_AT } from '../lib/app'
import { perSecond, fmt, chunkFor, PER_S, PER_LABEL, words, type Timeframe, type Per } from '../lib/rate'
import { COUNTERS, counterById, type Counter } from '../data/counters'
import { PEOPLE } from '../data/people'
import { LogoMark } from './logos'
import { savePng } from '../lib/png'

export const MAIN_NAV: [string, string][] = [['/', 'Home'], ['/wealth', 'Wealth'], ['/spend', 'Spend their money'], ['/tech', 'Tech'], ['/earth', 'Earth'], ['/compare', 'Compare']]
export const MORE_NAV: [string, string][] = [['/session', 'Since you arrived'], ['/focus', 'Focus'], ['/life', 'Your life'], ['/predict', 'Predict'], ['/higher', 'Higher or lower'], ['/tools', 'Tools'], ['/settings', 'Settings'], ['/logos', 'Logo options']]
const ALL_NAV = [...MAIN_NAV, ...MORE_NAV]

/* ---------- modal ---------- */
export function Modal({ open, onClose, label, children, wide }: { open: boolean; onClose: () => void; label: string; children: ReactNode; wide?: boolean }) {
  const card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    document.documentElement.classList.add('lock'); card.current?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); document.documentElement.classList.remove('lock'); prev?.focus?.() }
  }, [open, onClose])
  if (!open) return null
  return <div className="modal open"><div className="modal-bg" onClick={onClose} />
    <div ref={card} className={'modal-card ' + (wide ? '' : 'studio-card')} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
      <button className="m-close icon-btn" type="button" onClick={onClose} aria-label="Close">✕</button>{children}
    </div></div>
}

/* ---------- RTX Studios ---------- */
const SITES = [
  { n: 'Days Until', d: 'Countdowns to any date, holiday or event, with shareable themes and a calm, readable design.', u: 'https://days-until-3pa.pages.dev', c: '#c2410c', i: 'D' },
  { n: 'Who Knows', d: 'A public place to post questions and share answers. No sign-in needed.', u: 'https://whoknows-app.pages.dev', c: '#121110', i: '?' },
  { n: 'Rigscope', d: 'Simulate and compare GPU and RAM builds with real frame pacing.', u: 'https://rigscope.pages.dev', c: '#c2410c', i: 'R' },
]
const AVATAR = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#1b1a19"/><circle cx="60" cy="46" r="20" fill="#bdb6ad"/><path d="M20 112c4-26 22-38 40-38s36 12 40 38z" fill="#bdb6ad"/><rect x="38" y="92" width="44" height="16" rx="8" fill="#c2410c"/><text x="60" y="104" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="#fff">RTX</text></svg>')
function Studio({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Modal open={open} onClose={onClose} label="RTX Studios">
    <div className="studio-top"><img className="avatar" src="/profile.jpg" alt="RTX Studios profile picture" width={112} height={112} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = AVATAR }} />
      <div><p className="caps">Designer and developer</p><h2 className="h1">RTX Studios</h2></div></div>
    <div className="studio-body">
      <div><h3 className="h3">About me</h3><p className="muted" style={{ marginTop: 'var(--s2)' }}>I design and build small, fast web tools with a calm, editorial look: warm neutrals, sharp type and no clutter. Everything I make works on any screen, needs no sign-in, and is built to be clear at a glance. By The Second, Days Until, Who Knows and Rigscope share the same design language and the same care for detail.</p></div>
      <div><h3 className="h3" style={{ marginBottom: 'var(--s3)' }}>Other sites I've designed</h3>
        <div className="grid" style={{ gap: 'var(--s3)' }}>{SITES.map(x => <a key={x.n} className="site-link" href={x.u} target="_blank" rel="noopener noreferrer">
          <span className="site-ico" style={{ background: x.c }} aria-hidden="true">{x.i}</span>
          <span><b style={{ fontWeight: 500 }}>{x.n}</b><br /><span className="small muted">{x.d}</span></span>
          <span className="btn btn--ghost btn--sm">Visit</span></a>)}</div></div>
    </div>
  </Modal>
}

/* ---------- search palette ---------- */
function Palette({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: string }) {
  const [q, setQ] = useState(''), [i, setI] = useState(0), nav = useNavigate()
  useEffect(() => { if (open) { setQ(initial); setI(0) } }, [open, initial])
  const ql = q.toLowerCase().trim()
  const res: { label: string; sub: string; to: string }[] = [
    ...ALL_NAV.map(([to, l]) => ({ label: l, sub: 'Page', to })),
    ...COUNTERS.map(c => ({ label: c.label, sub: c.group, to: `/${c.page}#${c.id}` })),
    ...PEOPLE.map(p => ({ label: `Spend ${p.name}'s money`, sub: 'Spend their money', to: `/spend?p=${p.id}` })),
  ].filter(r => !ql || (r.label + ' ' + r.sub).toLowerCase().includes(ql)).slice(0, 40)
  const go = (to: string) => { onClose(); nav(to) }
  return <Modal open={open} onClose={onClose} label="Search">
    <div className="pal">
      <input className="input" autoFocus placeholder="Search counters, people and pages" value={q} aria-label="Search"
        onChange={e => { setQ(e.target.value); setI(0) }}
        onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(x + 1, res.length - 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(x - 1, 0)) } if (e.key === 'Enter' && res[i]) go(res[i].to) }} />
      <ul className="pal-list" role="listbox" aria-label="Results">{res.map((r, n) => <li key={r.to + r.label} role="option" aria-selected={n === i}>
        <button type="button" onClick={() => go(r.to)} onMouseEnter={() => setI(n)}><span>{r.label}</span><span className="small muted">{r.sub}</span></button></li>)}
        {!res.length && <li className="muted small" style={{ padding: 'var(--s4)' }}>Nothing matches “{q}”.</li>}</ul>
    </div>
  </Modal>
}

/* ---------- icons (Days Until uses thin stroke icons) ---------- */
const I = (d: string) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
export const ICON = {
  menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  gear: I('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: I('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>'),
  plus: I('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  star: I('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),
  check: I('<path d="m5 12 5 5 9-10"/>'),
}

/* ---------- header (Days Until layout: menu + logo + date | tabs | tools) ---------- */
export const TABS: [string, string][] = [['/', 'Home'], ['/wealth', 'Wealth'], ['/tech', 'Tech'], ['/earth', 'Earth'], ['/compare', 'Compare']]
function Header({ onSearch }: { onSearch: () => void }) {
  const { dark, toggle } = useTheme(), s = useSettings(), [drawer, setDrawer] = useState(false), loc = useLocation()
  useEffect(() => { setDrawer(false) }, [loc.pathname])
  const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  return <header className="hdr"><div className="wrap hdr-in">
    <div className="hdr-brand">
      <button className="icon-btn menu-btn" type="button" aria-label="All pages" aria-expanded={drawer} onClick={() => setDrawer(d => !d)}>{ICON.menu}</button>
      <Link className="logo" to="/" aria-label="By The Second home"><LogoMark id={s.logo} size={30} /><span>By The Second</span></Link>
      <span className="hdr-date">{date}</span>
    </div>
    <nav className="tabs" aria-label="Main">{TABS.map(([to, l]) => <NavLink key={to} to={to} end className="tab">{l}</NavLink>)}</nav>
    <div className="hdr-tools">
      <Link className="btn btn--sm btn-new" to="/spend">{ICON.plus}<span>Spend a fortune</span></Link>
      <button className="icon-btn" type="button" onClick={onSearch} aria-label="Search (Ctrl K)">{ICON.search}</button>
      <button className="icon-btn" type="button" onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? ICON.sun : ICON.moon}</button>
      <NavLink className="icon-btn" to="/settings" aria-label="Settings">{ICON.gear}</NavLink>
    </div>
  </div>
    {drawer && <nav className="drawer" aria-label="All pages"><div className="wrap">{ALL_NAV.map(([to, l]) => <NavLink key={to} to={to} end className="drawer-item">{l}</NavLink>)}</div></nav>}
  </header>
}

/* ---------- milestone toasts (site-wide, one clock) ---------- */
const MILESTONES = [30, 60, 120, 300, 600, 1800, 3600]
function Milestones() {
  const toast = useToast(), hit = useRef(0)
  useFrame(now => {
    const s = (now - LOADED_AT) / 1000, m = MILESTONES[hit.current]
    if (m !== undefined && s >= m) {
      hit.current++
      const c = counterById(['births', 'google', 'phones', 'coffee', 'lightning', 'p-musk', 'emails'][hit.current % 7])!
      const label = m < 60 ? `${m} seconds` : m < 3600 ? `${m / 60} minute${m > 60 ? 's' : ''}` : '1 hour'
      toast(`You've been here ${label}. ${c.label}: ${fmtCounter(c, perSecond(c.annual) * m, 'full')}${c.money ? '' : ' ' + c.unit} meanwhile.`)
    }
  })
  return null
}

/* ---------- footer ---------- */
function Footer({ onStudio }: { onStudio: () => void }) {
  return <footer className="ftr"><div className="wrap">
    <nav className="f-nav" aria-label="Footer">{ALL_NAV.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
    <div className="f-row">
      <p className="f-meta">By The Second turns yearly totals into live counters: each figure is a public yearly estimate divided over 31,536,000 seconds. Numbers are rounded estimates with their source and year in every (i), not live data. Nothing is tracked; settings stay in your browser.</p>
      <button className="rtx" type="button" onClick={onStudio}>Made by RTX Studios</button>
    </div></div></footer>
}

/* ---------- layout ---------- */
export function Layout() {
  const [search, setSearch] = useState(false), [initial, setInitial] = useState(''), [studio, setStudio] = useState(false), [help, setHelp] = useState(false), loc = useLocation(), nav = useNavigate()
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input,textarea,select')
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true) }
      else if (e.key === '?' && !typing) setHelp(true)
      else if (e.key.toLowerCase() === 'r' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { const c = COUNTERS[Math.floor(Math.random() * COUNTERS.length)]; nav(`/${c.page}#${c.id}`) }
    }
    const ev = (e: Event) => { setInitial((e as CustomEvent<string>).detail || ''); setSearch(true) }
    addEventListener('keydown', k); addEventListener('bts-search', ev)
    return () => { removeEventListener('keydown', k); removeEventListener('bts-search', ev) }
  }, [])
  useEffect(() => {
    if (loc.hash) { const el = document.getElementById(loc.hash.slice(1)); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); return } }
    scrollTo(0, 0)
  }, [loc.pathname, loc.hash])
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header onSearch={() => { setInitial(''); setSearch(true) }} />
    <main id="main"><Outlet /></main>
    <Footer onStudio={() => setStudio(true)} />
    <Palette open={search} initial={initial} onClose={() => setSearch(false)} />
    <Studio open={studio} onClose={() => setStudio(false)} />
    <Modal open={help} onClose={() => setHelp(false)} label="Keyboard shortcuts"><div className="m-body"><h2 className="h1">Keyboard shortcuts</h2>
      <div className="keys"><kbd>Ctrl K</kbd><span>Search every counter, person and page</span><kbd>?</kbd><span>Show this help</span><kbd>Esc</kbd><span>Close any popup</span><kbd>Space</kbd><span>Pause or resume every counter (on counter pages)</span><kbd>R</kbd><span>Jump to a random counter</span><kbd>F</kbd><span>Full screen in Focus</span></div></div></Modal>
    <Milestones />
  </>
}

/* ---------- controls bar ---------- */
export function Seg<T extends string>({ value, onChange, opts, label }: { value: T; onChange: (v: T) => void; opts: [T, string][]; label: string }) {
  return <div className="seg" role="group" aria-label={label}>{opts.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>)}</div>
}
export function Controls({ hideTf }: { hideTf?: boolean }) {
  const s = useSettings()
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === ' ' && !(e.target as HTMLElement).closest('input,textarea,select,button,a')) { e.preventDefault(); s.set({ paused: !s.paused }) } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [s])
  return <div className="controls">
    {!hideTf && <Seg<Timeframe> label="Count since" value={s.tf} onChange={tf => s.set({ tf })} opts={[['load', 'Since you arrived'], ['today', 'Today'], ['year', 'This year']]} />}
    <Seg label="Number format" value={s.mode} onChange={mode => s.set({ mode })} opts={[['full', '1,234,567'], ['compact', '1.23M'], ['words', '1.2 million']]} />
    <Seg<Per> label="Rate shown per" value={s.per} onChange={per => s.set({ per })} opts={[['s', '/s'], ['m', '/min'], ['h', '/hr'], ['d', '/day']]} />
    <button className="btn btn--ghost btn--sm" type="button" aria-pressed={s.paused} onClick={() => s.set({ paused: !s.paused })}>{s.paused ? 'Resume' : 'Pause'}</button>
  </div>
}

/* ---------- info popover ---------- */
export function Info({ c }: { c: Counter }) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('mousedown', out); addEventListener('keydown', esc)
    return () => { removeEventListener('mousedown', out); removeEventListener('keydown', esc) }
  }, [open])
  const r = perSecond(c.annual)
  return <div className="info" ref={ref}>
    <button className="mini" type="button" aria-expanded={open} aria-label={`About ${c.label}`} onClick={() => setOpen(o => !o)}>i</button>
    {open && <div className="pop" role="dialog" aria-label={`About ${c.label}`}>
      <p><b>{words(c.annual, c.money)}{c.money ? '' : ' ' + c.unit}</b> a year</p>
      <p className="small muted">{words(c.annual, c.money)} ÷ 31,536,000 s = <span className="num">{fmt(r, { money: c.money, dec: r < 10 ? 4 : 0 })}</span> per second</p>
      {c.note && <p className="small">{c.note}</p>}
      <p className="small muted">Source: {c.source} · {c.year}. Rounded estimate, spread evenly over the year.</p>
      <button className="btn btn--secondary btn--sm" type="button" onClick={() => shareCounter(c)}>Save as image</button>
    </div>}
  </div>
}

/* ---------- counter card ---------- */
export function CounterCard({ c, tf, big }: { c: Counter; tf?: Timeframe; big?: boolean }) {
  const s = useSettings(), toast = useToast(), bar = useRef<HTMLSpanElement>(null), eta = useRef<HTMLSpanElement>(null)
  const r = perSecond(c.annual), chunk = chunkFor(r), T = tf ?? s.tf
  useFrame(now => {
    const v = valueAt(c, T, now), p = (v % chunk) / chunk
    if (bar.current) bar.current.style.transform = `scaleX(${p})`
    if (eta.current) { const t = ((1 - p) * chunk / r).toFixed(1) + ' s'; if (eta.current.textContent !== t) eta.current.textContent = t }
  })
  const pinned = s.pins.includes(c.id)
  return <article className={'ccard' + (big ? ' big' : '')} id={c.id}>
    <div className="ccard-top"><span className="caps">{c.group}</span>
      <div className="ccard-tools">
        <button className="mini" type="button" aria-pressed={pinned} aria-label={pinned ? `Unpin ${c.label}` : `Pin ${c.label} to Focus`} onClick={() => { if (!s.togglePin(c.id)) toast('Focus holds 6 counters. Unpin one first.'); else toast(pinned ? 'Removed from Focus' : 'Pinned to Focus') }}>{pinned ? '★' : '☆'}</button>
        <button className="mini" type="button" aria-label={`Copy a link to ${c.label}`} onClick={() => { navigator.clipboard?.writeText(`${location.origin}/${c.page}#${c.id}`); toast('Link copied') }}>⧉</button>
        <Info c={c} />
      </div></div>
    <h3 className="ccard-label">{c.label}</h3>
    <p className="ccard-val num"><Live get={n => fmtCounter(c, valueAt(c, T, n), s.mode)} />{!c.money && <span className="unit"> {c.unit}</span>}</p>
    <p className="small muted num">≈ {fmt(r * PER_S[s.per], { money: c.money, dec: r * PER_S[s.per] < 10 ? 2 : 0, mode: s.mode })} {c.money ? '' : c.unit + ' '}per {PER_LABEL[s.per]}</p>
    {s.perPerson && <p className="small muted num">Per person on Earth: <Live get={n => fmt(valueAt(c, T, n) / 8.2e9, { money: c.money, dec: 6 })} />{c.money ? '' : ' ' + c.unit}</p>}
    <div className="next"><span className="next-track"><span ref={bar} className="next-bar" /></span>
      <span className="small muted num">next {fmt(chunk, { money: c.money, dec: chunk < 1 ? 4 : 0 })} in <span ref={eta}>…</span></span></div>
  </article>
}

export function PageHead({ caps, title, lede, children }: { caps: string; title: string; lede?: string; children?: ReactNode }) {
  useEffect(() => { document.title = `${title} · By The Second` }, [title])
  return <section className="page-head"><div className="wrap"><p className="caps">{caps}</p><h1 className="h1">{title}</h1>{lede && <p className="lede">{lede}</p>}{children}</div></section>
}

/** A 1080×1080 image of one counter's value right now, in the site's style. */
function shareCounter(c: Counter) {
  const v = valueAt(c, 'year', Date.now()), y = new Date().getFullYear()
  savePng(`${c.id}.png`, 1080, 1080, (g, W) => {
    g.font = '500 30px "Space Grotesk"'; g.fillStyle = '#9b948b'; g.fillText(c.group.toUpperCase(), 72, 150)
    g.font = '400 64px Newsreader'; g.fillStyle = '#f4f1ec'; g.fillText(c.label, 72, 240)
    g.font = '400 30px "Space Grotesk"'; g.fillStyle = '#bdb6ad'; g.fillText(`So far in ${y}, as of ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`, 72, 300)
    const txt = fmtCounter(c, v, 'full'); let size = 120
    g.font = `400 ${size}px Newsreader`; while (g.measureText(txt).width > W - 144 && size > 40) { size -= 6; g.font = `400 ${size}px Newsreader` }
    g.fillStyle = '#f4f1ec'; g.fillText(txt, 72, 560)
    g.font = '400 34px "Space Grotesk"'; g.fillStyle = '#bdb6ad'; if (!c.money) g.fillText(c.unit, 72, 620)
    g.fillText(`About ${fmt(perSecond(c.annual), { money: c.money, dec: perSecond(c.annual) < 10 ? 2 : 0 })}${c.money ? '' : ' ' + c.unit} every second`, 72, 720)
    g.font = '400 24px "Space Grotesk"'; g.fillStyle = '#9b948b'; g.fillText(`Source: ${c.source}, ${c.year}. Rounded estimate.`, 72, 960)
  })
}
