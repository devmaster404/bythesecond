export const YEAR = 31_536_000
export type Timeframe = 'load' | 'today' | 'year'
export type Fmt = 'full' | 'compact' | 'words'
export type Per = 's' | 'm' | 'h' | 'd'
export const PER_S: Record<Per, number> = { s: 1, m: 60, h: 3600, d: 86400 }
export const PER_LABEL: Record<Per, string> = { s: 'second', m: 'minute', h: 'hour', d: 'day' }

export const perSecond = (annual: number) => annual / YEAR

/** Seconds elapsed in the chosen timeframe at time `now` (ms since epoch). */
export function elapsed(tf: Timeframe, now: number, loadedAt: number): number {
  if (tf === 'load') return Math.max(0, (now - loadedAt) / 1000)
  const d = new Date(now)
  const start = tf === 'today' ? new Date(d.getFullYear(), d.getMonth(), d.getDate()) : new Date(d.getFullYear(), 0, 1)
  return (now - start.getTime()) / 1000
}

/** Display currency. Rates are approximate late-2025 averages, labelled as such in Settings. */
export const CURRENCIES: Record<string, [symbol: string, perUsd: number, name: string]> = {
  USD: ['$', 1, 'US dollar'], EUR: ['€', 0.86, 'Euro'], GBP: ['£', 0.76, 'British pound'], INR: ['₹', 88, 'Indian rupee'],
  JPY: ['¥', 150, 'Japanese yen'], CAD: ['C$', 1.4, 'Canadian dollar'], AUD: ['A$', 1.53, 'Australian dollar'], CNY: ['¥', 7.1, 'Chinese yuan'],
}
let cur = CURRENCIES.USD
export const setCurrency = (code: string) => { cur = CURRENCIES[code] ?? CURRENCIES.USD }

const cache = new Map<string, Intl.NumberFormat>()
const nf = (key: string, o: Intl.NumberFormatOptions) => { let f = cache.get(key); if (!f) { f = new Intl.NumberFormat('en-US', o); cache.set(key, f) } return f }

/** Decimal places that keep a counter visibly moving: slow counters get decimals. */
export const decimalsFor = (ratePerS: number) => ratePerS >= 10 ? 0 : ratePerS >= 1 ? 1 : ratePerS >= 0.01 ? 2 : 4

export function fmt(v: number, opts: { money?: boolean; dec?: number; mode?: Fmt } = {}): string {
  const { money = false, dec = 0, mode = 'full' } = opts
  if (mode === 'words' && Math.abs(v) >= 1e6) return words(v, money)
  if (money) v *= cur[1]
  const sym = money ? cur[0] : ''
  if (mode !== 'full' && Math.abs(v) >= 1e4) return sym + nf('c', { notation: 'compact', maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(v)
  return sym + nf('f' + dec, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v)
}

/** Huge-number words for prose: 1.2 trillion. */
export function words(v: number, money = false): string {
  const units: [number, string][] = [[1e21, 'sextillion'], [1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]
  const x = money ? v * cur[1] : v
  for (const [n, w] of units) if (Math.abs(x) >= n) return `${money ? cur[0] : ''}${(x / n).toLocaleString('en-US', { maximumFractionDigits: 1 })} ${w}`
  return fmt(v, { money, dec: v < 10 && v % 1 ? 2 : 0 })
}

/** Size of the "next unit" chunk: the next power of ten above the per-second rate, so it fills in 1 to 10 seconds. */
export const chunkFor = (ratePerS: number) => Math.pow(10, Math.ceil(Math.log10(Math.max(ratePerS, 1e-6))))

/** Seconds as h m s. */
export function dur(s: number): string {
  if (!isFinite(s)) return 'never'
  if (s < 1) return `${(s * 1000).toFixed(0)} ms`
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)} s`
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = Math.floor(s % 60)
  if (d >= 365) return `${(s / YEAR).toLocaleString('en-US', { maximumFractionDigits: 1 })} years`
  return [d && d + 'd', h && h + 'h', m && m + 'm', !d && x && x + 's'].filter(Boolean).join(' ')
}
