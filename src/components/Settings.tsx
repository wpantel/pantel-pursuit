import { LEVELS, QUESTION_SETS, type LevelId, type QuestionSetId } from '../data'

interface Props {
  questionSet: QuestionSetId
  onQuestionSetChange: (set: QuestionSetId) => void
  levels: LevelId[]
  onLevelsChange: (levels: LevelId[]) => void
  showDifficulty: boolean
  onShowDifficultyChange: (show: boolean) => void
}

export default function Settings({
  questionSet,
  onQuestionSetChange,
  levels,
  onLevelsChange,
  showDifficulty,
  onShowDifficultyChange,
}: Props) {
  const toggle = (id: LevelId) => {
    const next = levels.includes(id) ? levels.filter((l) => l !== id) : [...levels, id]
    // Every level picked is the same as "All levels", which is stored as an empty list.
    onLevelsChange(next.length === LEVELS.length ? [] : next)
  }

  return (
    <>
      <fieldset className="question-set">
        <legend>Questions</legend>
        {QUESTION_SETS.map((set) => (
          <label key={set.id}>
            <input
              type="radio"
              name="question-set"
              checked={questionSet === set.id}
              onChange={() => onQuestionSetChange(set.id)}
            />
            <span>{set.name}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="levels">
        <legend>Difficulty: pick one or more</legend>
        <button type="button" aria-pressed={levels.length === 0} onClick={() => onLevelsChange([])}>
          All levels
        </button>
        {LEVELS.map((level) => (
          <button
            key={level.id}
            type="button"
            aria-pressed={levels.includes(level.id)}
            onClick={() => toggle(level.id)}
          >
            {level.name}
          </button>
        ))}
      </fieldset>
      <label className="switch">
        <span>Show difficulty before answer is revealed</span>
        <input
          type="checkbox"
          role="switch"
          checked={showDifficulty}
          onChange={(e) => onShowDifficultyChange(e.target.checked)}
        />
      </label>
    </>
  )
}
