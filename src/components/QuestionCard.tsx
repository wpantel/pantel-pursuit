import { useEffect, useRef, useState } from 'react'
import type { Question } from '../data'
import BackButton from './BackButton'
import CardTop, { cardColors } from './CardTop'
import FlagButton from './FlagButton'

interface Props {
  question: Question
  showDifficulty: boolean
  flagged: boolean
  onToggleFlag: () => void
  onReveal: () => void
  onNext: () => void
  onBack: () => void
}

/** Longer than a double tap, and about as long as the card takes to flip. */
const FLIP_MS = 600

/** Render with key={question.id} so each question starts with its answer hidden. */
export default function QuestionCard({
  question,
  showDifficulty,
  flagged,
  onToggleFlag,
  onReveal,
  onNext,
  onBack,
}: Props) {
  const [revealed, setRevealed] = useState(false)
  const [picked, setPicked] = useState<string>()
  const revealedAt = useRef(-FLIP_MS)
  const front = useRef<HTMLHeadingElement>(null)
  const back = useRef<HTMLHeadingElement>(null)
  const { choices } = question
  const flipped = revealed && !choices

  useEffect(() => {
    const heading = flipped ? back : front
    heading.current?.focus({ preventScroll: true })
  }, [flipped])

  const reveal = () => {
    if (revealed) return
    revealedAt.current = performance.now()
    setRevealed(true)
    onReveal()
  }

  const next = () => {
    // "Next question" replaces "Show answer" in the same spot, so a double tap must not skip the answer.
    if (performance.now() - revealedAt.current >= FLIP_MS) onNext()
  }

  /** The strip once the answer is showing, which is when a bad question gives itself away. */
  const answeredTop = (
    <CardTop question={question} showLevel status={flagged ? "Won't come up again" : undefined}>
      <FlagButton flagged={flagged} onToggle={onToggleFlag} />
    </CardTop>
  )

  return (
    <main className="playing" style={cardColors(question)}>
      <div className={flipped ? 'card flipped' : 'card'}>
        <div className="face front" inert={flipped} onClick={choices ? undefined : reveal}>
          {choices && revealed ? answeredTop : <CardTop question={question} showLevel={showDifficulty || revealed} />}
          <h1 ref={front} className="question" tabIndex={-1}>
            {question.question}
          </h1>
          {choices && (
            <div className="choices">
              {choices.map((choice) => {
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
                    {right && <b aria-hidden="true">✓</b>}
                    {wrong && <b aria-hidden="true">✗</b>}
                  </button>
                )
              })}
              <p aria-live="polite">
                {revealed && (
                  <>
                    {picked === question.answer ? 'Correct!' : `Not quite. The answer is ${question.answer}.`}{' '}
                    {question.note}
                  </>
                )}
              </p>
            </div>
          )}
        </div>
        {!choices && (
          <div className="face back" inert={!flipped}>
            {answeredTop}
            <div className="answer">
              <p>{question.question}</p>
              <h1 ref={back} tabIndex={-1}>
                {question.answer}
              </h1>
              {question.note && <p>{question.note}</p>}
            </div>
          </div>
        )}
      </div>
      {/* Back always stays on the left. Only the right button changes. */}
      <div className="bar">
        <BackButton onClick={onBack} />
        {revealed || choices ? (
          <button type="button" className="primary" onClick={next}>
            Next question
          </button>
        ) : (
          <button type="button" className="primary" onClick={reveal}>
            Show answer
          </button>
        )}
      </div>
    </main>
  )
}
