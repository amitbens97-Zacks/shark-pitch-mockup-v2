// The partner's offer (Amit 27.12, second round): the living simulations are back, because they show the value; what went
// away is the long rail of 12 chapters. Three groups, one for each question the sharks asked. Each says what he has now
// (one sentence, one offer, one message) and what gets built, in three results. One simulation at a time (sims.js), from his own
// business (kits.js). It plays by itself until touched. The price stays at the bottom; the payment opens on this
// same screen (PayDialog in deal.js). The full list of the steps is in "?" only.
import { html, useState, useEffect, useMemo, useRef, Icon, cx } from './lib.js';
import { PANEL, PRICE, REMINDER, FIRST_CHARGE, partsOf } from './data.js';
import { SharkHead } from './arena.js';
import { SIMS } from './sims.js';
import { kitOf } from './kits.js';

// ask = the shark's question, now = what the pitch gave, get = [the step whose simulation is shown, the result].
const VALUE = [
  { who: 0, ask: 'מי זה, בדיוק?', t: 'מבינים שזה בשבילם', now: () => 'משפט אחד שאומר למי זה', get: [[9, 'דף שמקבל פניות גם בלילה'], [6, 'שם ולוגו שזוכרים'], [7, 'תשובות מוכנות לכל היסוס']] },
  { who: 2, ask: 'למה שאשלם על זה?', t: 'קשה להגיד לך לא', now: (a) => (partsOf(a.offer).price ? 'הצעה אחת, עם מחיר אחד' : 'הצעה אחת'), get: [[8, 'הצעה ששווה יותר מהמחיר'], [3, 'סל מוצרים, מהקטן לגדול'], [12, 'אימון לפני שיחת מכירה']] },
  { who: 1, ask: 'איך הייתי מגיע אליך?', t: 'דרך קבועה ללקוחות', now: () => 'הודעה אחת, לאדם אחד', get: [[10, 'חודש שלם של תוכן'], [11, 'מה עושים בכל יום'], [14, 'למי חוזרים היום, ומי שילם']] },
];
const STOPS = VALUE.flatMap((v, g) => v.get.map((_, i) => [g, i]));
const PER = 5200; // ms for each simulation

export function BigOffer({ a, said, onPay, onLater }) {
  const kit = useMemo(() => kitOf(a, said), [a, said]);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [g, i] = STOPS[at];
  const v = VALUE[g];
  const Sim = SIMS[v.get[i][0]];
  useEffect(() => {
    if (!auto) return;
    const id = setTimeout(() => (at < STOPS.length - 1 ? setAt(at + 1) : setAuto(false)), PER);
    return () => clearTimeout(id);
  }, [at, auto]);
  const view = useRef();
  const open = (group, k = 0, below) => {
    setAuto(false);
    setAt(group * 3 + k);
    const main = document.querySelector('main');
    if (below && innerWidth < 768) main.scrollBy({ top: view.current.getBoundingClientRect().top - main.getBoundingClientRect().top - 14, behavior: 'smooth' }); // on a phone the list is under the picture
  };
  const pay = (cls) => html`<button type="button" onClick=${onPay} class=${cx('fb-btn fb-btn-primary fb-btn-pencil inline-flex items-center justify-center gap-2 cursor-pointer', cls)}><${Icon} name="handshake" size=${22} />להתחיל ב-1 ₪</button>`;
  const later = (cls) => html`<button type="button" onClick=${onLater} class=${cx('px-3 py-2 text-[15px] font-bold text-muted hover:text-brand-600 cursor-pointer', cls)}>לא עכשיו</button>`;
  const terms = `אחר כך ${PRICE.month} ₪ לחודש, החל מ-${FIRST_CHARGE}. תזכורת ב-${REMINDER}, וביטול בקליק.`;
  return html`<div class="flex min-h-full flex-col">
    <div class="mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center px-4 py-3.5 md:px-8 md:py-3">
      <h1 class="fb-h1 mb-3 whitespace-nowrap text-[20.5px] leading-tight md:text-center md:text-[36px]">יש לך פיץ'. <span class="fb-marker">עכשיו בונים את העסק.</span></h1>
      <div role="tablist" aria-label="מה נבנה" class="mb-3 grid grid-cols-3 gap-2 md:gap-3">
        ${VALUE.map((x, k) => html`<button key=${x.who} type="button" role="tab" data-value aria-selected=${k === g} onClick=${() => open(k)} class=${cx('flex items-center gap-3 rounded-2xl p-2 text-center transition-colors cursor-pointer max-md:flex-col max-md:gap-1.5 md:px-3.5 md:py-2.5 md:text-start', k === g ? 'bg-brand-600 text-white' : 'bg-white ring-1 ring-line hover:ring-brand-600')}>
          <${SharkHead} id=${PANEL[x.who].id} mood=${k === g ? 'smile' : 'listen'} size=${42} />
          <span class="min-w-0"><span class=${cx('block text-[14px] font-semibold leading-tight max-md:hidden', k === g ? 'text-white/85' : 'text-muted')}>"${x.ask}"</span><b class="block font-display text-balance text-[14px] font-black leading-tight md:mt-0.5 md:text-[19px]">${x.t}</b></span>
        </button>`)}
      </div>
      <section role="tabpanel" class="grid gap-3 rounded-3xl bg-[#eef3fd] p-3.5 ring-1 ring-brand-200 md:grid-cols-[292px_minmax(0,1fr)] md:gap-6 md:p-4 md:ps-5">
        <div ref=${view} class="md:hidden"><p class="flex items-center gap-2 text-[14.5px] font-semibold text-muted"><${Icon} name="check" size=${16} class="shrink-0" />יש לך: ${v.now(a)}</p><h2 key=${at} class="rise mt-1 font-display text-[21px] font-black leading-tight">${v.get[i][1]}</h2></div>
        <div key=${g} class="rise flex flex-col max-md:order-3 md:justify-center">
          <p class="flex items-center gap-2 text-[16px] font-semibold text-muted max-md:hidden"><${Icon} name="check" size=${17} class="shrink-0" /><span>יש לך: ${v.now(a)}</span></p>
          <p class="mb-2 mt-2.5 font-display text-[19px] font-black leading-tight text-brand-700 md:mb-3 md:mt-4 md:text-[22px]">מה נבנה ביחד</p>
          <div class="flex flex-col gap-2">${v.get.map(([step, t], k) => html`<button key=${step} type="button" data-build aria-pressed=${k === i} onClick=${() => open(g, k, true)} class=${cx('relative flex min-h-[46px] items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2 text-start text-[16.5px] font-bold leading-snug cursor-pointer md:min-h-[58px] md:text-[18px]', k === i ? 'bg-white ring-2 ring-brand-600' : 'bg-white/60 text-ink-2 hover:bg-white')}>
            <span class=${cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', k === i ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-700')}><${Icon} name="play" size=${13} /></span>${t}
            ${k === i && auto && html`<span key=${at} class="rail-fill absolute inset-x-0 bottom-0 h-[3px] bg-gold" style=${{ animationDuration: `${PER}ms` }}></span>`}
          </button>`)}</div>
          <p class="mt-3 flex items-center gap-1.5 text-[14px] font-semibold text-muted"><${Icon} name="eye" size=${15} />הדמיה, מהעסק שלך</p>
        </div>
        <div class="min-w-0" onPointerDown=${() => setAuto(false)}>
          <div key=${at} class="flex min-h-[336px] flex-col justify-center"><${Sim} k=${kit} /></div>
        </div>
      </section>
      <p class="mt-3 text-center text-[14px] font-semibold text-muted md:hidden">${terms}</p>
      ${later('mx-auto mt-0.5 md:hidden')}
    </div>
    <div class="pb-safe sticky bottom-0 z-20 border-t border-line bg-white">
      <div class="mx-auto flex max-w-[1160px] items-center gap-3 px-4 py-2.5 md:gap-5 md:px-8 md:py-3">
        <b class="shrink-0 whitespace-nowrap font-display text-[34px] font-black leading-none text-brand-600 md:text-[48px]">1 ₪</b>
        <span class="leading-tight"><b class="block text-[14.5px] md:text-[18px]">לכל החודש הראשון</b><span class="text-[14px] font-semibold text-muted max-md:hidden">${terms}</span></span>
        ${later('ms-auto max-md:hidden')}${pay('max-md:ms-auto !h-12 !px-4 !text-[16.5px] md:!h-14 md:!px-8 md:!text-[19px]')}
      </div>
    </div>
  </div>`;
}
