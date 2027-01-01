import { useRef, useState } from 'react'
import { LEVELS, QUESTION_SETS, QUESTIONS, type LevelId, type Question, type QuestionSetId } from '../data'
import Checklist from './Checklist'
import FlaggedList from './FlaggedList'

interface Props {
  /** Empty means every set. */
  sets: QuestionSetId[]
  onSetsChange: (sets: QuestionSetId[]) => void
  /** Empty means every level. */
  levels: LevelId[]
  onLevelsChange: (levels: LevelId[]) => void
  showDifficulty: boolean
  onShowDifficultyChange: (show: boolean) => void
  seenCount: number
  onStartOver: () => void
  flagged: Question[]
  onUnflag: (id: string) => void
}

/** The Settings button and the panel it opens. */
export default function Settings({
  sets,
  onSetsChange,
  levels,
  onLevelsChange,
  showDifficulty,
  onShowDifficultyChange,
  seenCount,
  onStartOver,
  flagged,
  onUnflag,
}: Props) {
  const panel = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [confirming, setConfirming] = useState(false)

  const open = () => {
    setConfirming(false)
    panel.current?.showModal()
    // Start on the title, so no button looks selected when the panel opens.
    title.current?.focus()
  }
  const close = () => panel.current?.close()

  return (
    <>
      <button type="button" className="settings-button" onClick={open}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2 6h9m5 0h2M2 14h2m5 0h9" />
          <circle cx="13.5" cy="6" r="2.5" />
          <circle cx="6.5" cy="14" r="2.5" />
        </svg>
        Settings
      </button>

      {/* The panel fills the dialog, so a click on the dialog itself is a click outside the panel. */}
      <dialog ref={panel} aria-labelledby="settings-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="panel">
          <div className="panel-top">
            <h2 ref={title} id="settings-title" tabIndex={-1}>
              Settings
            </h2>
            <button type="button" className="done" onClick={close}>
              Done
            </button>
          </div>

          <Checklist title="Questions" options={QUESTION_SETS} chosen={sets} onChange={onSetsChange} />
          <Checklist title="Difficulty" options={LEVELS} chosen={levels} onChange={onLevelsChange} />

          <label className="switch">
            Show difficulty before the answer
            <input
              type="checkbox"
              role="switch"
              checked={showDifficulty}
              onChange={(e) => onShowDifficultyChange(e.target.checked)}
            />
          </label>

          <div className="progress">
            <span>
              {seenCount.toLocaleString('en')} of {QUESTIONS.length.toLocaleString('en')} questions seen
            </span>
            {seenCount > 0 &&
              (confirming ? (
                <span className="confirm">
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      onStartOver()
                      setConfirming(false)
                    }}
                  >
                    Yes, start over
                  </button>
                  <button type="button" className="link" onClick={() => setConfirming(false)}>
                    Cancel
                  </button>
                </span>
              ) : (
                <button type="button" className="link" onClick={() => setConfirming(true)}>
                  Start over
                </button>
              ))}
          </div>

          {flagged.length > 0 && <FlaggedList questions={flagged} onUnflag={onUnflag} />}
        </div>
      </dialog>
    </>
  )
}
