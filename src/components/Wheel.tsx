import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { CATEGORIES, type CategoryId } from '../data'

const point = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
}

/** How far each wedge sits in from its true edges. A thick rounded stroke fills most of that back in. */
const INSET = 14
const RADIUS = 178

const wedgePath = (middle: number) => {
  const tip = 2 * INSET
  const along = tip * Math.cos(Math.PI / 6)
  const side = -along + Math.sqrt(along ** 2 - tip ** 2 + RADIUS ** 2)
  const o = point(tip, middle)
  const a = point(side, middle - 30)
  const b = point(side, middle + 30)
  return `M${o.x} ${o.y}L${o.x + a.x} ${o.y + a.y}A${RADIUS} ${RADIUS} 0 0 1 ${o.x + b.x} ${o.y + b.y}Z`
}

const WEDGES = CATEGORIES.map((category, i) => ({
  category,
  path: wedgePath(i * 60),
  label: point(124, i * 60),
  // Beside the hub, turned a little on the side wedges to clear their labels.
  check: point(71, [0, 73, 107, 180, 253, 287][i]),
}))

/** Matches the .turner transition in styles.css. */
const SPIN_MS = 1700
/** How long the chosen wedge stays lit before its question opens. */
const HOLD_MS = 450

/** Props that make an SVG group behave like a button. */
const buttonProps = (label: string, onPress: () => void) => ({
  role: 'button',
  tabIndex: 0,
  'aria-label': label,
  onClick: onPress,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPress()
    }
  },
})

interface Props {
  /** Wedges already tapped for a two-color tile. */
  selected: CategoryId[]
  onPick: (category: CategoryId) => void
}

export default function Wheel({ selected, onPick }: Props) {
  const [phase, setPhase] = useState<'idle' | 'spinning' | 'landed'>('idle')
  const [turn, setTurn] = useState(0)
  const [target, setTarget] = useState<CategoryId>()
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const finish = (id: CategoryId) => {
    clearTimeout(timer.current)
    setPhase('idle')
    onPick(id)
  }

  const land = (id: CategoryId) => {
    clearTimeout(timer.current)
    setPhase('landed')
    timer.current = window.setTimeout(() => finish(id), HOLD_MS)
  }

  const spin = () => {
    // A second tap skips the rest of the spin.
    if (phase !== 'idle') {
      if (target) finish(target)
      return
    }
    const options = CATEGORIES.filter((c) => !selected.includes(c.id))
    const { id } = options[Math.floor(Math.random() * options.length)]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onPick(id)
      return
    }
    // Four full turns, less whatever leaves the chosen wedge at the top.
    const angle = CATEGORIES.findIndex((c) => c.id === id) * 60
    setTarget(id)
    setPhase('spinning')
    setTurn(turn + 1440 - ((((turn + angle) % 360) + 360) % 360))
    // The end of the transition lands the wheel. This is a backstop in case it never fires.
    timer.current = window.setTimeout(() => land(id), SPIN_MS + 800)
  }

  return (
    <svg
      className={`wheel ${phase}`}
      viewBox="-212 -212 424 428"
      role="group"
      aria-label="Trivia categories"
      style={{ '--turn': `${turn}deg` } as CSSProperties}
    >
      <defs>
        {CATEGORIES.map((c) => (
          <linearGradient key={c.id} id={`shine-${c.id}`} gradientUnits="userSpaceOnUse" x1="0" y1="-196" x2="0" y2="196">
            <stop offset="0" style={{ stopColor: `color-mix(in srgb, ${c.color} 72%, white)` }} />
            <stop offset=".6" stopColor={c.color} />
          </linearGradient>
        ))}
      </defs>

      {/* The tray, and the thickness of each wedge showing below it. */}
      <g aria-hidden="true">
        <circle r="205" cy="9" fill="#b9b2a4" />
        <circle r="205" fill="#fffdf8" />
        <circle r="196" fill="#e6e0d4" />
        <g className="turner">
          {WEDGES.map(({ category, path }) => (
            <path key={category.id} className="edge" d={path} style={{ '--c': category.color } as CSSProperties} />
          ))}
        </g>
      </g>

      <g
        className="turner raised"
        onTransitionEnd={(e) => e.target === e.currentTarget && phase === 'spinning' && target && land(target)}
      >
        {WEDGES.map(({ category, path, label, check }) => {
          const picked = selected.includes(category.id)
          return (
            <g
              key={category.id}
              className={`wedge${picked ? ' picked' : ''}${target === category.id ? ' target' : ''}`}
              aria-pressed={selected.length > 0 ? picked : undefined}
              {...buttonProps(category.name, () => phase === 'idle' && onPick(category.id))}
            >
              <path className="rim" d={path} />
              <path className="shape" d={path} style={{ '--shine': `url(#shine-${category.id})` } as CSSProperties} />
              <g className="upright">
                {category.lines.map((line, n) => (
                  <text key={line} x={label.x} y={label.y + 6 + (n - (category.lines.length - 1) / 2) * 22} fill={category.text}>
                    {line}
                  </text>
                ))}
              </g>
              {picked && (
                <g className="upright" aria-hidden="true">
                  <circle cx={check.x} cy={check.y} r="12" fill="#fff" />
                  <path className="check" d={`M${check.x - 5.5} ${check.y + 0.5}l4 4 7-8.5`} />
                </g>
              )}
            </g>
          )
        })}
      </g>

      <g className="hub" {...buttonProps(phase === 'idle' ? 'Random category' : 'Skip the spin', spin)}>
        <circle r="50" fill="#fffdf8" />
        <circle r="43" fill="#1d2b3a" />
        <text y="6" fill="#fff">
          Random
        </text>
      </g>
      <path className="pointer" d="M-13 -212H13L0 -186Z" aria-hidden="true" />
    </svg>
  )
}
