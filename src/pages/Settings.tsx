import { Link } from 'react-router-dom'
import { PageHead, Seg, ICON } from '../components/ui'
import { LOGOS, LogoMark } from '../components/logos'
import { useSettings, useTheme, useToast, store, type Prefs } from '../lib/app'
import { CURRENCIES, type Timeframe, type Fmt, type Per } from '../lib/rate'

const ACCENTS: [string, string, string][] = [['ink', 'Ink', 'var(--ink)'], ['ember', 'Ember', '#c2410c'], ['forest', 'Forest', '#15803d'], ['ocean', 'Ocean', '#1d4ed8'], ['plum', 'Plum', '#7e22ce']]

function Row({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return <div className="set-row"><div><h3 className="set-t">{title}</h3>{help && <p className="small muted">{help}</p>}</div><div className="set-c">{children}</div></div>
}
const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) =>
  <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><i /></button>

export function Settings() {
  const s = useSettings(), th = useTheme(), toast = useToast()
  const set = <K extends keyof Prefs>(k: K) => (v: Prefs[K]) => s.set({ [k]: v } as Partial<Prefs>)
  const exportPrefs = () => { navigator.clipboard?.writeText(JSON.stringify({ ...s, set: undefined, togglePin: undefined, reset: undefined })); toast('Settings copied as text') }
  const clearAll = () => { if (confirm('Clear all By The Second data in this browser: settings, pins, carts, scores and birthday?')) { Object.keys(localStorage).filter(k => k.startsWith('bts-')).forEach(k => localStorage.removeItem(k)); location.reload() } }
  return <>
    <PageHead caps="Settings" title="Make it yours" lede="Everything here is saved in this browser only. Nothing is sent anywhere." />
    <section className="section tight"><div className="wrap set-wrap">
      <h2 className="t-h3 set-h">Look</h2>
      <Row title="Theme"><Seg label="Theme" value={th.theme || 'system'} onChange={v => th.set(v === 'system' ? '' : v)} opts={[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]} /></Row>
      <Row title="Button colour" help="The colour of main buttons and highlights. Ink matches Days Until.">
        <div className="swatches" role="radiogroup" aria-label="Button colour">{ACCENTS.map(([v, l, c]) => <button key={v} type="button" role="radio" aria-checked={s.accent === v} className="swatch" onClick={() => s.set({ accent: v })}><i style={{ background: c }} />{l}</button>)}</div></Row>
      <Row title="Logo" help="Pick one of ten marks for the header."><Link className="btn btn--secondary btn--sm" to="/logos"><LogoMark id={s.logo} size={22} /> {LOGOS[s.logo].name} · Change</Link></Row>
      <Row title="Card density"><Seg label="Density" value={s.density} onChange={set('density')} opts={[['comfy', 'Comfortable'], ['compact', 'Compact']]} /></Row>
      <Row title="Text size"><Seg label="Text size" value={s.text} onChange={set('text')} opts={[['normal', 'Standard'], ['large', 'Large']]} /></Row>
      <Row title="Motion" help="Off stops the ticker scroll and bar animations. Numbers still count."><Seg label="Motion" value={s.motion} onChange={set('motion')} opts={[['on', 'On'], ['off', 'Reduced']]} /></Row>

      <h2 className="t-h3 set-h">Numbers</h2>
      <Row title="Count since" help="Where every counter starts from."><Seg<Timeframe> label="Count since" value={s.tf} onChange={set('tf')} opts={[['load', 'You arrived'], ['today', 'Midnight'], ['year', '1 January']]} /></Row>
      <Row title="Number format"><Seg<Fmt> label="Number format" value={s.mode} onChange={set('mode')} opts={[['full', '1,234,567'], ['compact', '1.23M'], ['words', '1.2 million']]} /></Row>
      <Row title="Rate shown per"><Seg<Per> label="Rate per" value={s.per} onChange={set('per')} opts={[['s', 'Second'], ['m', 'Minute'], ['h', 'Hour'], ['d', 'Day']]} /></Row>
      <Row title="Currency" help="Converted at approximate late-2025 exchange rates, so treat as a rough guide.">
        <select className="select sm" aria-label="Currency" value={s.cur} onChange={e => s.set({ cur: e.target.value })}>{Object.entries(CURRENCIES).map(([k, [sym, , n]]) => <option key={k} value={k}>{sym} {n} ({k})</option>)}</select></Row>
      <Row title="Next-unit bars" help="The thin progress bar under each counter."><Toggle label="Next-unit bars" on={s.bars} onChange={set('bars')} /></Row>
      <Row title="Per person on Earth" help="Adds a line dividing each counter by 8.2 billion people."><Toggle label="Per person" on={s.perPerson} onChange={set('perPerson')} /></Row>
      <Row title="Tick sound in Focus" help="A quiet click each second while Focus is open."><Toggle label="Tick sound" on={s.sound} onChange={set('sound')} /></Row>

      <h2 className="t-h3 set-h">Your data</h2>
      <Row title="Pinned counters" help={`${s.pins.length} of 6 pinned.`}><div className="btn-row"><Link className="btn btn--secondary btn--sm" to="/focus">Open Focus</Link><button className="btn btn--secondary btn--sm" type="button" disabled={!s.pins.length} onClick={() => s.set({ pins: [] })}>Unpin all</button></div></Row>
      <Row title="Predict score" help={`Best ${store.get('predict', { best: 0 }).best} points.`}><button className="btn btn--secondary btn--sm" type="button" onClick={() => { store.set('predict', { best: 0, streak: 0, played: 0 }); toast('Score reset') }}>Reset score</button></Row>
      <Row title="Back up or start over"><div className="btn-row"><button className="btn btn--secondary btn--sm" type="button" onClick={exportPrefs}>Copy settings</button><button className="btn btn--secondary btn--sm" type="button" onClick={() => { s.reset(); toast('Settings reset') }}>Reset settings</button><button className="btn btn--secondary btn--sm danger" type="button" onClick={clearAll}>Clear everything</button></div></Row>
    </div></section>
  </>
}

export function Logos() {
  const s = useSettings(), toast = useToast()
  return <>
    <PageHead caps="Brand" title="Ten logo options" lede="Each mark works at 16 px in a browser tab and at full size. Pick one to use it in the header across the site; it stays in this browser." />
    <section className="section tight"><div className="wrap logo-grid">{LOGOS.map((l, i) => <article key={l.name} className={'logo-card' + (s.logo === i ? ' is-on' : '')}>
      <div className="logo-stage"><div className="ls ls--light"><LogoMark id={i} size={88} /></div><div className="ls ls--dark"><LogoMark id={i} size={88} /></div></div>
      <div className="logo-lock"><LogoMark id={i} size={28} /><span>By The Second</span><span className="logo-fav" aria-hidden="true"><LogoMark id={i} size={16} /></span></div>
      <div className="logo-body"><p className="caps">Option {i + 1}</p><h2 className="t-h3">{l.name}</h2><p className="small muted">{l.idea}</p></div>
      <button className={'btn btn--sm' + (s.logo === i ? '' : ' btn--secondary')} type="button" onClick={() => { s.set({ logo: i }); toast(`Logo set to ${l.name}`) }}>{s.logo === i ? <>{ICON.check} In use</> : 'Use this logo'}</button>
    </article>)}</div></section>
  </>
}
