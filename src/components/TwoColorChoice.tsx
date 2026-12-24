import { useEffect, useRef, type CSSProperties } from 'react'
import { CATEGORIES, LEVELS, type Question } from '../data'

interface Props {
  questions: [Question, Question]
  showDifficulty: boolean
  onChoose: (question: Question) => void
  onBack: () => void
}

/** Both questions from a two-color tile, answers hidden. The player picks one to answer. */
export default function TwoColorChoice({ questions, showDifficulty, onChoose, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <section className="play">
      <h1 ref={heading} className="choice-title" tabIndex={-1}>
        Choose one to answer
      </h1>
      {questions.map((question) => {
        const category = CATEGORIES.find((c) => c.id === question.category)!
        const level = LEVELS.find((l) => l.id === question.level)!
        return (
          <button
            key={question.id}
            type="button"
            className="card choice"
            style={{ '--c': category.color, '--t': category.text } as CSSProperties}
            onClick={() => onChoose(question)}
          >
            <span className="card-top">
              <span>{category.name}</span>
              {question.region === 'canada' && <span className="card-tag">Canada</span>}
              {showDifficulty && <span className="card-level">{level.name}</span>}
            </span>
            <span className="card-question">
              {question.question}
              {question.choices && question.choices[0] !== 'True' && (
                <span className="choice-options">{question.choices.join(' / ')}</span>
              )}
            </span>
            <span className="choice-pick">Answer this one</span>
          </button>
        )
      })}
      <div className="actions single">
        <button type="button" onClick={onBack}>
          Back to wheel
        </button>
      </div>
    </section>
  )
}
