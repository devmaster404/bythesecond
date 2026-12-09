import { useEffect, useRef, useState } from 'react'
import { PageHead } from '../components/ui'
import { Live, LOADED_AT, clockNow, fmtCounter, store, useFrame, useSettings, useToast, valueAt } from '../lib/app'
import { dur, fmt, perSecond, words } from '../lib/rate'
import { COUNTERS, counterById, type Counter } from '../data/counters'

const groups = [...new Set(COUNTERS.map(c => c.group))]
const Pick = ({ id, value, onChange, label }: { id: string; value: string; onChange: (v: string) => void; label: string }) =>
  <div className="field"><label htmlFor={id}>{label}</label><select id={id} className="select" value={value} onChange={e => onChange(e.target.value)}>
    {groups.map(g => <optgroup key={g} label={g}>{COUNTERS.filter(c => c.group === g).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</optgroup>)}</select></div>
const num = (s: string) => +s.replace(/[^0-9.]/g, '')

/* 1. Countdown to a number: when will a counter (since you arrived) reach a target? */
function Target() {
  const s = useSettings(), toast = useToast()
  const [id, setId] = useState('google'), [t, setT] = useState('1000000000')
  const c = counterById(id)!, target = num(t), r = perSecond(c.annual), bar = useRef<HTMLSpanElement>(null), prev = useRef(1)
  useEffect(() => { prev.current = 1 }, [id, t]) // only announce a crossing you actually watch
  useFrame(n => {
    const v = valueAt(c, 'load', n), p = Math.min(1, v / (target || 1))
    if (bar.current) bar.current.style.transform = `scaleX(${p})`
    if (prev.current < 1 && p >= 1 && target > 0) toast(`${c.label} just reached ${fmt(target, { money: c.money })} since you arrived.`)
    prev.current = p
  })
  const eta = LOADED_AT + target / r * 1000
  return <div className="panel tool">
    <div><p className="caps">Tool 1</p><h2 className="h2">Countdown to a number</h2><p className="muted">Pick a counter and a target. You'll get a pop-up when it gets there, counted from when you opened the site.</p></div>
    <div className="two"><Pick id="t-c" label="Counter" value={id} onChange={setId} /><div className="field"><label htmlFor="t-n">Target</label><input id="t-n" className="input" inputMode="decimal" value={t} onChange={e => setT(e.target.value)} /></div></div>
    {target > 0 && <>
      <span className="track tool-track"><span ref={bar} className="track-bar" /></span>
      <p className="lede tool-out"><span className="num serif"><Live get={n => fmtCounter(c, valueAt(c, 'load', n), s.mode)} /></span> of {fmt(target, { money: c.money })}{c.money ? '' : ' ' + c.unit}. <Live get={n => n >= eta ? 'Reached' : `Reaches it in ${dur((eta - n) / 1000)}`} /> at {new Date(eta).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', second: '2-digit' })}.</p>
    </>}
  </div>
}

/* 2. How long would it take: an amount, expressed as time of any counter */
function HowLong() {
  const [amt, setAmt] = useState('60000'), [id, setId] = useState('apple')
  const c = counterById(id)!, a = num(amt), secs = a / perSecond(c.annual)
  const FAST = ['p-musk', 'apple', 'gdp', 'usmil', 'mcd', 'netflix', 'gold', 'births'].map(x => counterById(x)!)
  return <div className="panel tool">
    <div><p className="caps">Tool 2</p><h2 className="h2">How long would it take?</h2><p className="muted">Type any amount, a salary, a house price, a number of phones, and see how long a counter takes to produce it.</p></div>
    <div className="two"><div className="field"><label htmlFor="h-a">Amount</label><input id="h-a" className="input" inputMode="decimal" value={amt} onChange={e => setAmt(e.target.value)} /></div><Pick id="h-c" label="Counter" value={id} onChange={setId} /></div>
    {a > 0 && <p className="lede tool-out">{c.label} produces {c.money ? fmt(a, { money: true }) : `${words(a)} ${c.unit}`} every <b className="num">{dur(secs)}</b>.</p>}
    {a > 0 && <ul className="tool-list">{FAST.filter(x => x.id !== id && x.money === c.money).slice(0, 5).map(x => <li key={x.id}><span>{x.label}</span><span className="num">{dur(a / perSecond(x.annual))}</span></li>)}</ul>}
  </div>
}

/* 3. Snapshots: freeze every counter at a moment, then compare "then vs now" */
type Snap = { at: number; label: string }
function Snapshots() {
  const s = useSettings(), toast = useToast()
  const [snaps, setSnaps] = useState<Snap[]>(() => store.get('snaps', []))
  const [sel, setSel] = useState(0), [ids] = useState(['births', 'google', 'p-musk', 'co2', 'phones', 'lightning'])
  useEffect(() => store.set('snaps', snaps), [snaps])
  const take = () => { const at = clockNow(); setSnaps(x => [{ at, label: new Date(at).toLocaleTimeString('en-US') }, ...x].slice(0, 8)); setSel(0); toast('Snapshot taken') }
  const snap = snaps[sel]
  // snapshots use "this year" counting so they stay meaningful after a reload
  const at = (c: Counter, t: number) => valueAt(c, 'year', t)
  return <div className="panel tool">
    <div><p className="caps">Tool 3</p><h2 className="h2">Snapshots</h2><p className="muted">Freeze the counters at a moment, then see how far each has moved since. Snapshots are saved in this browser and count from 1 January.</p></div>
    <div className="btn-row"><button className="btn" type="button" onClick={take}>Take a snapshot</button>
      {snaps.map((x, i) => <button key={x.at} type="button" className="chip chip-btn" aria-pressed={i === sel} onClick={() => setSel(i)}>{x.label}</button>)}
      {!!snaps.length && <button className="btn btn--secondary btn--sm" type="button" onClick={() => setSnaps([])}>Clear</button>}</div>
    {snap ? <div className="snap-table" role="table" aria-label="Snapshot comparison">
      <div role="row" className="snap-row snap-head"><span role="columnheader">Counter</span><span role="columnheader">At {snap.label}</span><span role="columnheader">Since then</span></div>
      {ids.map(id => { const c = counterById(id)!; return <div role="row" key={id} className="snap-row"><span role="cell">{c.label}</span><span role="cell" className="num">{fmtCounter(c, at(c, snap.at), s.mode)}</span>
        <span role="cell" className="num serif">+<Live get={n => fmtCounter(c, at(c, n) - at(c, snap.at), s.mode)} /></span></div> })}
      <p className="small muted">Taken <Live get={n => dur((n - snap.at) / 1000)} /> ago.</p>
    </div> : <p className="small muted">No snapshots yet.</p>}
  </div>
}

export default function Tools() {
  return <>
    <PageHead caps="Tools" title="Play with the numbers" lede="Three small tools built on the same clock as every counter." />
    <section className="section tight"><div className="wrap tools"><Target /><HowLong /><Snapshots /></div></section>
  </>
}
