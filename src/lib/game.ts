import { QUESTIONS, type CategoryId, type LevelId, type Question, type QuestionSetId } from '../data'

/** What the player has chosen to be asked. No levels or sets chosen means all of them. */
export interface Filters {
  levels: LevelId[]
  sets: QuestionSetId[]
  /** Ids of questions someone marked as bad, which are no longer asked. */
  flagged: string[]
}

/** Questions in a category that fit the filters. */
export function getPool(category: CategoryId, { levels, sets, flagged }: Filters): Question[] {
  const pool = QUESTIONS.filter(
    (q) =>
      q.category === category &&
      (sets.length === 0 || sets.includes(q.region)) &&
      (levels.length === 0 || levels.includes(q.level)),
  )
  const good = pool.filter((q) => !flagged.includes(q.id))
  // If every question is flagged, asking one beats having nothing to ask.
  return good.length > 0 ? good : pool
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
    choices = pool.length > 1 ? pool.filter((q) => q.id !== currentId) : pool
  }

  const question = choices[Math.floor(Math.random() * choices.length)]
  return { question, seen: [...nextSeen, question.id] }
}
