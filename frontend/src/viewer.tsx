import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions, TextLayer, type PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import 'pdfjs-dist/web/pdf_viewer.css'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { useProduct } from './components'

GlobalWorkerOptions.workerSrc = workerUrl

export default function Viewer({ url, page, total, setPage, highlight }: {
  url: string; page: number; total: number; setPage: (page: number) => void; highlight: string
}) {
  const { t } = useProduct()
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [zoom, setZoom] = useState(1)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(400)
  useEffect(() => {
    const loading = getDocument({url})
    let active = true
    loading.promise.then(d => { if (active) setDoc(d) }).catch(() => {
      if (active) setError('PDF')
    })
    return () => { active = false; void loading.destroy() }
  }, [url])
  useEffect(() => {
    const el = paper.current
    if (!el) return
    const observer = new ResizeObserver(entries => setWidth(Math.max(220, entries[0].contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!doc || !canvas.current || !layer.current) return
    let active = true
    let cancel: (() => void) | undefined
    const element = canvas.current
    const textElement = layer.current
    async function render() {
      const p = await doc!.getPage(page)
      if (!active) return
      const base = p.getViewport({ scale: 1 })
      const viewport = p.getViewport({ scale: (width - 20) / base.width * zoom })
      const ratio = window.devicePixelRatio || 1
      element.width = Math.floor(viewport.width * ratio)
      element.height = Math.floor(viewport.height * ratio)
      element.style.width = viewport.width + 'px'
      element.style.height = viewport.height + 'px'
      textElement.replaceChildren()
      textElement.style.width = viewport.width + 'px'
      textElement.style.height = viewport.height + 'px'
      textElement.style.setProperty('--scale-factor',String(viewport.scale))
      textElement.style.setProperty('--total-scale-factor',String(viewport.scale))
      textElement.style.setProperty('--user-unit','1')
      const task = p.render({ canvas: element, viewport, transform: [ratio, 0, 0, ratio, 0, 0] })
      cancel = () => task.cancel()
      await task.promise
      if (!active) return
      const content = await p.getTextContent()
      if (!active) return
      const textLayer = new TextLayer({ textContentSource: content, container: textElement, viewport })
      await textLayer.render()
      if (highlight) {
        const words = highlight.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? []
        textElement.querySelectorAll('span').forEach(span => {
          const text = (span.textContent || '').toLowerCase()
          if (words.some(word => text.includes(word))) span.classList.add('citation-hit')
        })
      }
    }
    void render().catch(() => { if (active) setError('PDF') })
    return () => { active = false; cancel?.(); textElement.replaceChildren() }
  }, [doc, page, zoom, width, highlight])
  return <section className="viewer-panel">
    <div className="viewer-toolbar">
      <div className="toolbar-group"><button className="icon-button" aria-label="Zoom out" onClick={() => setZoom(z => Math.max(.7, z-.1))}><Minus size={16}/></button>
        <span>{Math.round(zoom*100)}%</span><button className="icon-button" aria-label="Zoom in" onClick={() => setZoom(z => Math.min(1.5,z+.1))}><Plus size={16}/></button></div>
      <div className="toolbar-group"><button className="icon-button" aria-label={t('الصفحة السابقة','Previous page')} disabled={page<=1} onClick={() => setPage(page-1)}><ChevronLeft size={16}/></button>
        <span>{t('صفحة','Page')} {page} / {total}</span><button className="icon-button" aria-label={t('الصفحة التالية','Next page')} disabled={page>=total} onClick={() => setPage(page+1)}><ChevronRight size={16}/></button></div>
    </div>
    <div className="paper-area"><div className="paper-measure" ref={paper}>
      {error && <p role="alert">{t('تعذر عرض الصفحة.','Unable to render the page.')}</p>}
      {!doc && !error && <div className="skeleton wide"/>}
      <div className="pdf-sheet"><canvas ref={canvas}/><div className="textLayer" ref={layer}/></div>
    </div></div>
    <div className="page-strip" dir="ltr">{Array.from({length:total},(_,i) =>
      <button key={i} className={page===i+1?'selected':''} onClick={() => setPage(i+1)}>{i+1}</button>)}</div>
  </section>
}
