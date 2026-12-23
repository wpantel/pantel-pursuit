import { QUESTIONS, type CategoryId, type LevelId, type Question, type QuestionSetId } from '../data'

/** What the player has chosen to be asked. No levels chosen means all of them. */
export interface Filters {
  levels: LevelId[]
  set: QuestionSetId
}

/** Questions in a category that fit the filters. */
export function getPool(category: CategoryId, { levels, set }: Filters): Question[] {
  return QUESTIONS.filter(
    (q) =>
      q.category === category &&
      (set === 'mix' || q.region === set) &&
      (levels.length === 0 || levels.includes(q.level)),
  )
}

/**
 * Pick a random unseen question and mark it seen. Once every question in the
 * pool has been seen, that pool (and only that pool) starts over.
 */
export function drawQuestion(
  category: CategoryId,
  filters: Filters,
  seen: string[],
  currentId?: string,
): { question: Question; seen: string[] } {
  const pool = getPool(category, filters)
  let nextSeen = seen
  let choices = pool.filter((q) => !seen.includes(q.id))

  if (choices.length === 0) {
    const poolIds = new Set(pool.map((q) => q.id))
    nextSeen = seen.filter((id) => !poolIds.has(id))
    choices = pool.filter((q) => q.id !== currentId)
  }

  const question = choices[Math.floor(Math.random() * choices.length)]
  return { question, seen: [...nextSeen, question.id] }
}
