const BASE = import.meta.env.BASE_URL
export const IMG = (name) => `${BASE}img/${name}.webp`
export const VID = (name) => `${BASE}video/${name}.mp4`
export const LOGO = (name) => `${BASE}logos/${name}.webp`

export const PHONE = '*3068'
export const PRIVACY_URL = 'https://limudey-hutz.co.il/%d7%9e%d7%93%d7%99%d7%a0%d7%99%d7%95%d7%aa-%d7%a4%d7%a8%d7%98%d7%99%d7%95%d7%aa/'
export const TERMS_URL = 'https://limudey-hutz.co.il/%d7%aa%d7%a7%d7%a0%d7%95%d7%9f-%d7%90%d7%aa%d7%a8/'

export const NAV_LINKS = [
  { label: 'על הקורס', href: '#about' },
  { label: 'סילבוס', href: '#syllabus' },
  { label: 'פרויקטים', href: '#projects' },
  { label: 'מה מקבלים', href: '#value' },
  { label: 'מימון', href: '#funding' },
  { label: 'שאלות', href: '#faq' },
]

// All copy below comes from the course page on limudey-hutz.co.il.
// The course in numbers. All figures are from the course page.
export const STATS = [
  ['160', 'שעות אקדמיות'],
  ['12', 'מודולים'],
  ['8', 'פרויקטים מעשיים'],
  ['90%', 'מימון לזכאים בתוכנית השוברים', 'עד'],
  ['80%+', 'השמה בחממת התעסוקה שמובילה היחידה'],
]

// Who stands behind the certificate. [logo file, organisation, what it means for the student]
// Partners shown beside the certificates. The government certificate is not attributed to any one body.
export const RECOGNITION = [
  ['elta', 'אלתא מערכות'],
  ['iai', 'התעשייה האווירית'],
  ['taasuka', 'שירות התעסוקה'],
]

export const AUDIENCE = [
  'אנשי שיווק ומכירות',
  'פרילנסרים שרוצים להתמחות בהטמעת AI בארגונים',
  'יועצים עסקיים',
  'בעלי עסקים',
]

export const ADMISSION = [
  'ראיון אישי או ייעוץ להכוונה מקצועית',
  'יכולת בסיסית בעבודת מחשב',
  'היכרות עם אנגלית ברמה בסיסית',
]

export const CAPABILITIES = [
  { title: 'סוכנים שעובדים לבד', en: 'AI Agents', text: 'בונים סוכן שמקבל משימה, אוסף את המידע, מפעיל את הכלים הנכונים ומחליט מה לעשות. בלי שתעמדו לו מעל הראש.' },
  { title: 'סוכן שמכיר את העסק', en: 'RAG · Knowledge Base', text: 'מחברים את הסוכן למסמכים ולנתונים של הארגון, כדי שיענה לפי מה שכתוב אצלכם ולא ינחש.' },
  { title: 'סוכן שאפשר לסמוך עליו', en: 'Evals & Monitoring', text: 'בודקים שהתשובות נכונות, תופסים טעויות והמצאות בזמן, ושומרים על המידע של הארגון.' },
  { title: 'הכול מחובר', en: 'End-to-End Integrations', text: 'ה-CRM, הדיוור, הטפסים והתפעול עובדים יחד כמערכת אחת. עם ChatGPT, Claude, Gemini, Make ו-n8n.' },
]

export const PROJECTS = [
  ["צ'אטבוט ו-AI Agent לשירות לקוחות ושיווק", 'עונה ללקוחות, מחליט מה דחוף ושולף תשובות מהידע של העסק.', 'Support Agent'],
  ['מערכת לניהול לידים ושיווק דיגיטלי', 'מסווגת כל ליד, משלימה עליו פרטים ומעדכנת את ה-CRM.', 'Lead Gen Agent'],
  ['אוטומציה לתהליכי מכירה ושירות', 'מנתחת את הנתונים ומציעה מה הצעד הבא מול כל לקוח.', 'Sales Automation'],
  ['אוטומציה לניהול משאבי אנוש', 'קולטת עובד חדש, עונה לפניות שלו ומלווה אותו בימים הראשונים.', 'HR Onboarding'],
  ['אוטומציה לדוחות וניתוח נתונים פיננסיים', 'מסכמת את המספרים, מסמנת חריגות ומגישה למנהלים את השורה התחתונה.', 'Finance Reporting'],
  ['מערכת לניהול ותזמון משימות פנים-ארגוניות', 'סוכנים ו-Workflows שמחלקים משימות, מתזמנים אותן ומבצעים.', 'Task Orchestration'],
  ['אוטומציה לשיפור חווית לקוח', 'קוראת את המשובים של הלקוחות ומצביעה על מה שכדאי לתקן.', 'CX Insights'],
  ['פרויקט גמר', 'לוקחים בעיה אמיתית מעסק, מתכננים לה פתרון, בונים אותו ומציגים דמו.', 'Capstone Project'],
]

// The 12 modules are from the syllabus. Grouping them into three stages is ours, for readability.
export const PHASES = [
  {
    tab: 'יסודות', en: 'Foundations', img: 'm-learn', alt: 'הסוכן לומד שיעור אונליין עם אוזניות',
    modules: [
      ['מבוא לעולם הפתרונות הדיגיטליים ו-NoCode', 'מה זה בכלל פתרון דיגיטלי, למה עסקים רצים לאוטומציה, ואיך בונים מערכת חכמה בלי לכתוב קוד כבד.', 'No-Code Fundamentals'],
      ['אפיון תהליכים ופתרונות דיגיטליים', 'מבינים מה העסק באמת צריך, והופכים תהליך מבולגן לתוכנית עבודה שאפשר לבנות ממנה.', 'Process Design'],
      ['הנדסת פרומפטים ועבודה עם מודלי שפה גדולים', 'איך מבקשים מ-Gemini, מ-ChatGPT ומ-Claude בדיוק את מה שצריך, ומקבלים תוצאה טובה שוב ושוב.', 'Prompt Engineering · LLMs'],
      ['בניית יישומים ודפי נחיתה', 'מרעיון לדף נחיתה, לממשק או לאפליקציה שנראים מקצועי ועובדים.', 'Apps & Landing Pages'],
    ],
  },
  {
    tab: 'דאטה ואוטומציה', en: 'Data & Automation', img: 'm-build', alt: 'הסוכן מחבר קוביות צבעוניות בכבלים',
    modules: [
      ['יצירת תוכן ומחקר נתונים באמצעות AI', 'כותבים תוכן שיווקי ותפעולי, חוקרים נתונים ובונים דוחות BI ולוחות בקרה.', 'AI Content & Research'],
      ['מחקר וניתוח נתונים באמצעות כלי AI', 'מנתחים נתונים, מזהים דפוסים ומוציאים מסקנות שאפשר לפעול לפיהן.', 'AI Data Analysis · BI'],
      ['בניית תרחישי אוטומציה ב-Make וב-n8n', 'מחברים כלים וטריגרים לתהליכים שרצים לבד ברקע, בלי שמישהו נוגע בהם.', 'Workflows · Make · n8n'],
      ["שילוב סוכן AI או צ'אטבוט בתהליך אוטומטי", 'משלבים סוכן שמגיב, מנתח ומחליט, ומעבירים מידע בין מערכות עם API ו-JSON.', 'AI Agents · API · JSON'],
      ['חיבור מערכות עסקיות חיצוניות', 'ה-CRM, הדיוור, הטפסים והניהול מדברים זה עם זה. בלי כפילויות ובלי להקליד פעמיים.', 'CRM & Integrations'],
    ],
  },
  {
    tab: 'הטמעה ופרויקט גמר', en: 'Deploy & Capstone', img: 'm-work', alt: 'הסוכן עובד מול מחשב נייד על זרימת עבודה',
    modules: [
      ['Data Validation ואבטחת מידע בסיסית', 'שומרים על נתונים תקינים ומאובטחים: פרטיות, הרשאות, בדיקות קלט ועבודה נכונה עם מידע.', 'Data Validation · Security'],
      ['היכרות עם פלטפורמות מתקדמות, Vibe Coding', 'סביבות פיתוח מהירות: מנסים רעיון, בונים מהר ומשפרים תוך כדי עבודה.', 'Vibe Coding'],
      ['פרויקט גמר', 'בונים מוצר אמיתי שמחבר אפיון, תוכן, דאטה, אוטומציה וממשק, ומציגים אותו בדמו.', 'Capstone Project'],
    ],
  },
]

export const ROLES = [
  ['מומחה אוטומציה ו-AI', 'AI Automation Specialist'],
  ['אדריכל יישומים דיגיטליים', 'Digital Solutions Architect'],
  ['מנהל פרויקטים טכנולוגיים', 'Technical Project Manager'],
  ['מומחה אינטגרציה', 'Integration Specialist'],
  ['יועץ עצמאי ל-AI ואוטומציה', 'Freelance AI Consultant'],
  ['מוביל חדשנות AI', 'AI Innovation Lead'],
  ['מומחה הדרכה והטמעה', 'AI Enablement Trainer'],
]

export const CERTS = [
  ['תעודת הסמכה ממשלתית', 'פיתוח פתרונות דיגיטליים לפרויקטים עסקיים, No-Code & AI.'],
  ['תעודת בוגר Agents and Automation', 'מטעם היחידה ללימודי חוץ ומפעל הסייבר של אלתא מערכות.'],
]

export const LOGOS = [
  ['yechida', 'היחידה ללימודי חוץ'], ['elta', 'אלתא מערכות'], ['iai', 'התעשייה האווירית'], ['tame', 'TAME Range'], ['eccouncil', 'EC-Council'],
  ['edx', 'edX'], ['labor', 'משרד העבודה'], ['taasuka', 'שירות התעסוקה'], ['otzar', 'משרד האוצר'], ['kalkala', 'משרד הכלכלה והתעשייה'],
]

// Funding routes shown on the page. Reservists are part of the voucher programme.
export const TRACKS = [
  { id: 'פיקדון חיילים משוחררים', name: 'חיילים משוחררים', value: 'פיקדון', text: 'הקורס מוכר לשימוש בכספי הפיקדון.' },
  { id: 'תוכנית השוברים', name: 'תוכנית השוברים, כולל מילואימניקים', value: 'עד 90%', text: 'לזכאים, כולל משרתי מילואים, הקורס מוכר בתוכנית השוברים עם מימון של עד 90%, בכפוף לתנאי התוכנית.' },
]
// Options in the lead form: reservists stay a separate choice so the advisor knows before the call.
export const FORM_TRACKS = ['פיקדון חיילים משוחררים', 'תוכנית השוברים', 'מילואימניקים']

export const FAQS = [
  ['אין לי רקע טכני. זה בשבילי?', 'כן. הקורס בנוי גם לאנשי שיווק, מכירות, יועצים ובעלי עסקים. עובדים עם כלי No-Code כמו Make ו-n8n, ותנאי הקבלה הם יכולת בסיסית בעבודת מחשב ואנגלית ברמה בסיסית.'],
  ['אני עובד. אפשר לשלב את זה?', 'הלימודים אונליין, בפיקוח, מכל מקום בארץ. את מערכת השעות המדויקת תקבלו בשיחת הייעוץ.'],
  ['AI משתנה כל חודש. מה שאלמד לא יתיישן?', 'הכלים מתחלפים, היכולת נשארת. לומדים לאפיין תהליך, לחבר בין מערכות ולבנות סוכן. את זה לוקחים לכל כלי חדש שיגיע.'],
  ['מה עושים עם זה אחרי הקורס?', 'משתלבים בארגון בתפקידים כמו מומחה אוטומציה ו-AI, מנהל פרויקטים טכנולוגיים או מומחה אינטגרציה, או עובדים כעצמאים. ובחממת התעסוקה שמובילה היחידה: 80%+ השמה.'],
  ['איך בנויה התוכנית?', '160 שעות אקדמיות: לימוד עיוני, תרגול מעשי ופרויקט גמר. לומדים אונליין, בפיקוח, מכל מקום בארץ.'],
  ['מה נדרש כדי לקבל את התעודות?', 'להגיע ל-80% מהשיעורים לפחות, להגיש את התרגולים והמטלות, ולעבור את המבחנים ואת פרויקטי הסיום.'],
  ['אילו כלים לומדים?', 'מודלי שפה כמו Gemini, ChatGPT ו-Claude, פלטפורמות האוטומציה Make ו-n8n, עבודה עם API ו-JSON, חיבור ל-CRM ולמערכות דיוור, כלי BI וסביבות Vibe Coding.'],
  ['איך בודקים זכאות לפיקדון או לשוברים?', 'משאירים פרטים בטופס. בשיחת הייעוץ בודקים יחד את המסלול המתאים לכם.'],
]
