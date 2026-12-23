import { useState } from 'react'
import QuestionCard from './components/QuestionCard'
import Settings from './components/Settings'
import Wheel from './components/Wheel'
import { LEVELS, QUESTIONS, type CategoryId, type LevelId, type Question } from './data'
import { drawQuestion, getPool } from './lib/game'
import { useStoredState } from './lib/useStoredState'

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean'
const isLevels = (v: unknown): v is LevelId[] =>
  Array.isArray(v) && v.every((id) => LEVELS.some((l) => l.id === id))
const isSeen = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((id) => typeof id === 'string')

export default function App() {
  const [levels, setLevels] = useStoredState<LevelId[]>('wedge-trivia:levels', [], isLevels)
  const [showDifficulty, setShowDifficulty] = useStoredState('wedge-trivia:show-difficulty', true, isBoolean)
  const [seen, setSeen] = useStoredState<string[]>('wedge-trivia:seen', [], isSeen)
  const [question, setQuestion] = useState<Question | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)

  const draw = (category: CategoryId) => {
    const result = drawQuestion(category, levels, seen, question?.id)
    setSeen(result.seen)
    setQuestion(result.question)
    setConfirmingReset(false)
  }

  if (question) {
    const unseen = getPool(question.category, levels).filter((q) => !seen.includes(q.id)).length
    return (
      <main>
        <QuestionCard
          key={question.id}
          question={question}
          unseen={unseen}
          showDifficulty={showDifficulty}
          onNext={() => draw(question.category)}
          onBack={() => setQuestion(null)}
        />
      </main>
    )
  }

  const seenCount = QUESTIONS.filter((q) => seen.includes(q.id)).length

  return (
    <main>
      <h1>Pick a wedge</h1>
      <Wheel onPick={draw} />
      <Settings
        levels={levels}
        onLevelsChange={setLevels}
        showDifficulty={showDifficulty}
        onShowDifficultyChange={setShowDifficulty}
      />
      <div className="progress">
        <span>
          {seenCount} of {QUESTIONS.length} questions seen
        </span>
        {seenCount > 0 &&
          (confirmingReset ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setSeen([])
                  setConfirmingReset(false)
                }}
              >
                Yes, start over
              </button>
              <button type="button" onClick={() => setConfirmingReset(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmingReset(true)}>
              Start over
            </button>
          ))}
      </div>
    </main>
  )
}
