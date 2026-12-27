// Act 1, the screens with no stage: signup, with the four sharks beside it → the questions, as a chat (intro.js) →
// the stage (stage.js) → the prep (prep.js) → the stage again → solve.js.
import { html, useState, Icon, PencilCheck, cx } from './lib.js';
import { Button, SharkAvatar } from './components.js';
import { CHECKS } from './data.js';
import { Teaser } from './arena.js';
import { Producer } from './producer.js';

// "הצד שלך": the visitor, and the place beside him. It waits empty until the partner swims into it.
export function Duo({ on = true, mood = 'calm', label = false, small = false, spotRef }) {
  const box = small ? 'h-9 w-9' : 'h-[58px] w-[58px] md:h-[74px] md:w-[74px]';
  return html`<span class="flex shrink-0 flex-col items-center gap-1.5">
    <span class="flex items-center">
      <span class=${cx('relative z-[1] grid place-items-center rounded-full bg-gold text-[#111a35] ring-[3px] ring-white', box)} aria-hidden="true"><${Icon} name="user-round" size=${small ? 20 : 38} /></span>
      <span ref=${spotRef} class=${cx('-ms-2.5 block rounded-full', box, !on && 'border-2 border-dashed border-brand-300 bg-brand-50/60')}>${on && html`<img src=${`assets/shark/shark-${mood}.svg`} alt="הכריש השותף" draggable="false" class="h-full w-full rounded-full bg-white ring-[3px] ring-brand-300" />`}</span>
    </span>
    ${label && html`<span class=${cx('rounded-full px-2.5 py-0.5 text-[12.5px] font-bold transition-colors duration-500', on ? 'bg-brand-600 text-white' : 'bg-canvas text-muted ring-1 ring-line')}>${on ? 'ביחד' : 'לבד'}</span>`}
  </span>`;
}

// The big shark of the entry: the approved surfer, in a soft round frame.
export function BigShark({ mood = 'calm', size = 230, class: cls = '' }) {
  return html`<div class=${cx('relative grid shrink-0 place-items-center', cls)} style=${{ width: `${size}px`, height: `${size}px` }}>
    <span class="absolute inset-0 rounded-full bg-brand-100/70 ring-[10px] ring-white"></span>
    <img key=${mood} src=${`assets/shark/shark-${mood}.svg`} alt="הכריש" draggable="false" class="pop-in relative h-[92%] w-[92%] select-none rounded-full" />
  </div>`;
}

// A speech line from the shark (pencil bubble).
export function Says({ children, class: cls = '' }) {
  return html`<p class=${cx('relative rounded-2xl rounded-ss-sm bg-white px-4 py-3 text-[18px] font-semibold leading-snug text-ink shadow-[0_6px_18px_-12px_rgba(45,62,102,.5)] ring-1 ring-brand-200', cls)}>${children}</p>`;
}

// "הדמיה · שלב N": on every product shown before it is really built.
export const Sim = ({ step, name, class: cls = '' }) => html`<span class=${cx('inline-flex items-center gap-1 rounded-full bg-warn-50 px-2.5 py-0.5 text-[12px] font-bold text-warn ring-1 ring-warn/30', cls)}><${Icon} name="eye" size=${13} />הדמיה · ${step ? `שלב ${step}, ` : ''}${name}</span>`;

// The partner whispering: a note beside his face.
export const Whisper = ({ children, mood = 'calm', class: cls = '' }) => html`<p class=${cx('flex items-center gap-2.5', cls)}>
  <${SharkAvatar} size=${44} mood=${mood} />
  <span key=${children} class="slide-in rounded-2xl rounded-ss-sm bg-brand-50 px-3.5 py-2 text-[17px] font-semibold leading-snug text-brand-900 ring-1 ring-brand-200">${children}</span>
</p>`;

// ---------- the start = the signup ----------
// What he leaves with comes first (Amit 27.12). friend = somebody shared his result: { name, n }.
const FIELD = 'h-[52px] w-full rounded-xl border-[1.5px] border-line bg-white px-4 text-[17px] focus:border-brand-600 focus:outline-none';
export function Start({ friend, onDone }) {
  const [mail, setMail] = useState(null); // null = not chosen
  const way = 'flex h-[54px] items-center justify-center gap-2.5 rounded-xl bg-white text-[17.5px] font-bold ring-[1.5px] ring-line hover:ring-brand-600 cursor-pointer';
  return html`<div class="mx-auto grid min-h-full max-w-[1180px] items-center gap-5 px-4 py-5 md:grid-cols-[0.95fr_1.05fr] md:gap-10 md:px-8">
    <div>
      ${friend
        ? html`<h1 class="fb-h1 mb-3 text-[33px] leading-[1.12] md:text-[50px]">${friend.n ? `${friend.name}: ${friend.n} מתוך 3 כרישים בפנים.` : `${friend.name} מול 3 כרישים.`} <span class="fb-marker">וכמה אצלך?</span></h1>`
        : html`<h1 class="fb-h1 mb-3 text-[33px] leading-[1.12] md:text-[50px]">7 דקות, ויש לך <span class="fb-marker">הצעה ראשונה ללקוח.</span></h1>`}
      <p class="mb-5 text-[18.5px] leading-snug text-ink-2 md:text-[20px]">${friend ? 'מציגים את העסק, ויוצאים עם הצעה ראשונה ללקוח.' : 'מציגים ל-3 כרישים, שומעים מה חסר, ומתקנים ביחד.'}</p>
      <div class="flex max-w-[400px] flex-col gap-2.5">
        ${mail === null
          ? html`<button type="button" class=${way} onClick=${() => onDone()}><span class="font-display text-[20px] font-black text-[#4285f4]">G</span>להירשם עם Google</button>
              <button type="button" class=${way} onClick=${() => setMail('')}><${Icon} name="mail" size=${19} class="text-brand-600" />להירשם עם אימייל</button>`
          : html`<form class="rise flex flex-col gap-2.5" onSubmit=${(e) => (e.preventDefault(), onDone())}>
              <input autofocus type="email" dir="ltr" value=${mail} onInput=${(e) => setMail(e.target.value)} class=${FIELD} placeholder="name@mail.com" aria-label="אימייל" />
              <${Button} type="submit" disabled=${!/\S+@\S+\.\S+/.test(mail)}>המשך<${Icon} name="arrow-left" size=${20} /><//>
              <button type="button" onClick=${() => setMail(null)} class="w-fit text-[15px] font-bold text-muted hover:text-ink cursor-pointer">דרך אחרת</button>
            </form>`}
        <span class="mt-0.5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-muted"><${Icon} name="gift" size=${16} />בחינם</span>
      </div>
    </div>
    <div class="max-md:order-first"><${Teaser} /></div>
  </div>`;
}

// The shark's 4 items to close together. Used on the welcome, home and in every step's finish.
export function CheckNote({ done = [], fresh, title = 'מה נשאר לנו לסגור', tilt = -1.2, class: cls = '', foot }) {
  return html`<div class=${cx('fb-note relative !p-4', cls)} style=${{ '--tilt': `${tilt}deg` }}>
    <p class="mb-2 flex items-center gap-2 font-display text-[16px] font-bold text-brand-900"><${SharkAvatar} size=${28} mood=${done.length === CHECKS.length ? 'happy' : 'calm'} />${title}</p>
    <ul class="space-y-1.5">
      ${CHECKS.map((c) => {
        const ok = done.includes(c.id);
        return html`<li key=${c.id} class="flex items-center gap-2.5 text-[16px]">
          <span class="grid h-6 w-6 shrink-0 place-items-center rounded-md border-[1.5px] border-ink/40 bg-white">${ok && html`<${PencilCheck} key=${fresh === c.id ? 'f' : 's'} size=${17} color="#0038b8" weight=${3.2} delay=${fresh === c.id ? 250 : 0} />`}</span>
          <span class=${cx('font-semibold', ok ? 'text-ink' : 'text-ink-2')}>${c.label}</span>
          <span class="ms-auto text-[12px] font-bold text-muted">שלב ${c.step}</span>
        </li>`;
      })}
    </ul>
    ${foot && html`<p class="mt-2.5 border-t border-dashed border-ink/20 pt-2 text-[14px] font-semibold text-ink-2">${foot}</p>`}
  </div>`;
}

// ---------- no business yet → step 1 "מציאת רעיון" first ----------
export function NoBiz({ onBack }) {
  return html`<div class="mx-auto flex min-h-full max-w-[720px] flex-col items-center justify-center gap-5 px-5 py-8 text-center">
    <${Producer} mood="happy" width="190" height="269" />
    <h1 class="fb-h1 text-[30px] md:text-[36px]">אז מתחילים מ<span class="fb-marker">הרעיון</span>.</h1>
    <${Says} class="max-w-[48ch] text-start">בדרך כלל הרעיון כבר אצלך: משהו שקל לך, ואחרים מבקשים בו עזרה. נמצא אותו בכ-10 דקות, ואז אני מכניס אותך לכרישים.<//>
    <div class="flex flex-wrap justify-center gap-3">
      <${Button} onClick=${() => window.dispatchEvent(new CustomEvent('fb:toast', { detail: 'במערכת: נפתח שלב 1 "מציאת רעיון". בסופו הרעיון עונה על חלק מהשאלות, ומשם הכול אותו דבר.' }))}>למצוא רעיון (שלב 1)<${Icon} name="arrow-left" size=${20} /><//>
      <${Button} variant="secondary" onClick=${onBack}>חזרה<//>
    </div>
  </div>`;
}
