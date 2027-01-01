import { useId } from 'react'

interface Props<Id extends string> {
  title: string
  options: readonly { id: Id; name: string }[]
  /** Empty means every option. */
  chosen: Id[]
  onChange: (chosen: Id[]) => void
}

/** A titled list of checkboxes where at least one always stays ticked. */
export default function Checklist<Id extends string>({ title, options, chosen, onChange }: Props<Id>) {
  const titleId = useId()
  const ticked = chosen.length === 0 ? options.map((o) => o.id) : chosen

  const toggle = (id: Id) => {
    const next = ticked.includes(id) ? ticked.filter((other) => other !== id) : [...ticked, id]
    // Every option ticked is stored as an empty list.
    onChange(next.length === options.length ? [] : next)
  }

  return (
    <>
      <div className="checklist-top">
        <h3 id={titleId}>{title}</h3>
        {chosen.length > 0 && (
          <button type="button" className="link" onClick={() => onChange([])}>
            Select all
          </button>
        )}
      </div>
      <div className="checklist" role="group" aria-labelledby={titleId}>
        {options.map((option) => {
          const checked = ticked.includes(option.id)
          const last = checked && ticked.length === 1
          return (
            <label key={option.id}>
              <input type="checkbox" checked={checked} disabled={last} onChange={() => toggle(option.id)} />
              {option.name}
              {last && <span>Keep at least one</span>}
            </label>
          )
        })}
      </div>
    </>
  )
}
