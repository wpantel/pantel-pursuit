interface Props {
  flagged: boolean
  onToggle: () => void
}

/** A small flag for marking a question as wrong, outdated or unclear. */
export default function FlagButton({ flagged, onToggle }: Props) {
  return (
    <button
      type="button"
      className="flag-button"
      aria-label="Flag this question"
      aria-pressed={flagged}
      title={flagged ? 'Remove flag' : 'Flag this question'}
      onClick={onToggle}
    >
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d="M4 16V2.5" />
        <path className="flag-cloth" d="M4 3h10.5l-2.6 3.5 2.6 3.5H4z" />
      </svg>
    </button>
  )
}
