// The producer of the show (Amit 27.12): a dolphin with a headset and a clipboard. He is not one of the sharks and not
// the partner. His job: a few short questions backstage, a pass for the visitor, and the way in to the studio.
// Our own character, drawn in code, no name. He faces LEFT, to the chat. Only transforms and opacity move.
import { html, useState, useEffect, Icon, cx } from './lib.js';
import { play } from './sound.js';

const INK = '#1b2237';
const C = { skin: '#7dbdd2', shade: '#5799b4', belly: '#e2f1f5', shirt: '#24345c', hi: '#3b5185', trouser: '#46506b', gold: '#f2c14e' };
const Limb = ({ d, w = 24, c }) => html`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d=${d} stroke=${INK} stroke-width=${Number(w) + 6} /><path d=${d} stroke=${c} stroke-width=${w} /></g>`;

function Head({ mood, talk }) {
  const up = mood === 'happy' ? -4 : mood === 'think' ? -6 : 0;
  return html`<g class=${cx('producer-head', talk && 'is-talking')}>
    <path d="M22 118 C46 127 70 128 100 120 L102 140 C74 143 40 137 25 128 Z" fill="#7b2836" />
    <g class=${cx('producer-jaw', talk && 'is-talking', mood === 'happy' && !talk && 'is-open')}><path d="M19 121 C42 130 70 131 102 121 C112 132 112 146 100 149 C76 148 42 142 26 132 C20 128 17 124 19 121 Z" fill=${C.belly} stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g>
    <path d="M172 126 C180 68 150 26 110 28 C78 30 60 52 57 80 C54 92 44 97 30 101 C14 105 8 114 16 120 C40 128 70 129 92 122 C104 119 112 128 118 142 C124 156 132 164 142 163 C160 160 170 146 172 126 Z" fill=${C.skin} stroke=${INK} stroke-width="3.2" stroke-linejoin="round" />
    <path d="M92 122 C100 119 106 114 109 107" fill="none" stroke=${INK} stroke-width="3" stroke-linecap="round" />
    <path d="M70 58 C76 44 92 36 108 37" fill="none" stroke="#c9e6ef" stroke-width="6" stroke-linecap="round" opacity=".9" />
    <path d="M34 106 C42 104 48 101 53 97" fill="none" stroke=${C.shade} stroke-width="3" stroke-linecap="round" />
    <g class="shark-blink" style=${{ transformOrigin: '94px 84px' }}>
      <ellipse cx="73" cy="82" rx="8.5" ry="12" fill="#fff" stroke=${INK} stroke-width="2.6" /><ellipse cx="109" cy="84" rx="12.5" ry="14" fill="#fff" stroke=${INK} stroke-width="2.6" />
      <g class="shark-eye" style=${{ transform: mood === 'think' ? 'translate(1px, 5px)' : 'none' }}><circle cx="70.5" cy="83" r="5" fill=${INK} /><circle cx="105" cy="85" r="6.6" fill=${INK} /><circle cx="72" cy="80.5" r="1.7" fill="#fff" /><circle cx="107.5" cy="82" r="2.2" fill="#fff" /></g>
    </g>
    <g fill="none" stroke=${INK} stroke-width="4.5" stroke-linecap="round" class="shark-brow" style=${{ transform: `translateY(${up}px)` }}><path d="M64 64 Q72 59 80 63" /><path d="M98 63 Q109 56 121 64" /></g>
    <g fill="none" stroke-linecap="round"><path d="M149 92 C152 44 128 18 96 24" stroke=${INK} stroke-width="13" /><path d="M149 92 C152 44 128 18 96 24" stroke=${C.gold} stroke-width="7" /></g>
    <path d="M144 112 C132 154 104 166 76 157" fill="none" stroke=${INK} stroke-width="4" stroke-linecap="round" />
    <ellipse cx="72" cy="156" rx="9" ry="6.5" fill=${INK} /><circle cx="149" cy="101" r="19" fill=${INK} /><circle cx="149" cy="101" r="12" fill=${C.shirt} stroke=${C.gold} stroke-width="3.5" />
  </g>`;
}

// arm: 'rest' | 'up' (the sign for "going in"). x, y, width: his place inside the scene.
export function Producer({ mood = 'calm', talk = false, arm = 'rest', ...rest }) {
  return html`<svg viewBox="0 0 240 330" class="overflow-visible" role="img" aria-label="המפיק" ...${rest}>
    <ellipse cx="122" cy="320" rx="88" ry="8" fill="#0a1024" opacity=".4" />
    <path d="M170 236 C192 250 204 268 206 290 C216 292 230 300 236 312 C220 312 208 310 199 304 C190 312 178 316 164 314 C170 302 180 294 190 290 C188 274 178 262 160 256 Z" fill=${C.shade} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
    <path d="M172 196 C190 190 206 198 214 214 C200 214 186 220 178 232 Z" fill=${C.shade} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
    <${Limb} d="M98 262 L94 298" c=${C.trouser} /><${Limb} d="M142 262 L148 298" c=${C.trouser} />
    <g fill=${C.gold} stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M108 316 H70 C68 304 78 300 88 298 C98 294 108 298 108 306 Z" /><path d="M164 316 H126 C124 304 134 300 144 298 C154 294 164 298 164 306 Z" /></g>
    <g class="shark-breathe">
      <path d="M100 156 C72 166 62 188 60 216 L57 268 H183 L180 214 C178 184 164 166 146 156 Z" fill=${C.shirt} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      <path d="M100 157 L122 188 L146 157 Z" fill=${C.belly} stroke=${INK} stroke-width="2.4" stroke-linejoin="round" />
      <path d="M102 160 L128 212 L150 160" fill="none" stroke=${C.gold} stroke-width="5" stroke-linejoin="round" />
      <g transform="rotate(-3 128 232)"><rect x="107" y="210" width="42" height="42" rx="6" fill="#fffefb" stroke=${INK} stroke-width="2.6" /><path d="M107 222 V216 Q107 210 113 210 H143 Q149 210 149 216 V222 Z" fill=${C.gold} stroke=${INK} stroke-width="2.6" /><text x="128" y="242" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="14.5" fill=${INK}>הפקה</text></g>
      ${arm === 'up'
        ? html`<g><${Limb} d="M168 184 C196 190 208 172 206 146" c=${C.shirt} /><path d="M196 146 C190 128 194 108 208 96 C218 110 222 130 216 146 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g>`
        : html`<g><${Limb} d="M168 186 C188 198 192 216 180 232" c=${C.shirt} /><path d="M190 228 C188 244 172 254 156 250 C158 238 166 228 176 224 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g>`}
      <g transform="rotate(-9 56 226)"><rect x="22" y="188" width="62" height="78" rx="6" fill="#a9683d" stroke=${INK} stroke-width="3" /><rect x="29" y="198" width="48" height="61" rx="3" fill="#fffefb" stroke=${INK} stroke-width="2" /><rect x="42" y="182" width="22" height="13" rx="4" fill="#c3cbdb" stroke=${INK} stroke-width="2.4" /><path d="M35 212 l3 3 l6 -7 M35 227 l3 3 l6 -7" fill="none" stroke="#0038b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><path d="M50 212 h20 M50 227 h16 M36 243 h32" stroke="#a9b8d6" stroke-width="3.5" stroke-linecap="round" /></g>
      <${Limb} d="M74 186 C60 202 62 222 76 234" c=${C.shirt} /><path d="M86 228 C88 244 76 254 60 250 C58 240 64 230 74 226 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
    </g>
    <${Head} mood=${mood} talk=${talk} />
  </svg>`;
}

// Only the head, beside a line in the chat.
export const ProducerHead = ({ size = 42, mood }) => html`<span class="block shrink-0 overflow-hidden rounded-full bg-[#101b3d] ring-2 ring-white" style=${{ width: `${size}px`, height: `${size}px` }}><svg viewBox="4 8 182 182" class="block h-full w-full" aria-hidden="true"><${Head} mood=${mood} /></svg></span>`;

// Backstage: the studio door, with the sharks already behind its window. open = the door opens.
let made = 0; // the gradients need their own names: two scenes can be on one page, one of them hidden
const Seat = ({ x, d }) => html`<g class="backstage-fin" style=${{ animationDelay: `${d}ms` }}><path d=${`M${x - 13} 446 V318 Q${x - 13} 304 ${x} 304 Q${x + 13} 304 ${x + 13} 318 V446 Z`} fill="#0b1a44" /><path d=${`M${x - 7} 306 C${x - 5} 294 ${x + 2} 287 ${x + 11} 284 C${x + 7} 292 ${x + 7} 300 ${x + 8} 308 Z`} fill="#0b1a44" /></g>`;
export function Backstage({ box = '0 0 400 600', open = false, lit = false, class: cls = '', ...who }) {
  const [n] = useState(() => ++made);
  return html`<svg viewBox=${box} preserveAspectRatio="xMidYMid slice" class=${cx('block h-full w-full', cls)}>
    <defs>
      <linearGradient id=${`bsWall${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1433" /><stop offset="1" stop-color="#1c2c5c" /></linearGradient>
      <linearGradient id=${`bsSea${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb4f5" /><stop offset="1" stop-color="#2459bd" /></linearGradient>
      <radialGradient id=${`bsGlow${n}`}><stop offset="0" stop-color="#8fbcff" stop-opacity=".55" /><stop offset="1" stop-color="#8fbcff" stop-opacity="0" /></radialGradient>
    </defs>
    <rect x="-400" y="-200" width="1200" height="740" fill=${`url(#bsWall${n})`} />
    <path d=${Array.from({ length: 16 }, (_, i) => `M${-380 + i * 74} -200 V528`).join(' ')} stroke="#ffffff" stroke-opacity=".045" stroke-width="3" />
    <rect x="-400" y="526" width="1200" height="400" fill="#5b3720" /><path d="M-400 527 H800 M-400 556 H800 M-400 592 H800" stroke="#3e2413" stroke-width="3" />
    <circle cx="112" cy="330" r="210" fill=${`url(#bsGlow${n})`} class=${cx('transition-opacity duration-700', open || lit ? 'opacity-100' : 'opacity-60')} />
    <g stroke=${INK} stroke-width="4" stroke-linejoin="round">
      <rect x="22" y="208" width="180" height="320" rx="6" fill="#3e2413" />
      <rect x="34" y="220" width="156" height="308" fill=${`url(#bsSea${n})`} />
    </g>
    <g><${Seat} x=${70} d=${0} /><${Seat} x=${112} d=${500} /><${Seat} x=${154} d=${900} /><path d="M36 440 H188 V526 H36 Z" fill="#5b3720" /><path d="M36 470 H188" stroke="#3e2413" stroke-width="3" /></g>
    <g class="backstage-door" style=${{ transform: open ? 'scaleX(.16)' : 'none' }} stroke=${INK} stroke-width="4" stroke-linejoin="round">
      <path fill-rule="evenodd" d="M34 220 H190 V528 H34 Z M58 246 V346 H166 V246 Z" fill="#8a512c" />
      <rect x="58" y="246" width="108" height="100" rx="4" fill="none" stroke="#d9a21f" stroke-width="5" />
      <rect x="54" y="374" width="116" height="126" rx="8" fill="#7a4324" stroke="#5f3319" />
      <rect x="172" y="350" width="10" height="46" rx="5" fill="#f2c14e" stroke-width="3" />
    </g>
    <g><path d="M112 132 V150" stroke="#0a1024" stroke-width="5" /><rect x="34" y="148" width="156" height="42" rx="12" fill=${open || lit ? '#f2c14e' : '#fff2c9'} stroke=${INK} stroke-width="4" /><text x="112" y="176" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="20" fill=${INK}>${open || lit ? 'נכנסים!' : 'הכרישים בפנים'}</text></g>
    <g stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M352 -200 H820 V560 H372 C360 380 384 200 352 -200 Z" fill="#0038b8" /><path d="M392 -200 C408 160 390 360 400 560 M440 -200 C452 160 436 360 446 560 M500 -200 V560 M560 -200 V560" fill="none" stroke="#002a8c" stroke-width="7" /></g>
    <${Producer} x="168" y="232" width="232" height="319" ...${who} />
  </svg>`;
}

// The pass he hands over when the questions are done.
export const Pass = ({ name, field }) => html`<div class="pass-in relative w-[238px] pt-6" style=${{ transformOrigin: '50% 0' }}>
  <span class="absolute left-1/2 top-0 h-9 w-3.5 -translate-x-1/2 rounded-t-md bg-gold" aria-hidden="true"></span>
  <div class="relative overflow-hidden rounded-2xl bg-white text-center shadow-[0_14px_28px_-16px_rgba(27,34,55,.7)] ring-[2.5px] ring-ink">
    <p class="bg-brand-600 pb-2 pt-3.5 font-display text-[15px] font-black text-white"><span class="absolute left-1/2 top-1.5 h-1.5 w-10 -translate-x-1/2 rounded-full bg-white/80" aria-hidden="true"></span>כניסה לאולפן</p>
    <p class="break-words px-3 pt-3 font-display text-[30px] font-black leading-none">${name || 'הפיץ\' הראשון'}</p>
    <p class="line-clamp-2 px-4 pb-3 pt-1.5 text-[16px] font-semibold leading-snug text-ink-2">${field || 'מול שלושה כרישים'}</p>
    <p class="flex items-center justify-center gap-1.5 border-t-2 border-dashed border-line py-2 text-[13.5px] font-bold text-muted"><${Icon} name="badge-check" size=${16} class="text-brand-600" />אושר על ידי המפיק</p>
  </div>
</div>`;

// "3, 2, 1": he opens the door. A tap goes straight in.
export function Entry({ onDone }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onDone();
    play('tick');
    const ids = [setTimeout(() => (setN(2), play('tick')), 650), setTimeout(() => (setN(1), play('tick')), 1300), setTimeout(() => setN(0), 1950), setTimeout(onDone, 2650)];
    return () => ids.forEach(clearTimeout);
  }, []);
  return html`<button type="button" data-go onClick=${onDone} aria-label="להיכנס עכשיו" class="fixed inset-x-0 bottom-0 top-16 z-40 block overflow-hidden bg-[#0b1433] cursor-pointer">
    <span class="entry-zoom absolute inset-0 block"><${Backstage} box=${innerWidth < 768 ? '10 40 390 620' : '-250 140 900 460'} arm="up" mood="happy" lit open=${n === 0} /></span>
    <span class="absolute right-[4%] top-[4%] flex w-[46%] flex-col items-center gap-1 text-white md:right-[5%] md:top-[28%] md:w-[26%]" role="status">
      <span class="whitespace-nowrap rounded-full bg-[#0b1433] px-4 py-1.5 font-display text-[19px] font-black md:px-6 md:text-[28px]">${n ? 'שקט באולפן' : 'בהצלחה!'}</span>
      ${n > 0 && html`<b key=${n} class="count-pop font-display text-[96px] font-black leading-none text-gold md:text-[170px]" style=${{ textShadow: '0 6px 0 #0b1433' }}>${n}</b>`}
    </span>
  </button>`;
}
