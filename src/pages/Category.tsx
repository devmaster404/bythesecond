import { useState } from 'react'
import { CounterCard, Controls, PageHead } from '../components/ui'
import { Live, LOADED_AT, useFrame } from '../lib/app'
import { fmt, dur, YEAR } from '../lib/rate'
import { COUNTERS, GROUPS, type Page } from '../data/counters'
import { PEOPLE, GROWTH } from '../data/people'
import { useRef } from 'react'

const META: Record<Page, [string, string, string]> = {
  wealth: ['Wealth', 'Money, moving', 'Fortunes, company revenue and profit, government budgets and the world economy, counted from public yearly figures.'],
  tech: ['Tech', 'Made, sent and streamed', 'Devices shipped, searches typed, prompts sent, songs streamed and the money spent on entertainment.'],
  earth: ['Earth', 'People, planet and space', 'Births, food, energy, ice, lightning, and how far Earth has travelled since you opened this page.'],
}

export default function Category({ page }: { page: Page }) {
  const [caps, title, lede] = META[page], groups = GROUPS(page)
  const [g, setG] = useState('All'), [q, setQ] = useState('')
  const list = COUNTERS.filter(c => c.page === page && (g === 'All' || c.group === g) && c.label.toLowerCase().includes(q.toLowerCase()))
  return <>
    <PageHead caps={caps} title={title} lede={lede} />
    {page === 'wealth' && <SalaryRace />}
    <section className="section tight"><div className="wrap">
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by group">{['All', ...groups].map(x => <button key={x} type="button" className="chip chip-btn" aria-pressed={g === x} onClick={() => setG(x)}>{x}</button>)}</div>
        <input className="input sm" type="search" placeholder={`Search ${list.length} counters`} aria-label="Search counters" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <Controls />
      {(g === 'All' ? groups : [g]).map(grp => {
        const cs = list.filter(c => c.group === grp)
        return cs.length ? <div key={grp} className="group"><h2 className="h2">{grp} <span className="muted small">{cs.length}</span></h2><div className="cgrid">{cs.map(c => <CounterCard key={c.id} c={c} />)}</div></div> : null
      })}
      {!list.length && <p className="muted">No counters match “{q}”.</p>}
    </div></section>
  </>
}

function SalaryRace() {
  const [salary, setSalary] = useState(60000), [pid, setPid] = useState('musk')
  const p = PEOPLE.find(x => x.id === pid)!, theirs = p.worth * GROWTH / YEAR, yours = salary / YEAR
  const bA = useRef<HTMLSpanElement>(null), bB = useRef<HTMLSpanElement>(null)
  useFrame(n => {
    const t = (n - LOADED_AT) / 1000, a = yours * t, b = theirs * t, m = Math.max(a, b, 1)
    if (bA.current) bA.current.style.transform = `scaleX(${a / m})`
    if (bB.current) bB.current.style.transform = `scaleX(${b / m})`
  })
  const secs = salary / theirs
  return <section className="section tight"><div className="wrap"><div className="panel">
    <div className="sec-head"><h2 className="h2">Your salary vs their fortune</h2><p className="muted">Both counters started when you opened the site.</p></div>
    <div className="two">
      <div className="field"><label htmlFor="sal">Your yearly salary (USD)</label><input id="sal" className="input" type="number" min={0} step={1000} value={salary} onChange={e => setSalary(Math.max(0, +e.target.value || 0))} /></div>
      <div className="field"><label htmlFor="who">Against</label><select id="who" className="select" value={pid} onChange={e => setPid(e.target.value)}>{PEOPLE.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
    </div>
    <div className="race">
      <div><span className="small">You</span><span className="race-track"><span ref={bA} className="race-bar you" /></span><Live className="num serif race-v" get={n => fmt(yours * (n - LOADED_AT) / 1000, { money: true, dec: 4 })} /></div>
      <div><span className="small">{p.name}</span><span className="race-track"><span ref={bB} className="race-bar" /></span><Live className="num serif race-v" get={n => fmt(theirs * (n - LOADED_AT) / 1000, { money: true, dec: 0 })} /></div>
    </div>
    <p className="lede" style={{ maxWidth: 'none' }}>At the modelled {Math.round(GROWTH * 100)}% a year, {p.name}'s fortune grows by your whole yearly salary every <b className="num">{dur(secs)}</b>.</p>
  </div></div></section>
}
