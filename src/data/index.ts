import questionData from './questions.json'

export const LEVELS = [
  { id: 'easy', name: 'Easy' },
  { id: 'easy-medium', name: 'Easy-medium' },
  { id: 'medium', name: 'Medium' },
  { id: 'medium-hard', name: 'Medium-hard' },
  { id: 'hard', name: 'Hard' },
] as const

const DARK = '#1c1712'
const LIGHT = '#ffffff'

/** Wheel order, clockwise from the top. `lines` is the label as drawn on the wedge. */
export const CATEGORIES = [
  { id: 'geography', name: 'Geography', lines: ['Geography'], color: '#319ed9', text: DARK },
  { id: 'entertainment', name: 'Entertainment', lines: ['Entertainment'], color: '#d968b3', text: DARK },
  { id: 'history', name: 'History', lines: ['History'], color: '#e7cb40', text: DARK },
  { id: 'arts', name: 'Arts & Literature', lines: ['Arts &', 'Literature'], color: '#674db2', text: LIGHT },
  { id: 'science', name: 'Science & Nature', lines: ['Science &', 'Nature'], color: '#197357', text: LIGHT },
  { id: 'sports', name: 'Sports & Leisure', lines: ['Sports &', 'Leisure'], color: '#db622a', text: DARK },
] as const

/** Question sets, which can be played in any combination. Each id is a question's `region`. */
export const QUESTION_SETS = [
  { id: 'world', name: 'General' },
  { id: 'canada', name: 'Canada' },
  { id: 'personalized', name: 'Personalized' },
] as const

export type QuestionSetId = (typeof QUESTION_SETS)[number]['id']
export type LevelId = (typeof LEVELS)[number]['id']
export type Category = (typeof CATEGORIES)[number]
export type CategoryId = Category['id']

export interface Question {
  /** Saved in players' browsers to track seen questions, so keep ids stable. */
  id: string
  region: QuestionSetId
  category: CategoryId
  level: LevelId
  question: string
  answer: string
  /** Multiple choice, or ['True', 'False']. One must match `answer` exactly. Left out for open answers. */
  choices?: string[]
  /** Extra detail shown once the question has been answered. */
  note?: string
}

export const QUESTIONS = questionData as Question[]
