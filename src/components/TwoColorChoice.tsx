import { useEffect, useRef } from 'react'
import type { Question } from '../data'
import CardTop, { cardColors } from './CardTop'

interface Props {
  questions: [Question, Question]
  showDifficulty: boolean
  onChoose: (question: Question) => void
  onBack: () => void
}

/** Both questions from a two-color tile, answers hidden. The player picks one to answer. */
export default function TwoColorChoice({ questions, showDifficulty, onChoose, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  return (
    <main>
      <h1 ref={heading} className="prompt" tabIndex={-1}>
        Choose one to answer
      </h1>
      <div className="options">
        {questions.map((question) => (
          <button
            key={question.id}
            type="button"
            className="option"
            style={cardColors(question)}
            onClick={() => onChoose(question)}
          >
            <CardTop question={question} showLevel={showDifficulty} />
            <span className="question">
              {question.question}
              {question.choices && question.choices[0] !== 'True' && (
                <span className="option-choices">{question.choices.join(' / ')}</span>
              )}
            </span>
          </button>
        ))}
      </div>
      <div className="bar">
        <button type="button" onClick={onBack}>
          Back to wheel
        </button>
      </div>
    </main>
  )
}
