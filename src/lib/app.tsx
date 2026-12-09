import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react'
import type { Timeframe, Fmt, Per } from './rate'
import { elapsed, perSecond, fmt, decimalsFor, setCurrency } from './rate'
import type { Counter } from '../data/counters'

/* ---------- storage ---------- */
export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('bts-' + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k: string, v: unknown) { try { localStorage.setItem('bts-' + k, JSON.stringify(v)) } catch { /* private mode */ } },
}

/* ---------- one shared clock for every route ---------- */
export const LOADED_AT = Date.now()
const subs = new Set<(now: number) => void>()
let paused = false, frozen = 0, raf = 0
export const clockNow = () => (paused ? frozen : Date.now())
function loop() { const n = clockNow(); subs.forEach(f => f(n)); raf = subs.size ? requestAnimationFrame(loop) : 0 }
export function subscribe(f: (now: number) => void) { subs.add(f); if (!raf) raf = requestAnimationFrame(loop); return () => { subs.delete(f) } }
export function setPausedClock(p: boolean) { if (p && !paused) frozen = Date.now(); paused = p }

/** Run cb on every animation frame with the shared time. */
export function useFrame(cb: (now: number) => void) {
  const r = useRef(cb); r.current = cb
  useEffect(() => subscribe(n => r.current(n)), [])
}
/** Re-render at `hz` with the shared time (for state-heavy views). */
export function useNow(hz = 10) {
  const [n, setN] = useState(clockNow)
  const last = useRef(0)
  useFrame(now => { if (now - last.current >= 1000 / hz) { last.current = now; setN(now) } })
  return n
}

/* ---------- settings ---------- */
export type Prefs = {
  tf: Timeframe; mode: Fmt; per: Per; paused: boolean; pins: string[]; sound: boolean
  cur: string; accent: string; density: 'comfy' | 'compact'; text: 'normal' | 'large'; motion: 'on' | 'off'
  bars: boolean; perPerson: boolean; logo: number
}
export const DEFAULTS: Prefs = {
  tf: 'load', mode: 'full', per: 's', paused: false, pins: [], sound: false,
  cur: 'USD', accent: 'ink', density: 'comfy', text: 'normal', motion: 'on', bars: true, perPerson: false, logo: 0,
}
type Settings = Prefs & { set: (p: Partial<Prefs>) => void; togglePin: (id: string) => boolean; reset: () => void }
const Ctx = createContext<Settings>(null as unknown as Settings)
export const useSettings = () => useContext(Ctx)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Prefs>(() => ({ ...DEFAULTS, ...store.get('settings', {}) }))
  setCurrency(s.cur) // before children render, so every number uses it
  useEffect(() => {
    store.set('settings', { ...s, paused: false }); setPausedClock(s.paused)
    const d = document.documentElement.dataset
    d.accent = s.accent; d.density = s.density; d.text = s.text; d.motion = s.motion; d.bars = s.bars ? 'on' : 'off'
  }, [s])
  const set = useCallback((p: Partial<Prefs>) => setS(o => ({ ...o, ...p })), [])
  const togglePin = (id: string) => {
    if (!s.pins.includes(id) && s.pins.length >= 6) return false
    setS(o => ({ ...o, pins: o.pins.includes(id) ? o.pins.filter(x => x !== id) : [...o.pins, id] }))
    return true
  }
  const reset = () => setS(o => ({ ...DEFAULTS, pins: o.pins }))
  return <Ctx.Provider value={{ ...s, set, togglePin, reset }}>{children}</Ctx.Provider>
}

/* ---------- toasts ---------- */
type Toast = { id: number; text: string }
const TCtx = createContext<(t: string) => void>(() => {})
export const useToast = () => useContext(TCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const push = useCallback((text: string) => {
    const id = Math.random()
    setList(l => [...l.slice(-2), { id, text }])
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), 5200)
  }, [])
  return <TCtx.Provider value={push}>{children}
    <div className="toasts" role="status" aria-live="polite">{list.map(t => <div key={t.id} className="toast">{t.text}</div>)}</div>
  </TCtx.Provider>
}

/* ---------- counter value helpers ---------- */
export const valueAt = (c: Counter, tf: Timeframe, now: number) => perSecond(c.annual) * elapsed(tf, now, LOADED_AT)
export const fmtCounter = (c: Counter, v: number, mode: Fmt) => fmt(v, { money: c.money, dec: c.money ? (perSecond(c.annual) >= 10 ? 0 : 2) : decimalsFor(perSecond(c.annual)), mode })

/** A span whose text is rewritten every frame without re-rendering React. */
export function Live({ get, className }: { get: (now: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useFrame(n => { const t = get(n); if (ref.current && ref.current.textContent !== t) ref.current.textContent = t })
  return <span ref={ref} className={className}>{get(clockNow())}</span>
}

/* theme lives outside prefs so the inline script in index.html can apply it before first paint */
const themeSubs = new Set<(t: string) => void>()
let theme: string = store.get('theme', 'dark')
export function setTheme(t: string) {
  theme = t; store.set('theme', t)
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme
  themeSubs.forEach(f => f(t))
}
export function useTheme() {
  const [t, setT] = useState(theme)
  useEffect(() => { themeSubs.add(setT); return () => { themeSubs.delete(setT) } }, [])
  const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  return { theme: t, dark, set: setTheme, toggle: () => setTheme(dark ? 'light' : 'dark') }
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
