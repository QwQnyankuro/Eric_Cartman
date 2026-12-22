import { useEffect, useState } from 'react'

const petArt = '/assets/849398f5fe0bcf20.png'
const angryAfter = 35_000
const snackFlightMs = 820
const chewBeatMs = 240
const mouthAnimationMs = snackFlightMs + 3 * chewBeatMs
type Action = 'feed' | 'play'
type IconName = 'pet' | 'snack' | 'ball' | 'heart' | 'activity' | 'arrow' | 'clock'

const icons: Record<IconName, React.ReactNode> = {
  pet: <><path d="M4 8h3V5h3v3h4V5h3v3h3v9h-3v2H7v-2H4z" /><path d="M9 12v1m6-1v1m-5 3h4" /></>,
  snack: <><path d="M12 7c-2-3-6-3-8 0-2 3 0 11 3 13 2 1 3-1 5-1s3 2 5 1c3-2 5-10 3-13-2-3-6-3-8 0Zm0 0c0-2 1-4 4-5" /><path d="M7 10c-.5.7-.5 2 0 3" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M8 4c5 4 7 10 6 17M4 15c4-5 9-7 16-7" /></>,
  heart: <path d="M20.8 5.8a4.6 4.6 0 0 0-6.5 0L12 8l-2.3-2.2a4.6 4.6 0 0 0-6.5 6.5L12 21l8.8-8.7a4.6 4.6 0 0 0 0-6.5Z" />,
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  arrow: <path d="M6 18 18 6M8 6h10v10" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

const actions = [
  { id: 'feed', title: 'Feed Tuff', detail: 'Give him a cookie', icon: 'snack', style: 'bg-zap text-night hover:bg-[#ffeb85]', tile: 'bg-night/10' },
  { id: 'play', title: 'Play with Tuff', detail: 'Toss the ball', icon: 'ball', style: 'bg-mint text-night hover:bg-[#a2f1e0]', tile: 'bg-night/10' },
] as const

function Meter({ label, value, icon, tone }: { label: string; value: number; icon: IconName; tone: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold">
        <span className="flex items-center gap-2"><span className={tone}><Icon name={icon} size={16} /></span>{label}</span>
        <span className={`font-mono ${tone}`}>{value}%</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2.5 overflow-hidden rounded-sm bg-[#343747]">
        <span className={`block h-full rounded-sm bg-current transition-[width] duration-500 ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

type Expression = 'idle' | 'angry' | 'eating' | 'happy'

const biteMouths = [
  { pose: 'open', src: '/assets/tuff-mouth-10.png', x: 481, y: 354, width: 68, height: 48.17, fallback: 'M480 361Q510 349 548 365L531 399Q501 399 480 361Z' },
  { pose: 'closed', src: '/assets/tuff-mouth-5.png', x: 481, y: 371, width: 68, height: 10.39, fallback: 'M481 378Q511 366 549 381Q516 372 481 381Z' },
] as const

const crumbs = [
  [481, 382, 4], [548, 377, 4], [540, 390, 3], [495, 396, 3],
  [556, 386, 2.5], [473, 373, 2.5], [526, 398, 2.5], [487, 393, 2],
]

function PetScene({ expression, action, actionKey, snacksEaten, celebratingSnack, mouthClosed }: { expression: Expression; action?: Action; actionKey: number; snacksEaten: number; celebratingSnack: boolean; mouthClosed: boolean }) {
  const [missing, setMissing] = useState(false)
  const [missingMouths, setMissingMouths] = useState<Partial<Record<'open' | 'closed', boolean>>>({})
  const growth = 1 - 0.8 ** snacksEaten
  const visibleCrumbs = crumbs.slice(0, snacksEaten ? Math.min(crumbs.length, snacksEaten + 3) : 0)
  const moodDescription = celebratingSnack ? 'grinning after his snack' : expression === 'idle' ? 'relaxed' : expression
  const appearance = `Tuff is ${moodDescription}${snacksEaten ? ', with cookie crumbs around his mouth' : ''}`

  return (
    <div className="relative isolate aspect-video overflow-hidden bg-[#e7e9e4]" style={{ backgroundImage: 'radial-gradient(#adb7b3 0.8px, transparent 0.8px)', backgroundSize: '16px 16px' }}>
      <div aria-hidden="true" className="absolute left-1/2 top-[57%] aspect-square w-[57%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a7b7b3]/55 bg-[#f1f1e9]/80" />
      <div aria-hidden="true" className="absolute left-1/2 top-[57%] aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a7b7b3]/60" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[4%] h-px bg-[#a7b7b3]/65" />
      <span className="absolute left-3 top-3 z-10 rounded-sm border border-[#899a95] bg-[#f2f3eb] px-2 py-1 font-mono text-xs font-bold text-[#303c3a] sm:left-4 sm:top-4">CAM 01</span>
      <span aria-hidden="true" className="absolute right-4 top-3 z-10 font-mono text-lg text-[#536964]">+</span>
      {missing ? (
        <div role="img" aria-label={appearance} className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-[#303c3a]">
          <Icon name="pet" size={64} /><span className="font-bold">Tuff’s artwork couldn’t load.</span>
        </div>
      ) : (
        <div className="absolute inset-0 origin-[50%_97%] transition-transform duration-300" style={{ transform: `scale(${1 + growth * 0.52}, ${1 + growth * 0.12})` }}>
        <div key={actionKey} className={`absolute inset-0 ${action === 'play' ? 'animate-[pet-hop_1.25s_ease-in-out]' : ''}`}>
          <img
            src={petArt}
            onError={() => setMissing(true)}
            alt={appearance}
            className="pointer-events-none absolute inset-0 size-full object-contain"
            draggable={false}
          />
          <svg aria-hidden="true" viewBox="0 0 1024 576" className="pointer-events-none absolute inset-0 size-full">
            <defs>
              <radialGradient id="mouth-cover">
                <stop offset=".7" stopColor="#ffdcB4" />
                <stop offset="1" stopColor="#ffdcB4" stopOpacity="0" />
              </radialGradient>
            </defs>
            {expression !== 'idle' && <ellipse cx="514" cy="379" rx="49" ry="19.5" fill="url(#mouth-cover)" />}
            {biteMouths.map(({ pose, src, x, y, width, height, fallback }) => {
              const visible = expression === 'eating' && pose === (mouthClosed ? 'closed' : 'open')
              return missingMouths[pose]
                ? visible && <path key={pose} d={fallback} fill="#201518" />
                : <image key={pose} href={src} x={x} y={y} width={width} height={height} visibility={visible ? 'visible' : 'hidden'} onError={() => setMissingMouths(previous => ({ ...previous, [pose]: true }))} />
            })}
            {celebratingSnack ? <>
              <circle cx="484" cy="261" r="7.5" fill="#fdfcfb" />
              <circle cx="540" cy="261" r="7.5" fill="#fdfcfb" />
              <circle cx="487" cy="256" r="4.8" fill="#241b20" />
              <circle cx="538" cy="253" r="4.8" fill="#241b20" />
              <path d="M479 371Q512 366 548 366Q535 388 513 395Q494 392 479 371Z" fill="#281c1b" stroke="#52362b" strokeWidth="2" strokeLinejoin="round" />
              <path d="M483 373Q513 369 544 369L532 381Q511 379 495 384Z" fill="#fffaf0" />
              <path d="M496 372L500 382M511 371L512 381M526 370L525 380" stroke="#52362b" strokeWidth="1.5" />
            </> : expression === 'happy' && <path d="M486 369Q512 380 542 367Q537 391 514 393Q492 392 486 369Z" fill="#542926" stroke="#4b2922" strokeWidth="2" />}
            {expression === 'angry' && <>
              <path d="M419 241Q440 209 473 209Q502 208 512 243L511 257Z M512 245Q522 209 552 209Q581 209 601 243L514 257Z" fill="#ffdcb4" />
              <path d="M421 241L507 256M598 243L517 256" fill="none" stroke="#bc8f6b" strokeWidth="2.25" strokeLinecap="round" />
              <path d="M512 241Q509 248 512 256" fill="none" stroke="#896047" strokeWidth="2" strokeLinecap="round" />
              <path d="M490 383Q514 367 539 381" fill="none" stroke="#482b23" strokeWidth="3.5" strokeLinecap="round" />
            </>}
            {visibleCrumbs.map(([x, y, radius]) => (
              <path key={x} d={`M${x - radius} ${y}l${radius} ${-radius} ${radius} ${radius * 0.8} ${-radius * 0.6} ${radius * 1.3} ${-radius} ${radius * 0.25}Z`} fill="#b87235" stroke="#703a20" strokeWidth="1.25" />
            ))}
            {action === 'feed' && <g className="animate-[snack-flight_.82s_ease-in_forwards] motion-reduce:hidden">
              <circle cx="514" cy="377" r="17" fill="#eab269" stroke="#703a20" strokeWidth="2.5" />
              <path d="M507 370h2m9-1v2m3 8h2m-17 0 1 2m7 4h2" fill="none" stroke="#703a20" strokeWidth="3" strokeLinecap="round" />
            </g>}
            {action === 'play' && <g className="animate-[toy-hop_1.25s_ease-in-out] motion-reduce:animate-none">
              <circle cx="787" cy="485" r="23" fill="#ffe05c" stroke="#323342" strokeWidth="3" />
              <path d="M777 465Q798 480 792 507M765 492Q781 476 809 478" fill="none" stroke="#323342" strokeWidth="2.5" />
            </g>}
          </svg>
        </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [care, setCare] = useState(() => {
    const start = Date.now()
    return { fullness: 76, fun: 84, lastCare: start, action: undefined as Action | undefined, key: 0, snacks: 0 }
  })
  const [now, setNow] = useState(care.lastCare)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(timer)
  }, [])

  function levels(at: number, state: typeof care) {
    const ticks = Math.floor(Math.max(0, at - state.lastCare) / 5000)
    return { fullness: Math.max(0, state.fullness - ticks * 3), fun: Math.max(0, state.fun - ticks * 5) }
  }

  function interact(action: Action) {
    const at = Date.now()
    setNow(at)
    setCare(previous => {
      const current = levels(at, previous)
      return {
        fullness: action === 'feed' ? Math.min(100, current.fullness + 25) : current.fullness,
        fun: Math.min(100, current.fun + (action === 'play' ? 30 : 6)),
        lastCare: at,
        action,
        key: previous.key + 1,
        snacks: previous.snacks + (action === 'feed' ? 1 : 0),
      }
    })
  }

  const elapsed = now - care.lastCare
  const scores = levels(now, care)
  const active = elapsed < (care.action === 'feed' ? mouthAnimationMs : 1320) ? care.action : undefined
  const mouthClosed = active === 'feed' && elapsed >= snackFlightMs && Math.floor((elapsed - snackFlightMs) / chewBeatMs) % 2 === 0
  const snacksEaten = care.snacks - Number(care.action === 'feed' && elapsed < snackFlightMs)
  const angry = elapsed >= angryAfter
  const delighted = care.key > 0 && elapsed < 4800
  const expression: Expression = active === 'feed' ? 'eating' : delighted ? 'happy' : angry ? 'angry' : 'idle'
  const mood = expression === 'eating' ? 'Eating' : active === 'play' ? 'Playing' : expression === 'happy' ? 'Happy' : angry ? 'Angry' : 'Chillin’'
  const message = active === 'feed' ? 'Nom nom…' : active === 'play' ? 'Nice throw!' : delighted ? (care.action === 'feed' ? 'Tuff looks rounder. And a little crumby.' : 'That was fun. Thanks!') : angry ? 'Tuff is angry! A cookie or a game will calm him down.' : 'Tuff is hanging out. Try giving him a cookie!'

  return (
    <div className="min-h-dvh bg-night text-[#f5f3fa]">
      <header className="border-b border-edge">
        <div className="mx-auto flex min-h-[68px] max-w-[1168px] items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-zap text-night"><Icon name="pet" size={22} /></span>
            <span className="text-lg font-bold tracking-tight">PET CLUB<span className="text-zap">.</span></span>
          </div>
          <span className="font-mono text-xs font-bold tracking-wide text-muted">VIRTUAL PET / 01</span>
        </div>
      </header>

      <main className="mx-auto max-w-[1168px] px-4 pb-6 pt-8 sm:px-8 sm:pt-10">
        <div className="mb-7">
          <div className="mb-2 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.19em] text-zap"><span aria-hidden="true" className="size-1.5 rotate-45 bg-zap" /> THE HANGOUT</div>
          <h1 className="text-[clamp(2.75rem,7vw,4rem)] leading-[0.98] font-bold tracking-[-0.075em]">Meet Tuff<span className="text-zap">.</span></h1>
          <p className="mt-3 text-base text-muted">Feed him, play with him, and keep him company.</p>
        </div>

        <div className="grid min-w-0 items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(252px,0.44fr)] lg:gap-5">
          <section aria-label="Tuff’s room" className="min-w-0 overflow-hidden rounded-2xl border border-edge bg-panel">
            <div className="flex min-h-[57px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
              <div className="flex items-center gap-2 text-sm font-bold"><span className="text-zap"><Icon name="pet" size={19} /></span> Tuff’s room</div>
              <span className={`flex items-center gap-2 rounded-full border border-edge bg-night px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wide ${angry ? 'text-[#ffaaa8]' : 'text-mint'}`}>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> {mood}
              </span>
            </div>
            <div className="mx-2.5 overflow-hidden rounded-lg border border-[#575f63] sm:mx-3">
              <PetScene expression={expression} action={active} actionKey={care.key} snacksEaten={snacksEaten} celebratingSnack={expression === 'happy' && care.action === 'feed'} mouthClosed={mouthClosed} />
            </div>
            <div className="flex min-h-[58px] items-center gap-3 px-3 py-3 sm:px-4" role="status" aria-atomic="true">
              <span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#313138] text-zap"><Icon name="heart" size={14} /></span>
              <span className="text-sm text-muted">{message}</span>
            </div>
          </section>

          <aside aria-label="Pet care" className="grid gap-4 lg:gap-5">
            <section className="rounded-2xl border border-edge bg-panel p-4 sm:p-5" aria-labelledby="vitals">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-md bg-[#303343] text-mint"><Icon name="activity" size={18} /></span>
                <h2 id="vitals" className="text-base font-bold">Pet vitals</h2>
              </div>
              <div className="space-y-4">
                <Meter icon="snack" label="Fullness" value={scores.fullness} tone="text-zap" />
                <Meter icon="heart" label="Fun" value={scores.fun} tone="text-mint" />
              </div>
            </section>

            <section aria-labelledby="actions" className="rounded-2xl border border-edge bg-panel p-4 sm:p-5">
              <h2 id="actions" className="mb-3 text-base font-bold">Care actions</h2>
              <div className="grid gap-2.5">
                {actions.map(({ id, title, detail, icon, style, tile }) => (
                  <button type="button" key={id} onClick={() => interact(id)} className={`group flex min-h-[62px] w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition focus-visible:outline-white active:scale-[.98] ${style}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-md ${tile}`}><Icon name={icon} /></span>
                    <span className="min-w-0 flex-1"><span className="block font-bold leading-tight">{title}</span><span className="block text-sm leading-tight">{detail}</span></span>
                    <span className="mr-0.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"><Icon name="arrow" size={16} /></span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-edge pt-4 text-sm text-muted">
          <p className="flex items-center gap-2"><span className="shrink-0 text-zap"><Icon name="clock" size={16} /></span> Tuff gets angry after about 35 seconds without attention.</p>
          <p>Progress resets on refresh.</p>
        </footer>
      </main>
    </div>
  )
}
