import { useEffect, useState } from 'react'

const petArt = '/assets/849398f5fe0bcf20.png'
const roomArt = '/assets/cartman-living-room.png'
const angryAfter = 35_000
const snackFlightMs = 480
const chewBeatMs = 155
const mouthAnimationMs = snackFlightMs + 3 * chewBeatMs
const hungerGraceMs = 5000
const returnToNormalMs = 26_000
type IconName = 'pet' | 'snack'

const icons: Record<IconName, React.ReactNode> = {
  pet: <><path d="M4 8h3V5h3v3h4V5h3v3h3v9h-3v2H7v-2H4z" /><path d="M9 12v1m6-1v1m-5 3h4" /></>,
  snack: <><path d="M12 7c-2-3-6-3-8 0-2 3 0 11 3 13 2 1 3-1 5-1s3 2 5 1c3-2 5-10 3-13-2-3-6-3-8 0Zm0 0c0-2 1-4 4-5" /><path d="M7 10c-.5.7-.5 2 0 3" /></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

type Care = { fullness: number; size: number; lastMeal: number; snacks: number }

function getVitals(care: Care, elapsed: number) {
  const hasSwallowed = care.snacks > 0 && elapsed >= snackFlightMs
  const sizeAfterMeal = care.size + (hasSwallowed ? 0.5 : 0)
  const timeWithoutFood = Math.max(0, elapsed - hungerGraceMs)
  return {
    fullness: Math.max(0, care.fullness + (hasSwallowed ? 25 : 0) - Math.floor(elapsed / hungerGraceMs) * 3),
    size: sizeAfterMeal * Math.max(0, 1 - timeWithoutFood / returnToNormalMs),
  }
}

function Meter({ label, value, icon, tone }: { label: string; value: number; icon: IconName; tone: string }) {
  const scaleMax = Math.max(100, Math.ceil(value / 100) * 100)
  const normalFullWidth = (100 / scaleMax) * 100
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold">
        <span className="flex items-center gap-2"><span className={tone}><Icon name={icon} size={16} /></span>{label}</span>
        <span className={`font-mono ${tone}`}>{value}%</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={scaleMax} aria-valuenow={value} aria-valuetext={`${value}% full`} className="relative h-2.5 overflow-hidden rounded-sm bg-[#343747]">
        <span className={`absolute inset-y-0 left-0 rounded-sm bg-current transition-[width] duration-200 ${tone}`} style={{ width: `${(Math.min(100, value) / scaleMax) * 100}%` }} />
        {value > 100 && (
          <span aria-hidden="true" className="absolute inset-y-0 rounded-r-sm border-l-2 border-[#26351c] bg-[#bde875] transition-[width,left] duration-200" style={{ left: `${normalFullWidth}%`, width: `${((value - 100) / scaleMax) * 100}%` }} />
        )}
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

function PetScene({ expression, mealKey, snacksEaten, size, mouthClosed }: { expression: Expression; mealKey: number; snacksEaten: number; size: number; mouthClosed: boolean }) {
  const [missing, setMissing] = useState(false)
  const [missingMouths, setMissingMouths] = useState<Partial<Record<'open' | 'closed', boolean>>>({})
  const visibleCrumbs = crumbs.slice(0, snacksEaten ? Math.min(crumbs.length, snacksEaten + 3) : 0)
  const moodDescription = expression === 'happy' ? 'grinning after his snack' : expression === 'idle' ? 'relaxed' : expression
  const appearance = `Eric Cartman is ${moodDescription}${snacksEaten ? ', with crumbs around his mouth' : ''}`

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#e7e9e4]" style={{ backgroundImage: `url("${roomArt}"), radial-gradient(#adb7b3 0.8px, transparent 0.8px)`, backgroundSize: 'cover, 16px 16px', backgroundPosition: 'center' }}>
      <span aria-hidden="true" className="absolute right-4 top-3 z-10 font-mono text-lg text-[#536964]">+</span>
      {missing ? (
        <div role="img" aria-label={appearance} className="absolute left-1/2 top-1/2 grid w-max max-w-[90%] -translate-1/2 justify-items-center gap-2 rounded-xl bg-night px-4 py-3 text-center text-white">
          <Icon name="pet" size={40} /><span className="font-bold">Cartman’s artwork couldn’t load.</span>
        </div>
      ) : (
        <div className="absolute left-1/2 top-[46%] aspect-video w-[min(126vw,132dvh)] -translate-1/2 origin-[50.2%_65.5%] transition-transform duration-200" style={{ transform: `scale(${1 + size * 0.72}, ${1 + size * 0.62})` }}>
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
            {expression === 'happy' && <>
              <path d="M479 371Q512 366 548 366Q535 388 513 395Q494 392 479 371Z" fill="#281c1b" stroke="#52362b" strokeWidth="2" strokeLinejoin="round" />
              <path d="M483 373Q513 369 544 369L532 381Q511 379 495 384Z" fill="#fffaf0" />
              <path d="M496 372L500 382M511 371L512 381M526 370L525 380" stroke="#52362b" strokeWidth="1.5" />
            </>}
            {expression === 'angry' && <>
              <path d="M419 241Q440 209 473 209Q502 208 512 243L511 257Z M512 245Q522 209 552 209Q581 209 601 243L514 257Z" fill="#ffdcb4" />
              <path d="M421 241L507 256M598 243L517 256" fill="none" stroke="#bc8f6b" strokeWidth="2.25" strokeLinecap="round" />
              <path d="M512 241Q509 248 512 256" fill="none" stroke="#896047" strokeWidth="2" strokeLinecap="round" />
              <path d="M490 383Q514 367 539 381" fill="none" stroke="#482b23" strokeWidth="3.5" strokeLinecap="round" />
            </>}
            {visibleCrumbs.map(([x, y, radius]) => (
              <path key={x} d={`M${x - radius} ${y}l${radius} ${-radius} ${radius} ${radius * 0.8} ${-radius * 0.6} ${radius * 1.3} ${-radius} ${radius * 0.25}Z`} fill="#b87235" stroke="#703a20" strokeWidth="1.25" />
            ))}
            {expression === 'eating' && <g key={`snack-${mealKey}`} className="motion-reduce:hidden" style={{ animation: `snack-flight ${snackFlightMs}ms ease-in forwards` }}>
              <circle cx="514" cy="377" r="17" fill="#eab269" stroke="#703a20" strokeWidth="2.5" />
              <path d="M507 370h2m9-1v2m3 8h2m-17 0 1 2m7 4h2" fill="none" stroke="#703a20" strokeWidth="3" strokeLinecap="round" />
            </g>}
          </svg>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [care, setCare] = useState<Care>(() => ({ fullness: 76, size: 0, lastMeal: Date.now(), snacks: 0 }))
  const [now, setNow] = useState(care.lastMeal)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 75)
    return () => window.clearInterval(timer)
  }, [])

  function feed() {
    const at = Date.now()
    setNow(at)
    setCare(previous => {
      const elapsed = Math.max(0, at - previous.lastMeal)
      if (previous.snacks > 0 && elapsed < mouthAnimationMs) return previous
      return { ...getVitals(previous, elapsed), lastMeal: at, snacks: previous.snacks + 1 }
    })
  }

  const elapsed = Math.max(0, now - care.lastMeal)
  const vitals = getVitals(care, elapsed)
  const eating = care.snacks > 0 && elapsed < mouthAnimationMs
  const mouthClosed = eating && elapsed >= snackFlightMs && Math.floor((elapsed - snackFlightMs) / chewBeatMs) % 2 === 0
  const snacksEaten = care.snacks - Number(eating && elapsed < snackFlightMs)
  const angry = elapsed >= angryAfter
  const delighted = care.snacks > 0 && elapsed < 4800
  const expression: Expression = eating ? 'eating' : delighted ? 'happy' : angry ? 'angry' : 'idle'
  const mood = eating ? 'Eating' : delighted ? 'Happy' : angry ? 'Angry' : 'Chillin’'
  const message = eating ? 'Nom nom…' : delighted ? 'Cartman looks rounder. And a little crumby.' : angry ? 'Cartman is angry. Feed him to calm him down.' : 'Feed him when you’re ready.'

  return (
    <main aria-label="Cartman’s room" className="relative isolate grid min-h-dvh grid-rows-[auto_minmax(9rem,1fr)_auto] gap-3 overflow-hidden bg-night px-3 py-3 text-[#f5f3fa] sm:px-6 sm:py-5">
      <PetScene expression={expression} mealKey={care.snacks} snacksEaten={snacksEaten} size={vitals.size} mouthClosed={mouthClosed} />
      <section aria-labelledby="vitals" className="relative row-start-3 grid w-full max-w-[29rem] justify-self-center gap-3 rounded-[1.25rem] border border-[#687536] bg-[#26351c] p-3.5 text-[#fff6d5] shadow-[0_8px_28px_#15210d66] sm:p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 max-[340px]:grid-cols-1 sm:gap-5">
          <div className="min-w-0 [&_span:has(>svg)]:hidden [&_[role=meter]]:bg-[#485638]">
            <h2 id="vitals" className="mb-1.5 text-base leading-tight font-bold">Erics's&nbsp;&nbsp;</h2>
            <Meter icon="snack" label="Fullness" value={vitals.fullness} tone="text-zap" />
          </div>
          <button type="button" onClick={feed} aria-disabled={eating} className="inline-flex min-h-[52px] min-w-24 cursor-pointer items-center justify-center rounded-xl border border-[#ffe76b] bg-[#f4d327] px-3 text-center text-base font-bold text-[#251d08] shadow-[0_3px_0_#9f7320] transition hover:bg-[#ffe75a] focus-visible:outline-white active:translate-y-0.5 active:shadow-none aria-disabled:cursor-wait aria-disabled:border-[#cfb44d] aria-disabled:bg-[#d9bc52] aria-disabled:shadow-none sm:min-w-28 sm:px-4">
            Feed him
          </button>
        </div>
        <div className="flex items-start gap-2.5 border-t border-[#5a6639] pt-2.5 sm:items-center" role="status" aria-atomic="true">
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-xs leading-none font-bold ${angry ? 'bg-[#683c2d] text-[#ffe2bd]' : 'bg-[#3c5326] text-[#e8f4b8]'}`}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{mood}
          </span>
          <p className="self-center text-sm text-[#e5e9c8]">{message}</p>
        </div>
      </section>
    </main>
  )
}
