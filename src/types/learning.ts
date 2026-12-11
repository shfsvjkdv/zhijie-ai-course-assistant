import type { StudyPlan } from '../lib/studyPath'

export interface HistoryEntry {
  id: string
  query: string
  itemId?: string
  accepted: boolean
  latencyMs: number
  createdAt: string
  feedback?: 'helpful' | 'unhelpful'
}

export interface LearningState {
  history: HistoryEntry[]
  quizTotal: number
  quizCorrect: number
  wrongIds: string[]
  completedTaskIds: string[]
  plan: StudyPlan | null
}

export const initialLearningState: LearningState = {
  history: [],
  quizTotal: 0,
  quizCorrect: 0,
  wrongIds: [],
  completedTaskIds: [],
  plan: null,
}
