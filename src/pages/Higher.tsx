import { useState } from 'react'
import { PageHead } from '../components/ui'
import { store, useToast } from '../lib/app'
import { fmt, perSecond, decimalsFor } from '../lib/rate'
import { COUNTERS, type Counter } from '../data/counters'

// Only counters people can reason about: skip the astronomically large physics ones.
const POOL = COUNTERS.filter(c => !['light', 'sunmass', 'data', 'heartbeats', 'breaths', 'rain', 'galaxy', 'amazonr'].includes(c.id))
const pick = (not?: Counter): Counter => { let c; do { c = POOL[Math.floor(Math.random() * POOL.length)] } while (c === not || (not && perSecond(c.annual) === perSecond(not.annual))); return c }
const rate = (c: Counter) => `${fmt(perSecond(c.annual), { money: c.money, dec: decimalsFor(perSecond(c.annual)) })}${c.money ? '' : ' ' + c.unit} a second`

export default function Higher() {
  const toast = useToast()
  const [a, setA] = useState(() => pick()), [b, setB] = useState<Counter>(() => pick(a))
  const [streak, setStreak] = useState(0), [best, setBest] = useState(() => store.get('hl-best', 0))
  const [shown, setShown] = useState<null | boolean>(null)
  const guess = (higher: boolean) => {
    const ok = (perSecond(b.annual) >= perSecond(a.annual)) === higher
    setShown(ok)
    if (ok) { const s = streak + 1; setStreak(s); if (s > best) { setBest(s); store.set('hl-best', s); if (s > 1) toast(`New best: ${s} in a row`) } }
    else setStreak(0)
  }
  const next = () => { if (shown) { setA(b); setB(pick(b)) } else { const n = pick(); setA(n); setB(pick(n)) } setShown(null) }
  return <>
    <PageHead caps="Game" title="Higher or lower" lede="Does the second counter tick faster or slower than the first? Raw counts only, so dollars race tonnes. Build a streak." />
    <section className="section tight"><div className="wrap">
      <div className="stats"><span className="pill">Streak {streak}</span><span className="pill">Best {best}</span></div>
      <div className="hl">
        <article className="sc hl-card"><div className="sc-slot sc-slot--date"><span className="sd-m">{a.group}</span><span className="sd-d hl-rate">{fmt(perSecond(a.annual), { money: a.money, dec: decimalsFor(perSecond(a.annual)), mode: 'compact' })}</span><span className="sd-e">{a.money ? 'a second' : a.unit + ' a second'}</span></div>
          <div className="sc-body"><h2 className="sc-line">{a.label}</h2><div className="sc-meta"><span>{a.source}, {a.year}</span></div></div></article>
        <span className="hl-vs" aria-hidden="true">vs</span>
        <article className="sc hl-card"><div className="sc-slot sc-slot--date"><span className="sd-m">{b.group}</span>
          <span className="sd-d hl-rate">{shown === null ? '?' : fmt(perSecond(b.annual), { money: b.money, dec: decimalsFor(perSecond(b.annual)), mode: 'compact' })}</span><span className="sd-e">{b.money ? 'a second' : b.unit + ' a second'}</span></div>
          <div className="sc-body"><h2 className="sc-line">{b.label}</h2><div className="sc-meta"><span>{b.source}, {b.year}</span></div></div></article>
      </div>
      <div className="hl-actions" aria-live="polite">
        {shown === null ? <><button className="btn" type="button" onClick={() => guess(true)}>Higher</button><button className="btn btn--secondary" type="button" onClick={() => guess(false)}>Lower</button></>
          : <><p className="lede">{shown ? 'Right.' : 'Not this time.'} {b.label}: {rate(b)}, against {rate(a)}.</p><button className="btn" type="button" onClick={next}>{shown ? 'Next' : 'Start again'}</button></>}
      </div>
    </div></section>
  </>
}
