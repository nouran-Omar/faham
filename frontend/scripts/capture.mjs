import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const front = resolve(dirname(fileURLToPath(import.meta.url)),'..')
const root = resolve(front,'..')
const base = process.argv[2] || 'http://127.0.0.1:5173'
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch(existsSync(chrome)?{executablePath:chrome,headless:true}:{headless:true})
const shots = join(root,'docs','screenshots')
await mkdir(shots,{recursive:true})
async function call(path, body) {
  const response = await fetch(base+'/api'+path, body)
  if (!response.ok) throw new Error(path+' '+response.status)
  return response.json()
}
const json = body => ({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
try {
  const space = await call('/spaces',json({name:'ليلى',locale:'ar',daily_goal:5}))
  const form = new FormData()
  form.append('file',new Blob([await readFile(join(front,'public','sample-lecture.pdf'))],{type:'application/pdf'}),'Database Normalization.pdf')
  const prefix = '/spaces/'+space.id
  const lecture = await call(prefix+'/lectures',{method:'POST',body:form})
  const quiz = await call(prefix+'/lectures/'+lecture.id+'/quizzes',json({locale:'ar'}))
  for (let i=0;i<Math.min(5,quiz.questions.length);i++) {
    await call(prefix+'/quizzes/'+quiz.id+'/answers',json({question_index:i,choice:i===2?(quiz.questions[i].correct+1)%4:quiz.questions[i].correct}))
  }
  for (const page of [6,7,8,9,10,11,12,13,14,15,16,18,19,21,23,26,29]) {
    const q = await call(prefix+'/lectures/'+lecture.id+'/quizzes',json({locale:'ar',page}))
    await call(prefix+'/quizzes/'+q.id+'/answers',json({question_index:0,choice:page%5===0?(q.questions[0].correct+1)%4:q.questions[0].correct}))
  }
  const displayQuiz = await call(prefix+'/lectures/'+lecture.id+'/quizzes',json({locale:'ar'}))
  const context = await browser.newContext({viewport:{width:1440,height:700},deviceScaleFactor:1})
  await context.addInitScript(id => localStorage.setItem('fahem-space-id',id),space.id)
  const page = await context.newPage()
  async function shot(name, fullPage = false) {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(350)
    await page.screenshot({path:join(shots,name+'.png'),animations:'disabled',fullPage})
  }
  await page.goto(base+'/upload',{waitUntil:'networkidle'})
  await page.getByRole('heading',{name:'مكتبة المحاضرات'}).waitFor()
  await shot('01-upload')
  await page.goto(base+'/dashboard',{waitUntil:'networkidle'})
  await page.getByRole('heading',{name:/ليلى/}).waitFor()
  await shot('02-dashboard')
  await page.goto(base+'/workspace/'+lecture.id+'?page=14',{waitUntil:'networkidle'})
  await page.locator('.pdf-sheet canvas').waitFor()
  await page.getByRole('textbox',{name:'السؤال'}).fill('What is Third Normal Form 3NF?')
  await page.getByRole('button',{name:'إرسال'}).click()
  await page.getByText('مقتطف من المحاضرة').waitFor()
  await page.locator('.source-badge').first().click()
  await shot('03-workspace')
  await page.goto(base+'/quiz/'+displayQuiz.id,{waitUntil:'networkidle'})
  for (let i=0;i<Math.min(3,displayQuiz.questions.length);i++) {
    await page.locator('.option').nth(displayQuiz.questions[i].correct).click()
    await page.locator('.feedback').waitFor()
    if (i<2) await page.getByRole('button',{name:/التالي/}).click()
  }
  await shot('04-quiz')
  await page.goto(base+'/login',{waitUntil:'networkidle'})
  await shot('05-login-preview')
  await page.goto(base+'/register',{waitUntil:'networkidle'})
  await shot('06-register-preview')
  await page.goto(base+'/',{waitUntil:'networkidle'})
  await page.getByRole('heading',{name:/المحاضرة كتير/}).waitFor()
  await shot('07-home',true)
  await page.goto(base+'/tips',{waitUntil:'networkidle'})
  await page.getByRole('heading',{name:'نصايح مذاكرة عملية'}).waitFor()
  await shot('08-study-tips',true)
  await page.goto(base+'/guide',{waitUntil:'networkidle'})
  await page.getByRole('heading',{name:'دليل فاهم والـAPI'}).waitFor()
  await shot('09-project-guide',true)
  await context.close()
  const images = await Promise.all(['01-upload','02-dashboard','03-workspace','04-quiz'].map(async name =>
    'data:image/png;base64,'+(await readFile(join(shots,name+'.png'))).toString('base64')))
  const board = await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:2.4})
  const labels = [['01','Lecture upload','رفع المحاضرة'],['02','Smart dashboard','لوحة التحكم'],
    ['03','Study workspace','مساحة المذاكرة'],['04','Quiz arena','ساحة الكويزات']]
  await board.setContent(`<!doctype html><html><head><style>
    *{box-sizing:border-box}body{margin:0;color:#141625;font-family:Arial,"Segoe UI",sans-serif}
    .board{width:1600px;height:900px;padding:26px 36px 18px;display:flex;flex-direction:column;gap:14px;
      background:radial-gradient(#c3bfd755 1px,transparent 1px) 0 0/20px 20px,linear-gradient(120deg,#f7f5f2,#f0eeff)}
    header,footer,.label{display:flex;align-items:center;justify-content:space-between}
    header{height:66px;flex:none}.eyebrow,footer{font-size:11px;font-weight:700;letter-spacing:2px;color:#595d75}
    h1{font-size:39px;line-height:1;margin:4px 0 0;letter-spacing:-2px}h1 b{color:#333cf5}
    .palette{display:flex;gap:6px}.palette i{width:20px;height:20px;border-radius:6px;border:1px solid #14162544}
    .grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:16px 18px}
    .frame{overflow:hidden;border:1.5px solid #25253a;border-radius:17px;background:#f7f5f2;box-shadow:0 3px 0 #25253a;display:flex;flex-direction:column}
    .label{height:32px;flex:none;padding:0 10px;background:white;border-bottom:1px solid #dcdbe4;font-size:14px;font-weight:700}
    .label b{background:#333cf5;color:white;padding:4px 7px;border-radius:6px;font-size:11px;margin-right:8px}
    .label span{color:#66697c;font-size:13px}.frame img{width:100%;height:calc(100% - 32px);object-fit:cover;object-position:top}
    footer{height:18px;flex:none;letter-spacing:1px;font-size:10px}
    </style></head><body><div class="board"><header><div><div class="eyebrow">━ &nbsp; PRODUCT DESIGN SHOWCASE</div>
    <h1>Fahem <b>/</b> فاهم</h1></div><div class="palette">${['#f7f5f2','#f1efff','#141625','#333cf5','#22c55e','#ff5d5d','#facc15'].map(c=>'<i style="background:'+c+'"></i>').join('')}</div></header>
    <div class="grid">${images.map((src,i)=>'<section class="frame"><div class="label"><div><b>'+labels[i][0]+'</b>'+labels[i][1]+'</div><span>'+labels[i][2]+'</span></div><img src="'+src+'"></section>').join('')}</div>
    <footer><span>FAHEM / DESIGN SYSTEM</span><span>ACTUAL APPLICATION SCREENS</span><span>16:9 / 4K</span></footer></div></body></html>`)
  await board.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
  await board.screenshot({path:join(front,'public','showcase-4k.png'),animations:'disabled'})
  console.log('Captured actual application screens and 4K board.')
} finally { await browser.close() }
