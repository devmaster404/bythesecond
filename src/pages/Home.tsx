import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { ICON } from '../components/ui'
import { Live, useFrame, useSettings, useToast, valueAt, fmtCounter } from '../lib/app'
import { fmt, perSecond, words, type Timeframe } from '../lib/rate'
import { COUNTERS, counterById } from '../data/counters'
import { ITEMS } from '../data/items'
import { PEOPLE, GROWTH } from '../data/people'

/* Sentence cards, Days Until style: "<number> babies have been born since you arrived." */
type Line = [id: string, before: string, after: string]
const ARRIVED: Line[] = [['births', '', ' babies have been born since you arrived.'], ['google', '', ' Google searches since you arrived.'], ['orbit', 'Earth has carried you ', ' km around the Sun.']]
const MONEY: Line[] = [['p-musk', "Elon Musk's fortune has grown ", ' since you arrived.'], ['usdebt', 'US national debt has grown ', ' since you arrived.'], ['apple', 'Apple has taken in ', ' since you arrived.']]
const YEAR_LINES: Line[] = [['phones', '', ' smartphones shipped so far this year.'], ['co2', '', ' tonnes of CO2 from fossil fuels this year.'], ['coffee', '', ' cups of coffee drunk this year.']]

function SentenceCard({ line: [id, before, after], tf }: { line: Line; tf: Timeframe }) {
  const c = counterById(id)!, s = useSettings(), toast = useToast(), r = perSecond(c.annual), pinned = s.pins.includes(id)
  return <article className="sc">
    <button className="icon-btn fav" type="button" aria-pressed={pinned} aria-label={pinned ? `Unpin ${c.label}` : `Pin ${c.label} to Focus`}
      onClick={() => toast(s.togglePin(id) ? (pinned ? 'Removed from Focus' : 'Pinned to Focus') : 'Focus holds 6 counters. Unpin one first.')}>{ICON.star}</button>
    <div className="sc-slot sc-slot--date"><span className="sd-m">Every second</span><span className="sd-d">{r >= 1e6 ? words(r, c.money).replace(/ \w+$/, '') : fmt(r, { money: c.money, dec: r < 10 ? 1 : 0, mode: 'compact' })}</span><span className="sd-e">{r >= 1e6 ? words(r).split(' ').pop() + ' ' : ''}{c.money ? '' : c.unit}</span></div>
    <div className="sc-body">
      <h3 className="sc-line">{before}<span className="n"><Live get={n => fmtCounter(c, valueAt(c, tf, n), s.mode)} /></span>{after}</h3>
      <div className="sc-meta"><span>{c.group}</span><span>{c.source}, {c.year}</span></div>
    </div>
    <Link className="sc-link" to={`/${c.page}#${c.id}`} aria-label={`Open ${c.label}`} />
  </article>
}

function Section({ title, sub, to, lines, tf }: { title: string; sub: string; to: string; lines: Line[]; tf: Timeframe }) {
  return <section className="wrap home-sec">
    <div className="sec-head"><div><h2 className="t-h3">{title}</h2><p className="small muted">{sub}</p></div>
      <Link className="btn btn--secondary btn--sm see-all" to={to}>See all {ICON.arrow}</Link></div>
    <div className="cards">{lines.map(l => <SentenceCard key={l[0]} line={l} tf={tf} />)}</div>
  </section>
}

export default function Home() {
  const nav = useNavigate(), [q, setQ] = useState(''), bar = useRef<HTMLElement>(null)
  useEffect(() => { document.title = 'By The Second · The world, counted live' }, [])
  const y0 = new Date(new Date().getFullYear(), 0, 1).getTime(), y = new Date().getFullYear()
  const yearLen = (new Date(y + 1, 0, 1).getTime() - y0)
  useFrame(n => { if (bar.current) bar.current.style.width = ((n - y0) / yearLen * 100) + '%' })
  const surprise = () => { const c = COUNTERS[Math.floor(Math.random() * COUNTERS.length)]; nav(`/${c.page}#${c.id}`) }
  const swift = PEOPLE.find(p => p.id === 'swift')!

  return <>
    <section className="hero wrap">
      <h1 className="t-display">Watch the world, by the second.</h1>
      <form className="search" role="search" onSubmit={e => { e.preventDefault(); dispatchEvent(new CustomEvent('bts-search', { detail: q })) }}>
        {ICON.search}
        <label className="vh" htmlFor="hq">Search counters</label>
        <input id="hq" placeholder="Search counters, people and pages" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" />
        <button className="btn btn--sm" type="submit">Search</button>
      </form>
      <p className="hint small muted">{COUNTERS.length} live counters built from public yearly figures, all on one clock.
        <span className="hint-links"><button type="button" className="req-link" onClick={surprise}>Surprise me</button> · <Link className="req-link" to="/spend">Spend a billionaire's money</Link></span></p>
      <p className="small muted year-meter"><span>{y} is <Live className="num" get={n => ((n - y0) / yearLen * 100).toFixed(6)} />% done</span><span className="year-bar"><i ref={bar} /></span></p>
    </section>

    <section className="wrap today-banner">
      <Link to="/session"><b>Every second:</b>
        <span>{([['births', 'babies born'], ['google', 'Google searches'], ['lightning', 'lightning flashes'], ['gdp', 'of world GDP']] as const).map(([id, l]) => { const c = counterById(id)!, r = perSecond(c.annual); return `${r >= 1e6 ? words(r, c.money) : fmt(r, { money: c.money, dec: r < 10 ? 1 : 0 })} ${l}` }).join(', ')}</span>
        <span className="tb-go">See your visit {ICON.arrow}</span></Link>
    </section>

    <Section title="Since you arrived" sub="Every counter started at zero when you opened the site" to="/session" lines={ARRIVED} tf="load" />
    <Section title="The money" sub="Fortunes, debt and revenue, moving while you read" to="/wealth" lines={MONEY} tf="load" />
    <Section title="This year so far" sub={`Counted from 1 January ${y}`} to="/earth" lines={YEAR_LINES} tf="year" />

    <section className="section home-make"><div className="wrap make">
      <div>
        <h2 className="t-h2">Got a billionaire's fortune to spend?</h2>
        <p className="lede">Pick one of {PEOPLE.length} rich people and try to spend it all on {ITEMS.length} real things, from a cup of coffee to an aircraft carrier.</p>
        <ul className="perk-mini">
          <li>{ICON.check}<span><b>It fights back.</b> The fortune keeps growing every second while you shop.</span></li>
          <li>{ICON.check}<span><b>Buy, sell, undo.</b> Max out an item in one tap, or return it.</span></li>
          <li>{ICON.check}<span><b>Keep the receipt.</b> Save it as an image and unlock 8 achievements.</span></li>
        </ul>
        <p style={{ marginTop: 'var(--s5)' }}><Link className="btn" to="/spend">Start spending</Link></p>
      </div>
      <article className="sc">
        <div className="sc-slot sc-slot--date"><span className="sd-m">Taylor Swift</span><span className="sd-d">{words(swift.worth, true).replace(' billion', 'B')}</span><span className="sd-e">estimated fortune</span></div>
        <div className="sc-body"><h3 className="sc-line">Taylor Swift could buy <span className="n">{words(swift.worth / 5)}</span> cups of coffee.</h3>
          <div className="sc-meta"><span>At a typical $5 a cup</span><span>Her fortune grows about {fmt(swift.worth * GROWTH / 31_536_000, { money: true, dec: 0 })} a second at {Math.round(GROWTH * 100)}% a year</span></div></div>
      </article>
    </div></section>
  </>
}
