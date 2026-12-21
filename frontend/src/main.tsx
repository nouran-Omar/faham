import { Component, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BookMarked, BookOpen, ChevronLeft, CircleUserRound, GraduationCap, House, LayoutDashboard, Menu, Settings2, X } from 'lucide-react'
import '@fontsource/ibm-plex-sans-arabic/400.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import '@fontsource/ibm-plex-sans-arabic/600.css'
import '@fontsource/ibm-plex-sans-arabic/700.css'
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/600.css'
import '@fontsource/plus-jakarta-sans/700.css'
import '@fontsource/plus-jakarta-sans/800.css'
import './style.css'
import { api, ApiError, readPreference, writePreference } from './api'
import { Brand, LoadingPanel, ProductContext } from './components'
import type { DashboardData, Language, Lecture, Space } from './data'
import { AuthPreview, Dashboard, Glossary, HomePage, Library, Profile, ProjectGuide, QuizPage, ReviewPage, Study, StudyTips } from './product'

const currentPath = () => window.location.pathname + window.location.search
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(_error: Error, _info: ErrorInfo) {}
  render() {
    return this.state.failed ? <div className="fatal"><h1>تعذر عرض الصفحة</h1><p>Unable to display this page.</p>
      <button onClick={() => window.location.reload()}>إعادة التحميل / Reload</button></div> : this.props.children
  }
}
function App() {
  const [path, setPath] = useState(currentPath)
  const [lang, setLang] = useState<Language>(() => readPreference('fahem-locale')==='en'?'en':'ar')
  const [space, setSpace] = useState<Space | null>(null)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [lectures, setLectures] = useState<Lecture[]>([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [menu, setMenu] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const t = (ar: string, en: string) => lang==='ar'?ar:en
  const notify = useCallback((message: string) => setToast(message), [])
  const loadData = useCallback(async (id: string) => {
    const [d,l] = await Promise.all([api.dashboard(id),api.lectures(id)])
    setDashboard(d); setLectures(l)
  }, [])
  const bootstrap = useCallback(async () => {
    setLoading(true); setConnected(false)
    try {
      const id = readPreference('fahem-space-id')
      let s: Space
      if (id) {
        try { s = await api.space(id) }
        catch (e) {
          if (e instanceof ApiError && e.status===404) s = await api.createSpace(readPreference('fahem-locale')==='en'?'en':'ar')
          else throw e
        }
      } else s = await api.createSpace(readPreference('fahem-locale')==='en'?'en':'ar')
      writePreference('fahem-space-id',s.id)
      setSpace(s); setLang(s.locale)
      await loadData(s.id); setConnected(true)
    } catch { setConnected(false) }
    finally { setLoading(false) }
  }, [loadData])
  useEffect(() => {
    const route = path.split('?')[0]
    if (['/','/login','/register','/guide','/tips'].includes(route)) return
    void bootstrap()
  }, [bootstrap,path])
  useEffect(() => {
    const onPop = () => {setPath(currentPath()); setMenu(false); setTransitioning(false)}
    window.addEventListener('popstate',onPop)
    return () => {window.removeEventListener('popstate',onPop); window.clearTimeout(timer.current)}
  }, [])
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''),4500)
    return () => window.clearTimeout(id)
  }, [toast])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang==='ar'?'rtl':'ltr'
    writePreference('fahem-locale',lang)
    const title = lang==='ar'?'فاهم | مساحة المذاكرة':'Fahem | Study workspace'
    document.title = title
    const description = lang==='ar'?'مساحة مذاكرة للمحاضرات والكويزات والمراجعة.':'A workspace for lectures, quizzes and study reviews.'
    document.querySelector('meta[name="description"]')?.setAttribute('content',description)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content',title)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content',title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content',description)
    const canonical = document.querySelector('link[rel="canonical"]') || document.head.appendChild(document.createElement('link'))
    canonical.setAttribute('rel','canonical')
    canonical.setAttribute('href',(import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/,'')+path.split('?')[0])
  }, [lang,path])
  function go(next: string) {
    setMenu(false)
    if (next===currentPath()) return
    window.clearTimeout(timer.current)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced) setTransitioning(true)
    timer.current = window.setTimeout(() => {
      window.history.pushState(null,'',next)
      setPath(currentPath()); setTransitioning(false); window.scrollTo(0,0)
    },reduced?0:110)
  }
  async function refresh() {
    if (space) await loadData(space.id)
  }
  async function saveSpace(updated: Space) {
    try {
      const s = await api.updateSpace(updated)
      setSpace(s); setLang(s.locale); notify(s.locale==='ar'?'اتحفظت التفضيلات.':'Preferences saved.')
    } catch (e) {notify(e instanceof Error?e.message:'Unable to save')}
  }
  async function upload(file: File) {
    if (!space) return
    try {
      const l = await api.upload(space.id,file)
      await loadData(space.id); go('/workspace/'+encodeURIComponent(l.id))
    } catch (e) {notify(e instanceof Error?e.message:t('تعذر رفع المحاضرة','Upload failed'))}
  }
  async function startQuiz(lecture: string, page?: number, quick = false) {
    if (!space) return
    try {
      const q = await api.quiz(space.id,lecture,lang,page)
      if (!q.questions.length) {notify(t('مفيش نص كفاية للكويز.','No text available for a quiz.')); return}
      go('/quiz/'+encodeURIComponent(q.id)+(quick?'?quick=1':''))
    } catch (e) {notify(e instanceof Error?e.message:'Unable to create quiz')}
  }
  async function bookmark(lecture: string, page: number) {
    if (!space) return
    try {
      const r = await api.bookmark(space.id,lecture,page)
      setSpace({...space,bookmarks:r.bookmarks})
    } catch (e) {notify(e instanceof Error?e.message:'Unable to save page')}
  }
  function changeLanguage(locale: Language) {
    setLang(locale)
    if (space) void saveSpace({...space,locale})
  }
  const pathname = path.split('?')[0]
  const parts = pathname.split('/').filter(Boolean)
  const params = new URLSearchParams(path.split('?')[1] || '')
  const nav = [
    {path:'/', label:t('الرئيسية','Home'), icon:House},
    {path:'/dashboard', label:t('لوحة التحكم','Dashboard'), icon:LayoutDashboard},
    {path:'/upload', label:t('المحاضرات','Lectures'), icon:BookMarked},
    {path:'/review', label:t('المراجعة','Review'), icon:GraduationCap},
    {path:'/glossary', label:t('القاموس','Glossary'), icon:BookOpen},
    {path:'/profile', label:t('الإعدادات','Settings'), icon:Settings2},
  ]
  const active = pathname.startsWith('/workspace/')?'/upload':pathname.startsWith('/quiz/')?'/review':pathname
  const title = nav.find(n => n.path===active)?.label || t('الحساب','Account')
  const value = {lang,t,space,dashboard,lectures,path,loading,connected,go,refresh,retry:() => void bootstrap(),notify,saveSpace,upload,startQuiz,bookmark}
  let content: ReactNode
  if (pathname==='/login' || pathname==='/register') content = <AuthPreview register={pathname==='/register'}/>
  else if (pathname==='/') content = <HomePage/>
  else if (pathname==='/guide') content = <ProjectGuide/>
  else if (pathname==='/tips') content = <StudyTips/>
  else if (loading) content = <LoadingPanel/>
  else if (!connected) content = <div className="connection-state"><h1>{t('الخادم غير متاح','Server unavailable')}</h1>
    <p>{t('شغّلي خادم فاهم أو جرّبي الاتصال تاني.','Start the Fahem API or retry the connection.')}</p>
    <button className="primary-button" onClick={() => void bootstrap()}>{t('حاولي تاني','Retry')}</button></div>
  else if (pathname==='/dashboard') content = <Dashboard/>
  else if (pathname==='/upload') content = <Library/>
  else if (pathname==='/review') content = <ReviewPage/>
  else if (pathname==='/glossary') content = <Glossary/>
  else if (pathname==='/profile' || pathname==='/settings') content = <Profile/>
  else if (parts[0]==='workspace' && parts[1]) content = <Study key={parts[1]} id={parts[1]} initialPage={Number(params.get('page')) || 1}/>
  else if (parts[0]==='quiz' && parts[1]) content = <QuizPage key={parts[1]} id={parts[1]} quick={params.get('quick')==='1'}/>
  else content = <div className="connection-state"><h1>{t('الصفحة مش موجودة','Page not found')}</h1>
    <button className="primary-button" onClick={() => go('/')}>{t('ارجعي للوحة','Back to dashboard')}</button></div>
  if (['/','/login','/register','/guide','/tips'].includes(pathname)) {
    return <ProductContext.Provider value={value}><div className="public-shell" dir={lang==='ar'?'rtl':'ltr'}>
      <header className="public-header"><button className="brand-button" onClick={() => go('/')}><Brand/></button>
        <nav className="public-nav" aria-label={t('التنقل العام','Public navigation')}>
          <button className={pathname==='/'?'active':''} onClick={() => go('/')}>{t('الرئيسية','Home')}</button>
          <button className={pathname==='/tips'?'active':''} onClick={() => go('/tips')}>{t('نصايح مذاكرة','Study tips')}</button>
          <button className={pathname==='/guide'?'active':''} onClick={() => go('/guide')}>{t('التوثيق','Documentation')}</button>
          <button className={pathname==='/login'?'active':''} onClick={() => go('/login')}>{t('دخول','Log in')}</button>
          <button className={'public-register '+(pathname==='/register'?'active':'')} onClick={() => go('/register')}>{t('حساب جديد','Create account')}</button>
        </nav>
        <div className="language-pill" dir="ltr"><button className={lang==='ar'?'active':''} onClick={() => changeLanguage('ar')}>العربية</button>
          <button className={lang==='en'?'active':''} onClick={() => changeLanguage('en')}>EN</button></div>
      </header>
      <main className="public-content"><div className="route-enter" key={path}>{content}</div></main>
      <footer className="public-footer"><span>فاهم | Fahem · {t('مساعد مذاكرة عربي وإنجليزي','Bilingual study assistant')}</span>
        <nav aria-label={t('روابط التذييل','Footer links')}><button onClick={() => go('/guide')}>{t('التوثيق','Docs')}</button>
          <button onClick={() => go('/tips')}>{t('نصايح المذاكرة','Study tips')}</button><button onClick={() => go('/dashboard')}>{t('مساحة المذاكرة','Study space')}</button></nav>
      </footer>
    </div></ProductContext.Provider>
  }
  return <ProductContext.Provider value={value}><div className="app-shell" dir={lang==='ar'?'rtl':'ltr'}>
    {menu && <button className="menu-scrim" aria-label="Close menu" onClick={() => setMenu(false)}/>}
    <aside className={'sidebar '+(menu?'open':'')}>
      <button className="brand-button" onClick={() => go('/')}><Brand/></button>
      <div className="side-label">{t('مساحة الدراسة','STUDY SPACE')}</div>
      <nav className="side-nav" aria-label={t('القائمة الرئيسية','Main navigation')}>{nav.map(({path:p,label,icon:Icon}) =>
        <a key={p} href={p} className={active===p?'active':''} aria-current={active===p?'page':undefined} onClick={e => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button===0) {e.preventDefault(); go(p)}
        }}><Icon size={20}/><span>{label}</span>{active===p && <i/>}</a>)}</nav>
      <div className="sidebar-bottom"><div className="level-card"><span className="level-icon">✦</span><div>
        <strong>{t('المستوى','Level')} {dashboard?.level ?? 1}</strong><div className="xp-track"><i style={{width:((dashboard?.xp ?? 0)%1000)/10+'%'}}/></div>
        <small dir="ltr">{(dashboard?.xp ?? 0)%1000} / 1000 XP</small></div></div>
        <button className="profile-strip" onClick={() => go('/profile')}><span className="avatar">{space?.name?space.name[0]:<CircleUserRound size={22}/>}</span>
          <span><strong>{space?.name || t('مساحة الطالب','Study space')}</strong><small>{t('إعدادات المذاكرة','Study settings')}</small></span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={20}/></button>
        <span>{t('مساحة الدراسة','Study space')}</span><ChevronLeft size={15}/><strong>{title}</strong></div>
        <div className="top-actions"><div className="language-pill" dir="ltr">
          <button className={lang==='ar'?'active':''} onClick={() => changeLanguage('ar')}>العربية</button>
          <button className={lang==='en'?'active':''} onClick={() => changeLanguage('en')}>EN</button></div>
          <button className="account-button" onClick={() => go('/login')}><CircleUserRound size={17}/> {t('الحساب','Account')}</button></div>
      </header>
      <div className={'content '+(transitioning?'transitioning':'')}><div className="route-enter" key={path}>
        {connected && !['/','/login','/register'].includes(pathname) && <div className="workspace-note">
          <span/>{t('مساحة تجريبية بدون تسجيل دخول','Study space without sign-in')}</div>}
        {content}
      </div><footer className="workspace-footer"><span>فاهم | Fahem</span><nav><button onClick={() => go('/')}>{t('الرئيسية','Home')}</button>
        <button onClick={() => go('/tips')}>{t('نصايح المذاكرة','Study tips')}</button><button onClick={() => go('/guide')}>{t('التوثيق','Documentation')}</button>
        <a href="/api/docs" target="_blank" rel="noreferrer">API</a></nav></footer></div>
    </main>
    {menu && <button className="close-menu" aria-label="Close menu" onClick={() => setMenu(false)}><X size={18}/></button>}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div></ProductContext.Provider>
}
createRoot(document.getElementById('root')!).render(<ErrorBoundary><App/></ErrorBoundary>)
