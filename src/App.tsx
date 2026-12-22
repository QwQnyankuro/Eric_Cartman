import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const petArt = '/assets/849398f5fe0bcf20.png'
const roomArt = '/assets/cartman-living-room.png'
const happyForMs = 4800
const snackFlightMs = 480
const chewBeatMs = 155
const mouthAnimationMs = snackFlightMs + 3 * chewBeatMs
const hungerGraceMs = 5000
const returnToNormalMs = 26_000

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

function FullnessBar({ value }: { value: number }) {
  const scaleMax = Math.max(100, Math.ceil(value / 100) * 100)
  const normalFullWidth = (100 / scaleMax) * 100
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 text-sm font-bold">
        <span>Fullness</span>
        <span className="tabular-nums text-[#435333]">{value}%</span>
      </div>
      <div role="meter" aria-label="Fullness" aria-valuemin={0} aria-valuemax={scaleMax} aria-valuenow={value} aria-valuetext={`${value}% full`} className="relative h-3 overflow-hidden rounded-full bg-[#ded6b9]">
        <span aria-hidden="true" className={`absolute inset-y-0 left-0 bg-[#c49321] transition-[width] duration-200 ${value <= 100 ? 'rounded-full' : ''}`} style={{ width: `${(Math.min(100, value) / scaleMax) * 100}%` }} />
        {value > 100 && (
          <span aria-hidden="true" className="absolute inset-y-0 rounded-r-full bg-[#568348] transition-[width,left] duration-200" style={{ left: `${normalFullWidth}%`, width: `${((value - 100) / scaleMax) * 100}%` }} />
        )}
      </div>
    </div>
  )
}

type Expression = 'idle' | 'eating' | 'happy'

const biteMouths = [
  { pose: 'open', src: '/assets/tuff-mouth-10.png', x: 481, y: 354, width: 68, height: 48.17, fallback: 'M480 361Q510 349 548 365L531 399Q501 399 480 361Z' },
  { pose: 'closed', src: '/assets/tuff-mouth-5.png', x: 481, y: 371, width: 68, height: 10.39, fallback: 'M481 378Q511 366 549 381Q516 372 481 381Z' },
] as const

const crumbs = [
  [481, 382, 4], [548, 377, 4], [540, 390, 3], [495, 396, 3],
  [556, 386, 2.5], [473, 373, 2.5], [526, 398, 2.5], [487, 393, 2],
]

const spriteWidth = 1024
const spriteHeight = 576
const bodyStart = 421

function easeBetween(start: number, end: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function torsoWidthAt(y: number, size: number) {
  const belly = easeBetween(bodyStart, 494, y) * (1 - 0.8 * easeBetween(513, 550, y))
  return spriteWidth * (1 + size * 0.68 * belly)
}

function paintCartmanBody(canvas: HTMLCanvasElement, art: HTMLImageElement, size: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx || !art.naturalWidth) return false

  const sourceRow = art.naturalHeight / spriteHeight
  const center = canvas.width / 2
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  // Copy the head at its original size, then widen only the rows below his chin.
  ctx.drawImage(art, 0, 0, art.naturalWidth, bodyStart * sourceRow, center - spriteWidth / 2, 0, spriteWidth, bodyStart)
  for (let y = bodyStart; y < spriteHeight; y++) {
    const width = torsoWidthAt(y, size)
    ctx.drawImage(art, 0, y * sourceRow, art.naturalWidth, sourceRow, center - width / 2, y, width, 1)
  }
  return true
}

function ChinFolds({ size }: { size: number }) {
  return [3, 2, 1, 0].map(index => {
    const depth = Math.min(1, Math.max(0, size * 1.7 - index))
    if (!depth) return null
    const width = (96 + Math.min(25, size * 8) - index * 12) * (0.7 + depth * 0.3)
    const top = 403 + index * 9
    const bottom = top + 25 + depth * 13
    return (
      <path
        key={index}
        d={`M${510 - width} ${top} Q510 ${top + 24} ${510 + width} ${top} Q510 ${bottom + 13} ${510 - width} ${top}Z`}
        fill={index % 2 === 0 ? '#ffd9b1' : '#f8cfa3'}
        stroke="#ae7856"
        strokeWidth="1.6"
        strokeLinejoin="round"
        opacity={Math.min(1, depth * 2)}
      />
    )
  })
}

function PetScene({ expression, mealKey, snacksEaten, size, mouthClosed }: { expression: Expression; mealKey: number; snacksEaten: number; size: number; mouthClosed: boolean }) {
  const [missing, setMissing] = useState(false)
  const [artLoaded, setArtLoaded] = useState(false)
  const [bodyPainted, setBodyPainted] = useState(false)
  const [missingMouths, setMissingMouths] = useState<Partial<Record<'open' | 'closed', boolean>>>({})
  const artRef = useRef<HTMLImageElement>(null)
  const bodyRef = useRef<HTMLCanvasElement>(null)
  const visibleCrumbs = crumbs.slice(0, snacksEaten ? Math.min(crumbs.length, snacksEaten + 3) : 0)
  const moodDescription = expression === 'happy' ? 'grinning' : expression === 'idle' ? 'straight-faced' : expression
  const appearance = `Eric Cartman is ${moodDescription}${snacksEaten ? ', with crumbs around his mouth' : ''}${size >= 0.5 ? ' and a rounder belly' : ''}`
  const showPaintedBody = size > 0 && bodyPainted

  useLayoutEffect(() => {
    if (artLoaded && size > 0 && bodyRef.current && artRef.current) {
      setBodyPainted(paintCartmanBody(bodyRef.current, artRef.current, size))
    }
  }, [artLoaded, size])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#e7e9e4]" style={{ backgroundImage: `url("${roomArt}"), radial-gradient(#adb7b3 0.8px, transparent 0.8px)`, backgroundSize: 'cover, 16px 16px', backgroundPosition: 'center' }}>
      <span aria-hidden="true" className="absolute right-4 top-3 z-10 font-mono text-lg text-[#536964]">+</span>
      {missing ? (
        <div role="img" aria-label={appearance} className="absolute left-1/2 top-1/2 grid w-max max-w-[90%] -translate-1/2 justify-items-center gap-2 rounded-xl bg-night px-4 py-3 text-center text-white">
          <span className="font-bold">Cartman’s artwork couldn’t load.</span>
        </div>
      ) : (
        <div className="absolute left-1/2 top-[46%] aspect-video w-[min(126vw,132dvh)] -translate-1/2">
          <img
            ref={artRef}
            src={petArt}
            onLoad={() => setArtLoaded(true)}
            onError={() => setMissing(true)}
            alt={appearance}
            className={`pointer-events-none absolute inset-0 size-full object-contain ${showPaintedBody ? 'opacity-0' : ''}`}
            draggable={false}
          />
          <canvas
            ref={bodyRef}
            width={3 * spriteWidth}
            height={spriteHeight}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 -left-full h-full w-[300%] max-w-none ${showPaintedBody ? '' : 'invisible'}`}
          />
          <svg aria-hidden="true" viewBox="0 0 1024 576" className="pointer-events-none absolute inset-0 size-full">
            <defs>
              <radialGradient id="mouth-cover">
                <stop offset=".7" stopColor="#ffdcB4" />
                <stop offset="1" stopColor="#ffdcB4" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ChinFolds size={size} />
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
  const happy = elapsed < happyForMs
  const expression: Expression = eating ? 'eating' : happy ? 'happy' : 'idle'
  const mood = eating ? 'Eating' : happy ? 'Happy' : 'Waiting'

  return (
    <main aria-label="Cartman’s room" className="relative isolate grid min-h-dvh grid-rows-[auto_minmax(9rem,1fr)_auto] gap-3 overflow-hidden bg-night px-3 py-3 text-[#f5f3fa] sm:px-6 sm:py-5">
      <PetScene expression={expression} mealKey={care.snacks} snacksEaten={snacksEaten} size={vitals.size} mouthClosed={mouthClosed} />
      <section aria-label="Feeding" className="relative row-start-3 grid w-full max-w-[25rem] justify-self-center gap-2.5 rounded-[1.5rem] border border-[#dbcd9b] bg-[#fff5d7] px-4 py-3 text-[#2b301e] shadow-[0_8px_28px_#20240f54] sm:px-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:gap-5">
          <FullnessBar value={vitals.fullness} />
          <button type="button" onClick={feed} aria-disabled={eating} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-[#314924] px-4 text-center text-sm font-bold whitespace-nowrap text-[#fff8e2] transition-colors hover:bg-[#426031] focus-visible:outline-[#314924] aria-disabled:cursor-wait aria-disabled:bg-[#536247] sm:px-5">
            Feed him
          </button>
        </div>
        <p className="flex items-center gap-1.5 text-sm font-medium text-[#4d4b35]" role="status" aria-atomic="true">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${happy ? 'bg-[#577b42]' : 'bg-[#80724a]'}`} />
          {mood}
        </p>
      </section>
    </main>
  )
}
