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
  const features = [
    { icon: <FileText size={21}/>, title: t('محاضراتك في مكتبة واحدة','A library for your lectures'), text: t('ارفعي ملف PDF وارجعي له من مكتبة المحاضرات. كل ملف بيظهر بعدد صفحاته واسمه، وتقدري تفتحيه مباشرة في مساحة المذاكرة.','Upload a PDF and return to it from your lecture library. Each file shows its name and page count, and opens directly in the study workspace.') },
    { icon: <CircleHelp size={21}/>, title: t('سؤال من قلب المحاضرة','Questions grounded in your lecture'), text: t('فاهم يسترجع المقاطع الأقرب لسؤالك من نص الملف، ويعرض رقم الصفحة عشان توصلي للمصدر وتراجعي الإجابة بنفسك.','Fahem retrieves the passages closest to your question and shows page references so you can check the source yourself.') },
    { icon: <ListChecks size={21}/>, title: t('كويزات للتدريب','Quizzes for practice'), text: t('حوّلي صفحات المحاضرة لأسئلة قصيرة. بعد كل اختيار بتشوفي الإجابة والتفسير والصفحة المرتبطة بالسؤال.','Turn lecture pages into short practice questions. After each choice, see the answer, explanation and source page.') },
    { icon: <Bookmark size={21}/>, title: t('صفحات محفوظة','Saved pages'), text: t('علّمي الصفحات اللي عايزة ترجعي لها، وخلي نقاط المراجعة المهمة قريبة من إيدك.','Bookmark the pages you want to revisit and keep useful review points close at hand.') },
    { icon: <Layers3 size={21}/>, title: t('خريطة مذاكرتك','A map of your study progress'), text: t('خريطة الصفحات بتعرض حالة المراجعة: صفحات لسه ما اتراجعتش، وصفحات محتاجة تركيز أكتر بعد إجابات الكويز.','The page map shows review activity: pages you have not reviewed yet and pages that may need another look after quiz answers.') },
    { icon: <TrendingUp size={21}/>, title: t('تقدير مبدئي للتذكّر','An early recall estimate'), text: t('المنحنى الحالي تقدير مبدئي من سجل الإجابات. لما يبقى فيه بيانات مراجعة كفاية، ينفع تدريب موديل واختباره على بيانات منفصلة.','The current curve is an early estimate from answer history. With enough review records, a model can be trained and evaluated on separate data.') },
  ]
  const faqs = [
    { q: t('فاهم بيقرأ ملفاتي الممسوحة ضوئيًا؟','Can Fahem read scanned PDFs?'), a: t('النسخة الحالية بتحتاج PDF فيه نص قابل للاستخراج. الصور الممسوحة ضوئيًا محتاجة OCR، وده مش مضاف حاليًا.','This version needs selectable text in the PDF. Scanned images require OCR, which is not included yet.') },
    { q: t('هل كل إجابة مضمونة؟','Is every answer guaranteed?'), a: t('لأ. رقم الصفحة بيوضح مصدر النص اللي اتجاب، لكنه مش ضمان إن كل صياغة صحيحة. راجعي الصفحة الأصلية خصوصًا قبل الامتحانات.','No. The page reference points to retrieved text, but does not guarantee every answer is correct. Check the original page, especially before exams.') },
    { q: t('هل حسابي هيشتغل على أكتر من جهاز؟','Will my account work across devices?'), a: t('لسه مفيش حسابات حقيقية في النسخة دي. مساحة المذاكرة بتتخزن بمعرّف في المتصفح الحالي، فمش متزامنة بين الأجهزة.','Real accounts are not available yet. The study space is stored with an ID in the current browser, so it does not sync across devices.') },
    { q: t('هل تسجيل الدخول وجوجل جاهزين؟','Are sign-in and Google login ready?'), a: t('شاشتا الدخول والتسجيل معاينة للتصميم حاليًا. تسجيل الحساب أو ربط Google مش متاحين لحد ما يتجهز نظام حسابات حقيقي.','Login and registration screens are design previews. Account creation and Google sign-in are not available until an account system is in place.') },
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
    <section className="home-about">
      <div className="home-section-title"><div><div className="eyebrow"><i/> WHAT FAHEM DOES</div>
        <h2>{t('مش مجرد تلخيص — مساحة مذاكرة من محاضرتك','More than a summary — a study space built around your lecture')}</h2></div></div>
      <p className="home-lead">{t('فاهم مشروع مساعد مذاكرة للجامعة بيرتب المحاضرات ويساعدك تذاكريها: ارفعي PDF، اسألي سؤال، ارجعي لمصدر الإجابة، وبعدها اختبري نفسك وراجعي الصفحات اللي محتاجة تركيز.','Fahem is a university study assistant that organises lectures and helps you study them: upload a PDF, ask a question, check its source, then quiz yourself and revisit pages that need attention.')}</p>
      <div className="home-feature-grid">{features.map(feature => <article className="home-feature panel" key={feature.title}>
        <span className="home-step-icon">{feature.icon}</span><h3>{feature.title}</h3><p>{feature.text}</p>
      </article>)}</div>
    </section>
    <section className="home-explainer panel">
      <div className="home-explainer-heading"><div className="eyebrow"><i/> FROM PDF TO PRACTICE</div>
        <h2>{t('رحلة المحاضرة جوّه فاهم','A lecture’s journey through Fahem')}</h2>
        <p>{t('كل خطوة معمولة عشان تربط المذاكرة بالمادة اللي عندك، وتسيبلك مساحة تراجعي المصدر بنفسك.','Each step keeps your study session connected to your material and lets you verify the source yourself.')}</p></div>
      <div className="home-flow">{[
        [t('١ · رفع الملف','1 · Upload'),t('اختاري محاضرة PDF من جهازك.','Choose a lecture PDF from your device.')],
        [t('٢ · تجهيز الصفحات','2 · Prepare pages'),t('النظام يستخرج النص ويحفظ رقم الصفحة مع كل مقطع.','Text is extracted while keeping each passage linked to its page.')],
        [t('٣ · البحث عن المصدر','3 · Find a source'),t('وقت السؤال، يسترجع النظام المقاطع القريبة من سؤالك.','When you ask, the system retrieves passages related to your question.')],
        [t('٤ · فهم ومراجعة','4 · Understand and review'),t('اقرئي الإجابة، افتحي المصدر، وبعدها جربي كويز قصير.','Read the answer, open the source, then try a short quiz.')],
      ].map(([title,copy],i)=><article className="home-flow-step" key={title}><span>{String(i+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
    </section>
    <section className="home-faq"><div className="home-section-title"><div><div className="eyebrow"><i/> GOOD TO KNOW</div>
      <h2>{t('أسئلة قبل ما تبدأي','A few things to know')}</h2></div></div>
      <div className="home-faq-grid">{faqs.map(item=><article className="home-faq-item panel" key={item.q}><h3>{item.q}</h3><p>{item.a}</p></article>)}</div>
    </section>
    <section className="home-final-cta panel"><span className="home-step-icon"><Sparkles size={23}/></span><div>
      <h2>{t('جاهزة ترتبي مذاكرتك؟','Ready to organise your study session?')}</h2>
      <p>{t('ابدئي بمحاضرة تجريبية واتعرفي على طريقة فاهم في ربط السؤال بالمصدر.','Start with a sample lecture and see how Fahem connects a question to its source.')}</p></div>
      <button className="primary-button" onClick={() => go('/dashboard')}>{t('ابدئي التجربة','Start exploring')} <ArrowLeft size={16}/></button>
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

export function StudyTips() {
  const { t, go } = useProduct()
  const tips = [
    [t('ابدئي بسؤال من الذاكرة','Start with a question from memory'),t('قبل ما تعيدي قراءة الصفحة، اقفليها وحاولي تكتبي الفكرة الأساسية أو تحلي سؤال. بعد كده افتحي المصدر وشوفي إيه اللي نسيتيه.','Before rereading a page, close it and try to write the main idea or answer a question. Then check the source and see what you missed.')],
    [t('وزّعي المراجعة على أيام','Spread review over days'),t('بدل جلسة طويلة واحدة، ارجعي للمعلومة في جلسات قصيرة متباعدة. اختاري مواعيد تناسب وقتك وطبيعة المادة، وماتعتبريش أي جدول ضمان للنتيجة.','Instead of one long session, revisit material in short sessions spaced over time. Choose intervals that fit your schedule and subject; no schedule guarantees a result.')],
    [t('اشرحي الفكرة بكلامك','Explain the idea in your own words'),t('بعد ما تقري المفهوم، حاولي تشرحيه كأنك بتفهميه لصاحبتك. لو وقفتي عند نقطة، سجلي السؤال وارجعي للمحاضرة.','After reading a concept, explain it as if teaching a friend. If you get stuck, note the question and return to the lecture.')],
    [t('اخلطي بين الفهم والتدريب','Mix understanding with practice'),t('الفهم الأولي مهم، وبعده استخدمي أسئلة قصيرة أو مسائل. راجعي سبب الإجابة الصح والغلط بدل ما تركزي على الدرجة بس.','Initial understanding matters; then use short questions or problems. Review why answers were right or wrong instead of focusing only on the score.')],
    [t('حوّلي المحاضرة لخطة صغيرة','Turn the lecture into a small plan'),t('قسّمي الملف لموضوعات أو صفحات، واختاري هدفًا واضحًا لكل جلسة: مفهوم واحد، مثالين، أو خمس أسئلة.','Break the file into topics or pages and set one clear goal per session: one concept, two examples or five questions.')],
    [t('خدي راحة لما تركيزك يقل','Take a break when focus drops'),t('بعد جلسة مركّزة، قومي اتحركي أو اشربي مية وخدي راحة قصيرة. طول الجلسة المناسب بيختلف من شخص للتاني.','After a focused session, move around, drink water and take a short break. The right session length varies by person.')],
  ]
  return <div className="view-stack public-article"><PageTitle eyebrow="STUDY BETTER" title={t('نصايح مذاكرة عملية','Practical study tips')}
    subtitle={t('أفكار بسيطة تساعدك تخططي، تتدرّبي، وتراجعي من غير ضغط زيادة.','Simple ideas to help you plan, practise and review without adding extra pressure.')}/>
    <div className="tips-grid">{tips.map(([title,body],i)=><article className="tip-card panel" key={title}>
      <span className="tip-number">{String(i+1).padStart(2,'0')}</span><h2>{title}</h2><p>{body}</p>
      {i===0 && <button className="text-button" onClick={() => go('/dashboard')}>{t('جربي كويز من محاضرتك','Try a lecture quiz')} <ArrowLeft size={15}/></button>}
    </article>)}</div>
    <section className="home-bottom panel"><div><span className="home-bottom-icon"><Brain size={22}/></span><div>
      <strong>{t('الفكرة مش إنك تذاكري طول الوقت','The goal is not to study all the time')}</strong>
      <p>{t('اعملي جلسة صغيرة ليها هدف، اختبري نفسك، وخلي وقت للراحة والنوم.','Set a small goal, test yourself and leave room for breaks and sleep.')}</p></div></div>
    </section>
    <p className="source-note">{t('مصادر للقراءة: ','Further reading: ')}
      <a href="https://www.nature.com/articles/s44159-022-00089-1" target="_blank" rel="noreferrer">{t('المراجعة المتباعدة والاسترجاع من الذاكرة','Spacing and retrieval practice')}</a> ·
      <a href="https://www.aft.org/ae/fall2013/dunlosky" target="_blank" rel="noreferrer">{t('استراتيجيات تعلّم فعّالة','Effective learning strategies')}</a>
    </p>
  </div>
}

export function ProjectGuide() {
  const { t, go } = useProduct()
  const endpoints = [
    ['GET','/health',t('حالة خدمة الـAPI','API service health')],
    ['POST','/spaces',t('إنشاء مساحة مذاكرة','Create a study space')],
    ['GET','/spaces/{id}/dashboard',t('بيانات لوحة التحكم والمراجعة','Dashboard and review data')],
    ['POST','/spaces/{id}/lectures',t('رفع PDF واستخراج صفحاته','Upload a PDF and extract its pages')],
    ['POST','/spaces/{id}/lectures/{lecture_id}/questions',t('سؤال مرتبط بمقاطع المحاضرة','Question grounded in lecture passages')],
    ['POST','/spaces/{id}/lectures/{lecture_id}/quizzes',t('إنشاء كويز من المحاضرة','Create a lecture quiz')],
    ['POST','/spaces/{id}/quizzes/{quiz_id}/answers',t('إرسال إجابة وتسجيل مراجعة','Submit an answer and record a review')],
  ]
  return <div className="view-stack public-article"><PageTitle eyebrow="PROJECT DOCUMENTATION" title={t('دليل فاهم والـAPI','Fahem project and API guide')}
    subtitle={t('نظرة سريعة على طريقة الشغل، المسارات المتاحة، وحدود النسخة الحالية.','A quick overview of how it works, available routes and current limitations.')}/>
    <section className="guide-callout panel"><BookOpen size={24}/><div><h2>{t('ابدئي من هنا','Start here')}</h2>
      <p>{t('الواجهة بتكلم FastAPI من خلال /api. الـAPI بيقرأ PDF نصي، يقسم النص مع الاحتفاظ بأرقام الصفحات، يسترجع المقاطع الأقرب للسؤال، ويسجل إجابات الكويز للمراجعة.','The frontend calls FastAPI through /api. The API reads text PDFs, chunks text while keeping page numbers, retrieves passages related to a question, and records quiz answers for review.')}</p></div>
      <button className="secondary-button" onClick={() => go('/tips')}>{t('نصايح المذاكرة','Study tips')} <ArrowLeft size={15}/></button></section>
    <section className="panel api-docs-card"><div><h2>{t('مسارات الـAPI الأساسية','Core API endpoints')}</h2>
      <p>{t('افتحي Swagger عشان تشوفي أنواع الطلبات والحقول والاستجابات الفعلية.','Open Swagger to inspect request types, fields and live responses.')}</p></div>
      <a className="primary-button" href="/api/docs" target="_blank" rel="noreferrer">{t('افتحي توثيق Swagger','Open Swagger docs')} <ArrowLeft size={15}/></a>
      <div className="endpoint-table"><div className="endpoint-head"><span>METHOD</span><span>PATH</span><span>{t('الغرض','PURPOSE')}</span></div>
        {endpoints.map(([method,path,description])=><div className="endpoint-row" key={method+path}><b className={'method method-'+method.toLowerCase()}>{method}</b><code>{path}</code><span>{description}</span></div>)}</div>
    </section>
    <div className="guide-columns"><section className="panel guide-note"><h2>{t('حدود مهمة','Important limits')}</h2><ul>
      <li>{t('المساحات مرتبطة بمعرّف متصفح، مش بحساب موثّق.','Spaces are tied to a browser ID, not an authenticated account.')}</li>
      <li>{t('تسجيل الدخول وGoogle وواجهة الإدارة غير مفعّلين.','Login, Google and admin features are not enabled.')}</li>
      <li>{t('OCR للـPDF الممسوح ضوئيًا مش متوفر.','OCR for scanned PDFs is not available.')}</li>
      <li>{t('الموديل الافتراضي لتذكّر الصفحات تقدير أولي، مش ضمان للنسيان.','The default page-recall model is an early estimate, not a guarantee.')}</li>
    </ul></section><section className="panel guide-note"><h2>{t('المعمارية باختصار','Architecture at a glance')}</h2><p>React + TypeScript → FastAPI → Services and repositories → SQLite locally / PostgreSQL + pgvector when configured.</p>
      <p>{t('الاسترجاع الافتراضي خفيف وتجريبي. multilingual-e5 وOllama اختيارات تشغيل منفصلة وتحتاج إعدادها على الخادم.','Default retrieval is lightweight and experimental. multilingual-e5 and Ollama are optional providers that need server configuration.')}</p>
      <a className="text-button" href="https://github.com/nouran-Omar/faham" target="_blank" rel="noreferrer">GitHub repository <ArrowLeft size={15}/></a></section></div>
  </div>
}
