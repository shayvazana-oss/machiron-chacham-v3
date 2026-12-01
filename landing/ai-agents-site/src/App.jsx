import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Phone, Pause, Play, List, X, CheckCircle, Check, Certificate, CaretDown,
  OpenAiLogo, Lightning, Megaphone, Clock, Globe, PaperPlaneRight, Sparkle, Briefcase, UsersThree, Wrench, Laptop, ChatsCircle,
} from '@phosphor-icons/react'
import {
  IMG, VID, LOGO, PHONE, PRIVACY_URL, TERMS_URL, NAV_LINKS, STATS, AUDIENCE, ADMISSION, CAPABILITIES,
  PROJECTS, PHASES, ROLES, CERTS, TRACKS, FORM_TRACKS, FAQS,
} from './data.js'

const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const CTA = 'לייעוץ לימודים' // one label for the one conversion intent on this page
const TOOL = (name) => `${import.meta.env.BASE_URL}tools/${name}.svg`
const d = (seconds) => ({ '--d': `${seconds}s` })

/* True while the element is on screen. IntersectionObserver only, no scroll listeners. */
function useOnScreen(ref, options) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), options)
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return on
}

/* ---------------------------------------------------------------- Clips.
   A still first; the video is added only once the clip is on screen, and it plays only while it stays there.
   One switch (in the hero) stops every clip and demo on the page. */
const Motion = createContext({ motion: true, setMotion: () => {} })
/* An iPhone in Low Power Mode (and some browsers with autoplay switched off) will not start a video on its own.
   Every video that should be running is kept here and started again on the visitor's next tap. */
const wanted = new Set()
function want(v, on, onBlocked) {
  if (!v) return
  if (!on) { wanted.delete(v); v.pause(); return }
  v.muted = true
  v.setAttribute('muted', '')
  v.setAttribute('playsinline', '')
  wanted.add(v)
  v.play().catch((e) => { if (e?.name === 'NotAllowedError') onBlocked?.() })
}
if (typeof window !== 'undefined') {
  const kick = () => wanted.forEach((v) => {
    if (!v.isConnected) wanted.delete(v)
    else if (v.paused) v.play().catch(() => {})
  })
  window.addEventListener('touchend', kick, { passive: true })
  window.addEventListener('click', kick)
}

function Clip({ name, alt = '', position = 'center' }) {
  const { motion } = useContext(Motion)
  const box = useRef(null)
  const vid = useRef(null)
  const visible = useOnScreen(box, { threshold: 0.35 })
  const [mounted, setMounted] = useState(false)
  useEffect(() => { if (visible) setMounted(true) }, [visible])
  const play = motion && visible
  useEffect(() => {
    const v = vid.current
    if (!v) return
    want(v, play)
    return () => { wanted.delete(v) }
  }, [play, mounted])
  const fit = 'absolute inset-0 h-full w-full object-cover'
  return (
    <div ref={box} className="absolute inset-0">
      <img src={IMG(name)} alt={alt} loading="lazy" decoding="async" className={fit} style={{ objectPosition: position }} />
      {mounted && motion && <video ref={vid} src={VID(name)} muted loop playsInline preload="auto" aria-hidden="true" className={fit} style={{ objectPosition: position }} />}
    </div>
  )
}

const Arrow = () => <ArrowLeft size={18} weight="bold" aria-hidden="true" />

/* Brand marks: a Simple Icons file in the brand's colour, or a Phosphor glyph where Simple Icons has none (OpenAI). */
function Mark({ logo, Icon, className = 'h-[1em] w-[1em]' }) {
  if (Icon) return <Icon className={className} weight="fill" aria-hidden="true" />
  return <img src={TOOL(logo)} alt="" className={className} />
}

/* A mascot in one of the cast colours. The green cut-out is the source; the others are hue turns of it. */
const HUE = { lime: 0, violet: 160, orange: -52, cyan: 108, pink: 250 }
function Mascot({ hue = 'lime', wave = false, className = '' }) {
  const h = HUE[hue] || 0
  return <img src={IMG(wave ? 'm-cut-wave' : 'm-cut')} alt="" className={`object-contain ${className}`} style={h ? { filter: `hue-rotate(${h}deg) saturate(1.1)` } : undefined} />
}

/* Pauses every clip and demo on the page. */
function MotionSwitch({ className = '' }) {
  const { motion, setMotion } = useContext(Motion)
  return (
    <button type="button" onClick={() => setMotion(!motion)} aria-label={motion ? 'השהיית האנימציות והסרטונים בדף' : 'הפעלת האנימציות והסרטונים בדף'}
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-card text-ink shadow-sm transition-colors hover:bg-surface ${className}`}>
      {motion ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" />}
    </button>
  )
}

function useMedia(q) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [q])
  return on
}

/* ---------------------------------------------------------------- Hero film: someone at a computer gives the agents a task,
   the agents jump out of the screen and each one does a different job. Under the film, the agent bar lights up
   whoever is on screen, so the story reads even without sound. Chapter times match the cuts in the two edits. */
const AGENTS = [
  { id: 'support', hue: 'violet', en: 'Support Agent', he: 'עונה ללקוחות' },
  { id: 'leads', hue: 'orange', en: 'Lead Agent', he: 'מסנן לידים' },
  { id: 'data', hue: 'lime', en: 'Data Agent', he: 'מנתח נתונים' },
  { id: 'schedule', hue: 'cyan', en: 'Schedule Agent', he: 'קובע פגישות' },
  { id: 'mail', hue: 'pink', en: 'Mail Agent', he: 'שולח מיילים' },
]
const FILMS = {
  wide: {
    name: 'hero-wide', len: 15.04,
    chapters: [
      { t: 0, en: 'Build', he: 'בונים מערכת סוכנים אחת' },
      { t: 4.08, en: 'Run', he: 'מפעילים חמישה סוכנים', deploy: true },
      { t: 7.65, en: 'Support · Leads', he: 'אחד עונה ללקוחות, אחד מסנן לידים', work: ['support', 'leads'] },
      { t: 10.54, en: 'Data · Schedule · Mail', he: 'אחרים מנתחים נתונים, קובעים פגישות ושולחים מיילים', work: ['data', 'schedule', 'mail'] },
      { t: 12.7, en: 'Task complete', he: 'הכול רץ לבד. אתם מתפנים לעיקר.', done: true },
    ],
  },
  tall: {
    name: 'hero-tall', len: 10.04,
    chapters: [
      { t: 0, en: 'Build', he: 'בונים מערכת סוכנים אחת' },
      { t: 2.875, en: 'Run', he: 'מפעילים חמישה סוכנים', deploy: true },
      { t: 4.375, en: 'Support Agent', he: 'עונה ללקוחות בוואטסאפ', work: ['support'] },
      { t: 5.8, en: 'Lead Agent', he: 'מסנן את הלידים החמים', work: ['leads'] },
      { t: 6.6, en: 'Data Agent', he: 'מנתח את הנתונים', work: ['data'] },
      { t: 7.2, en: 'Schedule Agent', he: 'קובע פגישות ביומן', work: ['schedule'] },
      { t: 7.95, en: 'Mail Agent', he: 'שולח את המיילים', work: ['mail'] },
      { t: 8.75, en: 'Task complete', he: 'הכול רץ לבד. אתם מתפנים לעיקר.', done: true },
    ],
  },
}
function agentState(film, id, t) {
  const cs = film.chapters
  const deployT = cs.find((c) => c.deploy).t
  const i = cs.findIndex((c) => c.work?.includes(id))
  const start = cs[i].t
  const end = cs[i + 1] ? cs[i + 1].t : film.len
  if (t < deployT) return 'idle'
  if (t < start) return 'ready'
  if (t < end) return 'working'
  return 'done'
}

/* ---------------------------------------------------------------- Bots: the film's agents as flat, live characters.
   Their eyes follow the pointer (or the field being typed in, or wander when nothing moves), they blink,
   and they smile and squish when hovered. One shared animation frame drives every bot on screen. */
const BOT = { violet: '#8B6CFF', orange: '#FF7A1A', lime: '#8FCC1F', cyan: '#2FA8F5', pink: '#FF6FAE', gray: '#BDB8B1' }
const pointer = { x: -1, y: -1, t: -1e9 }
const bots = new Set()
let botLoop = 0
function botTick(now) {
  let tx = pointer.x, ty = pointer.y, has = now - pointer.t < 5000
  const a = document.activeElement
  if (a && a.matches && a.matches('input, textarea') && now - pointer.t > 900) { // typing: watch the field
    const r = a.getBoundingClientRect()
    tx = r.left + r.width / 2; ty = r.top + r.height / 2; has = true
  }
  bots.forEach((f) => f(now, tx, ty, has))
  botLoop = bots.size ? requestAnimationFrame(botTick) : 0
}
if (typeof window !== 'undefined') {
  const seen = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now() }
  window.addEventListener('pointermove', seen, { passive: true })
  window.addEventListener('pointerdown', seen, { passive: true })
}
function Bot({ hue = 'violet', mood = '', still = false, className = '' }) {
  const { motion } = useContext(Motion)
  const ref = useRef(null)
  const visible = useOnScreen(ref, { rootMargin: '80px' })
  const [seed] = useState(() => Math.random() * 20)
  useEffect(() => {
    const el = ref.current
    if (!el || !visible || !motion || reduceMotion || still) return
    const cur = { x: 0, y: 0 }
    const f = (now, px, py, has) => {
      const r = el.getBoundingClientRect()
      let dx, dy
      if (has) { dx = px - (r.left + r.width / 2); dy = py - (r.top + r.height / 2) }
      else { const k = now / 1000 + seed; dx = Math.sin(k * 0.8) * 260; dy = Math.cos(k * 0.55) * 150 } // nobody around: look about
      const dist = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, dist / 240)
      cur.x += ((dx / dist) * reach - cur.x) * 0.16
      cur.y += ((dy / dist) * reach - cur.y) * 0.16
      el.style.setProperty('--ex', cur.x.toFixed(3))
      el.style.setProperty('--ey', cur.y.toFixed(3))
    }
    bots.add(f)
    if (!botLoop) botLoop = requestAnimationFrame(botTick)
    return () => { bots.delete(f) }
  }, [visible, motion, still])
  const c = BOT[hue]
  return (
    <span className={`bot-wrap ${className}`} aria-hidden="true">
      <svg ref={ref} viewBox="0 0 100 100" className={`bot ${mood ? `bot-${mood}` : ''}`} style={{ '--blink': `-${seed.toFixed(2)}s` }}>
        <g className="bot-body">
          <circle cx="27" cy="19" r="8" fill={c} /><circle cx="73" cy="19" r="8" fill={c} />
          <ellipse cx="9" cy="60" rx="7" ry="10" fill={c} /><ellipse cx="91" cy="60" rx="7" ry="10" fill={c} />
          <rect x="10" y="14" width="80" height="80" rx="28" fill={c} />
          <g className="bot-eyes">
            <g className="bot-open" fill="#17141F"><rect className="bot-eye" x="33" y="40" width="10" height="22" rx="5" /><rect className="bot-eye" x="57" y="40" width="10" height="22" rx="5" /></g>
            <g className="bot-smile" fill="none" stroke="#17141F" strokeWidth="6.5" strokeLinecap="round"><path d="M31 57 q7 -13 14 0" /><path d="M55 57 q7 -13 14 0" /></g>
          </g>
        </g>
      </svg>
    </span>
  )
}

/* ---------------------------------------------------------------- Task studio: the visitor gives the agent a task.
   Pick a task or type one. The agent shows its steps, then the thing it made. Illustrative, runs in the page. */
const TASKS = [
  {
    id: 'landing', chip: 'תבנה לי דף נחיתה למבצע', hue: 'pink', agent: 'Web Agent', model: { logo: 'claude', name: 'Claude' }, words: ['דף', 'אתר', 'נחיתה', 'עמוד'],
    steps: ['קורא את הבריף ומבין את הקהל', 'כותב כותרת, טקסט וקריאה לפעולה', 'בונה את הדף ומחבר טופס לידים', 'מעלה לאוויר ומחבר ל־CRM'],
  },
  {
    id: 'leads', chip: 'תנתח לי את הלידים של החודש', hue: 'lime', agent: 'Lead Agent', model: { logo: 'googlegemini', name: 'Gemini' }, words: ['ליד', 'לידים', 'נתח', 'ניתוח'],
    steps: ['שולף את הלידים מה־CRM', 'מסווג כל ליד לפי חום והתאמה', 'מתעדף למי לחזור קודם', 'שולח לכם רשימה מסודרת'],
  },
  {
    id: 'campaign', chip: 'תרים לי קמפיין לרשתות', hue: 'orange', agent: 'Campaign Agent', model: { Icon: OpenAiLogo, name: 'ChatGPT' }, words: ['קמפיין', 'מודעה', 'מודעות', 'פייסבוק', 'אינסטגרם', 'רשתות'],
    steps: ['מנסח שלוש גרסאות למודעה', 'מתאים תמונה לכל גרסה', 'מגדיר קהל ותקציב לבדיקה', 'מעלה ל־Meta ומדווח לכם'],
  },
  {
    id: 'support', chip: 'תענה ללקוחות בוואטסאפ', hue: 'cyan', agent: 'Support Agent', model: { logo: 'claude', name: 'Claude' }, words: ['וואטסאפ', 'לקוח', 'לקוחות', 'שירות', 'הודעות'],
    steps: ['קורא את ההודעה החדשה', 'מחפש תשובה בידע של העסק', 'עונה ללקוח בתוך שניות', 'מעביר אליכם רק את מה שדורש אתכם'],
  },
]
const STEP_GAP = 0.85

function TaskResult({ id }) {
  if (id === 'landing') return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-1.5"><i className="h-1.5 w-1.5 rounded-full bg-line" /><i className="h-1.5 w-1.5 rounded-full bg-line" /><i className="h-1.5 w-1.5 rounded-full bg-line" /><span dir="ltr" className="ms-2 font-mono text-[0.65rem] text-muted">your-sale.co.il</span></div>
      <div className="grid grid-cols-5 items-center gap-3 p-3">
        <div className="col-span-3">
          <p className="font-display text-lg font-semibold leading-tight">המבצע של החודש</p>
          <p className="mt-1 text-[0.8rem] text-muted">השאירו פרטים וקבלו הצעה אישית.</p>
          <span className="mt-2 inline-block rounded-full bg-accent px-3 py-1 text-[0.75rem] font-semibold text-white">להרשמה</span>
        </div>
        <div className="col-span-2 aspect-square overflow-hidden rounded-lg"><img src={IMG('p2')} alt="" className="h-full w-full object-cover" /></div>
      </div>
    </div>
  )
  if (id === 'leads') return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card text-[0.88rem]">
      {[['ליד מהטופס באתר', 'חם', 'bg-[#FFE4E4] text-[#C2261B]'], ['ליד מקמפיין בפייסבוק', 'פושר', 'bg-[#FFF1E0] text-[#B85C00]'], ['ליד מהוואטסאפ', 'חם', 'bg-[#FFE4E4] text-[#C2261B]'], ['ליד מהניוזלטר', 'קר', 'bg-[#E6F3FF] text-[#1D5FA8]']].map(([n, s, c], i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-3 py-2"><span>{n}</span><span className={`rounded-full px-2 py-0.5 text-[0.72rem] font-semibold ${c}`}>{s}</span></li>
      ))}
    </ul>
  )
  if (id === 'campaign') return (
    <div className="grid grid-cols-3 gap-2">
      {['p2', 'p7', 'p1'].map((n) => (
        <div key={n} className="overflow-hidden rounded-xl border border-line bg-card">
          <img src={IMG(n)} alt="" className="aspect-square w-full object-cover" />
          <p className="px-2 py-1.5 text-center text-[0.72rem] font-semibold text-accent-hi">לפרטים</p>
        </div>
      ))}
    </div>
  )
  return (
    <div className="space-y-2 rounded-xl border border-line bg-[#EFEAE2] p-3 text-[0.88rem]">
      <p className="max-w-[80%] rounded-xl rounded-tr-sm bg-card px-3 py-2">היי, הקורס מתאים גם למי שלא בא מהייטק?</p>
      <p className="ms-auto max-w-[85%] rounded-xl rounded-tl-sm bg-[#D9FDD3] px-3 py-2">היי! הקורס בנוי גם למי שמגיע משיווק, מכירות או עסק עצמאי. השאר/י שם, ויועץ לימודים יחזור אלייך.</p>
    </div>
  )
}

function TaskStudio() {
  const { motion } = useContext(Motion)
  const box = useRef(null)
  const visible = useOnScreen(box, { threshold: 0.25 })
  const [task, setTask] = useState(TASKS[0])
  const [prompt, setPrompt] = useState(TASKS[0].chip)
  const [runId, setRunId] = useState(0)
  const [draft, setDraft] = useState('')
  const start = (t, text) => { setTask(t); setPrompt(text); setRunId((v) => v + 1) }
  const onSubmit = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const t = TASKS.find((x) => x.words.some((w) => text.includes(w))) || TASKS[1]
    start(t, text)
    setDraft('')
  }
  const halted = !reduceMotion && (!visible || !motion)
  const doneAt = 0.6 + task.steps.length * STEP_GAP
  const [done, setDone] = useState(reduceMotion)
  useEffect(() => {
    if (reduceMotion) return
    setDone(false)
    if (halted) return
    const id = setTimeout(() => setDone(true), doneAt * 1000)
    return () => clearTimeout(id)
  }, [runId, halted])
  return (
    <div ref={box} className="grid gap-5 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <p className="font-display text-xl font-semibold">בחרו משימה:</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {TASKS.map((t) => (
            <button key={t.id} type="button" onClick={() => start(t, t.chip)} aria-pressed={task.id === t.id && prompt === t.chip}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-start font-medium transition-colors ${task.id === t.id && prompt === t.chip ? 'border-accent bg-accent text-white' : 'border-line bg-card hover:border-accent'}`}>
              <Bot hue={t.hue} still className="w-6" />{t.chip}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="mt-5 flex items-center gap-2 rounded-2xl border-2 border-line bg-card p-1.5 ps-4 focus-within:border-accent">
          <label htmlFor="task-input" className="sr-only">או כתבו משימה משלכם</label>
          <input id="task-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="או כתבו משימה משלכם..." className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted" />
          <button type="submit" aria-label="שליחת המשימה לסוכן" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-white transition-transform active:scale-95"><PaperPlaneRight size={20} weight="fill" className="-scale-x-100" /></button>
        </form>
        <p className="mt-3 text-sm text-muted">הדגמה להמחשה. בקורס בונים סוכנים כאלה באמת, עם n8n, Make ומודלי שפה.</p>
      </div>

      <div className={`stage lg:col-span-7 ${halted ? 'halt' : ''}`} aria-live="polite">
        <div key={runId} className="rounded-[22px] border border-line bg-card p-4 shadow-[0_24px_60px_-30px_rgb(60_40_140/0.35)] sm:p-6">
          <div className="flex items-start gap-3">
            <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-accent px-3.5 py-2.5 font-medium text-white">{prompt}</div>
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
            <Bot hue={task.hue} mood={done ? 'happy' : 'think'} className="w-14 shrink-0" />
            <div className="min-w-0 flex-1">
              <p dir="ltr" className="text-right font-mono text-xs text-accent-hi">{task.agent}</p>
              <p className="font-display text-lg font-semibold leading-tight">{done ? 'הסוכן סיים' : 'הסוכן עובד על זה'}</p>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-xs"><Mark {...task.model} className="h-3.5 w-3.5" />{task.model.name}</span>
          </div>
          <ol className="mt-4 space-y-2">
            {task.steps.map((st, i) => (
              <li key={st} className="b relative flex items-center gap-2.5 text-[0.95rem]" style={d(0.3 + i * STEP_GAP)}>
                <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                  <span className="leave absolute h-4 w-4 rounded-full border-2 border-accent border-t-transparent spin" style={d(0.3 + (i + 1) * STEP_GAP - 0.05)} />
                  <CheckCircle size={20} weight="fill" className="b absolute text-ok" style={d(0.3 + (i + 1) * STEP_GAP)} />
                </span>
                {st}
              </li>
            ))}
          </ol>
          <div className="b mt-5" style={d(doneAt)}>
            <p className="mb-2 flex items-center gap-2 font-display font-semibold text-ok"><Sparkle size={18} weight="fill" />מוכן. זה מה שהסוכן הכין:</p>
            <TaskResult id={task.id} />
            <a href="#contact" className="mt-4 inline-flex items-center gap-2 font-semibold text-accent-hi underline-offset-4 hover:underline">רוצים ללמוד לבנות סוכן כזה? השאירו פרטים<Arrow /></a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Lead form */
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid']
function readUtm() {
  let saved = {}
  try {
    saved = JSON.parse(sessionStorage.getItem('lp_utm') || '{}')
    const q = new URLSearchParams(window.location.search)
    UTM_KEYS.forEach((k) => { if (q.get(k)) saved[k] = q.get(k) })
    sessionStorage.setItem('lp_utm', JSON.stringify(saved))
  } catch { /* storage unavailable */ }
  return saved
}
const isLive = () => /^https?:$/.test(window.location.protocol) && !/claude|localhost|127\.0\.0\.1/.test(window.location.hostname)

function Field({ label, id, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      <input id={id} aria-invalid={error ? 'true' : undefined} {...props}
        className={`w-full rounded-field border bg-bg px-4 py-3 text-lg text-ink placeholder:text-muted/70 transition-colors focus:border-accent-hi focus:outline-none ${error ? 'border-bad' : 'border-line'}`} />
      {error && <p className="mt-1.5 text-bad">{error}</p>}
    </div>
  )
}

function LeadForm({ place, full = false, onSent, initialTrack = '', extra = {} }) {
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [errors, setErrors] = useState({})
  const [track, setTrack] = useState(initialTrack)
  const utm = useRef({})
  useEffect(() => { utm.current = readUtm() }, [])
  const onSubmit = async (e) => {
    e.preventDefault()
    const el = e.currentTarget.elements
    const val = (n) => (el.namedItem(n)?.value || '').trim()
    const mobile = val('mobile').replace(/\D/g, '')
    const errs = {}
    if (val('name').length < 2) errs.name = 'נא למלא שם מלא.'
    if (!/^0\d{8,9}$/.test(mobile)) errs.mobile = 'נא למלא מספר נייד תקין.'
    if (!el.namedItem('consent_terms').checked) errs.terms = 'יש לאשר את מדיניות הפרטיות והתקנון.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    const done = () => {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'generate_lead', form: 'lead-ai-agents', form_place: place, track: track || 'לא נבחר', ...extra })
      if (window.fbq) { try { window.fbq('track', 'Lead') } catch { /* pixel not ready */ } }
      setStatus('sent')
      onSent?.()
    }
    if (!isLive()) return setTimeout(done, 900) // preview: nothing is sent
    const body = new URLSearchParams({
      'form-name': 'lead-ai-agents', subject: 'ליד חדש: קורס AI Agents', 'bot-field': val('bot-field'),
      name: val('name'), mobile, email: val('email'), track,
      consent_marketing: el.namedItem('consent_marketing').checked ? 'yes' : '', consent_terms: 'yes',
      page_url: window.location.href.split('#')[0], form_place: place, ...extra, ...utm.current,
    })
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      if (!r.ok) throw new Error(String(r.status))
      done()
    } catch {
      setStatus('idle')
      setErrors({ form: `השליחה לא הצליחה. נסו שוב, או חייגו ${PHONE}.` })
    }
  }
  if (status === 'sent') {
    return (
      <div className="flex min-h-[16rem] flex-col items-center justify-center text-center" role="status">
        <CheckCircle size={56} weight="fill" className="text-ok" aria-hidden="true" />
        <h3 className="mt-4 text-2xl">קיבלנו את הפרטים</h3>
        <p className="mt-1.5 text-lg text-muted">יועץ לימודים יחזור אליכם בהקדם.</p>
      </div>
    )
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <p className="hidden" aria-hidden="true"><label>לא למלא: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <Field label="שם מלא" id={`${place}-name`} name="name" type="text" autoComplete="name" error={errors.name} />
      <Field label="נייד" id={`${place}-mobile`} name="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="050-0000000" dir="ltr" style={{ textAlign: 'right' }} error={errors.mobile} />
      {full && <Field label="אימייל (לא חובה)" id={`${place}-email`} name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" style={{ textAlign: 'right' }} />}
      {full && (
        <fieldset>
          <legend className="mb-2 font-medium">מסלול מימון לבדיקה (לא חובה)</legend>
          <div className="flex flex-wrap gap-2">
            {FORM_TRACKS.map((t) => (
              <button type="button" key={t} onClick={() => setTrack(track === t ? '' : t)} aria-pressed={track === t}
                className={`rounded-full px-4 py-2 transition-colors duration-300 ${track === t ? 'bg-accent text-accent-ink' : 'text-muted ring-1 ring-inset ring-line hover:text-ink'}`}>{t}</button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="space-y-2 text-[0.94rem] leading-snug text-muted">
        <label className="flex gap-2.5"><input type="checkbox" name="consent_terms" required className="mt-0.5 h-4 w-4 flex-none accent-[rgb(var(--accent))]" /><span>קראתי ואני מאשר/ת את <a className="text-accent underline" href={PRIVACY_URL} target="_blank" rel="noopener">מדיניות הפרטיות</a> ואת <a className="text-accent underline" href={TERMS_URL} target="_blank" rel="noopener">תקנון האתר</a></span></label>
        <label className="flex gap-2.5"><input type="checkbox" name="consent_marketing" className="mt-0.5 h-4 w-4 flex-none accent-[rgb(var(--accent))]" /><span>מאשר/ת קבלת דיוור מהיחידה ללימודי חוץ</span></label>
        {errors.terms && <p className="text-bad">{errors.terms}</p>}
      </div>
      <button type="submit" disabled={status === 'sending'} className="btn btn-accent w-full disabled:opacity-60">{status === 'sending' ? 'שולחים...' : <>{CTA}<Arrow /></>}</button>
      {errors.form && <p role="alert" className="text-bad">{errors.form}</p>}
    </form>
  )
}

/* ---------------------------------------------------------------- Navigation */
function Nav() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  useEffect(() => {
    // wide screens: the film stays pinned until the page has slid over it; phones: as soon as the page moves
    const f = () => setSolid(window.scrollY > (window.matchMedia('(min-width: 1024px)').matches && !reduceMotion ? (document.getElementById('home')?.offsetHeight || 600) - 70 : 40))
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const dark = !solid && !open // over the hero film
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${dark ? 'border-transparent bg-gradient-to-b from-[#0B0718]/80 via-[#0B0718]/40 to-transparent text-white' : 'border-line bg-[#fff]/85 text-ink backdrop-blur-md'}`}>
        <div className="page flex h-16 items-center justify-between gap-4">
          <a href="#home" className="shrink-0"><img src={LOGO('yechida-t')} alt="היחידה ללימודי חוץ" className={`h-6 w-auto sm:h-7 ${dark ? 'brightness-0 invert' : ''}`} /></a>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="ניווט ראשי">
            {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className={`font-display text-[1.08rem] font-semibold transition-colors ${dark ? 'text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.55)] hover:text-[#C9BCFF]' : 'text-ink hover:text-accent'}`}>{l.label}</a>)}
          </nav>
          <div className="flex items-center gap-1.5">
            <a href={`tel:${PHONE}`} className="hidden items-center gap-2 px-2 font-display text-lg font-semibold lg:flex"><Phone size={18} weight="fill" className={dark ? 'text-[#C9BCFF]' : 'text-accent'} aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
            <a href="#contact" className="btn btn-accent !hidden !px-4 !py-2.5 !text-base sm:!inline-flex">{CTA}</a>
            <a href={`tel:${PHONE}`} aria-label={`חיוג ${PHONE}`} className={`grid h-11 w-11 place-items-center rounded-full sm:hidden ${dark ? 'text-white' : 'text-accent'}`}><Phone size={22} weight="fill" /></a>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? 'סגירת התפריט' : 'פתיחת התפריט'} aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full lg:hidden">
              {open ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
      </header>
      <div className={`fixed inset-0 z-30 bg-bg px-5 pt-20 transition-opacity duration-300 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <nav className="flex flex-col" aria-label="ניווט נייד">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line py-4 font-display text-xl font-semibold">{l.label}</a>
          ))}
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-accent mt-6">{CTA}</a>
        </nav>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- Hero: full-width film. Someone builds an agent system,
   runs five agents and each one does a different job. The course pitch sits over the film; under it the chapters
   run like a timeline and the agent bar lights up whoever is on screen. Desktop: text over the film. Mobile: film on top. */
function Hero({ heroRef }) {
  const { motion } = useContext(Motion)
  const vid = useRef(null)
  const visible = useOnScreen(heroRef, { threshold: 0.15 })
  const live = motion && visible && !reduceMotion
  const film = FILMS[useMedia('(min-width: 640px)') ? 'wide' : 'tall']
  const [t, setT] = useState(reduceMotion ? film.len : 0)
  const [blocked, setBlocked] = useState(false) // the browser refused to start the film by itself
  useEffect(() => {
    const v = vid.current
    if (!v || reduceMotion) return
    want(v, live, () => setBlocked(true))
    return () => { wanted.delete(v) }
  }, [live, film])
  useEffect(() => {
    const v = vid.current
    if (!v || reduceMotion || !live) return
    let raf
    const tick = () => { setT(v.currentTime); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live, film])
  useEffect(() => { // how far the page has slid over the film, 0 → 1
    if (reduceMotion) return
    const el = heroRef.current
    let raf = 0
    const f = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--out', Math.min(1, window.scrollY / window.innerHeight).toFixed(3)) }) }
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const cs = film.chapters
  let ci = 0
  cs.forEach((c, i) => { if (t >= c.t) ci = i })
  const ch = cs[ci]
  const caption = (big) => (
    <p key={`${film.name}-${ci}`} className="fade-in flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span dir="ltr" className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[0.72rem] font-medium text-white ${ch.done ? 'bg-[#1FBF6A]' : 'bg-accent'}`}>{ch.en}</span>
      <span className={`min-w-0 font-display font-semibold leading-tight text-white drop-shadow ${big ? 'text-2xl xl:text-[1.7rem]' : 'text-base'}`}>{ch.he}</span>
    </p>
  )
  return (
    <section id="home" ref={heroRef} className={`dark relative overflow-hidden bg-[#120C26] text-white lg:h-[100svh] lg:max-h-[1000px] lg:min-h-[740px] ${!live && !reduceMotion ? 'halt' : ''}`}>
      <p className="sr-only">סרטון: אדם בונה מערכת סוכני AI במחשב ומפעיל חמישה סוכנים, וכל אחד עושה עבודה אחרת: {AGENTS.map((a) => a.he).join(', ')}. בסוף הכול רץ לבד והוא מתפנה לעיקר.</p>

      {/* The film */}
      <div className="relative aspect-[3/4] w-full sm:aspect-video lg:absolute lg:inset-0 lg:aspect-auto">
        <video ref={vid} key={film.name} src={VID(film.name)} poster={IMG(film.name)} muted loop playsInline preload="auto" onPlaying={() => setBlocked(false)} aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#120C26]/70 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#120C26] via-[#120C26]/70 to-transparent lg:h-1/2 lg:via-[#120C26]/50" aria-hidden="true" />
        <div className="absolute inset-y-0 right-0 hidden w-[62%] bg-gradient-to-l from-[#120C26]/90 via-[#120C26]/55 to-transparent lg:block" aria-hidden="true" />
        {blocked && (
          <button type="button" onClick={() => vid.current?.play().catch(() => {})} className="absolute left-1/2 top-[38%] z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 lg:left-[30%] lg:top-1/2">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-[#fff] text-[#17141F] shadow-[0_14px_40px_rgb(0_0_0/0.45)]"><Play size={30} weight="fill" className="translate-x-0.5" aria-hidden="true" /></span>
            <span className="rounded-full bg-black/55 px-3 py-1 text-sm font-medium text-white backdrop-blur">הפעילו את הסרט</span>
          </button>
        )}
        <div className="absolute inset-x-0 top-20 px-5 sm:px-8 lg:hidden" aria-hidden="true">
          {caption(false)}
          <span className="mt-2.5 block h-0.5 overflow-hidden rounded-full bg-white/20"><span className="block h-full origin-right bg-[#fff]" style={{ transform: `scaleX(${Math.min(1, t / film.len)})` }} /></span>
        </div>
      </div>

      <div className="page relative flex flex-col lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-0 lg:pb-7 lg:pt-28">
        {/* The pitch */}
        <div className="-mt-36 sm:-mt-28 lg:mt-0 lg:flex lg:flex-1 lg:items-center">
          <div className="max-w-2xl">
            <h1 className="text-[2.35rem] leading-[1.08] text-white min-[400px]:text-[2.6rem] sm:text-6xl lg:text-[4.2rem]"><span className="block">תגרמו ל־AI לעבוד בשבילכם.</span><span className="block text-[#C9BCFF]">לא במקומכם.</span></h1>
            <p className="mt-5 max-w-md text-lg text-white/85 sm:text-xl">קורס סוכני AI ואוטומציה. לומדים לבנות סוכנים שעונים ללקוחות, מסננים לידים ומפיקים דוחות, גם בלי רקע בתכנות. <span className="font-semibold text-white">תעודת הסמכה ממשלתית.</span></p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2 font-display text-lg font-semibold backdrop-blur-md"><CheckCircle size={22} weight="fill" className="shrink-0 text-ok" aria-hidden="true" />לזכאים, כולל מילואימניקים: עד 90% מימון בתוכנית השוברים</p>
            <div className="mt-7 flex items-center gap-3">
              <a href="#quiz" className="btn btn-accent min-w-0 flex-1 !px-3 sm:flex-none sm:!px-6"><span className="sm:hidden">בדקו התאמה</span><span className="hidden sm:inline">בדקו התאמה ב־30 שניות</span><Arrow /></a>
              <a href="#about" className="btn min-w-0 flex-1 border border-white/25 bg-white/10 !px-3 text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:flex-none sm:!px-6">תנו משימה לסוכן</a>
            </div>
          </div>
        </div>

        {/* Chapters and agents */}
        <div className="mt-9 pb-10 lg:mt-0 lg:pb-0">
          <div className="hidden items-end justify-between gap-6 lg:flex">
            {caption(true)}
            {!reduceMotion && <MotionSwitch className="h-9 w-9 !border-white/20 !bg-white/10 !text-white backdrop-blur-md" />}
          </div>
          <div className="mt-4 hidden gap-1.5 lg:flex" aria-hidden="true">
            {cs.map((c, i) => {
              const end = cs[i + 1] ? cs[i + 1].t : film.len
              const fill = Math.max(0, Math.min(1, (t - c.t) / (end - c.t)))
              return (
                <div key={c.t} style={{ flexGrow: end - c.t, flexBasis: 0 }}>
                  <span className="block h-1 overflow-hidden rounded-full bg-white/20"><span className="block h-full origin-right rounded-full bg-[#fff]" style={{ transform: `scaleX(${fill})` }} /></span>
                  <span dir="ltr" className={`mt-1.5 block truncate text-right font-mono text-[0.68rem] transition-colors ${i === ci ? 'text-white' : 'text-white/45'}`}>{c.en}</span>
                </div>
              )
            })}
          </div>
          <ul className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="הסוכנים בסרטון">
            {AGENTS.map((a) => {
              const s = agentState(film, a.id, t)
              return (
                <li key={a.id} className={`relative flex flex-col items-center gap-1 rounded-2xl border px-1 pb-2 pt-1.5 text-center backdrop-blur-md transition-all duration-300 lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-start ${s === 'working' ? '-translate-y-1.5 border-[#B9A8FF] bg-accent/35 shadow-[0_14px_34px_-12px_rgb(108_76_255/0.9)]' : 'border-white/15 bg-white/[0.07]'} ${s === 'idle' ? 'opacity-45' : ''}`}>
                  <Mascot hue={a.hue} wave={s === 'working'} className={`h-10 w-10 shrink-0 sm:h-12 sm:w-12 ${s === 'working' ? 'bob' : ''}`} />
                  <span className="min-w-0">
                    <span dir="ltr" className="hidden truncate font-mono text-[0.66rem] text-[#C9BCFF] lg:block">{a.en}</span>
                    <span className="block text-[0.7rem] font-semibold leading-tight sm:text-[0.85rem] lg:text-[0.9rem]">{a.he}</span>
                  </span>
                  {s === 'done' && <CheckCircle size={18} weight="fill" className="pop absolute -top-1.5 left-1.5 text-ok" style={{ '--from': 'scale(0.4)' }} aria-hidden="true" />}
                  {s === 'working' && <span className="spin-loop absolute -top-1.5 left-1.5 h-4 w-4 rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />}
                </li>
              )
            })}
          </ul>
          {!reduceMotion && <div className="mt-4 flex justify-center lg:hidden"><MotionSwitch className="h-9 w-9 !border-white/20 !bg-white/10 !text-white" /></div>}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Scene pieces shared by the sections under the hero.
   Each section is a soft rounded panel on a white page, with white cards inside and one agent colour for its accents.
   Bots peek over the panel's bottom edge and watch the visitor. */
const TONES = { // [fill, second fill, text on light]
  orange: ['255 122 26', '255 111 174', '199 84 0'], cyan: ['47 168 245', '139 108 255', '3 105 161'], violet: ['139 108 255', '47 168 245', '98 62 240'],
  lime: ['143 204 31', '47 168 245', '77 124 15'], gold: ['245 178 40', '255 122 26', '161 98 7'], pink: ['255 111 174', '255 122 26', '214 40 120'],
}
const tone = (name) => ({ '--c': TONES[name][0], '--c2': TONES[name][1], '--ct': TONES[name][2] })
function Scene({ tone: t, peek = [], className = '', children, ref, ...rest }) {
  return (
    <section ref={ref} className={`scene ${className}`} style={tone(t)} {...rest}>
      {children}
      {peek.map(([hue, pos]) => <Bot key={hue + pos} hue={hue} className={`absolute bottom-0 w-20 translate-y-[30%] lg:w-36 ${pos}`} />)}
    </section>
  )
}
function useSeen(ref, options) {
  const on = useOnScreen(ref, options)
  const [seen, setSeen] = useState(reduceMotion)
  useEffect(() => { if (on) setSeen(true) }, [on])
  return seen
}
/* Arrives once, when it first comes on screen. `stagger` brings the children in one after another. */
function Reveal({ as: Tag = 'div', stagger = false, className = '', children, ...rest }) {
  const ref = useRef(null)
  const seen = useSeen(ref, { threshold: 0.1 })
  return <Tag ref={ref} className={`${stagger ? 'stagger' : 'rv'} ${seen ? 'in' : ''} ${className}`} {...rest}>{children}</Tag>
}
/* A heading whose words rise into place one after another. */
const flat = (c) => (Array.isArray(c) ? c.map(flat).join('') : c?.props ? flat(c.props.children) : c == null ? '' : String(c))
function Words({ children }) {
  return flat(children).trim().split(/\s+/).map((w, i) => <span key={i}><span className="word" style={{ '--i': i }}><span>{w}</span></span>{' '}</span>)
}
function Head({ sub, split = false, children, className = '' }) {
  if (split && sub) return (
    <Reveal className={`heads grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-14 ${className}`}>
      <h2 className="h2 lg:col-span-7"><Words>{children}</Words></h2>
      <p className="sub text-lg text-muted lg:col-span-5 lg:pb-1.5">{sub}</p>
    </Reveal>
  )
  return (
    <Reveal className={`heads ${className}`}>
      <h2 className="h2 max-w-3xl"><Words>{children}</Words></h2>
      {sub && <p className="sub mt-4 max-w-2xl text-lg text-muted">{sub}</p>}
    </Reveal>
  )
}
/* Counts up to the number the first time it is seen. */
function Count({ value }) {
  const [, num, rest] = value.match(/^(\d+)(.*)$/)
  const ref = useRef(null)
  const seen = useSeen(ref, { threshold: 0.6 })
  const [v, setV] = useState(reduceMotion ? +num : 0)
  useEffect(() => {
    if (!seen || reduceMotion) return
    let raf, t0
    const run = (ts) => {
      t0 ??= ts
      const p = Math.min(1, (ts - t0) / 1400)
      setV(Math.round(+num * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [seen])
  return <span ref={ref}>{v}{rest}</span>
}

/* ---------------------------------------------------------------- The tools taught in the course, on a moving belt */
const STACK = [{ Icon: OpenAiLogo, name: 'ChatGPT' }, { logo: 'claude', name: 'Claude' }, { logo: 'googlegemini', name: 'Gemini' }, { logo: 'n8n', name: 'n8n' }, { logo: 'make', name: 'Make' }]
function Stack() {
  return (
    <section aria-label="הכלים בקורס">
      <div className="page flex flex-col items-center gap-4 py-6 lg:flex-row lg:gap-10">
        <p className="shrink-0 font-display text-lg font-semibold">עובדים עם הכלים שהשוק עובד איתם</p>
        <p className="sr-only">{STACK.map((t) => t.name).join(', ')}</p>
        <div dir="ltr" className="belt-mask w-full min-w-0 flex-1 overflow-hidden" aria-hidden="true">
          <ul className="belt flex w-max gap-3">
            {[...STACK, ...STACK, ...STACK, ...STACK].map((t, i) => (
              <li key={i} className="flex items-center gap-2.5 rounded-full bg-surface px-5 py-2.5 font-display text-xl font-semibold"><Mark {...t} className="h-6 w-6" />{t.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Why now: the same day, without and with agents. Illustrative. */
const MANUAL_DAY = [
  ['08:30', 'מעתיקים לידים מהטופס לאקסל, אחד אחד'],
  ['11:00', 'עונים שוב על אותן שאלות בוואטסאפ'],
  ['14:30', 'בונים דוח ידני למנהל'],
  ['17:45', 'מגלים ליד חם ששכחתם לחזור אליו'],
  ['21:10', 'עוד לא סיימתם'],
]
/* ---------------------------------------------------------------- Agent workspace: a short, scripted conversation with one agent.
   Messages arrive one after another, the agent moves through working states before it answers, the reply is typed
   into the composer and sent, and the thread scrolls itself. Illustrative; loops while on screen. */
const CHAT_AGENTS = [
  { hue: 'lime', name: 'Lead Agent', last: '14 לידים חדשים סווגו' },
  { hue: 'cyan', name: 'Support Agent', last: 'עניתי ל־12 פניות בוואטסאפ' },
  { hue: 'violet', name: 'Data Agent', last: 'הדוח השבועי מוכן' },
  { hue: 'pink', name: 'Mail Agent', last: '3 מיילים מחכים לאישור' },
]
const CHAT = [
  { who: 'agent', text: 'בוקר טוב. 14 לידים חדשים נכנסו הלילה. סיווגתי אותם: 5 חמים, 6 פושרים ו־3 קרים.' },
  { who: 'card', meta: 'מחכה לאישור שלכם', title: 'הודעת וואטסאפ ל־5 הלידים החמים', yes: 'שלח', no: 'ערוך קודם' },
  { who: 'me', text: 'נראה טוב, שלח' },
  { who: 'status', steps: ['שולח'] },
  { who: 'agent', text: 'נשלח. שניים כבר ענו, וקבעתי להם שיחה למחר ב־10:00.' },
  { who: 'me', text: 'מעולה. מה עם הדוח השבועי?' },
  { who: 'status', steps: ['בודק נתונים', 'חושב', 'מנסח'] },
  { who: 'agent', text: 'הדוח מוכן. רוב הלידים החמים הגיעו מהקמפיין בפייסבוק. לשלוח למנהל?' },
  { who: 'me', text: 'כן, שלח לי קודם' },
  { who: 'agent', text: 'אצלכם במייל תוך דקה.' },
]
function AgentChat() {
  const { motion } = useContext(Motion)
  const box = useRef(null)
  const visible = useOnScreen(box, { threshold: 0.3 })
  const run = visible && motion && !reduceMotion
  const [n, setN] = useState(reduceMotion ? CHAT.length : 0) // items already in the thread
  const [typed, setTyped] = useState('') // text in the composer
  const [status, setStatus] = useState('') // the agent's working state
  useEffect(() => {
    if (!run) return
    const item = CHAT[n]
    let id
    if (!item) id = setTimeout(() => { setN(0) }, 4200) // pause on the last answer, then start over
    else if (item.who === 'me') {
      if (typed.length < item.text.length) id = setTimeout(() => setTyped(item.text.slice(0, typed.length + 1)), typed ? 42 : 700)
      else id = setTimeout(() => { setTyped(''); setN(n + 1) }, 420)
    } else if (item.who === 'status') {
      const i = item.steps.indexOf(status)
      if (i < item.steps.length - 1) id = setTimeout(() => setStatus(item.steps[i + 1]), i < 0 ? 350 : 950)
      else id = setTimeout(() => { setStatus(''); setN(n + 1) }, 950)
    } else id = setTimeout(() => setN(n + 1), n === 0 ? 500 : 1000)
    return () => clearTimeout(id)
  }, [run, n, typed, status])
  const shown = CHAT.slice(0, n).filter((m) => m.who !== 'status')
  return (
    <div ref={box} className={`overflow-hidden rounded-[18px] border border-line bg-card ${run || reduceMotion ? '' : 'halt'}`} aria-label="הדגמה: שיחה עם סוכן שמטפל בלידים">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2.5" aria-hidden="true">
        <span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><i className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><i className="h-2.5 w-2.5 rounded-full bg-[#28C840]" /></span>
        <span className="mx-auto flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-medium"><Bot hue="lime" still className="w-5" /><span dir="ltr">Lead Agent</span></span>
        <span className="live-dot" />
      </div>
      <div className="grid sm:grid-cols-[13rem_1fr]">
        <ul className="hidden space-y-1 border-e border-line p-2.5 sm:block" aria-hidden="true">
          {CHAT_AGENTS.map((a, i) => (
            <li key={a.name} className={`flex items-center gap-2.5 rounded-xl p-2 ${i === 0 ? 'bg-surface' : ''}`}>
              <Bot hue={a.hue} className="w-9 shrink-0" />
              <span className="min-w-0"><span dir="ltr" className="block text-right text-sm font-semibold">{a.name}</span><span className="block truncate text-xs text-muted">{a.last}</span></span>
            </li>
          ))}
        </ul>
        <div className="flex h-[25rem] flex-col">
          <ol className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-3.5 pb-1 pt-3" aria-live="off">
            {shown.map((m, i) => (
              <li key={i} className={`msg ${m.who === 'me' ? 'self-end' : 'self-start'}`}>
                <div>
                  {m.who === 'card' ? (
                    <div className="mb-2.5 max-w-[17rem] rounded-2xl border border-line bg-card p-3 shadow-[0_8px_20px_-14px_rgb(23_20_31/0.5)]">
                      <p className="text-xs text-muted">{m.meta}</p>
                      <p className="mt-0.5 text-[0.95rem] font-semibold leading-snug">{m.title}</p>
                      <p className="mt-2.5 flex gap-2 text-sm font-medium"><span className={`rounded-full px-3 py-1 transition-colors duration-500 ${n > 3 ? 'bg-ok text-white' : 'bg-ink text-bg'}`}>{n > 3 ? 'נשלח' : m.yes}</span><span className="rounded-full border border-line px-3 py-1">{m.no}</span></p>
                    </div>
                  ) : (
                    <p className={`mb-2.5 max-w-[19rem] rounded-2xl px-3.5 py-2 text-[0.95rem] leading-snug ${m.who === 'me' ? 'rounded-bl-md bg-ink text-bg' : 'rounded-br-md bg-surface'}`}>{m.text}</p>
                  )}
                </div>
              </li>
            ))}
            {status && (
              <li className="msg self-start">
                <div><p className="mb-2.5 flex items-center gap-2 text-sm text-muted"><Bot hue="lime" mood="think" still className="w-6" /><span key={status} className="fade-in">{status}…</span></p></div>
              </li>
            )}
          </ol>
          <div className="m-3 mt-1 flex items-center gap-2 rounded-full border border-line py-1.5 pe-1.5 ps-4" aria-hidden="true">
            <span className={`min-w-0 flex-1 truncate text-[0.95rem] ${typed ? '' : 'text-muted'}`}>{typed || 'כתבו הודעה לסוכן'}{typed && <span className="caret" />}</span>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300 ${typed ? 'scale-110 bg-accent text-white' : 'bg-ink text-bg'}`}><PaperPlaneRight size={15} weight="fill" className="-scale-x-100" /></span>
          </div>
        </div>
      </div>
    </div>
  )
}

function WhyNow() {
  return (
    <Scene tone="orange">
      <div className="page py-14 lg:py-24">
        <Head split sub="ארגונים כבר מחפשים אנשים שיודעים לבנות סוכני AI ואוטומציות. מי שנכנס עכשיו מוביל את השינוי. מי שמחכה ירדוף אחריו.">
          בזמן שאתם עושים את זה ידנית, מישהו אחר כבר בנה סוכן שעושה את זה.
        </Head>
        <Reveal stagger className="mt-10 grid gap-4 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-[22px] border-2 border-dashed border-ink/15 p-5 pb-24 sm:p-7 sm:pb-24 lg:col-span-5">
            <p dir="ltr" className="text-right text-sm text-muted">Without AI</p>
            <h3 className="mt-1 text-2xl text-ink/70">היום שלכם בלי סוכנים</h3>
            <ol className="relative mt-7 space-y-5 before:absolute before:bottom-2 before:right-[5px] before:top-2 before:w-px before:bg-ink/15">
              {MANUAL_DAY.map(([time, text], i) => {
                const last = i === MANUAL_DAY.length - 1
                return (
                  <li key={time} className={`relative flex items-baseline gap-4 pr-7 ${last ? 'font-semibold text-bad' : 'text-muted'}`}>
                    <i className={`absolute right-0 top-2 h-[11px] w-[11px] rounded-full border-2 ${last ? 'border-bad bg-bad' : 'border-ink/25 bg-surface'}`} aria-hidden="true" />
                    <span dir="ltr" className="w-12 shrink-0 text-sm tabular-nums">{time}</span>
                    <span className="text-lg">{text}</span>
                  </li>
                )
              })}
            </ol>
            <Bot hue="gray" mood="sleepy" still className="absolute -bottom-8 left-6 w-24 sm:w-28" />
          </div>
          <div className="glass p-4 sm:p-6 lg:col-span-7">
            <p dir="ltr" className="text-right text-sm text-[rgb(var(--ct))]">With AI Agents</p>
            <h3 className="mt-1 text-2xl">היום שלכם, כשהידע אצלכם</h3>
            <div className="mt-4"><AgentChat /></div>
            <p className="mt-4 text-lg">הלידים כבר מסווגים, הדוח כבר במייל, הלקוחות קיבלו מענה. <span className="font-semibold">ואתם? מתחילים מהקפה.</span></p>
          </div>
        </Reveal>
        <p className="mt-3 text-sm text-muted">הדגמה להמחשה.</p>
        <Reveal className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
          <a href="#contact" className="btn btn-accent w-full sm:w-auto">אני רוצה שהיום שלי ייראה ככה<Arrow /></a>
          <p className="text-muted">משאירים פרטים, ויועץ לימודים חוזר אליכם.</p>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Give the agent a task, then what you learn to build.
   Each capability card carries one of the film's agents. */
const CAP_ART = [['a-support', 'violet'], ['a-leads', 'orange'], ['a-data', 'lime'], ['a-mail', 'pink']]
function About() {
  return (
    <Scene tone="cyan" id="about" peek={[['pink', 'left-6 lg:left-24']]}>
      <div className="page py-14 lg:py-24">
        <Head split sub="משהו קורה, הסוכן מחליט מה לעשות, והכלים מבצעים. בקורס לוקחים בעיה אמיתית מעסק ובונים סוכן שפותר אותה.">
          תנו משימה לסוכן. <span className="grad">ככה זה מרגיש כשהידע אצלכם.</span>
        </Head>
        <Reveal className="mt-10"><TaskStudio /></Reveal>
        <Reveal as="ul" stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((c, i) => (
            <li key={c.title} className="glass lift group overflow-hidden" style={tone(CAP_ART[i][1])}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={IMG(CAP_ART[i][0])} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
              </div>
              <div className="px-5 pb-6 pt-4">
                <p dir="ltr" className="text-right font-mono text-[0.8rem] text-[rgb(var(--ct))]">{c.en}</p>
                <h3 className="mt-1 text-xl leading-snug">{c.title}</h3>
                <p className="mt-2 text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- The course in numbers: the five agents from the film, one number each */
const STAT_TONE = ['pink', 'cyan', 'lime', 'orange', 'violet']
function Numbers() {
  return (
    <Scene tone="violet" aria-label="הקורס במספרים">
      <div className="relative h-56 overflow-hidden sm:h-80 lg:h-[28rem]" aria-hidden="true">
        <div className="band absolute inset-0"><Clip name="f-team" position="50% 78%" /></div>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent" />
      </div>
      <Reveal as="dl" stagger className="page relative -mt-14 grid grid-cols-2 gap-3 pb-12 lg:-mt-24 lg:grid-cols-5 lg:gap-4 lg:pb-16">
        {STATS.map(([n, label, pre], i) => (
          <div key={label} className={`glass lift flex flex-col-reverse items-center justify-center px-3 py-6 text-center sm:px-5 ${i === STATS.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`} style={tone(STAT_TONE[i])}>
            <dt className="mt-2.5 max-w-[16rem] text-balance leading-snug text-muted">{label}</dt>
            <dd className="flex items-baseline justify-center gap-1.5 font-display text-[2.9rem] font-bold leading-none lg:text-[3.6rem]">{pre && <span className="text-[1.4rem] font-semibold text-ink/70 lg:text-[1.7rem]">{pre}</span>}<span dir="ltr" className="grad"><Count value={n} /></span></dd>
          </div>
        ))}
      </Reveal>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Projects: one agent, one clip, per project. Swipe on a phone, grid on a desktop. */
function Projects() {
  return (
    <Scene tone="violet" id="projects" className="py-14 lg:py-24" peek={[['lime', 'left-6 lg:left-24']]}>
      <div className="page">
        <Head split sub="לאורך הקורס בונים מערכות שעובדות באמת, מאפס, ויוצאים עם תיק עבודות.">פרויקטים אמיתיים. סוכנים שעובדים.</Head>
      </div>
      <Reveal as="ol" stagger className="no-bar mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-2 sm:px-8 lg:mx-auto lg:grid lg:max-w-page lg:grid-cols-4 lg:overflow-visible">
        {PROJECTS.map(([title, text, en], i) => (
          <li key={title} className="glass lift group w-[72%] shrink-0 snap-center overflow-hidden sm:w-[42%] lg:w-auto">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#1B1530]">
              <Clip name={`p${i + 1}`} alt={`סוכן בעבודה: ${title}`} />
              <span dir="ltr" className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-xs text-white backdrop-blur" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="px-4 pb-5 pt-4">
              <p dir="ltr" className="text-right font-mono text-[0.8rem] text-[rgb(var(--ct))]">{en}</p>
              <h3 className="mt-1 text-lg leading-snug">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </div>
          </li>
        ))}
      </Reveal>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Syllabus: three stages as tabs, modules on a wire */
function Syllabus() {
  const [tab, setTab] = useState(0)
  const phase = PHASES[tab]
  const offset = PHASES.slice(0, tab).reduce((n, p) => n + p.modules.length, 0)
  const onKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const next = (tab + (e.key === 'ArrowLeft' ? 1 : -1) + PHASES.length) % PHASES.length // RTL: left is forward
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }
  return (
    <Scene tone="lime" id="syllabus" peek={[['orange', 'right-6 lg:right-24']]}>
      <div className="page grid gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
        <div className="lg:col-span-4">
          <Head sub="12 מודולים בשלושה שלבים: לימוד עיוני, תרגול מעשי ופרויקט גמר. כדי לקבל את התעודות צריך 80% נוכחות, להגיש מטלות ולעבור את המבחנים.">תוכנית <span className="grad">הלימודים</span></Head>
          <div role="tablist" aria-label="שלבי הסילבוס" aria-orientation="vertical" onKeyDown={onKey} className="mt-8 flex flex-wrap gap-2 lg:flex-col">
            {PHASES.map((p, i) => (
              <button key={p.tab} id={`tab-${i}`} role="tab" type="button" aria-selected={tab === i} aria-controls="syllabus-panel" tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}
                className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-3 text-start font-display text-lg font-semibold transition-all duration-300 ${tab === i ? 'bg-ink text-bg shadow-[0_14px_30px_-16px_rgb(23_20_31/0.7)]' : 'bg-card text-ink hover:bg-card/60'}`}>
                {p.tab}<span dir="ltr" className="font-mono text-sm font-normal opacity-70">{p.en}</span>
              </button>
            ))}
          </div>
          <a href="#contact" className="btn btn-accent mt-7 w-full sm:w-auto">לפרטים מלאים על התוכנית<Arrow /></a>
        </div>
        <Reveal as="ol" stagger id="syllabus-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="relative grid gap-3 before:absolute before:bottom-8 before:right-[2.7rem] before:top-8 before:w-0.5 before:bg-[rgb(var(--c)/0.6)] sm:before:right-[3.2rem] lg:col-span-8">
          {phase.modules.map(([title, text, en], i) => (
            <li key={title} className="glass lift relative grid grid-cols-[3rem_1fr] gap-x-4 p-5 sm:grid-cols-[3.5rem_1fr] sm:p-6">
              <span dir="ltr" className="grid h-12 w-12 place-items-center rounded-full bg-[rgb(var(--c))] font-display text-xl font-bold text-ink sm:h-14 sm:w-14 sm:text-2xl" aria-hidden="true">{String(offset + i + 1).padStart(2, '0')}</span>
              <div>
                <p dir="ltr" className="mb-1 text-right font-mono text-[0.8rem] text-muted">{en}</p>
                <h3 className="text-lg leading-snug sm:text-xl">{title}</h3>
                <p className="mt-1.5 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Who it is for, and admission terms */
function Audience() {
  const Items = ({ items, last }) => (
    <ul className="mt-6 space-y-3.5">
      {items.map((t) => <li key={t} className="flex gap-3 text-lg"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgb(var(--c)/0.2)] text-[rgb(var(--ct))]"><Check size={14} weight="bold" aria-hidden="true" /></span>{t}</li>)}
      {last && <li className="flex gap-3 text-lg font-semibold"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgb(var(--c))] text-white"><Lightning size={14} weight="fill" aria-hidden="true" /></span>{last}</li>}
    </ul>
  )
  return (
    <Scene tone="pink" peek={[['cyan', 'left-1/2 -translate-x-1/2']]}>
      <div className="page py-14 lg:py-24">
        <Reveal stagger className="grid gap-4 md:grid-cols-2">
          <div className="glass lift p-6 sm:p-8">
            <h2 className="h2">למי הקורס <span className="grad">מתאים</span></h2>
            <p className="mt-4 text-muted">למי שרוצה לדעת לבנות בעצמו אפליקציות, אוטומציות וסוכני AI לעסק. למשל:</p>
            <Items items={AUDIENCE} last="וכל מי שלא רוצה להישאר מאחור" />
            <a href="#quiz" className="btn btn-accent mt-7 w-full sm:w-auto">בדקו אם הקורס מתאים לכם<Arrow /></a>
          </div>
          <div className="glass lift p-6 sm:p-8" style={tone('orange')}>
            <h2 className="h2">תנאי <span className="grad">קבלה</span></h2>
            <Items items={ADMISSION} />
          </div>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- After the course, with the team clip */
function Roles() {
  return (
    <Scene tone="violet" peek={[['orange', 'right-6 lg:right-24']]}>
      <div className="page grid gap-9 py-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:py-24">
        <Reveal className="wipe order-last lg:order-none lg:col-span-6">
          <div className="media aspect-[4/3]">
            <Clip name="m-team" position="50% 60%" alt="חמישה סוכנים קטנים וצבעוניים עומדים על במה, לכל אחד אביזר אחר: אוזניות, זכוכית מגדלת, גרף, לוח שנה ומעטפה" />
          </div>
        </Reveal>
        <div className="lg:col-span-6">
          <Head sub="לתפקיד בארגון בינוני או גדול, או לעבודה עצמאית: להטמיע AI ואוטומציה אצל לקוחות.">לאן ממשיכים <span className="grad">אחרי הקורס</span></Head>
          <Reveal as="ul" stagger className="mt-7 flex flex-wrap gap-2.5">
            {ROLES.map(([he, en], i) => (
              <li key={he} className="lift flex items-baseline gap-2 rounded-full bg-card px-4 py-2 shadow-[0_6px_16px_-10px_rgb(23_20_31/0.35)]" style={tone(STAT_TONE[i % STAT_TONE.length])}>
                <i className="h-2.5 w-2.5 shrink-0 self-center rounded-full bg-[rgb(var(--c))]" aria-hidden="true" />
                <span className="font-display font-semibold">{he}</span><span dir="ltr" className="font-mono text-xs text-muted">{en}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Funding */
function Funding() {
  const tones = ['cyan', 'lime']
  return (
    <Scene tone="lime" id="funding" peek={[['pink', 'left-6 lg:left-24'], ['violet', 'left-28 !w-12 lg:left-64 lg:!w-20']]}>
      <div className="page py-14 lg:py-24">
        <Head split sub="בשיחת הייעוץ בודקים יחד איזה מסלול מתאים לכם.">מסלולי <span className="grad">מימון</span></Head>
        <Reveal stagger className="mt-9 grid gap-4 md:grid-cols-2">
          {TRACKS.map((t, i) => (
            <div key={t.id} className="glass lift relative overflow-hidden p-6 sm:p-8" style={tone(tones[i % tones.length])}>
              <p className="font-medium text-muted">{t.name}</p>
              <p className="mt-2 font-display text-6xl font-bold leading-tight sm:text-7xl"><span className="grad">{t.value}</span></p>
              <p className="mt-3 text-lg">{t.text}</p>
            </div>
          ))}
        </Reveal>
        <Reveal className="glass mt-4 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h3 className="text-2xl">לא בטוחים לאיזה מסלול אתם זכאים?</h3>
            <p className="mt-1 text-lg text-muted">משאירים פרטים, ובשיחת הייעוץ בודקים את זה יחד.</p>
          </div>
          <a href="#quiz" className="btn btn-accent w-full shrink-0 sm:w-auto">בדקו התאמה ומימון<Arrow /></a>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- FAQ */
function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <Scene tone="cyan" id="faq" peek={[['lime', 'right-6 lg:right-24']]}>
      <div className="page grid gap-8 py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
        <Head className="lg:col-span-4">שאלות <span className="grad">נפוצות</span></Head>
        <Reveal as="ul" stagger className="space-y-3 lg:col-span-8">
          {FAQS.map(([q, a], i) => (
            <li key={q} className="glass px-5">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-4 text-start font-display text-lg font-semibold sm:text-xl">
                <span>{q}</span>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgb(var(--c)/0.18)] text-[rgb(var(--ct))] transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`}><CaretDown size={16} weight="bold" aria-hidden="true" /></span>
              </button>
              {open === i && <p className="fade-in pb-5 text-lg text-muted">{a}</p>}
            </li>
          ))}
          <li className="flex flex-col items-start gap-3 px-1 pt-3 sm:flex-row sm:items-center sm:gap-5">
            <p className="text-lg font-semibold">יש לכם שאלה אחרת?</p>
            <a href="#contact" className="btn btn-accent w-full sm:w-auto">דברו עם יועץ לימודים<Arrow /></a>
            <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 text-lg font-semibold"><Phone size={18} weight="fill" className="text-accent" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
          </li>
        </Reveal>
      </div>
    </Scene>
  )
}

const NEXT_STEPS = ['משאירים פרטים', 'יועץ לימודים חוזר אליכם', 'בודקים יחד התאמה ומסלול מימון']
/* ---------------------------------------------------------------- What you get: everything in the course, as one stack */
const VALUE = [
  { Icon: Certificate, title: 'תעודת הסמכה ממשלתית', text: 'פיתוח פתרונות דיגיטליים לפרויקטים עסקיים, No-Code & AI.' },
  { Icon: Certificate, title: 'תעודת בוגר Agents and Automation', text: 'מטעם היחידה ללימודי חוץ ומפעל הסייבר של אלתא מערכות.', logo: 'elta' },
  { Icon: Briefcase, title: 'תיק עבודות של מערכות שעובדות', text: 'פרויקטים מעשיים ופרויקט גמר שאפשר להציג בראיון עבודה או ללקוח.' },
  { Icon: UsersThree, title: 'חממת התעסוקה של היחידה', text: '80%+ השמה בחממת התעסוקה שמובילה היחידה.' },
  { Icon: Wrench, title: 'הכלים שהשוק עובד איתם', text: 'ChatGPT, Claude, Gemini, Make ו-n8n, בעבודה על משימות אמיתיות.' },
  { Icon: Laptop, title: 'לומדים אונליין, מכל מקום', text: 'לימודים בפיקוח, מכל מקום בארץ.' },
  { Icon: ChatsCircle, title: 'שיחת ייעוץ והכוונה', text: 'לפני שמתחילים בודקים יחד התאמה ומסלול מימון.' },
]
function Value() {
  return (
    <Scene tone="gold" id="value" peek={[['violet', 'left-6 lg:left-24']]}>
      <div className="page grid gap-10 py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
        <div className="lg:col-span-5">
          <Head sub="לא רק שיעורים. כל מה שצריך כדי לצאת מהקורס עם מקצוע ביד.">מה מקבלים בקורס</Head>
          <Reveal className="wipe mt-8 hidden lg:block">
            <div className="media aspect-[4/3]">
              <img src={IMG('m-grad')} alt="הסוכן עם כובע סיום, לצידו תעודה מגולגלת עם חותמת זהב" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-7">
          <Reveal as="ul" stagger className="glass divide-y divide-line overflow-hidden">
            {VALUE.map((v) => (
              <li key={v.title} className="flex items-center gap-4 p-4 sm:p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[rgb(var(--c)/0.18)] text-[rgb(var(--ct))]"><v.Icon size={26} weight="duotone" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg leading-snug sm:text-xl">{v.title}</h3>
                  <p className="mt-0.5 text-muted">{v.text}</p>
                </div>
                {v.logo && <img src={LOGO(v.logo)} alt="אלתא מערכות" loading="lazy" className="hidden h-10 w-auto shrink-0 sm:block" />}
                <CheckCircle size={24} weight="fill" className="shrink-0 text-ok" aria-hidden="true" />
              </li>
            ))}
          </Reveal>
          <Reveal className="mt-4 flex flex-col items-start gap-4 rounded-[22px] bg-ink p-5 text-bg sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="text-xl font-semibold leading-snug">וכל זה, לזכאים, עם מימון של עד 90%.</p>
            <a href="#quiz" className="btn btn-accent w-full shrink-0 sm:w-auto">בדקו התאמה ומימון<Arrow /></a>
          </Reveal>
        </div>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Fit and funding check: three taps, then a short form.
   The answers travel with the lead, so the advisor calls already knowing the person. Nothing here decides eligibility. */
const QUIZ = [
  { key: 'role', q: 'מה אתם עושים היום?', options: ['שיווק או מכירות', 'פרילנס או ייעוץ', 'יש לי עסק', 'מחפשים עבודה', 'משהו אחר'] },
  { key: 'goal', q: 'מה אתם רוצים שיקרה?', options: ['מקצוע חדש בתחום', 'להתקדם בתפקיד שלי', 'להכניס AI לעסק שלי', 'עוד לא בטוחים'] },
  { key: 'track', q: 'איזה מסלול מימון לבדוק?', options: ['פיקדון חיילים משוחררים', 'תוכנית השוברים', 'מילואימניקים', 'לא יודעים, תבדקו לי'] },
]
const FIT = {
  'שיווק או מכירות': 'אנשי שיווק ומכירות הם בדיוק הקהל שהקורס נבנה בשבילו.',
  'פרילנס או ייעוץ': 'פרילנסרים ויועצים שרוצים להטמיע AI אצל לקוחות הם בדיוק הקהל שהקורס נבנה בשבילו.',
  'יש לי עסק': 'בעלי עסקים הם בדיוק הקהל שהקורס נבנה בשבילו.',
}
function Quiz({ quizRef }) {
  const [a, setA] = useState({})
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const pick = (key, v) => { setA((x) => ({ ...x, [key]: v })); setStep((s) => s + 1) }
  const done = step >= QUIZ.length
  const track = a.track && a.track.startsWith('לא יודעים') ? '' : a.track
  return (
    <Scene tone="violet" id="quiz" ref={quizRef} className="dark !bg-[#17141F] text-white" aria-label="בדיקת התאמה ומימון">
      <div className="page grid gap-8 py-12 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-20">
        <Reveal>
          <h2 className="h2">הקורס מתאים לכם? בדקו ב־30 שניות</h2>
          <p className="mt-4 max-w-md text-lg text-white/80">שלוש שאלות קצרות. יועץ לימודים יחזור אליכם עם תשובה מסודרת על התאמה ומימון.</p>
          <ol className="mt-7 flex gap-2" aria-hidden="true">
            {[...QUIZ, { key: 'form' }].map((s, i) => <li key={s.key} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-[#C9BCFF]' : 'bg-white/15'}`} />)}
          </ol>
        </Reveal>
        <Reveal className="relative mt-12 lg:mt-14">
          <div className="absolute inset-x-6 -top-[4.4rem] flex items-end justify-between sm:inset-x-10">
            <Bot hue="violet" mood={sent || done ? 'happy' : ''} className="w-24" />
            <Bot hue="cyan" mood={sent ? 'happy' : step === 1 ? 'think' : ''} className="w-20" />
            <Bot hue="orange" mood={sent || done ? 'happy' : ''} className="w-24" />
          </div>
          <div className="light relative min-h-[22rem] rounded-[22px] bg-card p-5 sm:p-8">
            {!done ? (
              <div key={step} className="fade-in">
                <p className="text-sm text-muted">שאלה {step + 1} מתוך {QUIZ.length}</p>
                <h3 className="mt-1 text-2xl">{QUIZ[step].q}</h3>
                <div className="mt-5 grid gap-2.5">
                  {QUIZ[step].options.map((o) => (
                    <button key={o} type="button" onClick={() => pick(QUIZ[step].key, o)}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3.5 text-start text-lg font-medium transition-all duration-200 hover:border-accent hover:bg-accent/5 active:scale-[0.98]">
                      {o}<ArrowLeft size={18} className="shrink-0 text-muted" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="mt-4 text-sm text-muted underline-offset-4 hover:underline">חזרה לשאלה הקודמת</button>}
              </div>
            ) : (
              <div className="fade-in">
                {!sent && (
                  <div className="mb-5 rounded-2xl bg-surface p-4">
                    <p className="font-semibold">{FIT[a.role] || 'הקורס פתוח לכל מי שעומד בתנאי הקבלה: יכולת בסיסית בעבודת מחשב ואנגלית ברמה בסיסית.'}</p>
                    <p className="mt-1 text-muted">{track ? `השאירו פרטים, ויועץ לימודים יבדוק איתכם את ${track === 'מילואימניקים' ? 'המימון למילואימניקים' : track}.` : 'השאירו פרטים, ויועץ לימודים יבדוק איתכם איזה מסלול מימון מתאים לכם.'}</p>
                  </div>
                )}
                <LeadForm place="quiz" initialTrack={track} extra={{ role: a.role || '', goal: a.goal || '' }} onSent={() => setSent(true)} />
                {!sent && <button type="button" onClick={() => setStep(QUIZ.length - 1)} className="mt-3 text-sm text-muted underline-offset-4 hover:underline">חזרה לשאלה הקודמת</button>}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Closing form: the film's last shot, and three bots that watch you type */
function Contact({ contactRef }) {
  const [sent, setSent] = useState(false)
  return (
    <Scene tone="violet" id="contact" ref={contactRef} className="dark !bg-accent text-white">
      <div className="page grid gap-8 py-12 lg:grid-cols-2 lg:gap-14 lg:py-20">
        <Reveal className="flex flex-col">
          <h2 className="h2">למדו לבנות AI, לפני שהשוק יתקדם בלעדיכם</h2>
          <p className="mt-4 max-w-md text-lg text-white/85">השאירו פרטים לשיחת ייעוץ והכוונה. נבדוק יחד התאמה ומסלול מימון.</p>
          <a href={`tel:${PHONE}`} className="mt-6 inline-flex items-center gap-3 self-start font-display text-4xl font-bold"><Phone size={28} weight="fill" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
          <ol className="mt-7 space-y-3">
            {NEXT_STEPS.map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-lg"><span dir="ltr" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 font-semibold">{i + 1}</span>{t}</li>
            ))}
          </ol>
          <div className="media mt-8 aspect-video lg:mt-auto">
            <Clip name="f-done" position="50% 40%" alt="אדם יושב עם כוס קפה ליד המחשב, וחמשת הסוכנים עומדים על השולחן לידו" />
            <span dir="ltr" className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#1FBF6A] px-3 py-1 font-mono text-xs font-medium text-white" aria-hidden="true"><CheckCircle size={14} weight="fill" />Task complete</span>
          </div>
        </Reveal>
        <Reveal className="relative mt-14 lg:mt-16">
          <div className="absolute inset-x-6 -top-[4.4rem] flex items-end justify-between sm:inset-x-10">
            <Bot hue="lime" mood={sent ? 'happy' : ''} className="w-24" />
            <Bot hue="orange" mood={sent ? 'happy' : ''} className="w-20" />
            <Bot hue="pink" mood={sent ? 'happy' : ''} className="w-24" />
          </div>
          <div className="light relative rounded-[22px] bg-card p-5 shadow-[0_30px_60px_-30px_rgb(20_10_60/0.7)] sm:p-8"><LeadForm place="contact" full onSent={() => setSent(true)} /></div>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- The thread: one line that runs through every section.
   It draws itself as the page scrolls, lights a node at each section, and an agent rides its tip.
   Desktop: down the side of the page. Phone: along the bottom edge of the top bar. */
function Thread({ children }) {
  const box = useRef(null)
  const fill = useRef(null)
  const rider = useRef(null)
  const bar = useRef(null)
  const [nodes, setNodes] = useState([])
  const [reached, setReached] = useState(-1)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = box.current
    let ys = []
    let scenes = []
    const measure = () => {
      scenes = [...el.querySelectorAll(':scope > .scene')]
      const list = scenes.map((s) => ({ y: s.offsetTop + 64, c: getComputedStyle(s).getPropertyValue('--c') }))
      ys = list.map((n) => n.y)
      setNodes(list)
      update()
    }
    const update = () => {
      const r = el.getBoundingClientRect()
      const y = Math.max(0, Math.min(r.height, window.innerHeight * 0.45 - r.top))
      const p = r.height ? y / r.height : 0
      if (fill.current) fill.current.style.transform = `scaleY(${p})`
      if (rider.current) rider.current.style.transform = `translate(50%, ${y}px)`
      if (bar.current) bar.current.style.setProperty('--p', p.toFixed(4))
      if (!reduceMotion) scenes.forEach((s) => { // 0 → 1 while the panel rises into the viewport
        const top = r.top + s.offsetTop
        s.style.setProperty('--in', Math.max(0, Math.min(1, (window.innerHeight - top) / (window.innerHeight * 0.6))).toFixed(3))
      })
      setReached(ys.filter((v) => v <= y).length - 1)
      setOn(y > 0 && y < r.height)
    }
    let raf = 0
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update() }) }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { ro.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])
  return (
    <div ref={box} className="relative">
      {children}
      <div className="thread pointer-events-none absolute inset-y-0 z-10 hidden w-0.5 lg:block" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-ink/10" />
        <span ref={fill} className="absolute inset-0 origin-top rounded-full bg-ink" style={{ transform: 'scaleY(0)' }} />
        {nodes.map((n, i) => (
          <i key={i} className={`absolute right-1/2 h-3.5 w-3.5 translate-x-1/2 rounded-full border-2 border-ink transition-all duration-500 ${i <= reached ? 'scale-125' : 'bg-bg'}`} style={{ top: n.y, background: i <= reached ? `rgb(${n.c})` : undefined }} />
        ))}
        <div ref={rider} className={`absolute right-1/2 top-0 -mt-5 w-10 transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`} style={{ transform: 'translate(50%, 0)' }}><Bot hue="violet" /></div>
      </div>
      <div ref={bar} className={`thread-bar pointer-events-none fixed inset-x-0 top-16 z-40 h-[3px] transition-opacity duration-300 lg:hidden ${on ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
        <span className="absolute inset-0 origin-right bg-accent" style={{ transform: 'scaleX(var(--p, 0))' }} />
        <div className="absolute -top-1 right-0 w-7" style={{ transform: 'translateX(calc(var(--p, 0) * (1.75rem - 100vw)))' }}><Bot hue="violet" still /></div>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <footer>
      <div className="page flex flex-wrap items-center justify-between gap-4 pb-28 pt-6 text-[0.94rem] text-muted md:pb-8">
        <span>© היחידה ללימודי חוץ, בשיתוף מפעל הסייבר של אלתא מערכות</span>
        <span className="flex gap-6">
          <a className="transition-colors hover:text-ink" href={PRIVACY_URL} target="_blank" rel="noopener">מדיניות פרטיות</a>
          <a className="transition-colors hover:text-ink" href={TERMS_URL} target="_blank" rel="noopener">תקנון</a>
        </span>
      </div>
    </footer>
  )
}

/* Mobile action bar: appears once the hero is gone and steps aside at the closing form. */
function StickyBar({ heroRef, contactRef, offerRef }) {
  const heroOn = useOnScreen(heroRef)
  const contactOn = useOnScreen(contactRef, { threshold: 0.15 })
  const offerOn = useOnScreen(offerRef, { threshold: 0.3 }) // a form is already in front of the visitor
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true) }, [])
  const show = ready && !heroOn && !contactOn && !offerOn
  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 flex gap-2 bg-[#fff]/95 p-3 shadow-[0_-1px_0_rgb(var(--line))] backdrop-blur transition-transform duration-500 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}>
      <a href={`tel:${PHONE}`} className="btn flex-[0.7] ring-1 ring-inset ring-line"><Phone size={18} weight="bold" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
      <a href="#contact" className="btn btn-accent flex-1">{CTA}</a>
    </div>
  )
}

export default function App() {
  const heroRef = useRef(null)
  const contactRef = useRef(null)
  const offerRef = useRef(null)
  const [motion, setMotion] = useState(!reduceMotion)
  return (
    <Motion.Provider value={{ motion, setMotion }}>
      <a href="#about" className="fixed start-4 top-[-80px] z-50 rounded-full bg-accent px-4 py-2 text-white transition-[top] focus:top-4">דילוג לתוכן</a>
      <Nav />
      <main className={motion ? '' : 'halt'}>
        <div className="hero-pin"><Hero heroRef={heroRef} /></div>
        <div className="sheet">
        <Stack />
        <Thread>
        <WhyNow />
        <Value />
        <Quiz quizRef={offerRef} />
        <About />
        <Numbers />
        <Projects />
        <Syllabus />
        <Audience />
        <Roles />
        <Funding />
        <Faq />
        <Contact contactRef={contactRef} />
        </Thread>
        </div>
      </main>
      <Footer />
      <StickyBar heroRef={heroRef} contactRef={contactRef} offerRef={offerRef} />
    </Motion.Provider>
  )
}
