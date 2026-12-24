export default function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="back-button" onClick={onClick}>
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d="M16 9H3m6-6L3 9l6 6" />
      </svg>
      Back to wheel
    </button>
  )
}
