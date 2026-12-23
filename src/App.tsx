import { useState } from 'react'
import QuestionCard from './components/QuestionCard'
import Settings from './components/Settings'
import TwoColorChoice from './components/TwoColorChoice'
import Wheel from './components/Wheel'
import {
  CATEGORIES,
  LEVELS,
  QUESTION_SETS,
  QUESTIONS,
  type CategoryId,
  type LevelId,
  type Question,
  type QuestionSetId,
} from './data'
import { drawQuestion, getPool } from './lib/game'
import { useStoredState } from './lib/useStoredState'

/** Unanswered question ids by category, so going back to the wheel doesn't lose them. */
type Held = Partial<Record<CategoryId, string>>

type View =
  | { screen: 'wheel' }
  | { screen: 'question'; question: Question }
  | { screen: 'choice'; questions: [Question, Question] }

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean'
const isLevels = (v: unknown): v is LevelId[] =>
  Array.isArray(v) && v.every((id) => LEVELS.some((l) => l.id === id))
const isQuestionSet = (v: unknown): v is QuestionSetId => QUESTION_SETS.some((s) => s.id === v)
const isSeen = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((id) => typeof id === 'string')
const isHeld = (v: unknown): v is Held => typeof v === 'object' && v !== null && !Array.isArray(v)

export default function App() {
  const [levels, setLevels] = useStoredState<LevelId[]>('wedge-trivia:levels', [], isLevels)
  const [questionSet, setQuestionSet] = useStoredState<QuestionSetId>('wedge-trivia:set', 'mix', isQuestionSet)
  const [showDifficulty, setShowDifficulty] = useStoredState('wedge-trivia:show-difficulty', true, isBoolean)
  const [seen, setSeen] = useStoredState<string[]>('wedge-trivia:seen', [], isSeen)
  const [held, setHeld] = useStoredState<Held>('wedge-trivia:held', {}, isHeld)
  const [view, setView] = useState<View>({ screen: 'wheel' })
  /** Wedges tapped so far for a two-color tile, or null on a normal turn. */
  const [pair, setPair] = useState<CategoryId[] | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)

  const filters = { levels, set: questionSet }

  const release = (category: CategoryId) => setHeld((h) => ({ ...h, [category]: undefined }))

  /** Open each category's held question if it fits the filters, or draw a new one. */
  const openQuestions = (categories: CategoryId[]) => {
    let nextSeen = seen
    const nextHeld = { ...held }
    const questions = categories.map((category) => {
      const waiting = getPool(category, filters).find((q) => q.id === held[category])
      if (waiting) return waiting
      const result = drawQuestion(category, filters, nextSeen)
      nextSeen = result.seen
      nextHeld[category] = result.question.id
      return result.question
    })
    setSeen(nextSeen)
    setHeld(nextHeld)
    setConfirmingReset(false)
    return questions
  }

  const pickWedge = (category: CategoryId) => {
    if (!pair) {
      const [question] = openQuestions([category])
      setView({ screen: 'question', question })
    } else if (pair.includes(category)) {
      setPair(pair.filter((c) => c !== category))
    } else if (pair.length === 0) {
      setPair([category])
    } else {
      const [first, second] = openQuestions([pair[0], category])
      setView({ screen: 'choice', questions: [first, second] })
      setPair(null)
    }
  }

  const pickRandom = () => {
    const options = CATEGORIES.filter((c) => !pair?.includes(c.id))
    pickWedge(options[Math.floor(Math.random() * options.length)].id)
  }

  const nextQuestion = (current: Question) => {
    const result = drawQuestion(current.category, filters, seen, current.id)
    setSeen(result.seen)
    setHeld((h) => ({ ...h, [current.category]: result.question.id }))
    setView({ screen: 'question', question: result.question })
  }

  const backToWheel = () => setView({ screen: 'wheel' })

  if (view.screen === 'choice') {
    return (
      <main>
        <TwoColorChoice
          questions={view.questions}
          showDifficulty={showDifficulty}
          onChoose={(question) => {
            // Everyone has heard the other question, so it stays seen and won't come back.
            view.questions.forEach((q) => q !== question && release(q.category))
            setView({ screen: 'question', question })
          }}
          onBack={backToWheel}
        />
      </main>
    )
  }

  if (view.screen === 'question') {
    const { question } = view
    const unseen = getPool(question.category, filters).filter((q) => !seen.includes(q.id)).length
    return (
      <main>
        <QuestionCard
          key={question.id}
          question={question}
          unseen={unseen}
          showDifficulty={showDifficulty}
          onReveal={() => release(question.category)}
          onNext={() => nextQuestion(question)}
          onBack={backToWheel}
        />
      </main>
    )
  }

  const seenCount = QUESTIONS.filter((q) => seen.includes(q.id)).length

  return (
    <main>
      <h1 aria-live="polite">
        {!pair ? 'Pick a wedge' : pair.length === 0 ? 'Pick two wedges' : 'Pick one more'}
      </h1>
      <Wheel selected={pair ?? []} onPick={pickWedge} onRandom={pickRandom} />
      <button
        type="button"
        className="two-color"
        aria-pressed={pair !== null}
        onClick={() => setPair(pair ? null : [])}
      >
        {pair ? 'Cancel two colors' : 'Two colors'}
      </button>
      <Settings
        questionSet={questionSet}
        onQuestionSetChange={setQuestionSet}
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
                  setHeld({})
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
