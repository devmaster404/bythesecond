import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHead, Modal } from '../components/ui'
import { Live, store, useNow, useToast } from '../lib/app'
import { fmt, words, dur, YEAR } from '../lib/rate'
import { PEOPLE, GROWTH, personById } from '../data/people'
import { ITEMS, CATS, type Item } from '../data/items'
import { savePng } from '../lib/png'

type Cart = Record<string, number>
const itemById = new Map(ITEMS.map(i => [i.id, i]))
const MIN_PRICE = Math.min(...ITEMS.map(i => i.price))

const BADGES: [string, string, (c: { spent: number; left: number; worth: number; cart: Cart }) => boolean][] = [
  ['First purchase', 'Bought anything at all', x => x.spent > 0],
  ['Millionaire spree', 'Spent $1 million', x => x.spent >= 1e6],
  ['Billion-dollar day', 'Spent $1 billion', x => x.spent >= 1e9],
  ['Collector', '25 different items', x => Object.keys(x.cart).length >= 25],
  ['Every aisle', 'Something from every category', x => CATS.every(c => Object.keys(x.cart).some(id => itemById.get(id)?.cat === c))],
  ['Philanthropist', '$1 billion given away', x => Object.entries(x.cart).reduce((t, [id, q]) => t + (itemById.get(id)?.cat === 'Giving' ? itemById.get(id)!.price * q : 0), 0) >= 1e9],
  ['Halfway there', 'Spent half the fortune', x => x.spent >= x.worth / 2],
  ['Spent it all', 'Less than $2 left', x => x.spent > 0 && x.left < MIN_PRICE],
]

export default function Spend() {
  const [params, setParams] = useSearchParams()
  const pid = personById(params.get('p') || '')?.id ?? personById(store.get('spend-p', ''))?.id ?? 'musk'
  // keyed so each person gets a fresh cart, clock and history
  return <SpendFor key={pid} pid={pid} pick={id => setParams({ p: id }, { replace: true })} />
}

function SpendFor({ pid, pick }: { pid: string; pick: (id: string) => void }) {
  const toast = useToast(), p = personById(pid)!
  const [cart, setCart] = useState<Cart>(() => store.get('cart-' + pid, {}))
  const [hist, setHist] = useState<Cart[]>([])
  const [since] = useState(Date.now)
  const [cat, setCat] = useState('All'), [q, setQ] = useState(''), [sort, setSort] = useState('asc'), [rec, setRec] = useState(false)
  const now = useNow(4)
  useEffect(() => { store.set('spend-p', pid) }, [pid])
  useEffect(() => { store.set('cart-' + pid, cart) }, [cart, pid])

  const gain = p.worth * GROWTH / YEAR
  const balanceAt = (n: number) => p.worth + gain * Math.max(0, (n - since) / 1000)
  const spent = useMemo(() => Object.entries(cart).reduce((t, [id, n]) => t + (itemById.get(id)?.price ?? 0) * n, 0), [cart])
  const worth = balanceAt(now), left = worth - spent

  const unlocked = BADGES.filter(b => b[2]({ spent, left, worth, cart })).map(b => b[0])
  const prevBadges = useRef<string[] | null>(null)
  useEffect(() => {
    if (prevBadges.current) unlocked.filter(b => !prevBadges.current!.includes(b)).forEach(b => toast(`Achievement unlocked: ${b}`))
    prevBadges.current = unlocked
  }, [unlocked.join()]) // eslint-disable-line

  const change = (it: Item, d: number) => {
    const have = cart[it.id] ?? 0
    const n = Math.max(0, d > 0 ? Math.min(d, Math.floor(left / it.price)) : d)
    if (d > 0 && n === 0) { toast(`Not enough left for ${it.name}.`); return }
    const next = { ...cart, [it.id]: Math.max(0, have + (d > 0 ? n : d)) }
    if (!next[it.id]) delete next[it.id]
    setHist(h => [...h.slice(-49), cart]); setCart(next)
  }
  const undo = () => { const h = hist[hist.length - 1]; if (h) { setCart(h); setHist(hist.slice(0, -1)) } }
  const reset = () => { if (spent && confirm(`Return everything you bought with ${p.name}'s money?`)) { setHist(h => [...h, cart]); setCart({}) } }

  const list = ITEMS.filter(i => (cat === 'All' || i.cat === cat) && i.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'asc' ? a.price - b.price : sort === 'desc' ? b.price - a.price : a.name.localeCompare(b.name))
  const bought = Object.entries(cart).map(([id, n]) => [itemById.get(id)!, n] as const).filter(x => x[0]).sort((a, b) => b[0].price * b[1] - a[0].price * a[1])
  const pct = Math.min(100, spent / worth * 100)

  const share = () => savePng(`spent-${p.id}.png`, 1080, 160 + Math.min(bought.length, 14) * 52 + 200, (g, W) => {
    g.font = '500 28px "Space Grotesk"'; g.fillStyle = '#9b948b'; g.fillText(`SPENDING ${p.name.toUpperCase()}'S MONEY`, 64, 96)
    let y = 170
    g.font = '400 30px "Space Grotesk"'
    bought.slice(0, 14).forEach(([it, n]) => { g.fillStyle = '#f4f1ec'; g.fillText(`${n} × ${it.name}`, 64, y); g.textAlign = 'right'; g.fillText(fmt(it.price * n, { money: true }), W - 64, y); g.textAlign = 'left'; y += 52 })
    if (bought.length > 14) { g.fillStyle = '#9b948b'; g.fillText(`and ${bought.length - 14} more lines`, 64, y); y += 52 }
    g.fillStyle = '#363330'; g.fillRect(64, y, W - 128, 2); y += 70
    g.font = '400 64px Newsreader'; g.fillStyle = '#f4f1ec'; g.fillText(fmt(spent, { money: true }), 64, y)
    g.font = '400 28px "Space Grotesk"'; g.fillStyle = '#bdb6ad'; g.fillText(`${pct.toFixed(4)}% of an estimated ${words(p.worth, true)} fortune`, 64, y + 50)
  })

  return <>
    <PageHead caps="Spend their money" title={`Spend ${p.name}'s money`} lede={`${ITEMS.length} things to buy, from a cup of coffee to an aircraft carrier. The fortune keeps growing while you shop: about ${fmt(gain, { money: true })} a second at the modelled ${Math.round(GROWTH * 100)}% a year.`}>
      <div className="field" style={{ maxWidth: 420, marginTop: 'var(--s4)' }}><label htmlFor="pp">Whose money?</label>
        <select id="pp" className="select" value={p.id} onChange={e => pick(e.target.value)}>
          {PEOPLE.map(x => <option key={x.id} value={x.id}>{x.name} · {words(x.worth, true)} ({x.source})</option>)}</select></div>
    </PageHead>

    <div className="spendbar"><div className="wrap spendbar-in">
      <div><span className="caps">Left to spend</span><div className="spend-left num"><Live get={n => fmt(Math.max(0, balanceAt(n) - spent), { money: true })} /></div></div>
      <div className="spend-meta"><span className="track"><span className="track-bar" style={{ transform: `scaleX(${pct / 100})` }} /></span>
        <span className="small muted num">{fmt(spent, { money: true })} spent · {pct < 0.01 && spent ? '<0.01' : pct.toFixed(2)}% · {fmt(gain * (now - since) / 1000, { money: true })} earned while you shop</span></div>
      <div className="spend-actions"><button className="btn btn--ghost btn--sm" type="button" onClick={undo} disabled={!hist.length}>Undo</button><button className="btn btn--ghost btn--sm" type="button" onClick={reset} disabled={!spent}>Reset</button><button className="btn btn--sm" type="button" onClick={() => setRec(true)}>Receipt ({bought.length})</button></div>
    </div></div>

    <section className="section tight"><div className="wrap">
      <div className="badges" aria-label="Achievements">{BADGES.map(([n, d]) => <span key={n} className={'pill' + (unlocked.includes(n) ? ' ok' : ' dim')} title={d}>{unlocked.includes(n) ? '✓ ' : ''}{n}</span>)}</div>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Category">{['All', ...CATS].map(c => <button key={c} type="button" className="chip chip-btn" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
      </div>
      <div className="toolbar">
        <input className="input sm" type="search" placeholder={`Search ${ITEMS.length} items`} aria-label="Search items" value={q} onChange={e => setQ(e.target.value)} />
        <select className="select sm" aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="asc">Price, low to high</option><option value="desc">Price, high to low</option><option value="name">Name</option></select>
      </div>
      <div className="igrid">{list.map(it => {
        const n = cart[it.id] ?? 0, afford = left >= it.price
        return <article key={it.id} className={'icard' + (n ? ' owned' : '')}>
          <span className="caps">{it.cat}</span>
          <h3 className="icard-name">{it.name}</h3>
          <p className="icard-price num">{fmt(it.price, { money: true })}</p>
          <p className="small muted">{left > 0 ? `Could buy ${words(Math.floor(left / it.price))} more` : 'Out of money'} · they earn it in {dur(it.price / gain)}</p>
          <div className="icard-ctrl">
            <button className="btn btn--ghost btn--sm" type="button" onClick={() => change(it, -1)} disabled={!n} aria-label={`Sell one ${it.name}`}>Sell</button>
            <span className="qty num" aria-label="Owned">{n.toLocaleString('en-US')}</span>
            <button className="btn btn--sm" type="button" onClick={() => change(it, 1)} disabled={!afford} aria-label={`Buy one ${it.name}`}>Buy</button>
            <button className="mini wide" type="button" onClick={() => change(it, 10)} disabled={!afford} aria-label={`Buy ten ${it.name}`}>+10</button>
            <button className="mini wide" type="button" onClick={() => change(it, Infinity)} disabled={!afford} aria-label={`Buy as many ${it.name} as possible`}>Max</button>
          </div>
        </article>
      })}</div>
      <p className="small muted" style={{ marginTop: 'var(--s5)' }}>Prices are typical US prices, rounded; real prices vary by model, place and year. Net worths are rounded public estimates from late 2025 and are mostly shares, not cash.</p>
    </div></section>

    <Modal open={rec} onClose={() => setRec(false)} label="Receipt"><div className="m-body">
      <p className="caps">Receipt</p><h2 className="h1">{p.name}'s shopping trip</h2>
      {bought.length ? <><ul className="receipt">{bought.map(([it, n]) => <li key={it.id}><span>{n.toLocaleString('en-US')} × {it.name}</span><span className="num">{fmt(it.price * n, { money: true })}</span></li>)}</ul>
        <p className="receipt-total"><span>Total</span><span className="num">{fmt(spent, { money: true })}</span></p>
        <button className="btn" type="button" onClick={share}>Save receipt as image</button></>
        : <p className="muted">Nothing bought yet.</p>}
    </div></Modal>
  </>
}
