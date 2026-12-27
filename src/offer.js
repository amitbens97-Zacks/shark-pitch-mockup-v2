// The partner's offer (Amit 27.12): not a list of what is inside. Three things of value, one for each point the sharks
// raised, each with one picture from the visitor's own business (kits.js), and one price. The payment opens on this
// same screen (PayDialog in deal.js). The full list of the steps is in "?" only.
import { html, useState, useEffect, useMemo, Icon, cx } from './lib.js';
import { PANEL, PRICE, REMINDER, FIRST_CHARGE, HERO } from './data.js';
import { SharkHead } from './arena.js';
import { Mark } from './logo.js';
import { kitOf } from './kits.js';
import { play } from './sound.js';

// ask = the shark's question, t = what it turns into, g = how.
const VALUE = [
  { who: 0, ask: 'מי זה, בדיוק?', t: 'רואים מיד למי זה', g: 'שם, מסר ודף שמסבירים במקומך.' },
  { who: 2, ask: 'למה שאשלם על זה?', t: 'קשה להגיד לך לא', g: 'הצעה, מחיר, ותשובה ל"אני אחשוב על זה".' },
  { who: 1, ask: 'איך הייתי מגיע אליך?', t: 'דרך קבועה ללקוחות', g: 'מה עושים בכל שבוע, ולמי חוזרים היום.' },
];
const PIC = {
  0: (k) => html`<div class="relative flex h-full flex-col justify-end overflow-hidden rounded-2xl p-3 text-white md:p-4" style=${{ background: k.photo ? `linear-gradient(#2f346f33, #2f346ff2 78%), url(${HERO}) center/cover` : `linear-gradient(140deg, ${k.c[0]}, ${k.c[1]})` }}>
    <span class="absolute end-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-white p-1 md:h-12 md:w-12"><${Mark} id=${k.id} c=${k.c} letter=${k.letter} src=${k.logo} class="h-full max-w-full" /></span>
    <b class="font-display text-[14.5px] font-black leading-tight md:text-[21px]">${k.tag}</b>
    <span class="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug max-md:hidden">ל${k.who || k.people}</span>
    <span class="mt-2 w-fit rounded-full px-2.5 py-1 text-[11px] font-bold leading-none md:px-3.5 md:py-2 md:text-[13px]" style=${{ background: k.c[1], boxShadow: '0 0 0 1.5px #ffffff66' }}>${k.goods ? 'להזמנה' : `ל${k.ses[4]}`}</span>
  </div>`,
  2: (k) => html`<div class="flex h-full flex-col justify-center rounded-2xl bg-white p-3 ring-1 ring-line md:p-4">
    <b class="font-display text-[14px] font-black leading-tight md:text-[19px]">${k.core}</b>
    <span class="mt-0.5 text-[12px] font-semibold leading-snug text-muted md:text-[15px]">${k.unit}</span>
    <b class="my-1 font-display text-[23px] font-black leading-none text-money md:my-2.5 md:text-[40px]">${k.money}</b>
    <span class="flex items-start gap-1 text-[11.5px] font-bold leading-tight md:gap-1.5 md:text-[14.5px] md:leading-snug"><${Icon} name="shield-check" size=${15} class="shrink-0 text-brand-600" /><span class="line-clamp-3">${k.safe}</span></span>
  </div>`,
  1: (k) => html`<div class="flex h-full flex-col justify-center gap-1.5 rounded-2xl bg-white p-2.5 ring-1 ring-line md:gap-2.5 md:p-4">
    ${[['א׳', `הודעה ל-20 ${k.people}`, true], ['ב׳', '4 שיחות', true], ['ה׳', 'לחזור להילה', false]].map(([d, t, ok]) => html`<span key=${d} class=${cx('flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-[12px] font-bold leading-tight md:gap-2.5 md:px-3 md:py-2.5 md:text-[16px]', ok ? 'bg-canvas text-muted' : 'bg-gold/30 ring-[1.5px] ring-gold')}><b class="font-display">${d}</b><span class="min-w-0 flex-1">${t}</span>${ok && html`<${Icon} name="check" size=${15} class="shrink-0 text-brand-600" />`}</span>`)}
  </div>`,
};

export function BigOffer({ a, said, onPay, onLater }) {
  const kit = useMemo(() => kitOf(a, said), [a, said]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [full, setFull] = useState(calm ? 3 : 0); // one shark after the other is in
  useEffect(() => {
    if (calm) return;
    const ids = [0, 1, 2].map((k) => setTimeout(() => (setFull(k + 1), play('nod')), 900 + k * 800));
    return () => ids.forEach(clearTimeout);
  }, []);
  const pay = (cls) => html`<button type="button" onClick=${onPay} class=${cx('fb-btn fb-btn-primary fb-btn-pencil items-center justify-center gap-2 cursor-pointer', cls)}><${Icon} name="handshake" size=${22} />להתחיל ב-1 ₪</button>`;
  return html`<div class="mx-auto flex min-h-full max-w-[1120px] flex-col justify-center px-4 py-5 max-md:pb-28 md:px-8">
    <h1 class="fb-h1 text-[25px] leading-tight md:text-center md:text-[44px]">מה שהם ביקשו, <span class="fb-marker">נבנה ביחד.</span></h1>
    <p class="mb-3 mt-1 text-[14.5px] font-semibold text-muted md:mb-6 md:mt-2 md:text-center md:text-[17px]">הדמיה, מהעסק שלך</p>
    <div class="grid gap-3 md:grid-cols-3 md:gap-5">
      ${VALUE.map((v, k) => html`<section key=${v.who} data-value class="rise flex gap-3 rounded-3xl bg-[#eef3fd] p-3 ring-1 ring-brand-200 md:flex-col md:gap-4 md:p-4" style=${{ animationDelay: `${k * 160}ms` }}>
        <div class="min-w-0 flex-1 md:flex-none">
          <p class="mb-1.5 flex items-center gap-2 md:mb-3"><${SharkHead} id=${PANEL[v.who].id} mood=${full > k ? 'smile' : 'listen'} size=${44} /><span class="min-w-0 flex-1 text-[14px] font-bold leading-tight text-muted md:text-[16px]">"${v.ask}"</span>${full > k && html`<span class="shelf-pop shrink-0 rounded-lg bg-gold px-2 py-0.5 font-display text-[13px] font-black text-[#111a35] max-md:hidden">בפנים</span>`}</p>
          <h2 class="font-display text-[20px] font-black leading-tight md:text-[25px]">${v.t}</h2>
          <p class="mt-1 text-[15px] font-semibold leading-snug text-ink-2 md:min-h-[46px] md:text-[17px]">${v.g}</p>
        </div>
        <div class="min-h-[118px] w-[138px] shrink-0 md:h-[204px] md:w-full">${PIC[v.who](kit)}</div>
      </section>`)}
    </div>
    <div class="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 md:mt-7">
      <p class="flex items-center gap-3 max-md:hidden"><b class="font-display text-[66px] font-black leading-none text-brand-600">1 ₪</b><span class="text-[18px] font-bold leading-tight">לכל החודש<br />הראשון</span></p>
      ${pay('inline-flex max-md:!hidden !px-9')}
    </div>
    <p class="mt-3 text-center text-[14.5px] font-semibold text-muted">אחר כך ${PRICE.month} ₪ לחודש, החל מ-${FIRST_CHARGE}. תזכורת ב-${REMINDER}, וביטול בקליק.</p>
    <button type="button" onClick=${onLater} class="mx-auto mt-2 px-4 py-1.5 text-[15px] font-bold text-muted hover:text-brand-600 cursor-pointer">לא עכשיו</button>
    <div class="pb-safe fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-line bg-white px-4 py-2.5 md:hidden">
      <span class="leading-tight"><b class="block font-display text-[26px] font-black leading-none text-brand-600">1 ₪</b><span class="text-[13px] font-bold text-muted">לחודש הראשון</span></span>
      ${pay('ms-auto inline-flex !h-12 !px-5 !text-[17px]')}
    </div>
  </div>`;
}
