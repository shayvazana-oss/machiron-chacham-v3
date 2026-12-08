import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Phone, Pause, Play, List, X, CheckCircle, Check, Certificate, CaretDown,
  OpenAiLogo, Lightning, Megaphone, Clock, Globe, PaperPlaneRight, Sparkle, Briefcase, UsersThree, Wrench, Laptop, ChatsCircle,
} from '@phosphor-icons/react'
import { isLive, track } from './track.js'
import {
  IMG, VID, LOGO, PHONE, PRIVACY_URL, TERMS_URL, NAV_LINKS, STATS, AUDIENCE, ADMISSION, CAPABILITIES,
  PROJECTS, PHASES, ROLES, CERTS, FORM_TRACKS, FAQS,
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
   A still first; the video exists only while the clip is on screen, so a long page never holds more than a few at once.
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
  const play = motion && visible
  useEffect(() => {
    const v = vid.current
    if (!v) return
    want(v, true)
    return () => { wanted.delete(v); v.pause(); v.removeAttribute('src'); v.load() } // a phone keeps only a few decoders: hand this one back
  }, [play])
  const fit = 'absolute inset-0 h-full w-full object-cover'
  return (
    <div ref={box} className="absolute inset-0">
      <img src={IMG(name)} alt={alt} loading="lazy" decoding="async" className={fit} style={{ objectPosition: position }} />
      {play && <video ref={vid} src={VID(name)} muted loop playsInline preload="auto" aria-hidden="true" className={fit} style={{ objectPosition: position }} />}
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
/* The five agents of the film. Each keeps one colour and one job on the whole page. */
const AGENT_NAMES = { violet: 'סוכן שירות', orange: 'סוכן לידים', lime: 'סוכן נתונים', cyan: 'סוכן יומן', pink: 'סוכן שיווק' }
const AGENTS = [
  { id: 'support', hue: 'violet', he: 'עונה ללקוחות' },
  { id: 'leads', hue: 'orange', he: 'מסנן לידים' },
  { id: 'data', hue: 'lime', he: 'מנתח נתונים' },
  { id: 'schedule', hue: 'cyan', he: 'קובע פגישות' },
  { id: 'mail', hue: 'pink', he: 'שולח מיילים' },
]
const FILMS = {
  wide: {
    name: 'hero-wide', len: 15.04,
    chapters: [
      { t: 0, tag: 'בנייה', he: 'בונים מערכת סוכנים אחת' },
      { t: 4.08, tag: 'הפעלה', he: 'מפעילים חמישה סוכנים', deploy: true },
      { t: 7.65, tag: 'שירות · לידים', he: 'אחד עונה ללקוחות, אחד מסנן לידים', work: ['support', 'leads'] },
      { t: 10.54, tag: 'נתונים · יומן · שיווק', he: 'אחרים מנתחים נתונים, קובעים פגישות ושולחים מיילים', work: ['data', 'schedule', 'mail'] },
      { t: 12.7, tag: 'הושלם', he: 'הכול רץ לבד. אתם מתפנים לעיקר', done: true },
    ],
  },
  tall: {
    name: 'hero-tall', len: 10.04,
    chapters: [
      { t: 0, tag: 'בנייה', he: 'בונים מערכת סוכנים אחת' },
      { t: 2.875, tag: 'הפעלה', he: 'מפעילים חמישה סוכנים', deploy: true },
      { t: 4.375, tag: 'סוכן שירות', he: 'עונה ללקוחות בוואטסאפ', work: ['support'] },
      { t: 5.8, tag: 'סוכן לידים', he: 'מסנן את הלידים החמים', work: ['leads'] },
      { t: 6.6, tag: 'סוכן נתונים', he: 'מנתח את הנתונים', work: ['data'] },
      { t: 7.2, tag: 'סוכן יומן', he: 'קובע פגישות ביומן', work: ['schedule'] },
      { t: 7.95, tag: 'סוכן שיווק', he: 'שולח את המיילים', work: ['mail'] },
      { t: 8.75, tag: 'הושלם', he: 'הכול רץ לבד. אתם מתפנים לעיקר', done: true },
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
const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
let botLast = 0
function botTick(now) {
  if (touch && now - botLast < 66) { botLoop = bots.size ? requestAnimationFrame(botTick) : 0; return }
  botLast = now
  let tx = pointer.x, ty = pointer.y, has = now - pointer.t < 5000
  const a = document.activeElement
  if (a && a.matches && a.matches('input, textarea') && now - pointer.t > 900) { // typing: watch the field
    const r = a.getBoundingClientRect()
    tx = r.left + r.width / 2; ty = r.top + r.height / 2; has = true
  }
  bots.forEach((f) => f(null))
  bots.forEach((f) => f(now, tx, ty, has))
  botLoop = bots.size ? requestAnimationFrame(botTick) : 0
}
if (typeof window !== 'undefined') {
  const seen = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now() }
  window.addEventListener('pointermove', seen, { passive: true })
  window.addEventListener('pointerdown', seen, { passive: true })
}
function Bot({ hue = 'violet', mood = '', still = false, gear = '', className = '' }) {
  const { motion } = useContext(Motion)
  const ref = useRef(null)
  const visible = useOnScreen(ref, { rootMargin: '80px' })
  const [seed] = useState(() => Math.random() * 20)
  useEffect(() => {
    const el = ref.current
    if (!el || !visible || !motion || reduceMotion || still) return
    const cur = { x: 0, y: 0 }
    let r
    const f = (now, px, py, has) => {
      if (now === null) { r = el.getBoundingClientRect(); return } // first pass: measure only
      let dx, dy
      if (has) { dx = px - (r.left + r.width / 2); dy = py - (r.top + r.height / 2) }
      else { const k = now / 1000 + seed; dx = Math.sin(k * 0.8) * 260; dy = Math.cos(k * 0.55) * 150 } // nobody around: look about
      const dist = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, dist / 240)
      const k2 = touch ? 0.45 : 0.16
      cur.x += ((dx / dist) * reach - cur.x) * k2
      cur.y += ((dy / dist) * reach - cur.y) * k2
      el.style.setProperty('--ex', cur.x.toFixed(3))
      el.style.setProperty('--ey', cur.y.toFixed(3))
    }
    bots.add(f)
    if (!botLoop) botLoop = requestAnimationFrame(botTick)
    return () => { bots.delete(f) }
  }, [visible, motion, still])
  useEffect(() => { // blink now and then, only while on screen
    const el = ref.current
    if (!el || !visible || !motion || reduceMotion) return
    let next, open
    const blink = () => {
      el.classList.add('bot-blink')
      open = setTimeout(() => el.classList.remove('bot-blink'), 130)
      next = setTimeout(blink, 2800 + Math.random() * 3600)
    }
    next = setTimeout(blink, 600 + seed * 180)
    return () => { clearTimeout(next); clearTimeout(open); el.classList.remove('bot-blink') }
  }, [visible, motion])
  const c = BOT[hue]
  return (
    <span className={`bot-wrap ${className}`} aria-hidden="true">
      <svg ref={ref} viewBox="0 0 100 100" overflow="visible" className={`bot ${mood ? `bot-${mood}` : ''} ${visible ? '' : 'halt'}`} >
        <g className="bot-body">
          <circle cx="27" cy="19" r="8" fill={c} /><circle cx="73" cy="19" r="8" fill={c} />
          {gear === 'voucher' && (
            /* a voucher ticket held up in the right hand */
            <g className="bot-ticket"><g transform="translate(4 -28) rotate(-10 95 37)">
              <path d="M78 22 h30 a4 4 0 0 1 4 4 v6 a5 5 0 0 0 0 10 v6 a4 4 0 0 1 -4 4 h-30 a4 4 0 0 1 -4 -4 v-6 a5 5 0 0 0 0 -10 v-6 a4 4 0 0 1 4 -4z" fill="#fff" />
              <path d="M85 25 v30" stroke="#1E2945" strokeWidth="1.6" strokeDasharray="3 3" opacity=".45" />
              <text x="98.5" y="44" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1E2945" fontFamily="Heebo, sans-serif">%</text>
            </g></g>
          )}
          {gear !== 'beret' && <ellipse cx="9" cy="60" rx="7" ry="10" fill={c} />}
          {gear === 'voucher'
            ? <ellipse cx="93" cy="32" rx="7" ry="13" fill={c} transform="rotate(20 93 32)" />
            : <ellipse cx="91" cy="60" rx="7" ry="10" fill={c} />}
          <rect x="10" y="14" width="80" height="80" rx="28" fill={c} />
          <g className="bot-eyes">
            <g className="bot-open" fill="#17141F"><rect className="bot-eye" x="33" y="40" width="10" height="22" rx="5" /><rect className="bot-eye" x="57" y="40" width="10" height="22" rx="5" /></g>
            <g className="bot-smile" fill="none" stroke="#17141F" strokeWidth="6.5" strokeLinecap="round"><path d="M31 57 q7 -13 14 0" /><path d="M55 57 q7 -13 14 0" /></g>
          </g>
          {gear === 'beret' && (
            /* soldier's beret, tilted, with a gold badge */
            <g className="bot-beret">
              <path d="M13 30 C8 14 30 1 58 1 C86 1 104 12 102 28 C101 37 93 41 88 35 C86 31 84 28 80 27 L20 31 C16 32 14 31.5 13 30z" fill="#55622F" />
              <path d="M30 6 C46 1 70 2 86 10" fill="none" stroke="#6B7A3C" strokeWidth="3" strokeLinecap="round" opacity=".7" />
              <path d="M13 30 C30 27 60 25 82 26 L82 30.5 C60 29.5 30 31 13.5 34z" fill="#3A4420" />
              <circle cx="28" cy="20" r="5.6" fill="#E2B54A" stroke="#A97B1F" strokeWidth="1.4" />
              <path d="M28 16.4 l1 2.3 2.4.2 -1.8 1.6.6 2.4 -2.2-1.3 -2.2 1.3.6-2.4 -1.8-1.6 2.4-.2z" fill="#7A5512" />
            </g>
          )}
          {gear === 'beret' && <ellipse className="bot-salute" cx="9" cy="60" rx="7" ry="10" fill={c} stroke="#17141F" strokeOpacity=".18" strokeWidth="1.5" />}
        </g>
      </svg>
    </span>
  )
}

/* ---------------------------------------------------------------- Task studio: the visitor gives the agent a task.
   Pick a task or type one. The agent shows its steps, then the thing it made. Illustrative, runs in the page. */
const TASKS = [
  {
    id: 'landing', chip: 'תבנה לי דף נחיתה למבצע', hue: 'pink', agent: 'סוכן שיווק', model: { logo: 'claude', name: 'Claude' }, words: ['דף', 'אתר', 'נחיתה', 'עמוד'],
    steps: ['קורא את הבריף ומבין את הקהל', 'כותב כותרת, טקסט וקריאה לפעולה', 'בונה את הדף ומחבר טופס לידים', 'מעלה לאוויר ומחבר ל־CRM'],
  },
  {
    id: 'leads', chip: 'תנתח לי את הלידים של החודש', hue: 'orange', agent: 'סוכן לידים', model: { logo: 'googlegemini', name: 'Gemini' }, words: ['ליד', 'לידים', 'נתח', 'ניתוח'],
    steps: ['שולף את הלידים מה־CRM', 'מסווג כל ליד לפי חום והתאמה', 'מתעדף למי לחזור קודם', 'שולח לכם רשימה מסודרת'],
  },
  {
    id: 'campaign', chip: 'תרים לי קמפיין לרשתות', hue: 'pink', agent: 'סוכן שיווק', model: { Icon: OpenAiLogo, name: 'ChatGPT' }, words: ['קמפיין', 'מודעה', 'מודעות', 'פייסבוק', 'אינסטגרם', 'רשתות'],
    steps: ['מנסח שלוש גרסאות למודעה', 'מתאים תמונה לכל גרסה', 'מגדיר קהל ותקציב לבדיקה', 'מעלה ל־Meta ומדווח לכם'],
  },
  {
    id: 'support', chip: 'תענה ללקוחות בוואטסאפ', hue: 'violet', agent: 'סוכן שירות', model: { logo: 'claude', name: 'Claude' }, words: ['וואטסאפ', 'לקוח', 'לקוחות', 'שירות', 'הודעות'],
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
          <p className="mt-1 text-[0.8rem] text-muted">השאירו פרטים וקבלו הצעה אישית</p>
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
      <p className="ms-auto max-w-[85%] rounded-xl rounded-tl-sm bg-[#D9FDD3] px-3 py-2">היי! הקורס בנוי גם למי שמגיע משיווק, מכירות או עסק עצמאי. השאר/י שם, ויועץ לימודים יחזור אלייך</p>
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
  const start = (t, text, typed = false) => { track('task_demo', { task: t.id, typed }); setTask(t); setPrompt(text); setRunId((v) => v + 1) }
  const onSubmit = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const t = TASKS.find((x) => x.words.some((w) => text.includes(w))) || TASKS[1]
    start(t, text, true)
    setDraft('')
  }
  const halted = !reduceMotion && (!visible || !motion)
  // Every step is listed from the start: done, in progress, or waiting. The card never shows an empty gap.
  const [cur, setCur] = useState(reduceMotion ? 99 : 0) // index of the step in progress
  useEffect(() => { if (!reduceMotion) setCur(0) }, [runId])
  useEffect(() => {
    if (reduceMotion || halted || cur > task.steps.length) return
    const id = setTimeout(() => setCur((c) => c + 1), (cur === 0 ? 0.6 : STEP_GAP) * 1000)
    return () => clearTimeout(id)
  }, [cur, halted, runId])
  const done = cur > task.steps.length
  return (
    <div ref={box} className="grid gap-5 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <p className="font-display text-lg font-semibold sm:text-xl">בחרו משימה:</p>
        <div className="no-bar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-4 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {TASKS.map((t) => (
            <button key={t.id} type="button" onClick={() => start(t, t.chip)} aria-pressed={task.id === t.id && prompt === t.chip}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-start font-medium transition-colors sm:shrink sm:whitespace-normal ${task.id === t.id && prompt === t.chip ? 'border-accent bg-accent text-white' : 'border-line bg-card hover:border-accent'}`}>
              <Bot hue={t.hue} still className="w-6" />{t.chip}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="mt-3 flex sm:mt-5 items-center gap-2 rounded-2xl border-2 border-line bg-card p-1.5 ps-4 focus-within:border-accent">
          <label htmlFor="task-input" className="sr-only">או כתבו משימה משלכם</label>
          <input id="task-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="או כתבו משימה משלכם..." className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted" />
          <button type="submit" aria-label="שליחת המשימה לסוכן" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-white transition-transform active:scale-95"><PaperPlaneRight size={20} weight="fill" className="-scale-x-100" /></button>
        </form>
        <p className="mt-3 text-sm text-muted">הדגמה להמחשה. בקורס בונים סוכנים כאלה באמת, עם n8n, Make ומודלי שפה</p>
      </div>

      <div className={`stage lg:col-span-7 ${halted ? 'halt' : ''}`} aria-live="polite">
        <div key={runId} style={tone(task.hue)} className="rounded-[22px] border border-line bg-card p-4 shadow-[0_24px_60px_-30px_rgb(60_40_140/0.35)] sm:p-6">
          <div className="flex items-start gap-3">
            <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-accent px-3.5 py-2.5 font-medium text-white">{prompt}</div>
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
            <Bot hue={task.hue} mood={done ? 'happy' : 'think'} className="w-14 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[rgb(var(--ct))]">{task.agent}</p>
              <p className="font-display text-lg font-semibold leading-tight">{done ? 'הסוכן סיים' : 'הסוכן עובד על זה'}</p>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-xs"><Mark {...task.model} className="h-3.5 w-3.5" />{task.model.name}</span>
          </div>
          <ol className="mt-4 space-y-2">
            {task.steps.map((st, i) => {
              const state = i + 1 < cur ? 'done' : i + 1 === cur ? 'work' : 'wait'
              return (
                <li key={st} className={`flex items-center gap-2.5 text-[0.95rem] transition-colors duration-300 ${state === 'wait' ? 'text-muted/60' : ''}`}>
                  <span className="grid h-5 w-5 shrink-0 place-items-center">
                    {state === 'done' && <CheckCircle size={20} weight="fill" className="fade-in text-ok" />}
                    {state === 'work' && <span className="spin-loop h-4 w-4 rounded-full border-2 border-accent border-t-transparent" />}
                    {state === 'wait' && <span className="h-3.5 w-3.5 rounded-full border-2 border-line" />}
                  </span>
                  {st}
                </li>
              )
            })}
          </ol>
          <div className="mt-5">
            {done ? (
              <div className="fade-in">
                <p className="mb-2 flex items-center gap-2 font-display font-semibold text-ok"><Sparkle size={18} weight="fill" />מוכן. זה מה שהסוכן הכין:</p>
                <TaskResult id={task.id} />
                <a href="#quiz" className="mt-4 inline-flex items-center gap-2 font-semibold text-accent-hi underline-offset-4 hover:underline">רוצים ללמוד לבנות סוכן כזה? השאירו פרטים<Arrow /></a>
              </div>
            ) : (
              <div aria-hidden="true">
                <p className="mb-2 flex items-center gap-2 font-display font-semibold text-muted"><Sparkle size={18} weight="fill" className="animate-pulse" />מכין את התוצאה…</p>
                <div className="space-y-2.5 rounded-xl border border-dashed border-line p-4">
                  <i className="block h-3 w-2/3 animate-pulse rounded-full bg-surface" />
                  <i className="block h-3 w-1/2 animate-pulse rounded-full bg-surface" />
                  <i className="block h-12 w-full animate-pulse rounded-lg bg-surface" />
                </div>
              </div>
            )}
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
  const [trackName, setTrack] = useState(initialTrack)
  const utm = useRef({})
  useEffect(() => { utm.current = readUtm() }, [])
  const onSubmit = async (e) => {
    e.preventDefault()
    const el = e.currentTarget.elements
    const val = (n) => (el.namedItem(n)?.value || '').trim()
    const mobile = val('mobile').replace(/\D/g, '')
    const errs = {}
    if (val('name').length < 2) errs.name = 'נא למלא שם מלא'
    if (!/^0\d{8,9}$/.test(mobile)) errs.mobile = 'נא למלא מספר נייד תקין'
    if (!el.namedItem('consent_terms').checked) errs.terms = 'יש לאשר את מדיניות הפרטיות והתקנון'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    const done = () => {
      track('generate_lead', { form: 'lead-ai-agents', form_place: place, track: trackName || 'לא נבחר', ...extra })
      setStatus('sent')
      onSent?.()
    }
    if (!isLive()) return setTimeout(done, 900) // preview: nothing is sent
    const body = new URLSearchParams({
      'form-name': 'lead-ai-agents', subject: 'ליד חדש: קורס AI Agents', 'bot-field': val('bot-field'),
      name: val('name'), mobile, email: val('email'), track: trackName,
      consent_marketing: el.namedItem('consent_marketing').checked ? 'yes' : '', consent_terms: 'yes',
      page_url: window.location.href.split('#')[0], form_place: place, ...extra, ...utm.current,
    })
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      if (!r.ok) throw new Error(String(r.status))
      done()
    } catch {
      setStatus('idle')
      setErrors({ form: `השליחה לא הצליחה. נסו שוב, או חייגו ${PHONE}` })
    }
  }
  if (status === 'sent') {
    return (
      <div className="flex min-h-[16rem] flex-col items-center justify-center text-center" role="status">
        <CheckCircle size={56} weight="fill" className="text-ok" aria-hidden="true" />
        <h3 className="mt-4 text-2xl">קיבלנו את הפרטים</h3>
        <p className="mt-1.5 text-lg text-muted">יועץ לימודים יחזור אליכם בהקדם</p>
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
              <button type="button" key={t} onClick={() => setTrack(trackName === t ? '' : t)} aria-pressed={trackName === t}
                className={`rounded-full px-4 py-2 transition-colors duration-300 ${trackName === t ? 'bg-accent text-accent-ink' : 'text-muted ring-1 ring-inset ring-line hover:text-ink'}`}>{t}</button>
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
/* The three public bodies, shown beside the school's own logo. Each is a plain sharp image; a gleam crosses it now and then, masked to the logo's own shape. */
const PARTNERS = [ // right to left
  { src: '/logos/partner-tnufa.png', alt: "מנהלת 'תנופה לצפון'", w: 434, h: 160, size: 'h-8 lg:h-9 min-[1440px]:h-10' },
  { src: '/logos/partner-revaha.png', alt: 'משרד הרווחה והביטחון החברתי', w: 590, h: 140, size: 'h-6 lg:h-[1.6rem] min-[1440px]:h-7' },
  { src: '/logos/partner-hizdamnut.png', alt: 'מרכז הזדמנות, מתקדמים לעבודה', w: 221, h: 149, size: 'h-8 lg:h-9 min-[1440px]:h-10' },
]
function Partners({ className = '' }) {
  return (
    <ul className={`items-center gap-x-3 ${className}`}>
      {PARTNERS.map((l, i) => (
        <li key={l.src} className="gleam relative shrink-0" style={{ '--m': `url(${l.src})`, '--d': `${i * 0.5}s` }}>
          <img src={l.src} alt={l.alt} width={l.w} height={l.h} decoding="async" className={`block w-auto max-w-none ${l.size}`} />
          <span aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}
function Nav() {
  const [open, setOpen] = useState(false)
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 border-line bg-bg text-ink`}>
        {/* Wider than the page, so the links can sit in the true centre between the logos and the buttons */}
        <div className="mx-auto flex h-14 w-full max-w-[1720px] items-center justify-between gap-4 px-5 sm:px-8 md:h-16 min-[1360px]:grid min-[1360px]:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-3">
            <a href="#home" className="shrink-0"><img src={LOGO('yechida-t')} alt="היחידה ללימודי חוץ" className={`h-6 w-auto max-w-none sm:h-7 `} /></a>
            <Partners className="hidden border-s border-ink/15 ps-3 md:flex" />
          </div>
          <nav className="hidden items-center gap-5 min-[1360px]:flex" aria-label="ניווט ראשי">
            {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className={`whitespace-nowrap font-display text-[1.05rem] font-semibold transition-colors text-ink hover:text-accent`}>{l.label}</a>)}
          </nav>
          <div className="flex items-center gap-1.5 justify-self-end">
            <a href={`tel:${PHONE}`} className="hidden items-center gap-2 px-2 font-display text-lg font-semibold min-[1360px]:flex"><Phone size={18} weight="fill" className="text-accent" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
            <a href="#quiz" className="btn btn-accent !hidden !px-4 !py-2.5 !text-base sm:!inline-flex">בדקו התאמה</a>
            <a href={`tel:${PHONE}`} aria-label={`חיוג ${PHONE}`} className={`grid h-11 w-11 place-items-center rounded-full sm:hidden text-accent`}><Phone size={22} weight="fill" /></a>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? 'סגירת התפריט' : 'פתיחת התפריט'} aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full min-[1360px]:hidden">
              {open ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
        {/* On a phone the three logos take their own row, right under the school's logo */}
        <div className="flex h-10 items-start px-5 md:hidden"><Partners className="flex" /></div>
      </header>
      <div className={`fixed inset-0 z-30 bg-bg px-5 pt-28 transition-opacity duration-300 md:pt-20 min-[1360px]:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <nav className="flex flex-col" aria-label="ניווט נייד">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line py-4 font-display text-xl font-semibold">{l.label}</a>
          ))}
          <a href="#quiz" onClick={() => setOpen(false)} className="btn btn-accent mt-6">בדקו התאמה ב־30 שניות</a>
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
    if (!v || reduceMotion || !live || blocked) return
    let raf
    const tick = () => { setT(Math.round(v.currentTime * 4) / 4); raf = requestAnimationFrame(tick) } // same value → no render
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live, film, blocked])
  useEffect(() => { // the film may not start by itself: stills from each chapter keep the story moving, at a pace a still can be read
    if (!blocked || !live) return
    const cs = film.chapters
    const stay = cs.map((c, i) => Math.max(2.2, (cs[i + 1] ? cs[i + 1].t : film.len) - c.t))
    const total = stay.reduce((x, y) => x + y, 0)
    const start = performance.now()
    const id = setInterval(() => {
      let s = ((performance.now() - start) / 1000) % total, i = 0
      while (s >= stay[i]) s -= stay[i++]
      const end = cs[i + 1] ? cs[i + 1].t : film.len
      setT(Math.round((cs[i].t + (s / stay[i]) * (end - cs[i].t)) * 20) / 20)
    }, 250)
    return () => clearInterval(id)
  }, [blocked, live, film])
  useEffect(() => { // how far the page has slid over the film, 0 → 1
    if (reduceMotion || !window.matchMedia('(min-width: 1024px)').matches) return // the pin is a wide-screen effect
    const el = heroRef.current
    let raf = 0, last = ''
    const f = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const o = Math.min(1, window.scrollY / window.innerHeight).toFixed(3); if (o !== last) { last = o; el.style.setProperty('--out', o) } }) }
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const cs = film.chapters
  let ci = 0
  cs.forEach((c, i) => { if (t >= c.t) ci = i })
  const ch = cs[ci]
  const caption = (onFilm) => (
    <p key={`${film.name}-${ci}`} className="fade-in flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.78rem] font-semibold text-white ${ch.done ? 'bg-ok' : 'bg-accent'}`}>{ch.tag}</span>
      <span className={`min-w-0 font-display font-semibold leading-tight ${onFilm ? 'text-base text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]' : 'text-2xl text-ink xl:text-[1.7rem]'}`}>{ch.he}</span>
    </p>
  )
  return (
    <section id="home" ref={heroRef} className={`relative overflow-hidden bg-bg pt-24 md:pt-16 lg:h-[100svh] lg:max-h-[1000px] lg:min-h-[740px] lg:pt-0 ${!live && !reduceMotion ? 'halt' : ''}`}>
      <p className="sr-only">סרטון: אדם בונה מערכת סוכני AI במחשב ומפעיל חמישה סוכנים, וכל אחד עושה עבודה אחרת: {AGENTS.map((a) => `${AGENT_NAMES[a.hue]} ${a.he}`).join(', ')}. בסוף הכול רץ לבד והוא מתפנה לעיקר</p>

      {/* The film, fading into the warm page on the side and bottom where the text sits */}
      <div className="relative aspect-[5/6] w-full sm:aspect-video lg:absolute lg:inset-0 lg:aspect-auto">
        <video ref={vid} key={film.name} src={VID(film.name)} poster={IMG(film.name)} muted loop playsInline preload="auto" onPlaying={() => setBlocked(false)} aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        {blocked && (
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="stills absolute inset-0">
              {cs.map((c, i) => <img key={c.t} src={IMG(`${film.name}-${i}`)} alt="" decoding="async" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i <= ci ? 'opacity-100' : 'opacity-0'}`} />)}
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent lg:hidden" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-bg via-bg/80 to-transparent" aria-hidden="true" />
        <div className="absolute inset-y-0 right-0 hidden w-[60%] bg-gradient-to-l from-bg via-bg/90 to-transparent lg:block" aria-hidden="true" />
        {blocked && (
          <button type="button" onClick={() => vid.current?.play().catch(() => {})} className="absolute left-4 top-[43%] z-20 flex min-h-11 items-center gap-2 rounded-full bg-ink/85 py-2 pl-4 pr-3 text-sm font-medium text-white sm:left-8 lg:left-10 lg:top-24">
            <Play size={13} weight="fill" aria-hidden="true" />הפעילו את הסרט
          </button>
        )}
        <div className="absolute inset-x-0 top-4 px-5 sm:px-8 lg:hidden" aria-hidden="true">
          {caption(true)}
          <span className="mt-2.5 block h-0.5 overflow-hidden rounded-full bg-white/30"><span className="block h-full origin-right bg-[#fff] transition-transform duration-300 ease-linear" style={{ transform: `scaleX(${Math.min(1, t / film.len)})` }} /></span>
        </div>
      </div>

      <div className="page relative flex flex-col lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-0 lg:pb-7 lg:pt-28">
        {/* The pitch */}
        <div className="-mt-32 sm:-mt-20 lg:mt-0 lg:flex lg:flex-1 lg:items-center">
          <div className="max-w-2xl">
            <h1 className="text-[2.35rem] leading-[1.08] text-ink min-[400px]:text-[2.6rem] sm:text-6xl lg:text-[4.2rem]"><span className="block">תגרמו ל־AI לעבוד בשבילכם</span><span className="block text-[rgb(3_105_161)]">לא במקומכם</span></h1>
            <p className="mt-3 max-w-md text-muted sm:mt-5 sm:text-xl">קורס סוכני AI ואוטומציה. לומדים לבנות סוכנים שעונים ללקוחות, מסננים לידים ומפיקים דוחות, גם בלי רקע בתכנות. <span className="font-semibold text-ink">תעודת הסמכה ממשלתית</span></p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-line bg-card px-3.5 py-2 font-display font-semibold sm:mt-5 sm:px-4 sm:text-lg"><CheckCircle size={22} weight="fill" className="shrink-0 text-ok" aria-hidden="true" />לזכאים, כולל מילואימניקים: עד 90% מימון בתוכנית השוברים</p>
            <div className="mt-5 flex items-center gap-3 sm:mt-7">
              <a href="#quiz" className="btn btn-accent min-w-0 flex-1 !px-3 sm:flex-none sm:!px-6"><span className="sm:hidden">בדקו התאמה</span><span className="hidden sm:inline">בדקו התאמה ב־30 שניות</span><Arrow /></a>
              <a href="#about" className="btn min-w-0 flex-1 border-2 border-accent/15 bg-card !px-3 text-ink transition-colors hover:border-accent sm:flex-none sm:!px-6">תנו משימה לסוכן</a>
            </div>
          </div>
        </div>

        {/* Chapters and the five agents, each in its own colour */}
        <div className="mt-6 pb-6 lg:mt-0 lg:pb-0">
          <div className="hidden items-end justify-between gap-6 lg:flex">
            {caption(false)}
            {!reduceMotion && <MotionSwitch className="h-9 w-9" />}
          </div>
          <div className="mt-4 hidden gap-1.5 lg:flex" aria-hidden="true">
            {cs.map((c, i) => {
              const end = cs[i + 1] ? cs[i + 1].t : film.len
              const fill = Math.max(0, Math.min(1, (t - c.t) / (end - c.t)))
              return (
                <div key={c.t} style={{ flexGrow: end - c.t, flexBasis: 0 }}>
                  <span className="block h-1 overflow-hidden rounded-full bg-ink/10"><span className="block h-full origin-right rounded-full bg-accent transition-transform duration-300 ease-linear" style={{ transform: `scaleX(${fill})` }} /></span>
                  <span className={`mt-1.5 block truncate text-[0.74rem] transition-colors ${i === ci ? 'font-semibold text-ink' : 'text-muted'}`}>{c.tag}</span>
                </div>
              )
            })}
          </div>
          <ul className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-3" aria-label="הסוכנים בסרטון">
            {AGENTS.map((a) => {
              const s = agentState(film, a.id, t)
              return (
                <li key={a.id} style={tone(a.hue)} className={`relative flex flex-col items-center gap-1 rounded-2xl border bg-card px-1 pb-2 pt-1.5 text-center transition-all duration-300 lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-start ${s === 'working' ? '-translate-y-1.5 border-[rgb(var(--c))] bg-[rgb(var(--tint))] shadow-[0_12px_28px_-16px_rgb(var(--c))]' : 'border-line'} ${s === 'idle' ? 'opacity-50' : ''}`}>
                  <Mascot hue={a.hue} wave={s === 'working'} className={`h-10 w-10 shrink-0 sm:h-12 sm:w-12 ${s === 'working' ? 'bob' : ''}`} />
                  <span className="min-w-0">
                    <span className="hidden truncate text-[0.72rem] font-semibold text-[rgb(var(--ct))] lg:block">{AGENT_NAMES[a.hue]}</span>
                    <span className="block text-[0.7rem] font-semibold leading-tight sm:text-[0.85rem] lg:text-[0.9rem]">{a.he}</span>
                  </span>
                  {s === 'done' && <CheckCircle size={18} weight="fill" className="pop absolute -top-1.5 left-1.5 text-ok" style={{ '--from': 'scale(0.4)' }} aria-hidden="true" />}
                  {s === 'working' && <span className="spin-loop absolute -top-1.5 left-1.5 h-4 w-4 rounded-full border-2 border-[rgb(var(--c)/0.3)] border-t-[rgb(var(--c))] bg-card" aria-hidden="true" />}
                </li>
              )
            })}
          </ul>
          {!reduceMotion && <div className="mt-3 flex justify-center lg:hidden"><MotionSwitch className="h-9 w-9" /></div>}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Scene pieces shared by the sections under the hero.
   Each section is a soft rounded panel on a white page, with white cards inside and one agent colour for its accents.
   Bots peek over the panel's bottom edge and watch the visitor. */
const TONES = { // [agent colour, darker shade for text on light, light tint for the section]
  violet: ['124 92 245', '91 63 208', '241 236 255'], orange: ['249 115 22', '180 70 12', '255 240 226'], lime: ['132 204 22', '72 120 14', '240 247 224'],
  cyan: ['14 165 233', '3 105 161', '230 244 252'], pink: ['236 72 153', '190 24 93', '255 236 244'],
}
const tone = (name) => (TONES[name] ? { '--c': TONES[name][0], '--ct': TONES[name][1], '--tint': TONES[name][2] } : {})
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
    <Reveal className={`heads grid gap-3 lg:grid-cols-12 lg:items-end lg:gap-14 ${className}`}>
      <h2 className="h2 lg:col-span-7"><Words>{children}</Words></h2>
      <p className="sub text-muted sm:text-lg lg:col-span-5 lg:pb-1.5">{sub}</p>
    </Reveal>
  )
  return (
    <Reveal className={`heads ${className}`}>
      <h2 className="h2 max-w-3xl"><Words>{children}</Words></h2>
      {sub && <p className="sub mt-3 max-w-2xl text-muted sm:text-lg">{sub}</p>}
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
  const box = useRef(null)
  const visible = useOnScreen(box)
  return (
    <section ref={box} aria-label="הכלים בקורס" className={visible ? '' : 'halt'}>
      <div className="page flex flex-col items-center gap-4 py-6 lg:flex-row lg:gap-10">
        <p className="shrink-0 font-display text-lg font-semibold">עובדים עם הכלים שהשוק עובד איתם</p>
        <p className="sr-only">{STACK.map((t) => t.name).join(', ')}</p>
        <div dir="ltr" className="belt-mask w-full min-w-0 flex-1 overflow-hidden" aria-hidden="true">
          <ul className="belt flex w-max gap-3">
            {[...STACK, ...STACK, ...STACK, ...STACK].map((t, i) => (
              <li key={i} className="flex items-center gap-2.5 rounded-full border border-line bg-card px-5 py-2.5 font-display text-xl font-semibold"><Mark {...t} className="h-6 w-6" />{t.name}</li>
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
  { hue: 'orange', name: AGENT_NAMES.orange, last: '14 לידים חדשים סווגו' },
  { hue: 'violet', name: AGENT_NAMES.violet, last: 'עניתי ל־12 פניות בוואטסאפ' },
  { hue: 'lime', name: AGENT_NAMES.lime, last: 'הדוח השבועי מוכן' },
  { hue: 'pink', name: AGENT_NAMES.pink, last: '3 מיילים מחכים לאישור' },
]
const CHAT = [
  { who: 'agent', text: 'בוקר טוב. 14 לידים חדשים נכנסו הלילה. סיווגתי אותם: 5 חמים, 6 פושרים ו־3 קרים' },
  { who: 'card', meta: 'מחכה לאישור שלכם', title: 'הודעת וואטסאפ ל־5 הלידים החמים', yes: 'שלח', no: 'ערוך קודם' },
  { who: 'me', text: 'נראה טוב, שלח' },
  { who: 'status', steps: ['שולח'] },
  { who: 'agent', text: 'נשלח. שניים כבר ענו, וקבעתי להם שיחה למחר ב־10:00' },
  { who: 'me', text: 'מעולה. מה עם הדוח השבועי?' },
  { who: 'status', steps: ['בודק נתונים', 'חושב', 'מנסח'] },
  { who: 'agent', text: 'הדוח מוכן. רוב הלידים החמים הגיעו מהקמפיין בפייסבוק. לשלוח למנהל?' },
  { who: 'me', text: 'כן, שלח לי קודם' },
  { who: 'agent', text: 'אצלכם במייל תוך דקה' },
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
        <span className="mx-auto flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-medium"><Bot hue="orange" still className="w-5" /><span>{AGENT_NAMES.orange}</span></span>
        <span className="live-dot" />
      </div>
      <div className="grid sm:grid-cols-[13rem_1fr]">
        <ul className="hidden space-y-1 border-e border-line p-2.5 sm:block" aria-hidden="true">
          {CHAT_AGENTS.map((a, i) => (
            <li key={a.name} className={`flex items-center gap-2.5 rounded-xl p-2 ${i === 0 ? 'bg-surface' : ''}`}>
              <Bot hue={a.hue} className="w-9 shrink-0" />
              <span className="min-w-0"><span className="block text-sm font-semibold">{a.name}</span><span className="block truncate text-xs text-muted">{a.last}</span></span>
            </li>
          ))}
        </ul>
        <div className="flex h-[19.5rem] flex-col sm:h-[23rem]">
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
                <div><p className="mb-2.5 flex items-center gap-2 text-sm text-muted"><Bot hue="orange" mood="think" still className="w-6" /><span key={status} className="fade-in">{status}…</span></p></div>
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
      <div className="page py-9 lg:py-16">
        <Head split sub="ארגונים כבר מחפשים אנשים שיודעים לבנות סוכני AI ואוטומציות. מי שנכנס עכשיו מוביל את השינוי. מי שמחכה ירדוף אחריו">
          בזמן שאתם עושים את זה ידנית, מישהו אחר כבר בנה סוכן שעושה את זה
        </Head>
        <Reveal stagger className="mt-6 grid gap-3 lg:mt-9 lg:grid-cols-12 lg:gap-4">
          <div className="relative overflow-hidden rounded-[22px] border-2 border-dashed border-ink/15 p-4 pb-14 sm:p-7 sm:pb-24 lg:col-span-5">
            <p className="text-sm font-semibold text-muted">בלי AI</p>
            <h3 className="mt-1 text-xl text-ink/70 sm:text-2xl">היום שלכם בלי סוכנים</h3>
            <ol className="relative mt-4 space-y-2.5 sm:mt-7 sm:space-y-5 before:absolute before:bottom-2 before:right-[5px] before:top-2 before:w-px before:bg-ink/15">
              {MANUAL_DAY.map(([time, text], i) => {
                const last = i === MANUAL_DAY.length - 1
                return (
                  <li key={time} className={`relative flex items-baseline gap-4 pr-7 ${last ? 'font-semibold text-bad' : 'text-muted'}`}>
                    <i className={`absolute right-0 top-2 h-[11px] w-[11px] rounded-full border-2 ${last ? 'border-bad bg-bad' : 'border-ink/25 bg-surface'}`} aria-hidden="true" />
                    <span dir="ltr" className="w-12 shrink-0 text-sm tabular-nums">{time}</span>
                    <span className="sm:text-lg">{text}</span>
                  </li>
                )
              })}
            </ol>
            <Bot hue="gray" mood="sleepy" still className="absolute -bottom-7 left-5 w-[4.5rem] sm:-bottom-8 sm:left-6 sm:w-28" />
          </div>
          <div className="glass p-4 sm:p-6 lg:col-span-7">
            <p className="text-sm font-semibold text-[rgb(var(--ct))]">עם סוכני AI</p>
            <h3 className="mt-1 text-xl sm:text-2xl">היום שלכם, כשהידע אצלכם</h3>
            <div className="mt-3 sm:mt-4"><AgentChat /></div>
            <p className="mt-3 sm:mt-4 sm:text-lg">הלידים כבר מסווגים, הדוח כבר במייל, הלקוחות קיבלו מענה. <span className="font-semibold">ואתם? מתחילים מהקפה</span></p>
          </div>
        </Reveal>
        <p className="mt-3 text-sm text-muted">הדגמה להמחשה</p>
        <Reveal className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5 lg:mt-7">
          <a href="#quiz" className="btn btn-accent w-full sm:w-auto">אני רוצה שהיום שלי ייראה ככה<Arrow /></a>
          <p className="text-muted">משאירים פרטים, ויועץ לימודים חוזר אליכם</p>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Give the agent a task */
function About() {
  return (
    <Scene tone="pink" id="about" peek={[['pink', 'left-6 lg:left-24']]}>
      <div className="page pb-16 pt-9 lg:pb-24 lg:pt-16">
        <Head split sub="משהו קורה, הסוכן מחליט מה לעשות, והכלים מבצעים. בקורס לוקחים בעיה אמיתית מעסק ובונים סוכן שפותר אותה">
          תנו משימה לסוכן, <span className="grad">ככה זה מרגיש כשהידע אצלכם</span>
        </Head>
        <Reveal className="mt-6 lg:mt-9"><TaskStudio /></Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- The course in numbers: the five agents from the film, one number each */
const STAT_HUES = ['pink', 'cyan', 'lime', 'orange', 'violet'] // right to left, the order the agents stand in the clip above
function Numbers() {
  const { motion } = useContext(Motion)
  const box = useRef(null)
  const visible = useOnScreen(box, { threshold: 0.05 })
  const wide = useMedia('(min-width: 1024px)') // the wide band is a thinner slice of the clip, framed so every agent's eyes stay above the card
  return (
    <section ref={box} className={`relative mx-2 mt-2 sm:mx-3 sm:mt-3 lg:mx-auto lg:mt-5 lg:w-full lg:max-w-page lg:px-8 ${!motion || !visible ? 'halt' : ''}`} aria-label="הקורס במספרים">
      <div className="relative h-40 overflow-hidden rounded-[28px] bg-accent sm:h-56 lg:aspect-[3.7/1] lg:h-auto lg:rounded-[36px]" aria-hidden="true">
        <div className="band absolute inset-0"><Clip name="f-team" position={wide ? '50% 60%' : '50% 62%'} /></div>
      </div>
      {/* One white card resting on the clip's lower edge; each number wears the colour of the agent standing above it */}
      <div className="relative -mt-12 px-3 sm:px-6 lg:-mt-14 lg:px-12">
        <Reveal className="glass overflow-hidden">
          <dl className="grid grid-cols-6 gap-px bg-line lg:grid-cols-5">
            {STATS.map(([n, label, pre], i) => (
              <div key={label} style={tone(STAT_HUES[i])} className={`flex flex-col-reverse items-center justify-end bg-card px-2 pb-4 pt-5 text-center shadow-[inset_0_4px_0_rgb(var(--c))] sm:pb-5 sm:pt-6 lg:px-4 lg:pb-6 lg:pt-7 ${i < 3 ? 'col-span-2' : 'col-span-3'} lg:col-span-1`}>
                <dt className="mt-1.5 max-w-[14rem] text-balance text-sm leading-snug text-muted sm:text-base lg:mt-2">{label}</dt>
                {/* The number is centred on its own; "up to" hangs beside it without pushing it off centre */}
                <dd className="font-display text-[2.3rem] font-bold leading-none text-[rgb(var(--ct))] sm:text-[2.8rem] lg:text-[3.1rem]"><span className="relative inline-block">{pre && <span className="absolute bottom-[0.12em] left-full whitespace-nowrap pl-1.5 text-[1rem] font-semibold text-muted lg:text-[1.15rem]">{pre}</span>}<span dir="ltr"><Count value={n} /></span></span></dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Projects: one agent, one clip, per project. Swipe on a phone, grid on a desktop. */
function Projects() {
  return (
    <Scene tone="lime" id="projects" className="py-9 lg:py-16">
      <div className="page">
        <Head split sub="דוגמאות לפרויקטים שסטודנטים בנו בקורסים שלנו. בקורס הזה כל סטודנט בונה פרויקט גמר משלו">פרויקטים שסטודנטים שלנו בנו</Head>
      </div>
      <Reveal as="ol" stagger className="no-bar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-2 sm:px-8 lg:mx-auto lg:mt-8 lg:grid lg:max-w-page lg:grid-cols-4 lg:overflow-visible">
        {PROJECTS.map(([title, text, en], i) => (
          <li key={title} className="glass lift group w-[62%] shrink-0 snap-center overflow-hidden sm:w-[38%] lg:w-auto">
            <div className="relative aspect-square overflow-hidden bg-accent">
              <Clip name={`p${i + 1}`} alt={`סוכן בעבודה: ${title}`} />
            </div>
            <div className="px-3.5 pb-4 pt-3 sm:px-4">
              <p className="text-[0.82rem] font-semibold text-[rgb(var(--ct))]">{en}</p>
              <h3 className="mt-1 leading-snug sm:text-lg">{title}</h3>
              <p className="mt-1 text-sm text-muted sm:text-base">{text}</p>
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
  const [openMod, setOpenMod] = useState(0) // phone only: which module shows its description
  const wide = useMedia('(min-width: 640px)')
  useEffect(() => { setOpenMod(0) }, [tab])
  const phase = PHASES[tab]
  const offset = PHASES.slice(0, tab).reduce((n, p) => n + p.modules.length, 0)
  const onKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const next = (tab + (e.key === 'ArrowLeft' ? 1 : -1) + PHASES.length) % PHASES.length // RTL: left is forward
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }
  return (
    <Scene tone="orange" id="syllabus">
      <div className="page grid gap-6 py-9 lg:grid-cols-12 lg:gap-14 lg:py-16">
        <div className="lg:col-span-4">
          <Head sub="12 מודולים בשלושה שלבים: לימוד עיוני, תרגול מעשי ופרויקט גמר. כדי לקבל את התעודות צריך 80% נוכחות, להגיש מטלות ולעבור את המבחנים">תוכנית <span className="grad">הלימודים</span></Head>
          <div role="tablist" aria-label="שלבי הסילבוס" aria-orientation="vertical" onKeyDown={onKey} className="mt-5 flex flex-wrap gap-2 lg:mt-7 lg:flex-col">
            {PHASES.map((p, i) => (
              <button key={p.tab} id={`tab-${i}`} role="tab" type="button" aria-selected={tab === i} aria-controls="syllabus-panel" tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}
                className={`flex items-center justify-between gap-4 rounded-2xl px-3.5 py-2.5 text-start font-display font-semibold transition-all duration-300 sm:px-4 sm:py-3 sm:text-lg ${tab === i ? 'bg-accent text-white' : 'bg-card text-ink hover:bg-card/60'}`}>
                {p.tab}
              </button>
            ))}
          </div>
          <a href="#quiz" className="btn btn-accent mt-5 w-full sm:w-auto lg:mt-7">לפרטים מלאים על התוכנית<Arrow /></a>
        </div>
        <Reveal as="ol" stagger id="syllabus-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="relative grid gap-2 before:absolute before:bottom-8 before:right-[2.1rem] before:top-8 sm:gap-3 before:w-0.5 before:bg-[rgb(var(--c)/0.6)] sm:before:right-[3.2rem] lg:col-span-8">
          {phase.modules.map(([title, text], i) => (
            <li key={title} className="glass lift relative grid grid-cols-[2.5rem_1fr] gap-x-3 p-3.5 sm:grid-cols-[3.5rem_1fr] sm:gap-x-4 sm:p-6">
              <span dir="ltr" className="grid h-10 w-10 place-items-center rounded-full bg-[rgb(var(--ct))] font-display text-base font-bold text-white sm:h-14 sm:w-14 sm:text-2xl" aria-hidden="true">{String(offset + i + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <h3 className="leading-snug sm:text-xl">
                  {wide ? title : (
                    <button type="button" onClick={() => setOpenMod(openMod === i ? -1 : i)} aria-expanded={openMod === i} className="flex min-h-10 w-full items-center justify-between gap-3 text-start">
                      <span>{title}</span>
                      <CaretDown size={16} weight="bold" className={`shrink-0 text-[rgb(var(--ct))] transition-transform duration-300 ${openMod === i ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  )}
                </h3>
                {(wide || openMod === i) && <p className={`mt-1 text-muted sm:mt-1.5 ${wide ? '' : 'fade-in pb-1'}`}>{text}</p>}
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
    <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3.5">
      {items.map((t) => <li key={t} className="flex gap-3 sm:text-lg"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgb(var(--c)/0.2)] text-[rgb(var(--ct))]"><Check size={14} weight="bold" aria-hidden="true" /></span>{t}</li>)}
      {last && <li className="flex gap-3 font-semibold sm:text-lg"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgb(var(--c))] text-white"><Lightning size={14} weight="fill" aria-hidden="true" /></span>{last}</li>}
    </ul>
  )
  return (
    <Scene tone="cyan" peek={[['cyan', 'left-1/2 -translate-x-1/2']]}>
      <div className="page pb-16 pt-9 lg:pb-24 lg:pt-16">
        <Reveal stagger className="grid gap-3 md:grid-cols-2 md:gap-4">
          <div className="glass lift p-5 sm:p-8">
            <h2 className="h2">למי הקורס <span className="grad">מתאים</span></h2>
            <p className="mt-3 text-muted sm:mt-4">למי שרוצה לדעת לבנות בעצמו אפליקציות, אוטומציות וסוכני AI לעסק. למשל:</p>
            <Items items={AUDIENCE} last="וכל מי שלא רוצה להישאר מאחור" />
            <a href="#quiz" className="btn btn-accent mt-5 w-full sm:mt-7 sm:w-auto">בדקו אם הקורס מתאים לכם<Arrow /></a>
          </div>
          <div className="glass lift p-5 sm:p-8">
            <h2 className="h2">תנאי <span className="grad">קבלה</span></h2>
            <Items items={ADMISSION} />
          </div>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- FAQ */
function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <Scene tone="pink" id="faq">
      <div className="page grid gap-5 py-9 lg:grid-cols-12 lg:gap-14 lg:py-16">
        <Head className="lg:col-span-4">שאלות <span className="grad">נפוצות</span></Head>
        <Reveal as="ul" stagger className="space-y-2 sm:space-y-3 lg:col-span-8">
          {FAQS.map(([q, a], i) => (
            <li key={q} className="glass px-4 sm:px-5">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-3.5 text-start font-display font-semibold sm:py-4 sm:text-xl">
                <span>{q}</span>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgb(var(--c)/0.18)] text-[rgb(var(--ct))] transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`}><CaretDown size={16} weight="bold" aria-hidden="true" /></span>
              </button>
              {open === i && <p className="fade-in pb-4 text-muted sm:pb-5 sm:text-lg">{a}</p>}
            </li>
          ))}
          <li className="flex flex-col items-start gap-3 px-1 pt-3 sm:flex-row sm:items-center sm:gap-5">
            <p className="text-lg font-semibold">יש לכם שאלה אחרת?</p>
            <a href="#quiz" className="btn btn-accent w-full sm:w-auto">דברו עם יועץ לימודים<Arrow /></a>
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
  { Icon: Certificate, title: 'תעודת הסמכה ממשלתית', text: 'פיתוח פתרונות דיגיטליים לפרויקטים עסקיים, No-Code & AI' },
  { Icon: Certificate, title: 'תעודת בוגר Agents and Automation', text: 'מטעם היחידה ללימודי חוץ' },
  { Icon: Briefcase, title: 'פרויקט גמר משלכם', text: 'מערכת עובדת שבניתם בעצמכם, ואפשר להציג בראיון עבודה או ללקוח' },
  { Icon: UsersThree, title: 'חממת התעסוקה של היחידה', text: '80%+ השמה בחממת התעסוקה שמובילה היחידה' },
  { Icon: Wrench, title: 'הכלים שהשוק עובד איתם', text: 'ChatGPT, Claude, Gemini, Make ו-n8n, בעבודה על משימות אמיתיות' },
  { Icon: Laptop, title: 'לומדים אונליין, מכל מקום', text: 'לימודים מכל מקום בארץ' },
  { Icon: ChatsCircle, title: 'שיחת ייעוץ והכוונה', text: 'לפני שמתחילים בודקים יחד התאמה ומסלול מימון' },
]
function Value() {
  return (
    <Scene tone="cyan" id="value">
      <div className="page grid gap-5 py-9 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-5 lg:py-16">
        <div className="lg:col-span-5">
          <Head sub="לא רק שיעורים. כל מה שצריך כדי לצאת מהקורס עם מקצוע ביד">מה מקבלים בקורס</Head>
          <Reveal className="wipe mt-7 hidden lg:block">
            <div className="media aspect-[4/3]">
              <img src={IMG('m-grad')} alt="הסוכן עם כובע סיום, לצידו תעודה מגולגלת עם חותמת זהב" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </Reveal>
        </div>
        <div className="lg:col-span-7">
          <Reveal as="ul" stagger className="glass divide-y divide-line overflow-hidden">
            {VALUE.map((v) => (
              <li key={v.title} className="flex items-center gap-3 px-3.5 py-3 sm:gap-4 sm:p-5 lg:py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[rgb(var(--c)/0.18)] text-[rgb(var(--ct))] sm:h-12 sm:w-12 sm:rounded-2xl"><v.Icon size={24} weight="duotone" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug sm:text-xl lg:text-lg">{v.title}</h3>
                  <p className="mt-0.5 text-sm text-muted sm:text-base">{v.text}</p>
                </div>
                <CheckCircle size={24} weight="fill" className="hidden shrink-0 text-ok sm:block" aria-hidden="true" />
              </li>
            ))}
          </Reveal>
        </div>
        {/* Funding, the strongest line on the page: a counting number and a meter that fills to 90%. One band across the section on a desktop. */}
        <Reveal className="relative overflow-hidden rounded-[22px] bg-accent p-5 text-white sm:p-8 lg:col-span-12 lg:flex lg:items-center lg:gap-10 lg:px-10 lg:py-6">
          <Bot hue="lime" mood="happy" still className="absolute -bottom-5 left-8 w-24 max-sm:!hidden lg:static lg:order-last lg:-mb-12 lg:shrink-0 lg:self-end" />
          <div className="lg:shrink-0">
            <p className="font-semibold text-white/80 sm:text-lg">וכל זה, לזכאים, כולל מילואימניקים</p>
            <p className="mt-1.5 flex items-baseline gap-3 font-display leading-none">
              <span className="text-xl font-semibold text-white/80 sm:text-3xl lg:text-2xl">עד</span>
              <span dir="ltr" className="text-[4rem] font-bold text-[#B6F06A] sm:text-[6rem] lg:text-[4.4rem]"><Count value="90%" /></span>
              <span className="text-xl font-semibold sm:text-3xl lg:text-2xl">מימון</span>
            </p>
          </div>
          <div className="lg:min-w-0 lg:flex-1">
            <div className="mt-4 max-w-md lg:mt-0 lg:max-w-none" aria-hidden="true">
              <span className="relative block h-3 overflow-hidden rounded-full bg-white/15"><span className="meter-fill absolute inset-y-0 right-0 w-full rounded-full bg-[#B6F06A]" /></span>
              <span className="mt-1.5 flex justify-between text-xs text-white/60"><span>0%</span><span>100%</span></span>
            </div>
            <p className="mt-2.5 text-white/70">בתוכנית השוברים, בכפוף לתנאי התוכנית</p>
          </div>
          <a href="#quiz" className="btn mt-5 w-full bg-white text-accent shadow-[0_10px_24px_-12px_rgb(0_0_0/0.5)] transition-transform hover:-translate-y-0.5 sm:w-auto lg:mt-0 lg:shrink-0">בדקו התאמה ומימון<Arrow /></a>
        </Reveal>
      </div>
    </Scene>
  )
}

/* ---------------------------------------------------------------- Fit and funding check: three taps, then a short form.
   The answers travel with the lead, so the advisor calls already knowing the person. Nothing here decides eligibility. */
const QUIZ = [
  { key: 'role', q: 'מה אתם עושים היום?', options: ['שיווק או מכירות', 'פרילנס או ייעוץ', 'יש לי עסק', 'מחפשים עבודה', 'משהו אחר'] },
  { key: 'goal', q: 'מה אתם רוצים שיקרה?', options: ['מקצוע חדש בתחום', 'להתקדם בתפקיד שלי', 'להכניס AI לעסק שלי', 'עוד לא בטוחים'] },
  { key: 'track', q: 'איזה מסלול מימון לבדוק?', options: ['פיקדון חיילים משוחררים', 'תוכנית השוברים', 'מילואימניקים', 'מפונים', 'לא יודעים, תבדקו לי'] },
]
const FIT = {
  'שיווק או מכירות': 'אנשי שיווק ומכירות הם בדיוק הקהל שהקורס נבנה בשבילו',
  'פרילנס או ייעוץ': 'פרילנסרים ויועצים שרוצים להטמיע AI אצל לקוחות הם בדיוק הקהל שהקורס נבנה בשבילו',
  'יש לי עסק': 'בעלי עסקים הם בדיוק הקהל שהקורס נבנה בשבילו',
}
function Quiz({ quizRef, id = 'quiz', place = 'quiz', closing = false }) {
  const [a, setA] = useState({})
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const pick = (key, v) => {
    track(step === 0 ? 'quiz_start' : 'quiz_answer', { quiz: place, step: step + 1, question: key, answer: v })
    if (step === QUIZ.length - 1) track('quiz_complete', { quiz: place })
    setA((x) => ({ ...x, [key]: v }))
    setStep((s) => s + 1)
  }
  const done = step >= QUIZ.length
  const route = a.track && a.track.startsWith('לא יודעים') ? '' : a.track
  return (
    <Scene tone="violet" id={id} ref={quizRef} aria-label="בדיקת התאמה ומימון">
      <div className="page grid gap-6 py-9 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-14">
        <Reveal className="flex flex-col">
          <h2 className="h2">{closing ? 'למדו לבנות AI, לפני שהשוק יתקדם בלעדיכם' : 'הקורס מתאים לכם? בדקו ב־30 שניות'}</h2>
          <p className="mt-3 max-w-md text-muted sm:mt-4 sm:text-lg">שלוש שאלות קצרות. יועץ לימודים יחזור אליכם עם תשובה מסודרת על התאמה ומימון</p>
          <ol className="mt-5 flex max-w-md gap-2 sm:mt-7" aria-hidden="true">
            {[...QUIZ, { key: 'form' }].map((s, i) => <li key={s.key} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-accent' : 'bg-ink/10'}`} />)}
          </ol>
          {closing ? (
            <>
              <ol className="mt-5 space-y-2.5 sm:mt-7 sm:space-y-3">
                {NEXT_STEPS.map((t, i) => (
                  <li key={t} className="flex items-center gap-3 sm:text-lg"><span dir="ltr" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent font-semibold text-white">{i + 1}</span>{t}</li>
                ))}
              </ol>
              <a href={`tel:${PHONE}`} className="mt-5 inline-flex items-center gap-2 self-start text-lg font-semibold">מעדיפים לדבר? <Phone size={20} weight="fill" className="text-accent" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
              <div className="media mt-8 hidden aspect-video lg:block">
                <Clip name="f-done" position="50% 40%" alt="אדם יושב עם כוס קפה ליד המחשב, וחמשת הסוכנים עומדים על השולחן לידו" />
              </div>
            </>
          ) : (
            <>
              {/* Two funding routes, shown as two strong cards: vouchers (dark, the big number) and the discharged soldiers' deposit */}
              <div className="mt-5 grid max-w-md grid-cols-2 gap-3 sm:mt-7">
                <div className="relative flex flex-col overflow-hidden rounded-[22px] bg-accent p-4 text-white sm:p-5">
                  <span className="text-sm font-semibold text-white/75 sm:text-base">לזכאים, עד</span>
                  <span dir="ltr" className="mt-1 self-start font-display text-[3rem] font-bold leading-none text-[#B6F06A] sm:text-[3.8rem]"><Count value="90%" /></span>
                  <span className="mt-1.5 text-lg font-bold leading-tight sm:text-xl">מימון בתוכנית השוברים</span>
                  <span className="mt-1 text-sm text-white/70">כולל מילואימניקים</span>
                  {/* the voucher agent rides the bar as it fills to 90%, sparks when it gets there */}
                  <span className="relative mt-auto block pt-14" aria-hidden="true">
                    <span className="meter-rider absolute bottom-2 w-12">
                      <Bot hue="lime" mood="happy" gear="voucher" still className="w-full" />
                      <span className="rider-spark absolute -top-1 left-0 h-2.5 w-2.5" /><span className="rider-spark absolute top-3 -left-2 h-2 w-2 [animation-delay:.15s]" /><span className="rider-spark absolute -top-3 left-6 h-1.5 w-1.5 [animation-delay:.3s]" />
                    </span>
                    <span className="relative block h-2 overflow-hidden rounded-full bg-white/15"><span className="meter-fill absolute inset-y-0 right-0 w-full rounded-full bg-[#B6F06A]" /></span>
                  </span>
                </div>
                <div className="relative flex flex-col overflow-hidden rounded-[22px] bg-card p-4 shadow-[inset_0_0_0_2px_rgb(var(--c))] sm:p-5">
                  <Bot hue="violet" mood="happy" gear="beret" className="-mt-1 w-[4.6rem] sm:w-20" />
                  <span className="mt-2 font-display text-[2.1rem] font-bold leading-none text-[rgb(var(--ct))] sm:text-[2.6rem]">פיקדון</span>
                  <span className="mt-2 text-lg font-bold leading-tight sm:text-xl">חיילים משוחררים</span>
                  <span className="mt-1 text-sm text-muted">הקורס מוכר לשימוש בכספי הפיקדון</span>
                </div>
              </div>
              <p className="mt-2.5 max-w-md text-sm text-muted">בכפוף לתנאי התוכניות, ואת המסלול המתאים בודקים יחד בשיחת הייעוץ</p>
            </>
          )}
        </Reveal>
        <Reveal className="relative mt-12 lg:mt-14">
          <div className="absolute inset-x-6 -top-[4.4rem] flex items-end justify-between sm:inset-x-10">
            <Bot hue="violet" mood={sent || done ? 'happy' : ''} className="w-24" />
            <Bot hue="cyan" mood={sent ? 'happy' : step === 1 ? 'think' : ''} className="w-20" />
            <Bot hue="orange" mood={sent || done ? 'happy' : ''} className="w-24" />
          </div>
          <div className="glass relative min-h-[19rem] p-4 sm:min-h-[22rem] sm:p-8">
            {!done ? (
              <div key={step} className="fade-in">
                <p className="text-sm text-muted">שאלה {step + 1} מתוך {QUIZ.length}</p>
                <h3 className="mt-1 text-xl sm:text-2xl">{QUIZ[step].q}</h3>
                <div className="mt-4 grid gap-2 sm:mt-5 sm:gap-2.5">
                  {QUIZ[step].options.map((o) => (
                    <button key={o} type="button" onClick={() => pick(QUIZ[step].key, o)}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 text-start font-medium sm:py-3.5 sm:text-lg transition-all duration-200 hover:border-accent hover:bg-accent/5 active:scale-[0.98]">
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
                    <p className="font-semibold">{FIT[a.role] || 'הקורס פתוח לכל מי שעומד בתנאי הקבלה: יכולת בסיסית בעבודת מחשב ואנגלית ברמה בסיסית'}</p>
                    <p className="mt-1 text-muted">{route ? `השאירו פרטים, ויועץ לימודים יבדוק איתכם את ${route === 'מילואימניקים' ? 'המימון למילואימניקים' : route === 'מפונים' ? 'המימון למפונים' : route}` : 'השאירו פרטים, ויועץ לימודים יבדוק איתכם איזה מסלול מימון מתאים לכם'}</p>
                  </div>
                )}
                <LeadForm place={place} initialTrack={route} extra={{ role: a.role || '', goal: a.goal || '' }} onSent={() => setSent(true)} />
                {!sent && <button type="button" onClick={() => setStep(QUIZ.length - 1)} className="mt-3 text-sm text-muted underline-offset-4 hover:underline">חזרה לשאלה הקודמת</button>}
              </div>
            )}
          </div>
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
  const bar = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = box.current
    const wide = window.matchMedia('(min-width: 1024px)')
    let scenes = [] // [panel, its offset in the thread, the last value written]
    let top = 0, height = 0, lastP = '' // the thread's place in the document, measured on resize only
    const measure = () => {
      const r = el.getBoundingClientRect()
      top = r.top + window.scrollY; height = r.height
      scenes = [...el.querySelectorAll(':scope > .scene')].map((s) => [s, s.offsetTop, ''])
      update()
    }
    const update = () => {
      const vh = window.innerHeight
      const rt = top - window.scrollY
      const y = Math.max(0, Math.min(height, vh * 0.45 - rt))
      const pr = (height ? y / height : 0).toFixed(3)
      if (pr !== lastP && bar.current) { lastP = pr; bar.current.style.setProperty('--p', pr) }
      if (!reduceMotion && wide.matches) scenes.forEach((sc) => { // 0 → 1 while the panel rises into the viewport
        const v = Math.max(0, Math.min(1, (vh - rt - sc[1]) / (vh * 0.6))).toFixed(3)
        if (v !== sc[2]) { sc[2] = v; sc[0].style.setProperty('--in', v) }
      })
      setOn(y > 0 && y < height)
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
      {/* Reading progress, a thin bar under the top bar */}
      <div ref={bar} className={`pointer-events-none fixed inset-x-0 top-24 z-40 h-[3px] md:top-16 transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
        <span className="absolute inset-0 origin-right bg-accent" style={{ transform: 'scaleX(var(--p, 0))' }} />
      </div>
    </div>
  )
}

function Footer() {
  return (
    <footer>
      <div className="page flex flex-wrap items-center justify-between gap-4 pb-28 pt-6 text-[0.94rem] text-muted md:pb-8">
        <span>© היחידה ללימודי חוץ</span>
        <span className="flex gap-6">
          <a className="transition-colors hover:text-ink" href={PRIVACY_URL} target="_blank" rel="noopener">מדיניות פרטיות</a>
          <a className="transition-colors hover:text-ink" href={TERMS_URL} target="_blank" rel="noopener">תקנון</a>
        </span>
      </div>
    </footer>
  )
}

/* Mobile action bar: appears once the hero is gone and steps aside wherever the fit check is on screen. */
function StickyBar({ heroRef, contactRef, offerRef }) {
  const heroOn = useOnScreen(heroRef)
  const contactOn = useOnScreen(contactRef, { threshold: 0.15 })
  const offerOn = useOnScreen(offerRef, { threshold: 0.3 }) // a form is already in front of the visitor
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true) }, [])
  const show = ready && !heroOn && !contactOn && !offerOn
  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 flex gap-2 bg-bg p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-1px_0_rgb(var(--line))] transition-transform duration-500 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}>
      <a href={`tel:${PHONE}`} className="btn flex-[0.7] ring-1 ring-inset ring-line"><Phone size={18} weight="bold" aria-hidden="true" /><span dir="ltr">{PHONE}</span></a>
      <a href="#quiz" className="btn btn-accent flex-1">בדקו התאמה</a>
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
        <Faq />
        <Quiz quizRef={contactRef} id="contact" place="contact" closing />
        </Thread>
        </div>
      </main>
      <Footer />
      <StickyBar heroRef={heroRef} contactRef={contactRef} offerRef={offerRef} />
    </Motion.Provider>
  )
}
