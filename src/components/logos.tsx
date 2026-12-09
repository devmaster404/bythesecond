// Ten logo marks for By The Second. All are 32×32 SVG; "currentColor" follows the theme's ink.
const E = '#c2410c'
type Mark = { name: string; idea: string; svg: JSX.Element }

export const LOGOS: Mark[] = [
  { name: 'Second hand', idea: 'An ember tile with a single clock hand, the original mark.', svg:
    <><rect width="32" height="32" rx="9" fill={E} /><path d="M16 8v8l5 3" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" /></> },
  { name: 'Stopwatch', idea: 'A stopwatch outline with its crown: timing, not telling time.', svg:
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="16" cy="18" r="10" /><path d="M13 4h6M16 4v4M24.5 9.5l1.8-1.8" /><path d="M16 18l4-5" stroke={E} /></g> },
  { name: 'Tick ring', idea: 'Sixty ticks round a dial with one ember tick lit, the current second.', svg:
    <g strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return <line key={i} x1={16 + Math.sin(a) * 10} y1={16 - Math.cos(a) * 10} x2={16 + Math.sin(a) * 14} y2={16 - Math.cos(a) * 14} stroke={i === 0 ? E : 'currentColor'} strokeWidth={i === 0 ? 3 : 2} /> })}<circle cx="16" cy="16" r="3" fill="currentColor" /></g> },
  { name: 'Odometer', idea: 'Two rolling digit windows, like a counter mid-turn.', svg:
    <g><rect x="2" y="7" width="28" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2.2" /><rect x="7" y="11" width="8" height="10" rx="2" fill="currentColor" /><rect x="17" y="11" width="8" height="10" rx="2" fill={E} /><path d="M17 16h8" stroke="#fff" strokeWidth="1.4" opacity=".6" /></g> },
  { name: 'Hourglass', idea: 'Sand running through: the quiet, constant flow behind every counter.', svg:
    <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d="M8 4h16M8 28h16M10 4c0 7 12 7 12 12S10 21 10 28M22 4c0 7-12 7-12 12s12 5 12 12" /><path d="M13 25h6l-3-3z" fill={E} stroke={E} /></g> },
  { name: 'Pulse', idea: 'A heartbeat line: the world has a pulse, and this site takes it.', svg:
    <g fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" /><path d="M5 17h6l2-6 4 12 2-6h8" stroke={E} strokeWidth="2.4" /></g> },
  { name: 'Orbit', idea: 'Earth\'s path round the Sun, with one ember dot moving 29.78 km every second.', svg:
    <g><circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" /><circle cx="16" cy="16" r="4.5" fill="currentColor" /><circle cx="26.4" cy="10" r="3" fill={E} /></g> },
  { name: 'Serif s', idea: 'An italic Newsreader "s" for second, echoing the Days Until headline type.', svg:
    <g><rect width="32" height="32" rx="9" fill="currentColor" /><text x="16" y="24" textAnchor="middle" fontFamily="Newsreader, Georgia, serif" fontStyle="italic" fontSize="24" fill="var(--bg, #121110)">s</text><circle cx="24" cy="23" r="2" fill={E} /></g> },
  { name: 'Rising bars', idea: 'Four bars climbing left to right: totals that only ever go up.', svg:
    <g>{[8, 13, 19, 26].map((h, i) => <rect key={i} x={3 + i * 7} y={29 - h} width="5" height={h} rx="1.5" fill={i === 3 ? E : 'currentColor'} />)}</g> },
  { name: 'Split second', idea: 'A circle cut by a single sweep: a second, frozen mid-tick.', svg:
    <g fill="none" strokeWidth="2.6" strokeLinecap="round"><path d="M16 3a13 13 0 1 1-12.4 9" stroke="currentColor" /><path d="M16 16L7 7" stroke={E} /><circle cx="16" cy="16" r="2.4" fill={E} stroke="none" /></g> },
]

export function LogoMark({ id, size = 28 }: { id: number; size?: number }) {
  const m = LOGOS[id] ?? LOGOS[0]
  return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" style={{ flex: 'none' }}>{m.svg}</svg>
}
