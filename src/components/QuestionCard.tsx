import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CATEGORIES, LEVELS, type Question } from '../data'

interface Props {
  question: Question
  unseen: number
  showDifficulty: boolean
  onReveal: () => void
  onNext: () => void
  onBack: () => void
}

/** Render with key={question.id} so each question starts with its answer hidden. */
export default function QuestionCard({ question, unseen, showDifficulty, onReveal, onNext, onBack }: Props) {
  const [revealed, setRevealed] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const category = CATEGORIES.find((c) => c.id === question.category)!
  const level = LEVELS.find((l) => l.id === question.level)!

  useEffect(() => {
    card.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <section className="play" style={{ '--c': category.color, '--t': category.text } as CSSProperties}>
      <button
        ref={card}
        type="button"
        className={revealed ? 'card revealed' : 'card'}
        onClick={() => {
          setRevealed(true)
          onReveal()
        }}
      >
        <span className="card-top">
          <span>{category.name}</span>
          {question.region === 'canada' && <span className="card-tag">Canada</span>}
          {(showDifficulty || revealed) && <span className="card-level">{level.name}</span>}
        </span>
        <span className="card-question">{question.question}</span>
        <span className="card-answer" aria-live="polite">
          {revealed ? question.answer : 'Tap to see the answer'}
        </span>
      </button>
      <div className="actions">
        <button type="button" onClick={onBack}>
          Back to wheel
        </button>
        <button type="button" className="next" onClick={onNext}>
          Next question
        </button>
      </div>
      <p className="note">
        {unseen > 0
          ? `${unseen} unseen in ${category.name}`
          : `That's the last one. Next question starts ${category.name} over.`}
      </p>
    </section>
  )
}
