import { lazy, Suspense, useEffect, useState, type FormEvent, type DragEvent } from 'react'
import { ArrowLeft, ArrowUpLeft, BookOpen, Bookmark, Brain, Check, CircleHelp, Clock3, FileText, Flame, FolderOpen, GraduationCap, Layers3, LayoutDashboard, LibraryBig, ListChecks, Plus, Search, Send, Sparkles, Target, TrendingUp, UploadCloud, X, Zap } from 'lucide-react'
import { api } from './api'
import { UploadArt } from './artwork'
import { CardHeading, EmptyState, LoadingPanel, PageTitle, useProduct } from './components'
import type { GlossaryTerm, MemoryItem, Quiz, QuizResult, Space, Tone } from './data'

const Viewer = lazy(() => import('./viewer'))
const workspace = (id: string, page = 1) => '/workspace/' + encodeURIComponent(id) + '?page=' + page

export function HomePage() {
  const { go, t, connected } = useProduct()
  const steps = [
    { icon: <UploadCloud size={20}/>, title: t('ارفعي محاضرتك','Upload a lecture'), text: t('ضيفي ملف PDF عشان فاهم يرتّب صفحاته ومحتواه.','Add a PDF and Fahem will organise its pages and text.') },
    { icon: <Brain size={20}/>, title: t('اسألي وافهمي','Ask and understand'), text: t('اسألي بالعربي أو بالإنجليزي وخدي إجابة مرتبطة بصفحة من محاضرتك.','Ask in Arabic or English and get an answer linked to a lecture page.') },
    { icon: <Zap size={20}/>, title: t('اتدرّبي وراجعي','Practice and review'), text: t('حلي أسئلة قصيرة وشوفي إيه محتاج مراجعة بعدين.','Try short quizzes and see what may need another review.') },
  ]
  return <div className="home-page">
    <section className="home-hero panel">
      <div className="home-copy"><div className="eyebrow"><i/> FAHEM · STUDY SMARTER</div>
        <h1>{t('المحاضرة كتير؟ فاهمها خطوة خطوة.','Big lecture? Make it make sense.')}</h1>
        <p>{t('ارفعي الـPDF، اسألي عن أي نقطة، وراجعي بإجابات راجعة لصفحات محاضرتك.','Upload a PDF, ask about any topic, and review with answers tied back to your lecture pages.')}</p>
        <div className="home-actions">
          <button className="primary-button" onClick={() => go(connected?'/upload':'/dashboard')}><Sparkles size={18}/>{t('ابدئي تجربة فاهم','Try Fahem')} <ArrowLeft size={16}/></button>
          <button className="secondary-button" onClick={() => go('/dashboard')}><LayoutDashboard size={17}/>{t('افتحي مساحة المذاكرة','Open study space')}</button>
        </div>
        <div className="home-account-links"><span>{t('عندك حساب أو عايزة تعرفي شاشة التسجيل؟','Looking for account screens?')}</span>
          <button className="text-button" onClick={() => go('/login')}>{t('تسجيل الدخول','Log in')}</button><span>·</span>
          <button className="text-button" onClick={() => go('/register')}>{t('حساب جديد','Create account')}</button></div>
        {!connected && <small className="home-api-note">{t('صفحة التعريف متاحة. شغّلي الـAPI عشان تستخدمي مساحة المذاكرة.','The home page is ready. Start the API to use your study space.')}</small>}
      </div>
      <div className="home-visual" aria-label={t('محاضرة تتحول إلى إجابة ومراجعة','A lecture becomes an answer and review')}>
        <div className="home-orbit orbit-one"/><div className="home-orbit orbit-two"/>
        <div className="home-book"><BookOpen size={70}/><span>فاهم</span></div>
        <div className="home-float float-pdf"><FileText size={18}/><span>lecture.pdf</span><b>32 {t('صفحة','pages')}</b></div>
        <div className="home-float float-answer"><Sparkles size={17}/><span>{t('إجابة من محاضرتك','Lecture-grounded answer')}</span><b>{t('صـ 14','p. 14')} ↗</b></div>
        <div className="home-float float-review"><Brain size={17}/><span>{t('مراجعة ذكية','Review queue')}</span><b>+50 XP</b></div>
      </div>
    </section>
    <div className="home-section-title"><div><div className="eyebrow"><i/> HOW IT WORKS</div><h2>{t('من ملف محاضرة لمذاكرة أهدى','From lecture file to a calmer study session')}</h2></div>
      <button className="text-button" onClick={() => go('/glossary')}>{t('قاموس المصطلحات','Study glossary')} <ArrowLeft size={16}/></button></div>
    <section className="home-steps">{steps.map((step,index) => <article className="home-step panel" key={step.title}>
      <div className="home-step-top"><span className="home-step-icon">{step.icon}</span><span className="home-step-number">0{index+1}</span></div>
      <h3>{step.title}</h3><p>{step.text}</p>
    </article>)}</section>
    <section className="home-bottom panel"><div><span className="home-bottom-icon"><Layers3 size={22}/></span><div><strong>{t('مصادر واضحة لكل إجابة','Sources attached to each answer')}</strong>
      <p>{t('لما تلاقي النص، افتحي رقم الصفحة وراجعيه في الـPDF.','When a passage is found, open its page and check it in the PDF.')}</p></div></div>
      <button className="secondary-button" onClick={() => go('/upload')}>{t('جرّبي بمحاضرة نموذجية','Try the sample lecture')} <ArrowLeft size={16}/></button>
    </section>
  </div>
}

function Heatmap() {
  const { dashboard, go, t } = useProduct()
  const items = dashboard?.heatmap ?? []
  return <section className="panel">
    <CardHeading icon={<Layers3 size={20}/>} title={t('خريطة الذاكرة بالصفحات','Page retention heatmap')}
      subtitle={t('اختاري صفحة لفتح المحاضرة','Select a page to open its lecture')}/>
    {items.length ? <><div className="heat-grid" dir="ltr">{items.slice(0,64).map(item => {
      const p = item.probability
      const tone = p===null?'unknown':p>=.7?'strong':p>=.4?'shaky':'risk'
      return <button key={item.lecture_id+':'+item.page} className={'heat-cell '+tone}
        title={item.lecture_name+' · '+item.page} onClick={() => go(workspace(item.lecture_id,item.page))}>{item.page}</button>
    })}</div><div className="legend"><span><i className="strong"/>{t('ثابت','Strong')}</span>
      <span><i className="shaky"/>{t('يحتاج مراجعة','Shaky')}</span><span><i className="risk"/>{t('معرّض للنسيان','At risk')}</span>
      <span><i className="unknown"/>{t('لم يُراجع','Unreviewed')}</span></div></>
      : <EmptyState icon={<Layers3 size={24}/>} title={t('الخريطة لسه فاضية','Your heatmap is empty')}
        text={t('ارفعي محاضرة عشان تظهر صفحاتها هنا.','Upload a lecture to see its pages here.')}/>}
    {items.length>64 && <small className="muted">{t('أول 64 صفحة','First 64 pages')}</small>}
  </section>
}
function Curve() {
  const { dashboard, t } = useProduct()
  const points = dashboard?.curve ?? []
  const coords = points.map(p => [35+p.day*48, 116-p.probability*96])
  const line = coords.map(([x,y],i) => (i?'L':'M')+x+' '+y).join(' ')
  return <section className="panel">
    <CardHeading icon={<TrendingUp size={20}/>} title={t('منحنى التذكّر','Recall curve')}
      subtitle={dashboard?.estimate_mode==='model'?t('تقدير الموديل للصفحة ذات الأولوية','Model estimate for the priority page'):t('تقدير مبدئي من سجل المراجعة','Baseline from review history')}/>
    {points.length ? <svg className="curve" viewBox="0 0 350 145" role="img" aria-label={t('تقدير احتمال الإجابة الصحيحة خلال الأيام القادمة','Estimated probability of a correct answer over coming days')} style={{direction:'ltr'}}>
      {[0,.25,.5,.75,1].map(n => <g key={n}><line x1="35" x2="323" y1={116-n*96} y2={116-n*96} stroke="#dedce9" strokeDasharray="4 4"/>
        <text x="29" y={120-n*96} textAnchor="end">{n*100}%</text></g>)}
      <path d={line+' L323 116 L35 116 Z'} fill="#e9e7ff"/><path d={line} fill="none" stroke="#333cf5" strokeWidth="3" strokeLinecap="round"/>
      {coords.map(([x,y],i) => <g key={i}><circle cx={x} cy={y} r="3.5" fill="#333cf5" stroke="white" strokeWidth="1.5"/>
        <text x={x} y="136" textAnchor="middle">{i}</text></g>)}
    </svg> : <EmptyState icon={<TrendingUp size={24}/>} title={t('محتاجين أول مراجعة','A review is needed')}
      text={t('بعد أول كويز هنقدر نعرض تقدير التذكّر.','After a quiz, a recall estimate will appear here.')}/>}
  </section>
}
function Queue({ full = false }: { full?: boolean }) {
  const { dashboard, lectures, startQuiz, go, t } = useProduct()
  const queue = dashboard?.queue ?? []
  const visible = full ? queue : queue.slice(0,3)
  return <section className="panel queue-panel">
    <CardHeading icon={<Target size={20}/>} title={t('قائمة المراجعة','Review queue')}
      subtitle={t('الصفحات مرتبة حسب أولوية المراجعة','Pages ordered by review priority')}
      action={!full && <button className="text-button" onClick={() => go('/review')}>{t('عرض الكل','View all')} <ArrowLeft size={15}/></button>}/>
    {visible.length ? <div className="queue-list">{visible.map((item: MemoryItem) =>
      <div className="queue-item" key={item.lecture_id+':'+item.page}><span className="queue-icon"><FileText size={19}/></span>
        <div><strong>{item.lecture_name}</strong><small>{t('صفحة','Page')} {item.page} · {Math.round((item.probability ?? 0)*100)}%</small></div>
        <button className="secondary-button" onClick={() => void startQuiz(item.lecture_id,item.page,full)}><Zap size={15}/> {t('راجعي','Review')}</button>
      </div>)}</div> :
      <EmptyState icon={<ListChecks size={24}/>} title={t('قائمة المراجعة فاضية','No reviews yet')}
        text={t('ابدئي بكويز عشان نحدد الصفحات اللي محتاجة مراجعة.','Start a quiz to identify pages that need review.')}
        action={lectures[0] && <button className="primary-button" onClick={() => void startQuiz(lectures[0].id)}>{t('ابدئي كويز','Start a quiz')} <ArrowLeft size={16}/></button>}/>}
  </section>
}
export function Dashboard() {
  const { space, dashboard, go, t } = useProduct()
  const metrics = [
    { icon:<Zap size={21}/>, value: dashboard?.xp ?? 0, label:t('نقاط الخبرة','Experience'), suffix:'XP', tone:'yellow' },
    { icon:<Flame size={21}/>, value:dashboard?.streak_days ?? 0, label:t('سلسلة المذاكرة','Study streak'), suffix:t('يوم','days'), tone:'coral' },
    { icon:<LibraryBig size={21}/>, value:dashboard?.lecture_count ?? 0, label:t('المحاضرات','Lectures'), suffix:'', tone:'blue' },
    { icon:<ListChecks size={21}/>, value:dashboard?.review_count ?? 0, label:t('المراجعات','Reviews'), suffix:'', tone:'mint' },
  ]
  return <div className="view-stack">
    <PageTitle eyebrow="STUDY OVERVIEW" title={space?.name ? t('أهلاً يا ','Hello, ')+space.name : t('لوحة التحكم الذكية','Smart dashboard')}
      subtitle={t('تابعي مذاكرتك ومراجعاتك من مكان واحد.','Track your lectures and reviews in one place.')}
      action={<button className="primary-button" onClick={() => go('/upload')}><Plus size={18}/> {t('أضيفي محاضرة','Add lecture')}</button>}/>
    <div className="metric-grid">{metrics.map(m => <section className="metric-card" key={m.label}>
      <span className={'metric-icon '+m.tone}>{m.icon}</span><span className="metric-label">{m.label}</span>
      <strong dir="ltr">{m.value} <small>{m.suffix}</small></strong>
    </section>)}</div>
    {dashboard?.state==='cold_start' && <div className="start-note"><Sparkles size={20}/><div><strong>{t('لسه بنبدأ نتعرف على مذاكرتك','Your study history starts here')}</strong>
      <p>{t('ارفعي محاضرة وحلي كويز، وهتظهر تقديرات المراجعة هنا.','Upload a lecture and complete a quiz to see review estimates.')}</p></div></div>}
    <div className="bento-row"><Heatmap/><Curve/></div><Queue/>
  </div>
}
export function ReviewPage() {
  const { t } = useProduct()
  return <div className="view-stack"><PageTitle eyebrow="MEMORY REVIEW" title={t('مساحة المراجعة','Review workspace')}
    subtitle={t('راجعي الصفحات ذات الأولوية بكويز سريع.','Review priority pages with a quick quiz.')}/><Queue full/><Curve/></div>
}
export function Library() {
  const { t, lectures, upload, go, connected, notify } = useProduct()
  const [busy, setBusy] = useState(false)
  async function send(file?: File) {
    if (!file || busy) return
    setBusy(true)
    try { await upload(file) } finally { setBusy(false) }
  }
  async function sample() {
    try {
      const response = await fetch('/sample-lecture.pdf')
      if (!response.ok) throw new Error('sample')
      await send(new File([await response.blob()], 'Database Normalization.pdf', {type:'application/pdf'}))
    } catch { notify(t('تعذر تحميل المحاضرة النموذجية.','Could not load the sample lecture.')) }
  }
  function drop(e: DragEvent) { e.preventDefault(); if (connected) void send(e.dataTransfer.files[0]) }
  return <div className="view-stack">
    <PageTitle eyebrow="LECTURE LIBRARY" title={t('مكتبة المحاضرات','Lecture library')}
      subtitle={t('ارفعي ملف PDF وافتحي مساحة المذاكرة.','Upload a PDF to open its study workspace.')}/>
    <section className="dropzone" onDragOver={e => e.preventDefault()} onDrop={drop}>
      <UploadArt/><h2>{t('ارمي محاضرة الـ PDF هنا','Drop your PDF lecture here')}</h2>
      <p>{t('اسحبي الملف أو اختاريه من جهازك.','Drag a file here or choose one from your device.')}</p>
      <label className={'primary-button file-picker '+(!connected||busy?'disabled':'')}><UploadCloud size={18}/>
        {busy?t('بنقرأ المحاضرة…','Reading lecture…'):t('اختاري PDF','Choose PDF')}
        <input type="file" accept=".pdf,application/pdf" disabled={!connected||busy} onChange={e => {
          void send(e.target.files?.[0]); e.target.value=''
        }}/></label>
      <button className="text-button" disabled={!connected||busy} onClick={() => void sample()}>{t('جرّبي محاضرة نموذجية','Try a sample lecture')} <ArrowLeft size={15}/></button>
      {busy && <div className="progress-line"/>}
    </section>
    <section><div className="section-heading"><h2>{t('المحاضرات','Lectures')}</h2><span>{lectures.length}</span></div>
      {lectures.length ? <div className="lecture-grid">{lectures.map(l => <button className="lecture-card" key={l.id} onClick={() => go(workspace(l.id))}>
        <span className="lecture-icon"><FileText size={24}/></span><span><strong dir="auto">{l.name}</strong>
          <small>{l.pages.length} {t('صفحة','pages')} · {l.embedding_provider==='e5'?'E5':t('بحث نصي','Text search')}</small></span><ArrowLeft size={18}/>
      </button>)}</div> : <EmptyState icon={<FolderOpen size={24}/>} title={t('مفيش محاضرات لسه','No lectures yet')}
        text={t('المحاضرات اللي هترفعيها هتظهر هنا.','Uploaded lectures will appear here.')}/>}
    </section>
  </div>
}
type Message = { role: 'user' | 'assistant'; text: string; sources?: {page:number; text:string}[]; mode?: string }
export function Study({ id, initialPage }: { id: string; initialPage: number }) {
  const { t, lang, space, lectures, startQuiz, bookmark, notify } = useProduct()
  const lecture = lectures.find(l => l.id===id)
  const [page, setPage] = useState(initialPage)
  const [highlight, setHighlight] = useState('')
  const [tone, setTone] = useState<Tone>('simple')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [busy, setBusy] = useState(false)
  useEffect(() => {setPage(initialPage); setHighlight('')}, [initialPage,id])
  if (!lecture || !space) return <EmptyState icon={<CircleHelp size={24}/>} title={t('المحاضرة مش موجودة','Lecture not found')} text={t('افتحيها من المكتبة.','Open it from the library.')}/>
  const currentPage = Math.max(1,Math.min(page,lecture.pages.length))
  const saved = space.bookmarks.some(b => b.lecture_id===id && b.page===currentPage)
  async function send(e: FormEvent) {
    e.preventDefault()
    if (!input.trim() || busy || !space) return
    const question = input.trim()
    setMessages(m => [...m,{role:'user',text:question}]); setInput(''); setBusy(true)
    try {
      const result = await api.ask(space.id,id,question,lang,tone)
      setMessages(m => [...m,{role:'assistant',text:result.answer || t('ملقتش إجابة مناسبة في المحاضرة.','No matching passage was found.'),sources:result.sources,mode:result.mode}])
    } catch (error) { notify(error instanceof Error ? error.message : t('تعذر إرسال السؤال','Could not send the question')) }
    finally { setBusy(false) }
  }
  return <div className="view-stack">
    <PageTitle eyebrow="STUDY WORKSPACE" title={t('مساحة المذاكرة','Study workspace')} subtitle={lecture.name}
      action={<button className="secondary-button" onClick={() => void bookmark(id,currentPage)}><Bookmark size={17} fill={saved?'currentColor':'none'}/>
        {saved?t('محفوظة','Saved'):t('احفظي الصفحة','Save page')}</button>}/>
    <div className="workspace-split">
      <Suspense fallback={<LoadingPanel/>}><Viewer url={api.fileUrl(space.id,id)} page={currentPage} total={lecture.pages.length}
        setPage={p => {setPage(p); setHighlight('')}} highlight={highlight}/></Suspense>
      <section className="chat-panel">
        <CardHeading icon={<Sparkles size={20}/>} title={t('مساعد المذاكرة','Study assistant')}
          subtitle={t('إجابات مرتبطة بنص المحاضرة','Answers linked to lecture text')}/>
        <div className="tone-tabs">{(['simple','brief','exam'] as Tone[]).map((v,i) => <button key={v} className={tone===v?'active':''}
          onClick={() => setTone(v)}>{[t('ببساطة','Simple'),t('مختصر','Brief'),t('مود الامتحان','Exam')][i]}</button>)}</div>
        <div className="chat-messages" aria-live="polite">
          {!messages.length && <EmptyState icon={<Sparkles size={24}/>} title={t('اسألي عن المحاضرة','Ask about the lecture')}
            text={t('اختاري مفهوم وهنعرض النص المرتبط بيه ورقم الصفحة.','Ask about a concept to find related passages and page numbers.')}/>}
          {messages.map((m,i) => <div key={i} className={'message '+m.role}><small>{m.role==='user'?t('إنتِ','You'):'Fahem'}</small>
            <p dir="auto">{m.text}</p>{m.mode==='extractive' && <small>{t('مقتطف من المحاضرة','Lecture excerpt')}</small>}
            {m.sources?.map((source,j) => <button className="source-badge" key={j} onClick={() => {setPage(source.page); setHighlight(source.text)}}>
              {t('صـ','p.')} {source.page} <ArrowUpLeft size={13}/></button>)}
            {!!m.sources?.length && <button className="text-button" onClick={() => void startQuiz(id,m.sources![0].page)}><ListChecks size={14}/> {t('حوّلي لكويز','Make a quiz')}</button>}
          </div>)}
        </div>
        <form className="chat-input" onSubmit={send}><input value={input} onChange={e => setInput(e.target.value)}
          placeholder={t('اسألي عن المحاضرة…','Ask about the lecture…')} aria-label={t('السؤال','Question')} maxLength={2000}/>
          <button className="primary-button" disabled={busy||!input.trim()} aria-label={t('إرسال','Send')}><Send size={17}/></button></form>
      </section>
    </div>
  </div>
}
export function QuizPage({ id, quick }: { id: string; quick: boolean }) {
  const { space, t, refresh, go, notify } = useProduct()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [result, setResult] = useState<QuizResult | null>(null)
  const [seconds, setSeconds] = useState(60)
  const [finished, setFinished] = useState(false)
  const [score, setScore] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!space) return
    let active = true
    api.getQuiz(space.id,id).then(q => {if(active) setQuiz(q)}).catch(e => notify(e.message))
    return () => {active=false}
  }, [space?.id,id])
  useEffect(() => {
    if (!quick || !quiz || finished) return
    const timer = window.setInterval(() => setSeconds(s => {
      if (s<=1) {setFinished(true); return 0}
      return s-1
    }),1000)
    return () => window.clearInterval(timer)
  }, [quick,quiz,finished])
  async function select(i: number) {
    if (!space || busy || result) return
    setBusy(true); setChoice(i)
    try {
      const r = await api.answer(space.id,id,index,i)
      setResult(r); if (r.correct) setScore(s => s+1)
      await refresh()
    } catch (e) {notify(e instanceof Error?e.message:'Error'); setChoice(null)}
    finally {setBusy(false)}
  }
  const q = quiz?.questions[index]
  return <div className="view-stack"><PageTitle eyebrow="QUIZ ARENA" title={t('ساحة الكويزات','Quiz arena')}
    subtitle={t('اختبري تذكّرك من نص المحاضرة.','Test your recall using the lecture text.')}/>
    {!quiz ? <LoadingPanel/> : <section className="quiz-card">
      {finished || !q ? <EmptyState icon={<GraduationCap size={26}/>} title={t('خلصت المراجعة','Review complete')}
        text={t('الإجابات الصحيحة','Correct answers')+' '+score+' / '+quiz.questions.length}
        action={<button className="primary-button" onClick={() => go('/review')}>{t('قائمة المراجعة','Review queue')} <ArrowLeft size={16}/></button>}/> :
        <><div className="quiz-meta"><span><Zap size={16}/> +{quiz.questions.length*50} XP</span>
          <strong>{t('السؤال','Question')} {index+1} {t('من','of')} {quiz.questions.length}</strong>
          {quick && <span><Clock3 size={15}/> {seconds}s</span>}</div>
          <div className="progress-track"><i style={{width:(index+1)/quiz.questions.length*100+'%'}}/></div>
          <h2 className="quiz-question">{q.question}</h2>
          <div className="options">{q.options.map((option,i) => <button key={i} disabled={busy||!!result}
            className={'option '+(result && i===result.correct_choice?'correct':result && i===choice?'incorrect':'')}
            onClick={() => void select(i)}><b>{String.fromCharCode(65+i)}</b><span dir="auto">{option}</span>
              {result && i===result.correct_choice && <Check size={18}/>}</button>)}</div>
          {result && <><div className={'feedback '+(result.correct?'good':'bad')}><strong>{result.correct?t('عاش! +50 XP','Correct! +50 XP'):t('محتاجة مراجعة','Review this one')}</strong>
            <p dir="auto">{result.explanation}</p><small>{t('صفحة','Page')} {result.page}</small></div>
            <button className="primary-button" onClick={() => {
              if (index+1>=quiz.questions.length) setFinished(true)
              else {setIndex(index+1); setResult(null); setChoice(null)}
            }}>{index+1>=quiz.questions.length?t('النتيجة','Results'):t('التالي','Next')} <ArrowLeft size={16}/></button></>}
        </>}
    </section>}
  </div>
}

export function Glossary() {
  const { t, notify } = useProduct()
  const [terms, setTerms] = useState<GlossaryTerm[]>([])
  const [query, setQuery] = useState('')
  useEffect(() => {
    let active = true
    api.glossary().then(rows => {if(active) setTerms(rows)}).catch(e => notify(e.message))
    return () => {active=false}
  }, [])
  const filtered = terms.filter(x => (x.ar+' '+x.en+' '+x.topic).toLowerCase().includes(query.toLowerCase()))
  return <div className="view-stack"><PageTitle eyebrow="BILINGUAL GLOSSARY" title={t('قاموس المصطلحات','Study glossary')}
    subtitle={t('مصطلحات المذاكرة بالعربي والإنجليزي.','Study terms in Arabic and English.')}/>
    <label className="search-field"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)}
      placeholder={t('دوّري على مصطلح…','Search for a term…')}/></label>
    <div className="glossary-grid">{filtered.map(term => <article className="term-card" key={term.en}>
      <small>{term.topic}</small><strong>{term.ar}</strong><span dir="ltr">{term.en}</span>
    </article>)}</div>
    {!filtered.length && <EmptyState icon={<Search size={24}/>} title={t('مفيش نتائج','No matches')} text={t('جرّبي كلمة تانية.','Try another word.')}/>}
  </div>
}
export function Profile() {
  const { space, saveSpace, t, connected } = useProduct()
  const [form, setForm] = useState<Space | null>(space)
  useEffect(() => {setForm(space)}, [space])
  if (!form) return <LoadingPanel/>
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (form) await saveSpace(form)
  }
  return <div className="view-stack"><PageTitle eyebrow="STUDY PREFERENCES" title={t('الإعدادات','Study settings')}
    subtitle={t('عدّلي اسم المساحة وتفضيلات المذاكرة.','Update your study space and preferences.')}/>
    <form className="settings-card" onSubmit={submit}>
      <label>{t('اسم مساحة الدراسة','Study space name')}<input value={form.name} maxLength={100}
        onChange={e => setForm({...form,name:e.target.value})} placeholder={t('اكتبي اسمك','Enter your name')}/></label>
      <label>{t('لغة الواجهة','Interface language')}<select value={form.locale}
        onChange={e => setForm({...form,locale:e.target.value==='en'?'en':'ar'})}>
        <option value="ar">العربية</option><option value="en">English</option></select></label>
      <label>{t('الهدف اليومي للمراجعات','Daily review goal')}<input type="number" min={1} max={50} value={form.daily_goal}
        onChange={e => setForm({...form,daily_goal:Number(e.target.value)})}/></label>
      <button className="primary-button" disabled={!connected}>{t('احفظي التفضيلات','Save preferences')} <Check size={17}/></button>
    </form>
  </div>
}
export function AuthPreview({ register }: { register: boolean }) {
  const { t, go } = useProduct()
  const fields = register
    ? [t('الاسم بالكامل','Full name'),t('البريد الجامعي','University email'),t('كلمة المرور','Password')]
    : [t('البريد الإلكتروني','Email'),t('كلمة المرور','Password')]
  return <div className="auth-preview"><div className="eyebrow"><i/> ACCOUNT UI PREVIEW</div>
    <h1>{register?t('انضمي لعيلة فاهم','Join Fahem'):t('أهلاً بيكي في فاهم','Welcome to Fahem')}</h1>
    <p>{t('معاينة تصميم شاشة الحساب','Account screen design preview')}</p>
    <div className="auth-card">{fields.map((label,i) => <div className="preview-field" key={label}>
      <span>{label}</span><div>{i===fields.length-1?'••••••••':i===0&&register?t('الاسم','Name'):'student@university.edu'}</div></div>)}
      <div className="preview-button">{register?t('ابدئي رحلة المذاكرة','Create study account'):t('دخول','Sign in')}</div>
      <small>{t('تسجيل الدخول غير متاح في النسخة دي.','Sign-in is unavailable in this version.')}</small>
    </div>
    <div className="button-row"><button className="text-button" onClick={() => go(register?'/login':'/register')}>
      {register?t('معاينة الدخول','Sign-in preview'):t('معاينة التسجيل','Registration preview')}</button>
      <button className="secondary-button" onClick={() => go('/profile')}>{t('تفضيلات المساحة','Study preferences')}</button></div>
  </div>
}
