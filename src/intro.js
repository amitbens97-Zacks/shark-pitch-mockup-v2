// The questions before the first pitch, as a chat with the producer of the show (producer.js, Amit 27.12). He is backstage,
// asks, writes down, hands over a pass and opens the studio door. One question at a time, in the visitor's words. He never
// helps to write the answer: the sharks react to what was really said. The first four are needed to go in; from "למי מוכרים"
// on, a question can be skipped, and then it is asked on the stage (questionsOf) and closed in the prep.
// i = the open question, kept by main.js, so "חזרה" goes back question by question. Tapping an old answer opens it.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { ProducerHead, Backstage, Pass, Entry } from './producer.js';
import { PITCH_Q, TODAY_IS, DEMO_RAW, MONEY, isDemoField } from './data.js';
import { dunno, mash } from './ideas.js';
import { short } from './react.js';
import { hasAI } from './ai.js';
import { ask } from './brain.js';

const YOU = [{ id: 'm', t: 'אתה' }, { id: 'f', t: 'את' }, { id: 'p', t: 'אתם' }];
const NO_BIZ = { id: 'nobiz', t: 'אין עדיין רעיון לעסק' }; // the only one that opens "מציאת רעיון" (Amit 27.12)
export const INTRO = [
  { id: 'name', q: 'איך קוראים לך?', place: 'השם הפרטי', help: 'ככה הכרישים יקראו לך. אפשר גם כינוי.' },
  { id: 'you', q: 'איך לפנות אליך?', pick: YOU },
  ...PITCH_Q.map((x) => (x.pick ? { ...x, pick: [...TODAY_IS, NO_BIZ] } : x)),
];
export const INTRO_END = INTRO.length;
const CAN_SKIP = new Set(['who', 'offer', 'why']); // Amit 27.12: only from "למי מוכרים"
// When he asks back what the question means.
const HELP = {
  name: 'ככה הכרישים יקראו לך. אפשר גם כינוי.',
  you: 'רק כדי שנדבר אליך נכון.',
  today: 'רק מה שקורה היום בעסק. בוחרים את מה שהכי קרוב.',
  field: 'במה העסק עוסק, בכמה מילים. למשל: טיפול זוגי.',
  who: 'מי קונה ממך היום, או מי היית רוצה שיקנה. במילים שלך.',
  offer: 'מה לקוח מקבל כשהוא משלם לך. למשל: 10 פגישות.',
  why: 'למה שמישהו יבחר דווקא בך. ניסיון, דרך עבודה, סיפור אישי.',
};
const ASKS = /\?\s*$|^(לא הבנתי|מה הכוונה|מה זאת אומרת|מה זה אומר|תסביר|למה אתה שואל|אפשר דוגמה|דוגמה)/;
const todayOf = (v) =>
  /(אין|בלי|מחפש).*רעיון/.test(v) ? 'nobiz' : /יש.*רעיון|אין לי עסק|בלי עסק/.test(v) ? 'start' : /סוגר|לחשוב|אחשוב|יקר|נעלמ|מתלבט/.test(v) ? 'think' : /מתחיל|חדש|אין.*לקוח|עוד לא/.test(v) ? 'start' : /פניות|פונים|שקט|מעט|אף אחד|חלש/.test(v) ? 'few' : null;
// "לא יודע" where an answer is needed.
const NEED = { name: 'גם כינוי מספיק.', field: 'גם כיוון כללי מספיק. למשל: טיפול זוגי.' };
const LATER = { who: 'בסדר. הם עוד ישאלו על זה בפנים.', offer: 'הלאה. גם על זה הם ישאלו.', why: 'בסדר גמור.' };
// What he says to the answer that was just given. Short, and never a judgment: that is their job.
function heard(id, a) {
  const v = a[id];
  if (!v) return LATER[id] || 'הלאה.';
  if (id === 'name') return `נעים מאוד, ${short(v, 18)}.`;
  if (id === 'you') return '';
  if (id === 'today') return { few: 'הבנתי. בפנים יבדקו למה.', think: 'כלומר מתעניינים, ומשהו עוצר אותם.', start: 'יופי. עכשיו מחפשים את הלקוח הראשון.' }[v];
  if (id === 'offer') return MONEY.test(v) ? 'רשמתי, גם את המחיר.' : `"${short(v, 24)}". רשמתי.`;
  if (id === 'why') return 'טוב לדעת.';
  return `${short(v, 26)}. רשמתי.`;
}
const labelOf = (step, v) => (step.pick ? step.pick.find((o) => o.id === v)?.t : v);
const Typing = () => html`<span class="flex w-fit gap-1.5 rounded-2xl rounded-ss-sm bg-white px-4 py-4 ring-1 ring-brand-200" aria-label="המפיק כותב"><i class="wa-dot"></i><i class="wa-dot"></i><i class="wa-dot"></i></span>`;
const Said = ({ children, fresh }) => html`<p class=${cx('w-fit max-w-full rounded-2xl rounded-ss-sm bg-white px-4 py-2.5 text-[18px] font-semibold leading-snug ring-1 ring-brand-200', fresh && 'rise')}>${children}</p>`;

export function IntroChat({ a, setA, i, setI, onNoBiz, onDone }) {
  const step = INTRO[i];
  const end = i >= INTRO_END;
  const [talk, setTalk] = useState(false);
  const [enter, setEnter] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(true);
  const [aside, setAside] = useState({}); // { step: [{ me }, { bot }] }: he asked something, or it was not clear
  const resume = useRef(null); // an old answer was opened: after it, back to where he was
  const box = useRef();
  const line = useRef();
  const alive = useRef(true);
  useEffect(() => () => (alive.current = false), []);
  useEffect(() => {
    setBusy(true);
    setText(!end && !step.pick ? a[step.id] || '' : '');
    const id = setTimeout(() => setBusy(false), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750);
    return () => clearTimeout(id);
  }, [i]);
  useEffect(() => {
    if (busy) return setTalk(false);
    setTalk(true); // he says it, and then listens
    const id = setTimeout(() => setTalk(false), 1500);
    return () => clearTimeout(id);
  }, [i, busy]);
  useEffect(() => {
    box.current?.scrollTo({ top: 1e6, behavior: 'smooth' });
    if (!busy && matchMedia('(pointer: fine)').matches) line.current?.focus();
  }, [i, busy, aside]);

  const note = (rows) => setAside((x) => ({ ...x, [step.id]: [...(x[step.id] || []), ...rows] }));
  const next = (v) => {
    setA({ ...a, [step.id]: v });
    const to = resume.current ?? i + 1;
    resume.current = null;
    setI(Math.max(to, i + 1));
  };
  const say = async (v) => {
    v = v.trim();
    if (!v || busy) return;
    if (ASKS.test(v)) {
      setText('');
      note([{ me: v }]);
      setBusy(true);
      const wait = new Promise((ok) => setTimeout(ok, 700));
      const r = hasAI() ? await ask(v, { at: 'help', a, said: {}, screen: `שאלות קצרות לפני הפיץ'. כאן עונה המפיק של התוכנית, ולא הכריש. השאלה הפתוחה: "${step.q}". מסבירים את השאלה, ולא כותבים את התשובה במקומו.` }) : null;
      await wait;
      if (!alive.current) return;
      note([{ bot: r?.bot || HELP[step.id] }]);
      return setBusy(false);
    }
    if (step.id === 'today') {
      const t = todayOf(v);
      if (t === 'nobiz') return onNoBiz();
      return t ? next(t) : (setText(''), note([{ me: v }, { bot: 'מה הכי קרוב לזה?' }]));
    }
    if (step.id === 'you') return next(/אתם|אנחנו/.test(v) ? 'p' : /^את$|נקבה|אישה/.test(v) ? 'f' : 'm');
    if (dunno(v)) return CAN_SKIP.has(step.id) ? next(undefined) : (setText(''), note([{ me: v }, { bot: NEED[step.id] || HELP[step.id] }])); // "לא יודע" is a skip
    // Not a word: he asks once more, and then takes it as it is.
    if (step.id !== 'name' && mash(v) && !aside[step.id]) return (setText(''), note([{ me: v }, { bot: CAN_SKIP.has(step.id) ? 'לא הבנתי. אפשר לכתוב במילים אחרות, או לדלג.' : 'לא הבנתי. אפשר לכתוב במילים אחרות?' }]));
    next(v);
  };
  const open = (k) => {
    resume.current = Math.max(resume.current ?? 0, i);
    setI(k);
  };
  const before = INTRO.slice(0, i);
  const asked = ['who', 'offer', 'why'].some((id) => a[id]);
  const hello = 'היי, אני המפיק. עוד רגע נכנסים לכרישים. כמה שאלות קצרות, שאדע איך להציג אותך.';
  const bot = (rows, fresh) => html`<div class="flex items-start gap-2.5"><${ProducerHead} mood=${end ? 'happy' : 'calm'} /><div class="flex min-w-0 flex-col gap-1.5">${rows.filter(Boolean).map((t) => html`<${Said} key=${t} fresh=${fresh}>${t}<//>`)}</div></div>`;
  const mine = (t, k, skip) => html`<button type="button" onClick=${() => open(k)} aria-label=${`לשנות: ${t}`} class=${cx('group ms-auto flex w-fit max-w-[85%] items-center gap-2 rounded-2xl rounded-se-sm px-4 py-2.5 text-start text-[18px] font-bold leading-snug cursor-pointer', skip ? 'bg-canvas text-muted ring-1 ring-line' : 'bg-gold text-[#111a35]')}><span class="min-w-0 break-words">${t}</span><${Icon} name="pencil" size=${14} class="shrink-0 opacity-50 group-hover:opacity-100" /></button>`;
  const lead = (k) => (k === 0 ? hello : heard(INTRO[k - 1].id, a));
  const ending = [asked ? 'זהו, יש לי מה שצריך. זה התג שלך:' : 'הכול טוב, את השאר הם ישאלו בפנים. זה התג שלך:'];
  const last = 'בפנים יושבים ארבעה. שלושה שואלים. הרביעי שקט, ושווה לשים לב אליו.';
  const skip = !end && CAN_SKIP.has(step.id) && html`<button type="button" data-skip disabled=${busy} onClick=${() => next(undefined)} class="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 bg-white px-4 text-[16.5px] font-bold text-brand-700 hover:border-brand-600 hover:bg-brand-50 cursor-pointer disabled:opacity-50"><${Icon} name="chevrons-left" size=${19} />לדלג על השאלה</button>`;

  const he = { mood: end ? 'happy' : busy ? 'think' : 'calm', talk, lit: end && !busy, arm: end && !busy ? 'up' : 'rest' };
  return html`<div class="mx-auto flex h-full max-w-[1120px] flex-col md:grid md:grid-cols-[380px_minmax(0,1fr)] md:gap-5 md:px-6 md:py-5">
    ${enter && html`<${Entry} onDone=${onDone} />`}
    <div class="h-[142px] shrink-0 overflow-hidden bg-[#0b1433] md:hidden [@media(max-height:560px)]:hidden"><${Backstage} box="0 233 400 151" ...${he} /></div>
    <div class="overflow-hidden rounded-[28px] ring-[3px] ring-ink max-md:hidden"><${Backstage} box="0 0 400 640" ...${he} /></div>
    <div class="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#eef3fd] md:rounded-[28px] md:shadow-[0_18px_40px_-24px_rgba(45,62,102,.6)] md:ring-1 md:ring-brand-200">
      <div class="shrink-0 bg-white px-4 py-3" role="progressbar" aria-label="השאלות" aria-valuemin="0" aria-valuemax=${INTRO_END} aria-valuenow=${i}><div class="flex gap-1.5">${INTRO.map((x, k) => html`<span key=${x.id} class=${cx('h-1.5 flex-1 rounded-full transition-colors duration-500', k < i ? 'bg-brand-600' : k === i ? 'bg-brand-300' : 'bg-line')}></span>`)}</div></div>
      <div ref=${box} class="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6" role="log" aria-live="polite"><div class=${cx('flex min-h-full flex-col gap-3.5', i ? 'justify-end' : 'justify-center')}>
        ${before.map((x, k) => {
          return html`<div key=${x.id} class="contents">
            ${bot([lead(k), x.q])}
            ${(aside[x.id] || []).map((m, n) => (m.me ? html`<p key=${n} class="ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-gold/60 px-4 py-2.5 text-[17px] font-semibold leading-snug text-[#111a35]">${m.me}</p>` : html`<div key=${n}>${bot([m.bot])}</div>`))}
            ${mine(a[x.id] ? labelOf(x, a[x.id]) : 'דילגתי', k, !a[x.id])}
          </div>`;
        })}
        <div key=${`now${i}`} class="contents">
          ${busy && !(aside[step?.id]?.length % 2) ? html`<div class="flex items-start gap-2.5"><${ProducerHead} mood="think" /><${Typing} /></div>` : bot(end ? ending : [lead(i), step.q], true)}
          ${end && !busy && html`<div class="ms-[56px]"><${Pass} name=${a.name} field=${a.field} /></div>${bot([last], true)}`}
          ${!end && (aside[step.id] || []).map((m, n) => (m.me ? html`<p key=${n} class="rise ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-gold/60 px-4 py-2.5 text-[17px] font-semibold leading-snug text-[#111a35]">${m.me}</p>` : html`<div key=${n}>${bot([m.bot], true)}</div>`))}
          ${!end && busy && aside[step.id]?.length % 2 === 1 && html`<div class="flex items-start gap-2.5"><${ProducerHead} mood="think" /><${Typing} /></div>`}
        </div>
      </div></div>
      <div class="pb-safe shrink-0 border-t border-brand-200 bg-white px-4 py-3.5 md:px-6">
        ${end
          ? html`<button type="button" data-go disabled=${busy} onClick=${() => setEnter(true)} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex w-full items-center justify-center gap-2 cursor-pointer disabled:opacity-60">להיכנס לכרישים<${Icon} name="arrow-left" size=${20} /></button>`
          : html`${step.pick && html`<div class="mb-3 flex flex-wrap gap-2">${step.pick.map((o) => html`<button key=${o.id} type="button" data-pick disabled=${busy} onClick=${() => (o.id === 'nobiz' ? onNoBiz() : next(o.id))} class="min-h-[48px] rounded-2xl bg-brand-600 px-4 text-[17px] font-bold text-white hover:bg-brand-700 cursor-pointer disabled:opacity-60">${o.t}</button>`)}</div>`}
              <form class="flex gap-2" onSubmit=${(e) => (e.preventDefault(), say(text))}>
                <input ref=${line} value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${step.pick ? 'או לכתוב לי' : step.place} aria-label=${step.q} enterkeyhint="send" class="h-[54px] min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none" />
                <button type="submit" aria-label="לשלוח" disabled=${!text.trim() || busy} class="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-2xl bg-brand-600 text-white disabled:opacity-35 cursor-pointer"><${Icon} name="send" size=${20} /></button>
              </form>
              <div class="mt-2.5 flex items-center gap-3">${skip}${!step.pick && (step.id === 'name' || step.id === 'field' || isDemoField(a)) && html`<button type="button" onClick=${() => next(DEMO_RAW[step.id])} class="ms-auto text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: התשובה של יואב</button>`}</div>`}
      </div>
    </div>
  </div>`;
}
