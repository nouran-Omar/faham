import { useId } from 'react'

export function BrandMark({ size = 42 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#333CF5" stroke="#141625" strokeWidth="1.6"/>
    <path d="M8 15c6-2 11-1 16 4 5-5 10-6 16-4v18c-6-2-11-1-16 4-5-5-10-6-16-4V15Z" fill="#A9AFFE" stroke="#fff" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M11 12c5-1 9 0 13 5 4-5 8-6 13-5v17c-5-1-9 1-13 5-4-4-8-6-13-5V12Z" fill="#333CF5" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M24 17v17M17 18l4 4m10-4-4 4m-10 3 4-1m10 1-4-1" stroke="#D8FF82" strokeWidth="1.7" strokeLinecap="round"/>
    <circle cx="16" cy="17" r="2" fill="#D8FF82"/><circle cx="32" cy="17" r="2" fill="#D8FF82"/>
    <circle cx="16" cy="25" r="2" fill="#D8FF82"/><circle cx="32" cy="25" r="2" fill="#D8FF82"/>
  </svg>
}

export function StudyArt() {
  const id = useId().replace(/:/g, '')
  return <svg className="study-art" viewBox="0 0 350 235" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={id+'paper'} x1="50" y1="50" x2="270" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#fff9dd"/><stop offset="1" stopColor="#f9ca54"/></linearGradient>
      <linearGradient id={id+'brain'} x1="140" y1="35" x2="220" y2="130" gradientUnits="userSpaceOnUse"><stop stopColor="#f2dfff"/><stop offset=".55" stopColor="#b5a7ff"/><stop offset="1" stopColor="#7569ff"/></linearGradient>
      <linearGradient id={id+'cover'} x1="68" y1="140" x2="270" y2="210" gradientUnits="userSpaceOnUse"><stop stopColor="#8b85ff"/><stop offset="1" stopColor="#5b58ec"/></linearGradient>
    </defs>
    <ellipse cx="172" cy="211" rx="122" ry="12" fill="#171868" opacity=".28"/>
    <ellipse cx="173" cy="116" rx="150" ry="69" transform="rotate(-15 173 116)" stroke="#A9AFFE" strokeWidth="1.4" strokeDasharray="3 6" opacity=".8"/>
    <path d="M45 169 142 133l147 21-92 46-152-20Z" fill="#191888" stroke="#17164D" strokeWidth="3" strokeLinejoin="round"/>
    <path d="m48 163 98-37 140 23-91 44-147-21Z" fill="#FBBC4F" stroke="#17164D" strokeWidth="3" strokeLinejoin="round"/>
    <path d="m51 171 144 21 88-42v12l-88 42-144-21Z" fill="#FFF2BD" stroke="#17164D" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="m60 177 131 19m-128-14 126 19m13-4 73-35" stroke="#D3A758" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="m62 141 88-36 135 27-91 42-132-22Z" fill={'url(#'+id+'cover)'} stroke="#17164D" strokeWidth="3" strokeLinejoin="round"/>
    <path d="m65 150 128 23 90-41v12l-89 42-129-23Z" fill="#C8C4FF" stroke="#17164D" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="m73 157 117 22m13-1 70-32" stroke="#8A83EB" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M81 118c31-13 59-13 91 4 25-26 56-33 91-30l20 42c-36-1-66 9-90 33-38-18-71-22-105-12Z" fill="#5149D9" stroke="#17164D" strokeWidth="3.5" strokeLinejoin="round"/>
    <path d="M81 111c32-13 61-12 90 5 23-27 55-36 90-33l16 43c-35 1-63 11-85 34-35-18-68-22-102-13Z" fill={'url(#'+id+'paper)'} stroke="#17164D" strokeWidth="3.5" strokeLinejoin="round"/>
    <path d="m171 116 21 44m-94-41c23-5 45-2 63 7m-59 1c20-3 41 0 58 8m-55 0c17-1 35 2 48 8m37-27c20-16 41-22 61-23m-55 30c18-13 37-19 56-20m-51 27c15-11 33-16 51-18" stroke="#C28B33" strokeWidth="2" strokeLinecap="round"/>
    <path d="M146 89c-13-4-17-17-9-26-3-10 4-19 14-20 5-12 17-16 28-10 10-9 25-5 30 6 12 0 21 9 21 20 10 6 13 19 6 29 0 11-10 20-21 19-7 10-21 13-31 6-13 7-28-1-30-13Z" fill={'url(#'+id+'brain)'} stroke="#17164D" strokeWidth="3.5" strokeLinejoin="round"/>
    <path d="M178 34c-6 8-4 16 1 22m-27-12c-3 8 0 15 8 19m-22 1c5 0 10 3 13 8m-3 17c9-2 14-7 17-14m15-19c-7 6-7 14-3 21m-4 28c-2-10 0-16 7-22m29-43c-8 3-11 9-10 17m29 3c-10-1-17 4-20 12m24 17c-8 1-14-1-19-7m-27 25c-5-9-3-18 4-24" stroke="#5449BD" strokeWidth="3" strokeLinecap="round"/>
    <path d="m160 59 16 8 17-12m-17 12 8 15 21-6m-29-9-13 17" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/>
    {[[160,59],[176,67],[193,55],[184,82],[205,76],[163,84]].map(([x,y]) => <circle key={x+','+y} cx={x} cy={y} r="4" fill="#E7FF9D" stroke="#292057" strokeWidth="1.8"/>)}
    <path d="m63 57 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Zm218 24 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#FACC15" stroke="#1B1A52" strokeWidth="1.8"/>
    <circle cx="90" cy="88" r="4" fill="#91F4B1"/><circle cx="254" cy="52" r="4" fill="#FACC15"/>
  </svg>
}

export function UploadArt() {
  return <svg viewBox="0 0 180 112" className="upload-art" fill="none" aria-hidden="true">
    <path d="m35 83 49-20 65 20-49 21-65-21Z" fill="#B9B5FF" stroke="#252050" strokeWidth="2"/>
    <path d="m35 83 65 21 49-21v8l-49 20-65-20Z" fill="#716BEE" stroke="#252050" strokeWidth="2" strokeLinejoin="round"/>
    <path d="m66 23 40-10 27 16v49l-40 14-27-16Z" fill="#fff" stroke="#252050" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="m106 13 1 19 26-3" fill="#D8D5FF" stroke="#252050" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="m78 43 23 9m-23 1 33 12m-33-2 25 9" stroke="#9F9BF7" strokeWidth="3" strokeLinecap="round"/>
    <path d="M47 53c-9 0-14-6-14-13 0-8 6-13 14-14 3-10 11-17 21-17 11 0 20 7 23 17 8 0 14 6 14 14 0 7-6 13-15 13H47Z" fill="#FACC15" stroke="#252050" strokeWidth="2.5"/>
    <path d="M68 44V23m-8 9 8-9 8 9" stroke="#252050" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="m146 13 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill="#22C55E" stroke="#252050" strokeWidth="1.4"/>
  </svg>
}
