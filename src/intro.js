// The questions before the first pitch, as a chat with the shark (meeting 12.2026, Amit 27.12). One question at a time, in the
// visitor's words, and every question can be skipped. He never helps to write the answer here: the sharks react to what
// was really said. What was skipped is asked again on the stage (questionsOf), and after that in the prep.
// i = the open question, kept by main.js, so "חזרה" goes back question by question. Tapping an old answer opens it.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { SharkAvatar } from './components.js';
import { BigShark } from './pitch.js';
import { PITCH_Q, TODAY_IS, DEMO_RAW, MONEY, isDemoField } from './data.js';
import { dunno, mash } from './ideas.js';
import { short } from './react.js';
import { hasAI } from './ai.js';
import { ask } from './brain.js';

const YOU = [{ id: 'm', t: 'אתה' }, { id: 'f', t: 'את' }, { id: 'p', t: 'אתם' }];
const NO_BIZ = { id: 'nobiz', t: 'עוד אין לי עסק' };
export const INTRO = [
  { id: 'name', q: 'איך קוראים לך?', place: 'השם הפרטי', help: 'ככה הכרישים יקראו לך. אפשר גם כינוי.' },
  { id: 'you', q: 'איך לפנות אליך?', pick: YOU },
  ...PITCH_Q.map((x) => (x.pick ? { ...x, pick: [...TODAY_IS, NO_BIZ] } : x)),
];
export const INTRO_END = INTRO.length;
// When he asks back what the question means.
const HELP = {
  name: 'ככה הכרישים יקראו לך. אפשר גם כינוי.',
  you: 'רק כדי שאדבר אליך נכון.',
  today: 'רק מה שקורה היום בעסק. בוחרים את מה שהכי קרוב.',
  field: 'במה העסק עוסק, בכמה מילים. למשל: טיפול זוגי.',
  who: 'מי קונה ממך היום, או מי היית רוצה שיקנה. במילים שלך.',
  offer: 'מה לקוח מקבל כשהוא משלם לך. למשל: 10 פגישות.',
  why: 'למה שמישהו יבחר דווקא בך. ניסיון, דרך עבודה, סיפור אישי.',
};
const ASKS = /\?\s*$|^(לא הבנתי|מה הכוונה|מה זאת אומרת|מה זה אומר|תסביר|למה אתה שואל|אפשר דוגמה|דוגמה)/;
const todayOf = (v) =>
  /אין לי עסק|בלי עסק/.test(v) ? 'nobiz' : /סוגר|לחשוב|אחשוב|יקר|נעלמ|מתלבט/.test(v) ? 'think' : /מתחיל|חדש|אין.*לקוח|עוד לא/.test(v) ? 'start' : /פניות|פונים|שקט|מעט|אף אחד|חלש/.test(v) ? 'few' : null;
const SKIPPED = ['אין בעיה.', 'דילגנו.', 'בסדר גמור.', 'הלאה.'];
const LATER = { field: 'דילגנו. הם עוד ישאלו על זה בפנים.', who: 'גם על זה הם ישאלו.', offer: 'בסדר. נסגור את זה ביחד, אחר כך.' };
// What he says to the answer that was just given. Short, and never a judgment: that is their job.
function heard(id, a, skips) {
  const v = a[id];
  if (!v) return LATER[id] || SKIPPED[skips % SKIPPED.length];
  if (id === 'name') return `נעים מאוד, ${short(v, 18)}.`;
  if (id === 'you') return '';
  if (id === 'today') return { few: 'מכיר את זה. נבדוק למה.', think: 'כלומר מתעניינים, ומשהו עוצר אותם. נגלה מה.', start: 'אז מתחילים מהלקוח הראשון.' }[v];
  if (id === 'offer') return MONEY.test(v) ? 'רשמתי, גם את המחיר.' : `"${short(v, 24)}". רשמתי.`;
  if (id === 'why') return 'טוב לדעת.';
  return `${short(v, 26)}. רשמתי.`;
}
const labelOf = (step, v) => (step.pick ? step.pick.find((o) => o.id === v)?.t : v);
const Typing = () => html`<span class="flex w-fit gap-1.5 rounded-2xl rounded-ss-sm bg-white px-4 py-4 ring-1 ring-brand-200" aria-label="הכריש כותב"><i class="wa-dot"></i><i class="wa-dot"></i><i class="wa-dot"></i></span>`;
const Said = ({ children, fresh }) => html`<p class=${cx('w-fit max-w-full rounded-2xl rounded-ss-sm bg-white px-4 py-2.5 text-[18px] font-semibold leading-snug ring-1 ring-brand-200', fresh && 'rise')}>${children}</p>`;

export function IntroChat({ a, setA, i, setI, onNoBiz, onDone }) {
  const step = INTRO[i];
  const end = i >= INTRO_END;
  const first = useRef(i); // Google already gave the name: the chat opens at the next question
  const from = a.name && first.current > 0 ? 1 : 0;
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
      const r = hasAI() ? await ask(v, { at: 'help', a, said: {}, screen: `שאלות קצרות לפני הפיץ'. השאלה הפתוחה: "${step.q}". מסבירים את השאלה, ולא כותבים את התשובה במקומו.` }) : null;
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
    if (dunno(v)) return next(undefined); // "לא יודע" is a skip
    // Not a word: he asks once more, and then takes it as it is.
    if (mash(v) && !aside[step.id]) return (setText(''), note([{ me: v }, { bot: 'לא הבנתי. אפשר לכתוב במילים אחרות, או לדלג.' }]));
    next(v);
  };
  const open = (k) => {
    resume.current = Math.max(resume.current ?? 0, i);
    setI(k);
  };
  const before = INTRO.slice(from, i);
  const skips = (k) => INTRO.slice(from, k).filter((x) => !a[x.id]).length;
  const asked = PITCH_Q.filter((x) => a[x.id]).length;
  const hello = from ? `היי ${a.name}! אני הכריש. עוד רגע נכנסים להציג את העסק שלך.` : 'היי! אני הכריש. עוד רגע נכנסים להציג את העסק שלך.';
  const bot = (rows, fresh) => html`<div class="flex items-start gap-2.5"><${SharkAvatar} size=${42} mood=${end ? 'happy' : 'calm'} /><div class="flex min-w-0 flex-col gap-1.5">${rows.filter(Boolean).map((t) => html`<${Said} key=${t} fresh=${fresh}>${t}<//>`)}</div></div>`;
  const mine = (t, k, skip) => html`<button type="button" onClick=${() => open(k)} aria-label=${`לשנות: ${t}`} class=${cx('group ms-auto flex w-fit max-w-[85%] items-center gap-2 rounded-2xl rounded-se-sm px-4 py-2.5 text-start text-[18px] font-bold leading-snug cursor-pointer', skip ? 'bg-canvas text-muted ring-1 ring-line' : 'bg-gold text-[#111a35]')}><span class="min-w-0 break-words">${t}</span><${Icon} name="pencil" size=${14} class="shrink-0 opacity-50 group-hover:opacity-100" /></button>`;
  const lead = (k) => (k === from ? hello : heard(INTRO[k - 1].id, a, skips(k - 1)));
  const ending = [heard(INTRO[INTRO_END - 1].id, a, skips(INTRO_END - 1)), asked ? 'זהו. אני יושב איתם בפנים. ניפגש שם.' : 'דילגנו על הכול, וזה בסדר. בפנים הם כבר ישאלו.'];
  const skip = html`<button type="button" data-skip disabled=${busy} onClick=${() => next(undefined)} class="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 bg-white px-4 text-[16.5px] font-bold text-brand-700 hover:border-brand-600 hover:bg-brand-50 cursor-pointer disabled:opacity-50"><${Icon} name="chevrons-left" size=${19} />לדלג על השאלה</button>`;

  return html`<div class="mx-auto flex h-full max-w-[720px] flex-col md:py-5">
    <div class="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#eef3fd] md:rounded-[28px] md:shadow-[0_18px_40px_-24px_rgba(45,62,102,.6)] md:ring-1 md:ring-brand-200">
      <div class="shrink-0 bg-white px-4 py-3" role="progressbar" aria-label="השאלות" aria-valuemin="0" aria-valuemax=${INTRO_END - from} aria-valuenow=${i - from}><div class="flex gap-1.5">${INTRO.slice(from).map((x, k) => html`<span key=${x.id} class=${cx('h-1.5 flex-1 rounded-full transition-colors duration-500', k + from < i ? 'bg-brand-600' : k + from === i ? 'bg-brand-300' : 'bg-line')}></span>`)}</div></div>
      <div ref=${box} class="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6" role="log" aria-live="polite"><div class="flex min-h-full flex-col justify-end gap-3.5">
        ${i === from && html`<div class="grid flex-1 place-items-center py-4"><${BigShark} mood="happy" size=${innerWidth < 768 ? 170 : 210} /></div>`}
        ${before.map((x, d) => {
          const k = d + from;
          return html`<div key=${x.id} class="contents">
            ${bot([lead(k), x.q])}
            ${(aside[x.id] || []).map((m, n) => (m.me ? html`<p key=${n} class="ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-gold/60 px-4 py-2.5 text-[17px] font-semibold leading-snug text-[#111a35]">${m.me}</p>` : html`<div key=${n}>${bot([m.bot])}</div>`))}
            ${mine(a[x.id] ? labelOf(x, a[x.id]) : 'דילגתי', k, !a[x.id])}
          </div>`;
        })}
        <div key=${`now${i}`} class="contents">
          ${busy && !(aside[step?.id]?.length % 2) ? html`<div class="flex items-start gap-2.5"><${SharkAvatar} size=${42} mood="thinking" /><${Typing} /></div>` : bot(end ? ending : [lead(i), step.q], true)}
          ${!end && (aside[step.id] || []).map((m, n) => (m.me ? html`<p key=${n} class="rise ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-gold/60 px-4 py-2.5 text-[17px] font-semibold leading-snug text-[#111a35]">${m.me}</p>` : html`<div key=${n}>${bot([m.bot], true)}</div>`))}
          ${!end && busy && aside[step.id]?.length % 2 === 1 && html`<div class="flex items-start gap-2.5"><${SharkAvatar} size=${42} mood="thinking" /><${Typing} /></div>`}
        </div>
      </div></div>
      <div class="pb-safe shrink-0 border-t border-brand-200 bg-white px-4 py-3.5 md:px-6">
        ${end
          ? html`<button type="button" data-go disabled=${busy} onClick=${onDone} class="fb-btn fb-btn-primary fb-btn-pencil inline-flex w-full items-center justify-center gap-2 cursor-pointer disabled:opacity-60">להיכנס לכרישים<${Icon} name="arrow-left" size=${20} /></button>`
          : html`${step.pick && html`<div class="mb-3 flex flex-wrap gap-2">${step.pick.map((o) => html`<button key=${o.id} type="button" data-pick disabled=${busy} onClick=${() => (o.id === 'nobiz' ? onNoBiz() : next(o.id))} class="min-h-[48px] rounded-2xl bg-brand-600 px-4 text-[17px] font-bold text-white hover:bg-brand-700 cursor-pointer disabled:opacity-60">${o.t}</button>`)}</div>`}
              <form class="flex gap-2" onSubmit=${(e) => (e.preventDefault(), say(text))}>
                <input ref=${line} value=${text} onInput=${(e) => setText(e.target.value)} placeholder=${step.pick ? 'או לכתוב לי' : step.place} aria-label=${step.q} enterkeyhint="send" class="h-[54px] min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[18px] focus:border-brand-600 focus:outline-none" />
                <button type="submit" aria-label="לשלוח" disabled=${!text.trim() || busy} class="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-2xl bg-brand-600 text-white disabled:opacity-35 cursor-pointer"><${Icon} name="send" size=${20} /></button>
              </form>
              <div class="mt-2.5 flex items-center gap-3">${skip}${!step.pick && step.id !== 'name' && (step.id === 'field' || isDemoField(a)) && html`<button type="button" onClick=${() => next(DEMO_RAW[step.id])} class="ms-auto text-[13px] font-semibold text-faint hover:text-brand-600 cursor-pointer">במוקאפ: התשובה של יואב</button>`}</div>`}
      </div>
    </div>
  </div>`;
}
