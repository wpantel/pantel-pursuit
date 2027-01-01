import { useEffect, useRef, useState } from 'react'
import QuestionCard from './components/QuestionCard'
import Settings from './components/Settings'
import TwoColorChoice from './components/TwoColorChoice'
import Wheel from './components/Wheel'
import {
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
import { useWakeLock } from './lib/useWakeLock'

/** Unanswered question ids by category, so going back to the wheel doesn't lose them. */
type Held = Partial<Record<CategoryId, string>>

type View =
  | { screen: 'wheel' }
  | { screen: 'question'; question: Question }
  | { screen: 'choice'; questions: [Question, Question] }

const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean'
const isLevels = (v: unknown): v is LevelId[] =>
  Array.isArray(v) && v.every((id) => LEVELS.some((l) => l.id === id))
const isQuestionSets = (v: unknown): v is QuestionSetId[] =>
  Array.isArray(v) && v.every((id) => QUESTION_SETS.some((s) => s.id === id))
const isIdList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((id) => typeof id === 'string')
const isHeld = (v: unknown): v is Held => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Carries over the choice saved when only one set could be picked: mix, canada or world (No Canada). */
function getOldSets(): QuestionSetId[] {
  try {
    const old: unknown = JSON.parse(localStorage.getItem('wedge-trivia:set') ?? 'null')
    if (old === 'canada') return ['canada']
    if (old === 'world') return ['world', 'personalized']
  } catch {
    // Storage is blocked or unreadable: play every set.
  }
  return []
}

export default function App() {
  const [levels, setLevels] = useStoredState<LevelId[]>('wedge-trivia:levels', [], isLevels)
  const [oldSets] = useState(getOldSets)
  const [sets, setSets] = useStoredState<QuestionSetId[]>('wedge-trivia:sets', oldSets, isQuestionSets)
  // A new key: browsers saved the old default (on), which would hide the new one (off).
  const [showDifficulty, setShowDifficulty] = useStoredState('wedge-trivia:difficulty-first', false, isBoolean)
  const [seen, setSeen] = useStoredState<string[]>('wedge-trivia:seen', [], isIdList)
  const [flagged, setFlagged] = useStoredState<string[]>('wedge-trivia:flagged', [], isIdList)
  const [held, setHeld] = useStoredState<Held>('wedge-trivia:held', {}, isHeld)
  const [view, setView] = useState<View>({ screen: 'wheel' })
  /** Wedges tapped so far for a two-color tile, or null on a normal turn. */
  const [pair, setPair] = useState<CategoryId[] | null>(null)
  const prompt = useRef<HTMLHeadingElement>(null)

  useWakeLock()

  const onWheel = view.screen === 'wheel'

  // The phone's back button returns to the wheel instead of leaving the site.
  useEffect(() => {
    const showWheel = () => setView({ screen: 'wheel' })
    window.addEventListener('popstate', showWheel)
    return () => window.removeEventListener('popstate', showWheel)
  }, [])

  const leftWheel = useRef(false)
  useEffect(() => {
    if (!onWheel) leftWheel.current = true
    else if (leftWheel.current) prompt.current?.focus({ preventScroll: true })
  }, [onWheel])

  const filters = { levels, sets, flagged }

  const toggleFlag = (id: string) =>
    setFlagged((f) => (f.includes(id) ? f.filter((other) => other !== id) : [...f, id]))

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
    return questions
  }

  const pickWedge = (category: CategoryId) => {
    if (!pair) {
      history.pushState(null, '')
      const [question] = openQuestions([category])
      setView({ screen: 'question', question })
    } else if (pair.includes(category)) {
      setPair(pair.filter((c) => c !== category))
    } else if (pair.length === 0) {
      setPair([category])
    } else {
      history.pushState(null, '')
      const [first, second] = openQuestions([pair[0], category])
      setView({ screen: 'choice', questions: [first, second] })
      setPair(null)
    }
  }

  const nextQuestion = (current: Question) => {
    const result = drawQuestion(current.category, filters, seen, current.id)
    setSeen(result.seen)
    setHeld((h) => ({ ...h, [current.category]: result.question.id }))
    setView({ screen: 'question', question: result.question })
  }

  const backToWheel = () => {
    setView({ screen: 'wheel' })
    history.back()
  }

  if (view.screen === 'choice') {
    return (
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
    )
  }

  if (view.screen === 'question') {
    const { question } = view
    return (
      <QuestionCard
        key={question.id}
        question={question}
        showDifficulty={showDifficulty}
        flagged={flagged.includes(question.id)}
        onToggleFlag={() => toggleFlag(question.id)}
        onReveal={() => release(question.category)}
        onNext={() => nextQuestion(question)}
        onBack={backToWheel}
      />
    )
  }

  return (
    <main className="home">
      <header>
        <p>Pantel Pursuit</p>
        <Settings
          sets={sets}
          onSetsChange={setSets}
          levels={levels}
          onLevelsChange={setLevels}
          showDifficulty={showDifficulty}
          onShowDifficultyChange={setShowDifficulty}
          seenCount={QUESTIONS.filter((q) => seen.includes(q.id)).length}
          onStartOver={() => {
            setSeen([])
            setHeld({})
          }}
          flagged={QUESTIONS.filter((q) => flagged.includes(q.id))}
          onUnflag={toggleFlag}
        />
      </header>
      <h1 ref={prompt} className="prompt" tabIndex={-1} aria-live="polite">
        {!pair ? 'Pick a wedge' : pair.length === 0 ? 'Pick two wedges' : 'Pick one more'}
      </h1>
      <div className="stage">
        <Wheel selected={pair ?? []} onPick={pickWedge} />
      </div>
      <div className="bar segments" role="group" aria-label="Colors on the tile">
        <button type="button" aria-pressed={!pair} onClick={() => setPair(null)}>
          One color
        </button>
        <button type="button" aria-pressed={!!pair} onClick={() => setPair(pair ?? [])}>
          Two colors
        </button>
      </div>
    </main>
  )
}
