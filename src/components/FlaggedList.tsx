import { useState } from 'react'
import type { Question } from '../data'

interface Props {
  questions: Question[]
  onUnflag: (id: string) => void
}

/** Flagged questions, folded away in Settings until someone wants to fix or restore them. */
export default function FlaggedList({ questions, onUnflag }: Props) {
  const [copied, setCopied] = useState<'yes' | 'failed'>()

  const copy = async () => {
    // Ids are included because that's how questions are found in questions.json.
    const list = questions.map((q) => `${q.id}\n${q.question}\nAnswer: ${q.answer}`).join('\n\n')
    try {
      await navigator.clipboard.writeText(list)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
    setTimeout(() => setCopied(undefined), 2500)
  }

  return (
    <details className="flagged">
      <summary>
        {questions.length} flagged {questions.length === 1 ? 'question' : 'questions'}
      </summary>
      <ul>
        {questions.map((q) => (
          <li key={q.id}>
            <span>
              {q.question} <b>{q.answer}</b>
            </span>
            <button type="button" className="link" aria-label={`Unflag: ${q.question}`} onClick={() => onUnflag(q.id)}>
              Unflag
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="link" onClick={copy}>
        <span aria-live="polite">
          {copied === 'yes' ? 'Copied' : copied === 'failed' ? "Couldn't copy" : 'Copy list'}
        </span>
      </button>
    </details>
  )
}
