// What he leaves with, right after the stage (Amit 27.12): one page, his offer, ready to send. All of it is what he
// said and chose, so nothing here is a simulation. A part that is still missing is said, with the way back to it.
import { html, useState, Icon, cx } from './lib.js';
import { Button } from './components.js';
import { BEATS, OFFER_Q, partsOf, withCount, byMeeting, whySay, offerOf, offerIdeas, weakOffer, PRICE_NOTE } from './data.js';

const clean = (v) => String(v || '').trim().replace(/[.\s]+$/, '');
const toast = (t) => window.dispatchEvent(new CustomEvent('fb:toast', { detail: t }));
export async function copyText(t, done) {
  try {
    await navigator.clipboard.writeText(t);
    toast('הועתק.');
    done?.();
  } catch {
    toast('הדפדפן חסם את ההעתקה. אפשר לסמן את הטקסט ולהעתיק.');
  }
}
export function pageOf(a) {
  const p = partsOf(a.offer);
  return {
    head: [clean(a.name), clean(a.field)].filter(Boolean).join(' · '),
    who: clean(a.who).replace(/^ל(?=כל |כולם)/, ''),
    pain: clean(a.pain),
    what: withCount(p.what, byMeeting(a) ? p.count : ''),
    price: p.price ? `${Number(p.price.replace(/\D/g, '')).toLocaleString('en-US')} ₪` : '',
    safe: clean(p.safe),
    why: a.why ? clean(whySay(a)) : '',
  };
}
const textOf = (o) => [o.head, `בשביל ${o.who}${o.pain ? `: ${o.pain}` : ''}.`, '', o.what && `מה מקבלים: ${o.what}`, o.price && `המחיר: ${o.price}`, o.safe && `ואם זה לא עובד: ${o.safe}`, o.why && `למה אצלי: ${o.why}`].filter((x) => x === '' || x).join('\n');

// The part that is still missing, closed right here: one question, his words, or one of the ideas.
function Missing({ a, id, onFix }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [note, setNote] = useState(null);
  const q = OFFER_Q.find((x) => x.id === id);
  const save = (v) => {
    v = v.trim();
    const no = weakOffer(id, v, a);
    if (!v || (no && (id === 'price' || note?.v !== v))) return v && setNote({ t: no, v });
    onFix(offerOf({ ...partsOf(a.offer), [id]: v }));
  };
  if (!open) return html`<button type="button" data-missing onClick=${() => setOpen(true)} class="mb-3 mt-1 flex w-full items-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 px-4 py-3 text-start text-[16.5px] font-bold text-brand-700 hover:bg-brand-50 cursor-pointer"><${Icon} name="plus" size=${18} class="shrink-0" />נשאר להוסיף: ${id === 'price' ? 'המחיר' : 'מה קורה אם זה לא עובד'}</button>`;
  return html`<div class="rise mb-3 mt-1 rounded-2xl bg-brand-50 p-3.5">
    <p class="mb-2 text-[17px] font-bold">${q.q}</p>
    <form class="flex gap-2" onSubmit=${(e) => (e.preventDefault(), save(text))}>
      <input autofocus value=${text} inputmode=${id === 'price' ? 'numeric' : undefined} onInput=${(e) => setText(e.target.value)} placeholder=${q.place} aria-label=${q.q} class="h-12 min-w-0 flex-1 rounded-xl border-2 border-brand-300 bg-white px-3.5 text-[17px] focus:border-brand-600 focus:outline-none" />
      <button type="submit" aria-label="להוסיף" disabled=${!text.trim()} class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="check" size=${20} /></button>
    </form>
    ${note ? html`<p role="status" class="mt-2 text-[15px] font-bold text-brand-800">${note.t}</p>` : id === 'price' && html`<p class="mt-2 text-[14.5px] font-semibold text-muted">${PRICE_NOTE(a)}</p>`}
    <div class="mt-2 flex flex-wrap gap-2">${offerIdeas(a)[id].map((t) => html`<button key=${t} type="button" onClick=${() => save(t)} class="rounded-xl bg-white px-3 py-2 text-start text-[15.5px] font-bold leading-snug text-brand-700 ring-1 ring-brand-200 hover:ring-brand-600 cursor-pointer">${t}</button>`)}</div>
  </div>`;
}

export function Mine({ raw, a, lines, onFix, onNext }) {
  const o = pageOf(a);
  const [pitch, setPitch] = useState(false);
  const left = !o.price ? 'price' : !o.safe ? 'safe' : null;
  const row = (label, body) => html`<div class="border-t border-dashed border-line py-3.5"><p class="mb-0.5 text-[14px] font-bold text-muted">${label}</p>${body}</div>`;
  const before = clean(raw?.offer);
  return html`<div class="mx-auto grid min-h-full max-w-[1000px] content-center items-center gap-5 px-4 py-6 md:grid-cols-[0.85fr_1.15fr] md:gap-12 md:px-8">
    <div>
      <h1 class="fb-h1 text-[32px] leading-tight md:text-[46px]">ההצעה שלך <span class="fb-marker">${left ? 'כמעט מוכנה.' : 'מוכנה.'}</span></h1>
      ${before && before !== clean(a.offer) && html`<p class="mt-3 text-[17px] font-semibold text-ink-2 md:text-[19px]">נכנסת עם "${before}". יוצאים עם זה.</p>`}
      <div class="mt-6 max-md:hidden"><${Actions} o=${o} onNext=${onNext} /></div>
    </div>
    <article class="rise rounded-3xl bg-white px-5 pb-2 pt-5 shadow-[0_22px_44px_-28px_rgba(45,62,102,.7)] ring-1 ring-line md:px-8 md:pt-7" data-offer>
      <p class="mb-3 text-[15px] font-bold text-brand-600">${o.head}</p>
      <h2 class="font-display text-[23px] font-black leading-snug md:text-[28px]">בשביל ${o.who}</h2>
      ${o.pain && html`<p class="mb-4 mt-1 text-[17px] font-semibold leading-snug text-ink-2">${o.pain}</p>`}
      ${o.what && row('מה מקבלים', html`<p class="flex flex-wrap items-baseline justify-between gap-x-4 text-[20px] font-bold leading-snug">${o.what}${o.price && html`<b class="font-display text-[32px] font-black leading-none text-money">${o.price}</b>`}</p>`)}
      ${o.safe && row('ואם זה לא עובד', html`<p class="flex items-start gap-2 text-[18px] font-bold leading-snug"><${Icon} name="shield-check" size=${22} class="mt-0.5 shrink-0 text-brand-600" />${o.safe}</p>`)}
      ${o.why && row('למה אצלי', html`<p class="text-[17px] font-semibold leading-snug">${o.why}</p>`)}
      ${left && html`<${Missing} key=${left} a=${a} id=${left} onFix=${onFix} />`}
    </article>
    <div class="md:hidden"><${Actions} o=${o} onNext=${onNext} /></div>
    ${lines && html`<div class="md:col-span-2 md:-mt-4 md:justify-self-end"><button type="button" aria-expanded=${pitch} onClick=${() => setPitch(!pitch)} class="inline-flex items-center gap-1.5 text-[15px] font-bold text-muted hover:text-brand-600 cursor-pointer"><${Icon} name="file-text" size=${16} />הפיץ' המלא</button>
      ${pitch && html`<div class="rise mt-2 max-w-[560px] space-y-1.5 rounded-2xl bg-white p-4 text-[16px] leading-snug ring-1 ring-line">${BEATS.filter((b) => lines[b.id]).map((b) => html`<p key=${b.id}>${lines[b.id]}</p>`)}<button type="button" onClick=${() => copyText(BEATS.map((b) => lines[b.id]).filter(Boolean).join('\n'))} class="inline-flex items-center gap-1.5 pt-1 text-[14px] font-bold text-brand-600 cursor-pointer"><${Icon} name="copy" size=${15} />להעתיק</button></div>`}</div>`}
  </div>`;
}
const Actions = ({ o, onNext }) => html`<div class="flex flex-wrap items-center gap-3">
  <${Button} data-go onClick=${onNext} class="max-md:w-full">למי שולחים ראשון?<${Icon} name="arrow-left" size=${20} /><//>
  <button type="button" onClick=${() => copyText(textOf(o))} class=${cx('inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-[16px] font-bold ring-[1.5px] ring-line hover:ring-brand-600 cursor-pointer max-md:w-full')}><${Icon} name="copy" size=${17} />להעתיק את ההצעה</button>
</div>`;
