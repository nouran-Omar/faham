import { createContext, useContext, type ReactNode } from 'react'
import { BrandMark } from './artwork'
import type { DashboardData, Language, Lecture, Space } from './data'

export type AppState = {
  lang: Language; t: (ar: string, en: string) => string
  space: Space | null; dashboard: DashboardData | null; lectures: Lecture[]
  path: string; loading: boolean; connected: boolean
  go: (path: string) => void; refresh: () => Promise<void>; retry: () => void
  notify: (message: string) => void; saveSpace: (space: Space) => Promise<void>
  upload: (file: File) => Promise<void>
  startQuiz: (lecture: string, page?: number, quick?: boolean) => Promise<void>
  bookmark: (lecture: string, page: number) => Promise<void>
}
export const ProductContext = createContext<AppState>(null!)
export const useProduct = () => useContext(ProductContext)
export function Brand() {
  return <div className="brand"><BrandMark size={44}/><div className="brand-word">
    <strong>فاهم <span>|</span> Fahem</strong><small>AI Study Workspace</small>
  </div></div>
}
export function CardHeading({ icon, title, subtitle, action }: {
  icon: ReactNode; title: string; subtitle?: string; action?: ReactNode
}) {
  return <div className="card-heading"><div className="card-heading-main">
    <span className="icon-tile">{icon}</span><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
  </div>{action}</div>
}
export function PageTitle({ eyebrow, title, subtitle, action }: {
  eyebrow: string; title: string; subtitle: string; action?: ReactNode
}) {
  return <div className="page-title"><div><div className="eyebrow"><i/>{eyebrow}</div>
    <h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}
export function EmptyState({ icon, title, text, action }: {
  icon: ReactNode; title: string; text: string; action?: ReactNode
}) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span>
    <strong>{title}</strong><p>{text}</p>{action}</div>
}
export function LoadingPanel() {
  const { t } = useProduct()
  return <div className="loading-panel" role="status"><div className="skeleton wide"/><div className="skeleton"/><div className="skeleton short"/>
    <span className="sr-only">{t('جاري التحميل','Loading')}</span></div>
}
