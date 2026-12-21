import type { Answer, Bookmark, DashboardData, GlossaryTerm, Language, Lecture, Quiz, QuizResult, Space, Tone } from './data'

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, init)
  if (!response.ok) {
    let detail = ''
    try {
      const body: { detail?: unknown } = await response.json()
      if (typeof body.detail === 'string') detail = body.detail
    } catch { /* The server may have returned a non-JSON response. */ }
    throw new ApiError(response.status, detail || `HTTP ${response.status}`)
  }
  return await response.json() as T
}
function json(method: string, body: unknown): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}
const spacePath = (id: string) => '/spaces/' + encodeURIComponent(id)
const lecturePath = (space: string, lecture: string) => spacePath(space) + '/lectures/' + encodeURIComponent(lecture)
export const api = {
  createSpace: (locale: Language) => request<Space>('/spaces', json('POST', { name: '', locale, daily_goal: 5 })),
  space: (id: string) => request<Space>(spacePath(id)),
  updateSpace: (space: Space) => request<Space>(spacePath(space.id), json('PUT', {
    name: space.name, locale: space.locale, daily_goal: space.daily_goal,
  })),
  dashboard: (id: string) => request<DashboardData>(spacePath(id) + '/dashboard'),
  lectures: (id: string) => request<Lecture[]>(spacePath(id) + '/lectures'),
  upload: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<Lecture>(spacePath(id) + '/lectures', { method: 'POST', body: form })
  },
  fileUrl: (space: string, lecture: string) => '/api' + lecturePath(space, lecture) + '/file',
  ask: (space: string, lecture: string, question: string, locale: Language, tone: Tone) =>
    request<Answer>(lecturePath(space, lecture) + '/questions', json('POST', { question, locale, tone })),
  quiz: (space: string, lecture: string, locale: Language, page?: number) =>
    request<Quiz>(lecturePath(space, lecture) + '/quizzes', json('POST', { locale, page })),
  getQuiz: (space: string, quiz: string) =>
    request<Quiz>(spacePath(space) + '/quizzes/' + encodeURIComponent(quiz)),
  answer: (space: string, quiz: string, question_index: number, choice: number) =>
    request<QuizResult>(spacePath(space) + '/quizzes/' + encodeURIComponent(quiz) + '/answers',
      json('POST', { question_index, choice })),
  bookmark: (space: string, lecture: string, page: number) =>
    request<{ bookmarks: Bookmark[] }>(lecturePath(space, lecture) + '/bookmarks/' + page, { method: 'POST' }),
  glossary: () => request<GlossaryTerm[]>('/glossary'),
}
export function readPreference(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}
export function writePreference(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* Browser storage may be unavailable. */ }
}
