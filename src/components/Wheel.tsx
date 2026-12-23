import type { KeyboardEvent } from 'react'
import { CATEGORIES, type CategoryId } from '../data'

const point = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
}

const wedgePath = (middle: number) => {
  const a = point(194, middle - 30)
  const b = point(194, middle + 30)
  return `M0 0L${a.x} ${a.y}A194 194 0 0 1 ${b.x} ${b.y}Z`
}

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
  onRandom: () => void
}

export default function Wheel({ selected, onPick, onRandom }: Props) {
  return (
    <svg className="wheel" viewBox="-206 -206 412 418" role="group" aria-label="Trivia categories">
      <circle r="206" cy="6" fill="#071b22" />
      <circle r="206" fill="#fff6e0" />
      {CATEGORIES.map((category, i) => {
        const label = point(128, i * 60)
        return (
          <g
            key={category.id}
            className={selected.includes(category.id) ? 'selected' : undefined}
            aria-pressed={selected.length > 0 ? selected.includes(category.id) : undefined}
            {...buttonProps(category.name, () => onPick(category.id))}
          >
            <path d={wedgePath(i * 60)} fill={category.color} />
            {category.lines.map((line, n) => (
              <text
                key={line}
                x={label.x}
                y={label.y + 6 + (n - (category.lines.length - 1) / 2) * 21}
                fill={category.text}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}
      <g {...buttonProps('Random category', onRandom)}>
        <circle r="47" fill="#fff6e0" />
        <circle r="39" fill="#0f2f3a" />
        <text className="hub" y="6" fill="#fff6e0">
          Random
        </text>
      </g>
    </svg>
  )
}
