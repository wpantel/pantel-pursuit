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
  const [picked, setPicked] = useState<string>()
  const openCard = useRef<HTMLButtonElement>(null)
  const choiceCard = useRef<HTMLDivElement>(null)
  const category = CATEGORIES.find((c) => c.id === question.category)!
  const level = LEVELS.find((l) => l.id === question.level)!

  useEffect(() => {
    const card = openCard.current ?? choiceCard.current
    card?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  const reveal = () => {
    setRevealed(true)
    onReveal()
  }

  const top = (
    <span className="card-top">
      <span>{category.name}</span>
      {question.region === 'canada' && <span className="card-tag">Canada</span>}
      {(showDifficulty || revealed) && <span className="card-level">{level.name}</span>}
    </span>
  )

  return (
    <section className="play" style={{ '--c': category.color, '--t': category.text } as CSSProperties}>
      {question.choices ? (
        <div ref={choiceCard} className="card" role="group" aria-labelledby="question-text" tabIndex={-1}>
          {top}
          <span id="question-text" className="card-question">
            {question.question}
          </span>
          <span className="card-choices">
            {question.choices.map((choice) => {
              const right = revealed && choice === question.answer
              const wrong = choice === picked && !right
              return (
                <button
                  key={choice}
                  type="button"
                  className={right ? 'right' : wrong ? 'wrong' : undefined}
                  aria-disabled={revealed}
                  onClick={() => {
                    if (revealed) return
                    setPicked(choice)
                    reveal()
                  }}
                >
                  <span>{choice}</span>
                  {right && <span aria-hidden="true">✓</span>}
                  {wrong && <span aria-hidden="true">✗</span>}
                </button>
              )
            })}
          </span>
          <span className="card-result" aria-live="polite">
            {revealed && (
              <>
                <strong>{picked === question.answer ? 'Correct!' : `Not quite. The answer is ${question.answer}.`}</strong>
                {question.note && <span>{question.note}</span>}
              </>
            )}
          </span>
        </div>
      ) : (
        <button ref={openCard} type="button" className={revealed ? 'card revealed' : 'card'} onClick={reveal}>
          {top}
          <span className="card-question">{question.question}</span>
          <span className="card-answer" aria-live="polite">
            {revealed ? question.answer : 'Tap to see the answer'}
          </span>
        </button>
      )}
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
