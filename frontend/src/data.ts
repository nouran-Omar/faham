export type Language = 'ar' | 'en'
export type Tone = 'simple' | 'brief' | 'exam'
export type Page = { number: number; title: string; text: string }
export type Lecture = {
  id: string; name: string; pages: Page[]; embedding_provider: string; created_at: string
}
export type Bookmark = { lecture_id: string; page: number }
export type Space = { id: string; name: string; locale: Language; daily_goal: number; bookmarks: Bookmark[] }
export type MemoryItem = {
  lecture_id: string; lecture_name: string; page: number; probability: number | null; attempts: number
}
export type DashboardData = {
  xp: number; level: number; streak_days: number; lecture_count: number; review_count: number
  correct_count: number; today_count: number; state: 'cold_start' | 'ready'
  heatmap: MemoryItem[]; queue: MemoryItem[]; curve: { day: number; probability: number }[]
  estimate_mode: 'model' | 'heuristic'
}
export type Source = { page: number; text: string; score: number }
export type Answer = { answer: string; sources: Source[]; mode: string }
export type Question = { question: string; options: string[]; correct: number; page: number; explanation: string }
export type Quiz = { id: string; lecture_id: string; questions: Question[] }
export type QuizResult = { correct: boolean; correct_choice: number; explanation: string; page: number }
export type GlossaryTerm = { ar: string; en: string; topic: string }
