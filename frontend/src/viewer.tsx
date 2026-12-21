import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Minus, Plus } from 'lucide-react'
import { useProduct } from './components'

export default function Viewer({ url, page, total, setPage }: {
  url: string; page: number; total: number; setPage: (page: number) => void
}) {
  const { t } = useProduct()
  const [zoom,setZoom] = useState(90)
  const src = useMemo(() => `${url}#page=${page}&zoom=${zoom}&navpanes=0`,[url,page,zoom])
  return <section className="viewer-panel">
    <div className="viewer-toolbar">
      <div className="toolbar-group"><button className="icon-button" aria-label={t('تصغير','Zoom out')} disabled={zoom<=70}
        onClick={() => setZoom(z => Math.max(70,z-10))}><Minus size={16}/></button>
        <span>{zoom}%</span><button className="icon-button" aria-label={t('تكبير','Zoom in')} disabled={zoom>=160}
          onClick={() => setZoom(z => Math.min(160,z+10))}><Plus size={16}/></button></div>
      <div className="toolbar-group"><button className="icon-button" aria-label={t('الصفحة السابقة','Previous page')} disabled={page<=1} onClick={() => setPage(page-1)}><ChevronLeft size={16}/></button>
        <span>{t('صفحة','Page')} {page} / {total}</span><button className="icon-button" aria-label={t('الصفحة التالية','Next page')} disabled={page>=total} onClick={() => setPage(page+1)}><ChevronRight size={16}/></button></div>
      <a className="icon-button viewer-open" href={src} target="_blank" rel="noreferrer" aria-label={t('افتحي الملف في نافذة جديدة','Open PDF in a new tab')}><ExternalLink size={15}/></a>
    </div>
    <div className="paper-area"><iframe key={src} className="pdf-frame" src={src} title={t('عارض المحاضرة','Lecture PDF viewer')}/></div>
    <div className="page-strip" dir="ltr">{Array.from({length:total},(_,i) =>
      <button key={i} className={page===i+1?'selected':''} aria-label={t('افتحي الصفحة ','Open page ')+(i+1)} onClick={() => setPage(i+1)}>{i+1}</button>)}</div>
  </section>
}
