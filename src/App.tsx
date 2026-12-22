import { useEffect, useState } from 'react'

const petArt = '/assets/849398f5fe0bcf20.png'
const lonelyAfter = 35_000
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
  { id: 'feed', title: 'Feed Tuff', detail: 'Give him a snack', icon: 'snack', style: 'bg-zap text-night hover:bg-[#ffeb85]', tile: 'bg-night/10' },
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

type Expression = 'idle' | 'sad' | 'eating' | 'happy'

function PetScene({ expression, action, actionKey }: { expression: Expression; action?: Action; actionKey: number }) {
  const [missing, setMissing] = useState(false)

  return (
    <div className="relative isolate aspect-video overflow-hidden bg-[#e7e9e4]" style={{ backgroundImage: 'radial-gradient(#adb7b3 0.8px, transparent 0.8px)', backgroundSize: '16px 16px' }}>
      <div aria-hidden="true" className="absolute left-1/2 top-[57%] aspect-square w-[57%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a7b7b3]/55 bg-[#f1f1e9]/80" />
      <div aria-hidden="true" className="absolute left-1/2 top-[57%] aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a7b7b3]/60" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[4%] h-px bg-[#a7b7b3]/65" />
      <span className="absolute left-3 top-3 z-10 rounded-sm border border-[#899a95] bg-[#f2f3eb] px-2 py-1 font-mono text-xs font-bold text-[#303c3a] sm:left-4 sm:top-4">CAM 01</span>
      <span aria-hidden="true" className="absolute right-4 top-3 z-10 font-mono text-lg text-[#536964]">+</span>
      {missing ? (
        <div role="img" aria-label={`Tuff is ${expression}`} className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-[#303c3a]">
          <Icon name="pet" size={64} /><span className="font-bold">Tuff’s artwork couldn’t load.</span>
        </div>
      ) : (
        <div key={actionKey} className={`absolute inset-0 ${action === 'play' ? 'animate-[pet-hop_1.25s_ease-in-out]' : ''}`}>
          <img src={petArt} onError={() => setMissing(true)} alt={`Tuff is ${expression === 'idle' ? 'relaxed' : expression}`} className="pointer-events-none absolute inset-0 size-full object-contain" draggable={false} />
          <svg aria-hidden="true" viewBox="0 0 1024 576" className="pointer-events-none absolute inset-0 size-full">
            <defs>
              <radialGradient id="mouth-cover">
                <stop offset=".7" stopColor="#ffdcB4" />
                <stop offset="1" stopColor="#ffdcB4" stopOpacity="0" />
              </radialGradient>
            </defs>
            {expression !== 'idle' && <ellipse cx="514" cy="379" rx="49" ry="19.5" fill="url(#mouth-cover)" />}
            {expression === 'eating' && <>
              <path d="M484 365Q513 354 543 365Q548 382 532 392Q491 404 482 376Q480 368 484 365Z" fill="#391b23" stroke="#4b2922" strokeWidth="2.5" />
              <path d="M494 384Q507 376 515 384Q525 377 536 384Q528 393 515 393Q502 393 494 384Z" fill="#f27c85" />
              <path d="M490 364Q515 358 538 365L535 370Q513 371 492 369Z" fill="#fff5df" />
            </>}
            {expression === 'happy' && <path d="M486 369Q512 380 542 367Q537 391 514 393Q492 392 486 369Z" fill="#542926" stroke="#4b2922" strokeWidth="2" />}
            {expression === 'sad' && <>
              <path d="M487 386Q510 367 541 385M447 237Q462 238 475 228M548 228Q559 238 575 239" fill="none" stroke="#54352c" strokeWidth="4" strokeLinecap="round" />
              <path d="M553 280Q543 296 553 301Q565 298 553 280Z" fill="#69acc5" />
            </>}
            {action === 'feed' && <g className="animate-[snack-flight_.82s_ease-in_forwards] motion-reduce:hidden">
              <path d="M514 368C496 358 495 384 505 390Q510 393 514 390Q525 395 529 382C535 367 523 360 514 368Z" fill="#e84f59" stroke="#69252d" strokeWidth="2" />
              <path d="M514 369Q513 361 520 357" fill="none" stroke="#52321d" strokeWidth="3" strokeLinecap="round" />
              <path d="M515 364Q521 352 530 357Q526 365 515 364Z" fill="#3d8454" />
            </g>}
            {action === 'play' && <g className="animate-[toy-hop_1.25s_ease-in-out] motion-reduce:animate-none">
              <circle cx="787" cy="485" r="23" fill="#ffe05c" stroke="#323342" strokeWidth="3" />
              <path d="M777 465Q798 480 792 507M765 492Q781 476 809 478" fill="none" stroke="#323342" strokeWidth="2.5" />
            </g>}
          </svg>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [care, setCare] = useState(() => {
    const start = Date.now()
    return { fullness: 76, fun: 84, lastCare: start, action: undefined as Action | undefined, key: 0 }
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
      }
    })
  }

  const elapsed = now - care.lastCare
  const scores = levels(now, care)
  const active = elapsed < (care.action === 'feed' ? 1050 : 1320) ? care.action : undefined
  const lonely = elapsed >= lonelyAfter || scores.fun <= 25 || scores.fullness <= 20
  const delighted = care.key > 0 && elapsed < 4800
  const expression: Expression = active === 'feed' ? 'eating' : delighted ? 'happy' : lonely ? 'sad' : 'idle'
  const mood = expression === 'eating' ? 'Eating' : active === 'play' ? 'Playing' : expression === 'happy' ? 'Happy' : lonely ? 'Sad' : 'Chillin’'
  const message = active === 'feed' ? 'Nom nom…' : active === 'play' ? 'Nice throw!' : delighted ? 'That was fun. Thanks!' : lonely ? 'Tuff misses you. A snack or a game might help.' : 'Tuff is hanging out. Try giving him a snack!'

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
              <span className={`flex items-center gap-2 rounded-full border border-edge bg-night px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wide ${lonely && !delighted ? 'text-[#ffaaa8]' : 'text-mint'}`}>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> {mood}
              </span>
            </div>
            <div className="mx-2.5 overflow-hidden rounded-lg border border-[#575f63] sm:mx-3">
              <PetScene expression={expression} action={active} actionKey={care.key} />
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
          <p className="flex items-center gap-2"><span className="shrink-0 text-zap"><Icon name="clock" size={16} /></span> Tuff gets lonely after about 35 seconds without attention.</p>
          <p>Progress resets on refresh.</p>
        </footer>
      </main>
    </div>
  )
}
