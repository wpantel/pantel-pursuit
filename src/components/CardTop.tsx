import type { CSSProperties, ReactNode } from 'react'
import { CATEGORIES, LEVELS, type Question } from '../data'

const categoryOf = (question: Question) => CATEGORIES.find((c) => c.id === question.category)!

/** Sets the category color (--c) and the text color that reads on it (--t). */
export const cardColors = (question: Question) => {
  const { color, text } = categoryOf(question)
  return { '--c': color, '--t': text } as CSSProperties
}

interface Props {
  question: Question
  showLevel: boolean
  /** Replaces the region and difficulty for as long as it's set. */
  status?: string
  /** A small control at the right end. */
  children?: ReactNode
}

/** The colored strip on a card: category, region and, when allowed, difficulty. */
export default function CardTop({ question, showLevel, status, children }: Props) {
  const category = categoryOf(question)
  const details = [
    question.region === 'canada' && 'Canada',
    showLevel && LEVELS.find((l) => l.id === question.level)!.name,
  ].filter(Boolean)

  return (
    <span className="card-top">
      <svg className="pie" viewBox="-12 -12 24 24" aria-hidden="true">
        <circle r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M0 0L-5 -8.66A10 10 0 0 1 5 -8.66Z"
          fill="currentColor"
          transform={`rotate(${CATEGORIES.indexOf(category) * 60})`}
        />
      </svg>
      <span className="card-names">
        <strong>{category.name}</strong>
        <span aria-live="polite">{status ?? details.join(', ')}</span>
      </span>
      {children}
    </span>
  )
}
