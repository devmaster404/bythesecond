import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CounterCard, Controls, PageHead } from '../components/ui'
import { Live, LOADED_AT, clockNow, fmtCounter, store, useFrame, useSettings, valueAt } from '../lib/app'
import { dur, fmt, perSecond, words } from '../lib/rate'
import { COUNTERS, counterById, type Counter } from '../data/counters'
import { savePng } from '../lib/png'

const CounterSelect = ({ value, onChange, label, id }: { value: string; onChange: (v: string) => void; label: string; id: string }) =>
  <div className="field"><label htmlFor={id}>{label}</label><select id={id} className="select" value={value} onChange={e => onChange(e.target.value)}>
    {[...new Set(COUNTERS.map(c => c.group))].map(g => <optgroup key={g} label={g}>{COUNTERS.filter(c => c.group === g).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</optgroup>)}
  </select></div>

/* ---------- /session ---------- */
const SESSION = ['births', 'deaths', 'google', 'emails', 'phones', 'coffee', 'lightning', 'p-musk', 'usdebt', 'co2', 'orbit', 'heartbeats']
const STEPS = [10, 30, 60, 120, 300, 600, 1800, 3600]
export function Session() {
  const [, force] = useState(0)
  useEffect(() => { const t = setInterval(() => force(x => x + 1), 1000); return () => clearInterval(t) }, [])
  const s = (clockNow() - LOADED_AT) / 1000
  const receipt = () => {
    const t = (clockNow() - LOADED_AT) / 1000
    savePng('by-the-second-receipt.png', 1080, 260 + SESSION.length * 64 + 140, (g, W) => {
      g.font = '500 28px "Space Grotesk"'; g.fillStyle = '#9b948b'; g.fillText('WHILE I WAS ON BY THE SECOND', 64, 96)
      g.font = '400 72px Newsreader'; g.fillStyle = '#f4f1ec'; g.fillText(dur(t), 64, 180)
      let y = 270
      SESSION.forEach(id => { const c = counterById(id)!; g.font = '400 30px "Space Grotesk"'; g.fillStyle = '#bdb6ad'; g.textAlign = 'left'; g.fillText(c.label, 64, y); g.fillStyle = '#f4f1ec'; g.textAlign = 'right'; g.fillText(fmtCounter(c, perSecond(c.annual) * t, 'full') + (c.money ? '' : ' ' + c.unit), W - 64, y); g.textAlign = 'left'; y += 64 })
    })
  }
  return <>
    <PageHead caps="Since you arrived" title="While you've been here" lede="Everything below started at zero the moment you opened By The Second, and keeps counting as you move between pages.">
      <div className="stopwatch num"><Live get={n => dur((n - LOADED_AT) / 1000)} /></div>
      <div className="hero-actions"><button className="btn" type="button" onClick={receipt}>Save my receipt as an image</button><button className="btn btn--ghost" type="button" onClick={() => location.reload()}>Start over</button></div>
    </PageHead>
    <section className="section tight"><div className="wrap">
      <div className="milestones" aria-label="Milestones">{STEPS.map(m => <span key={m} className={'pill' + (s >= m ? ' ok' : ' dim')}>{s >= m ? '✓ ' : ''}{dur(m)}</span>)}</div>
      <Controls hideTf />
      <div className="cgrid">{SESSION.map(id => <CounterCard key={id} c={counterById(id)!} tf="load" />)}</div>
    </div></section>
  </>
}

/* ---------- /compare ---------- */
export function Compare() {
  const s = useSettings()
  const [ids, setIds] = useState<string[]>(() => store.get('cmp', ['p-musk', 'p-bezos']))
  useEffect(() => store.set('cmp', ids), [ids])
  const cs = ids.map(id => counterById(id)!).filter(Boolean)
  const tug = useRef<HTMLSpanElement>(null), bars = useRef<(HTMLSpanElement | null)[]>([])
  const [a, b] = cs, ra = perSecond(a.annual), rb = perSecond(b.annual)
  useFrame(n => {
    const vs = cs.map(c => valueAt(c, s.tf, n)), m = Math.max(...vs, 1e-9)
    vs.forEach((v, i) => { const el = bars.current[i]; if (el) el.style.transform = `scaleX(${v / m})` })
    if (tug.current) tug.current.style.left = `${rb / (ra + rb) * 100}%` // the faster counter pulls the knot to its side
  })
  const ratio = ra >= rb ? ra / rb : rb / ra
  return <>
    <PageHead caps="Compare" title="Head to head" lede="Pick up to four counters and watch them race on the same clock. Different units are compared by raw count, so a rope of dollars against a rope of phones is for fun." />
    <section className="section tight"><div className="wrap">
      <div className="g4">{ids.map((id, i) => <div key={i} className="cmp-pick"><CounterSelect id={'c' + i} label={`Counter ${'ABCD'[i]}`} value={id} onChange={v => setIds(ids.map((x, j) => j === i ? v : x))} />
        {ids.length > 2 && <button className="mini wide" type="button" onClick={() => setIds(ids.filter((_, j) => j !== i))}>Remove</button>}</div>)}
        {ids.length < 4 && <button className="btn btn--ghost" type="button" style={{ alignSelf: 'end' }} onClick={() => setIds([...ids, 'google'])}>Add a counter</button>}</div>
      <Controls />
      <div className="panel">
        <h2 className="h2">Tug of war: {a.label} vs {b.label}</h2>
        <div className="tug"><span className="tug-a">A</span><span className="tug-rope"><span ref={tug} className="tug-knot" /></span><span className="tug-b">B</span></div>
        <p className="muted">{ra >= rb ? a.label : b.label} runs <b className="num">{ratio < 1000 ? ratio.toFixed(ratio < 10 ? 2 : 0) : words(ratio)}×</b> faster than {ra >= rb ? b.label : a.label}.</p>
        <div className="cmp-bars">{cs.map((c, i) => <div key={c.id + i} className="cmp-row"><span className="small"><b>{'ABCD'[i]}</b> {c.label}</span><span className="race-track"><span ref={el => { bars.current[i] = el }} className={'race-bar' + (i % 2 ? '' : ' you')} /></span>
          <span className="num serif race-v"><Live get={n => fmtCounter(c, valueAt(c, s.tf, n), s.mode)} />{!c.money && <span className="unit"> {c.unit}</span>}</span></div>)}</div>
      </div>
      <div className="cgrid" style={{ marginTop: 'var(--s5)' }}>{cs.map((c, i) => <CounterCard key={c.id + i} c={c} />)}</div>
    </div></section>
  </>
}

/* ---------- /focus ---------- */
export function Focus() {
  const s = useSettings(), box = useRef<HTMLDivElement>(null), [ticker, setTicker] = useState(false)
  const pins = s.pins.map(id => counterById(id)).filter(Boolean) as Counter[]
  const ac = useRef<AudioContext | null>(null), last = useRef(0)
  useFrame(n => {
    if (!s.sound || !pins.length || s.paused) return
    const sec = Math.floor(n / 1000)
    if (sec !== last.current) {
      last.current = sec
      const a = ac.current ??= new AudioContext(), o = a.createOscillator(), g = a.createGain()
      o.frequency.value = 1200; g.gain.setValueAtTime(0.04, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.05)
      o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.06)
    }
  })
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'f' && !(e.target as HTMLElement).closest('input,select,textarea')) full() }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  const full = () => document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.()
  return <>
    <PageHead caps="Focus" title="Your pinned counters" lede="Pin up to six counters with ☆ on any card. They live in your browser. Press F for full screen." />
    <section className="section tight"><div className="wrap">
      <div className="controls">
        <Controls />
        <button className="btn btn--ghost btn--sm" type="button" aria-pressed={ticker} onClick={() => setTicker(t => !t)}>Ticker mode</button>
        <button className="btn btn--ghost btn--sm" type="button" aria-pressed={s.sound} onClick={() => s.set({ sound: !s.sound })}>{s.sound ? 'Tick sound on' : 'Tick sound off'}</button>
        <button className="btn btn--ghost btn--sm" type="button" onClick={full}>Full screen</button>
      </div>
      <div ref={box} className={'focus-box' + (ticker ? ' is-ticker' : '')}>
        {!pins.length ? <div className="empty"><p className="h3">Nothing pinned yet.</p><p className="muted">Tap ☆ on any counter, or start with these:</p>
          <div className="hero-actions">{['births', 'google', 'p-musk', 'orbit'].map(id => <button key={id} className="btn btn--ghost btn--sm" type="button" onClick={() => s.togglePin(id)}>☆ {counterById(id)!.label}</button>)}</div></div>
          : ticker ? <div className="ticker" aria-label="Ticker"><div className="ticker-run">{[0, 1].map(k => <span key={k} aria-hidden={k === 1}>{pins.map(c => <span key={c.id} className="tick-item"><span className="muted">{c.label}</span> <Live className="num serif" get={n => fmtCounter(c, valueAt(c, s.tf, n), s.mode)} /></span>)}</span>)}</div></div>
            : <div className="focus-grid">{pins.map(c => <CounterCard key={c.id} c={c} big />)}</div>}
      </div>
    </div></section>
  </>
}

/* ---------- /life ---------- */
const LIFE: [string, string, number, string][] = [
  ['Your heartbeats', 'At an average 70 beats a minute', 70 / 60, 'beats'],
  ['Your breaths', 'At an average 15 breaths a minute', 15 / 60, 'breaths'],
  ['Your blinks', 'At about 15 blinks a minute while awake (16 hours a day)', 15 / 60 * 16 / 24, 'blinks'],
  ['Hours you have slept', 'At about 8 hours a night', 8 / 24 / 3600, 'hours'],
  ['Kilometres Earth carried you around the Sun', '29.78 km a second', 29.78, 'km'],
]
export function Life() {
  const [bday, setBday] = useState<string>(() => store.get('bday', '2000-01-01'))
  useEffect(() => store.set('bday', bday), [bday])
  const born = new Date(bday + 'T00:00:00').getTime(), ok = isFinite(born) && born < Date.now()
  const since = (n: number) => Math.max(0, (n - born) / 1000)
  const world = ['births', 'deaths', 'lightning', 'google', 'coffee', 'co2', 'trees', 'p-musk'].map(id => counterById(id)!)
  return <>
    <PageHead caps="Your life" title="Since the day you were born" lede="Enter a birthday. It stays in your browser. World counters use today's yearly rates, so earlier years are rough.">
      <div className="field" style={{ maxWidth: 260, marginTop: 'var(--s4)' }}><label htmlFor="bd">Birthday</label><input id="bd" className="input" type="date" value={bday} max={new Date().toISOString().slice(0, 10)} onChange={e => setBday(e.target.value)} /></div>
    </PageHead>
    {ok ? <section className="section tight"><div className="wrap">
      <p className="lede">You have been alive for <Live className="num serif" get={n => fmt(since(n), { dec: 0 })} /> seconds.</p>
      <h2 className="h2 group">You</h2>
      <div className="cgrid">{LIFE.map(([l, d, r, u]) => <article key={l} className="ccard"><span className="caps">Your body</span><h3 className="ccard-label">{l}</h3>
        <p className="ccard-val num"><Live get={n => fmt(r * since(n), { dec: r < 0.01 ? 2 : 0 })} /><span className="unit"> {u}</span></p><p className="small muted">{d}</p></article>)}</div>
      <h2 className="h2 group">The world, during your life</h2>
      <div className="cgrid">{world.map(c => <article key={c.id} className="ccard"><span className="caps">{c.group}</span><h3 className="ccard-label">{c.label}</h3>
        <p className="ccard-val num"><Live get={n => fmtCounter(c, perSecond(c.annual) * since(n), 'compact')} />{!c.money && <span className="unit"> {c.unit}</span>}</p><p className="small muted">At {c.year} rates ({c.source}).</p></article>)}</div>
    </div></section> : <section className="section tight"><div className="wrap"><p className="muted">Enter a date in the past.</p></div></section>}
  </>
}

/* ---------- /predict ---------- */
const POOL = COUNTERS.filter(c => perSecond(c.annual) >= 0.5)
export function Predict() {
  const [c, setC] = useState(() => POOL[Math.floor(Math.random() * POOL.length)])
  const [phase, setPhase] = useState<'watch' | 'wait' | 'done'>('watch')
  const [guess, setGuess] = useState(''), [at, setAt] = useState(0), [score, setScore] = useState(0)
  const [rec, setRec] = useState(() => store.get('predict', { best: 0, streak: 0, played: 0 }))
  const [, force] = useState(0)
  useFrame(n => { if (phase === 'wait' && n >= at + 30000) finish(); if (phase === 'wait') force(x => (x + 1) % 1e6) })
  const go = (e: React.FormEvent) => { e.preventDefault(); if (guess === '' || !isFinite(+guess.replace(/,/g, ''))) return; setAt(clockNow()); setPhase('wait') }
  const finish = () => {
    const actual = valueAt(c, 'load', at + 30000), g = +guess.replace(/,/g, ''), growth = perSecond(c.annual) * 30
    const sc = Math.max(0, Math.round(100 - Math.abs(g - actual) / growth * 100))
    const r = { best: Math.max(rec.best, sc), streak: sc >= 70 ? rec.streak + 1 : 0, played: rec.played + 1 }
    setScore(sc); setRec(r); store.set('predict', r); setPhase('done')
  }
  const next = () => { setC(POOL[Math.floor(Math.random() * POOL.length)]); setGuess(''); setPhase('watch') }
  const left = Math.max(0, 30 - (clockNow() - at) / 1000)
  return <>
    <PageHead caps="Predict" title="Where will it land?" lede="Watch the counter, then guess what it will read 30 seconds after you lock in. 100 points for a perfect guess, zero if you miss by more than the 30-second growth." />
    <section className="section tight"><div className="wrap"><div className="panel predict">
      <div className="stats"><span className="pill">Best {rec.best}</span><span className="pill">Streak {rec.streak}</span><span className="pill">Played {rec.played}</span></div>
      <p className="caps">{c.group}</p><h2 className="h2">{c.label}</h2>
      {phase !== 'done' && <p className="big num serif"><Live get={n => fmtCounter(c, valueAt(c, 'load', n), 'full')} />{!c.money && <span className="unit"> {c.unit}</span>}</p>}
      {phase === 'watch' && <form className="predict-form" onSubmit={go}><div className="field"><label htmlFor="g">Your guess for 30 seconds after you lock in</label><input id="g" className="input" inputMode="decimal" value={guess} onChange={e => setGuess(e.target.value)} placeholder="e.g. 1,250,000" /></div><button className="btn" type="submit">Lock it in</button><button className="btn btn--ghost" type="button" onClick={next}>Different counter</button></form>}
      {phase === 'wait' && <p className="lede">Locked at <b className="num">{guess}</b>. Revealing in <b className="num">{left.toFixed(1)} s</b>…</p>}
      {phase === 'done' && <>
        <p className="big num serif">{score} <span className="unit">points</span></p>
        <p className="lede">It read <b className="num">{fmtCounter(c, valueAt(c, 'load', at + 30000), 'full')}</b>; you guessed <b className="num">{guess}</b>. It grew by about {fmt(perSecond(c.annual) * 30, { money: c.money })} in those 30 seconds.</p>
        <button className="btn" type="button" onClick={next}>Next counter</button></>}
    </div></div></section>
  </>
}

/* ---------- /embed/:id ---------- */
export function Embed() {
  const { id } = useParams(), c = counterById(id || '')
  if (!c) return <p style={{ padding: 16 }}>Unknown counter.</p>
  return <div className="embed"><CounterCard c={c} tf="load" /><a className="small muted" href="/" target="_blank" rel="noopener">By The Second</a></div>
}

export function NotFound() {
  return <PageHead caps="404" title="This page doesn't exist" lede="But the counters kept running while you looked for it."><p style={{ marginTop: 'var(--s5)' }}><Link className="btn" to="/">Back to the counters</Link></p></PageHead>
}
