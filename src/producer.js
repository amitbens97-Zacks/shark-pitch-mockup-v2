// The producer of the show (Amit 27.12): a dolphin with a headset, a crew jacket and a clipboard. He is not one of the
// sharks and not the partner. His job: a few short questions backstage, a pass for the visitor, and the way in to the studio.
// Our own character, drawn in code, no name. He faces LEFT, to the chat. Only transforms and opacity move.
import { html, useState, useEffect, Icon, cx } from './lib.js';
import { play } from './sound.js';

const INK = '#1b2237';
const C = { skin: '#79c2dc', cape: '#4d9cc0', deep: '#3b83a8', belly: '#e6f4f9', under: '#cfe6ee', jacket: '#24345c', dark: '#1a2647', hi: '#41588f', tee: '#fffefb', jeans: '#5a7bb8', gold: '#f2c14e' };
const Limb = ({ d, w = 24, c }) => html`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d=${d} stroke=${INK} stroke-width=${Number(w) + 6} /><path d=${d} stroke=${c} stroke-width=${w} /></g>`;

// mood: calm | happy | think. talk: the lower beak moves.
function Head({ mood, talk }) {
  const happy = mood === 'happy';
  const think = mood === 'think';
  const eye = (x, y, rx, ry, p) => html`<g>
    <ellipse cx=${x} cy=${y} rx=${rx} ry=${ry} fill="#fff" stroke=${INK} stroke-width="2.6" />
    <g class="shark-eye" style=${{ transform: think ? 'translate(-1px, 5px)' : 'none' }}><ellipse cx=${x - 2.5} cy=${y + 1} rx=${p} ry=${p * 1.18} fill=${INK} /><circle cx=${x} cy=${y - p * 0.45} r=${p * 0.36} fill="#fff" /><circle cx=${x - p * 0.75} cy=${y + p * 0.65} r=${p * 0.18} fill="#fff" /></g>
    <path d=${`M${x - rx - 1} ${y - ry * 0.35} Q${x} ${y - ry * 1.75} ${x + rx + 1} ${y - ry * 0.35}`} fill="none" stroke=${INK} stroke-width="4" stroke-linecap="round" />
  </g>`;
  return html`<g class=${cx('producer-head', talk && 'is-talking')}>
    <path d="M60 124 C74 146 98 166 128 170 C158 170 174 150 178 118 L120 96 Z" fill=${C.belly} stroke=${INK} stroke-width="3.2" stroke-linejoin="round" />
    <path d="M84 146 C98 160 114 167 130 168 C152 168 166 154 172 134 C160 148 142 154 124 152 C108 151 94 149 84 146 Z" fill=${C.under} />
    <path d="M26 115 C46 122 74 122 100 114 C108 124 104 138 92 141 C68 142 42 136 28 126 Z" fill="#8c2f42" stroke=${INK} stroke-width="3" stroke-linejoin="round" />
    <path d="M52 132 C64 124 82 124 94 132 C88 139 66 139 52 132 Z" fill="#e8848f" />
    <g class=${cx('producer-jaw', talk ? 'is-talking' : happy && 'is-open')}><path d="M22 113 C44 122 72 122 102 113 C108 122 104 135 90 136 C64 136 36 130 25 121 C21 118 20 115 22 113 Z" fill=${C.belly} stroke=${INK} stroke-width="3" stroke-linejoin="round" /><path d="M34 125 C52 132 74 134 92 132" fill="none" stroke=${C.under} stroke-width="4" stroke-linecap="round" /></g>
    <path d="M180 120 C188 62 156 20 110 20 C76 20 55 43 53 73 C52 84 44 89 33 91 C18 94 11 101 13 108 C15 115 26 117 42 118 C62 119 82 117 98 111 C110 107 120 111 126 121 C134 134 138 146 150 152 C168 150 178 138 180 120 Z" fill=${C.skin} />
    <path d="M180 120 C188 62 156 20 110 20 C90 20 74 28 64 41 C98 30 132 42 146 72 C154 92 153 118 158 149 C170 145 178 134 180 120 Z" fill=${C.cape} />
    <path d="M180 120 C188 62 156 20 110 20 C76 20 55 43 53 73 C52 84 44 89 33 91 C18 94 11 101 13 108 C15 115 26 117 42 118 C62 119 82 117 98 111 C110 107 120 111 126 121 C134 134 138 146 150 152 C168 150 178 138 180 120 Z" fill="none" stroke=${INK} stroke-width="3.2" stroke-linejoin="round" />
    <path d="M98 111 C106 108 112 101 113 94" fill="none" stroke=${INK} stroke-width="3.2" stroke-linecap="round" />
    <path d="M36 97 C44 96 51 93 56 88" fill="none" stroke=${C.deep} stroke-width="2.8" stroke-linecap="round" />
    <path d="M66 52 C70 45 77 39 86 36" fill="none" stroke="#d9f1f9" stroke-width="7" stroke-linecap="round" />
    <ellipse cx="129" cy="101" rx="10" ry="6" fill="#ef9aa5" opacity=".55" />
    <g class="shark-blink" style=${{ transformOrigin: '94px 78px' }}>${eye(73, 74, 9.5, 13.5, 6)}${eye(108, 77, 14, 16.5, 8.2)}</g>
    <g fill="none" stroke=${C.dark} stroke-width="5" stroke-linecap="round" class="shark-brow" style=${{ transform: `translateY(${happy ? -4 : think ? -1 : 0}px)` }}><path d=${think ? 'M61 52 Q69 50 79 54' : 'M62 53 Q69 46 79 50'} /><path d=${think ? 'M96 49 Q108 40 122 45' : 'M96 50 Q109 42 122 51'} /></g>
    <g fill="none" stroke-linecap="round"><path d="M158 86 C160 42 138 14 100 13" stroke=${INK} stroke-width="13" /><path d="M158 86 C160 42 138 14 100 13" stroke=${C.gold} stroke-width="7" /></g>
    <path d="M154 112 C146 142 120 156 86 151" fill="none" stroke=${INK} stroke-width="4" stroke-linecap="round" /><rect x="68" y="143" width="22" height="13" rx="6.5" fill=${INK} /><path d="M73 147 h8" stroke="#6b7794" stroke-width="2.4" stroke-linecap="round" />
    <ellipse cx="158" cy="97" rx="17" ry="21" fill=${INK} /><ellipse cx="160" cy="97" rx="12" ry="15.5" fill=${C.gold} /><ellipse cx="161" cy="97" rx="7" ry="10" fill=${C.jacket} />
  </g>`;
}

// arm: 'rest' (writing on the clipboard) | 'up' (the sign for "going in"). x, y, width: his place inside the scene.
export function Producer({ mood = 'calm', talk = false, arm = 'rest', ...rest }) {
  return html`<svg viewBox="0 0 240 340" class="overflow-visible" role="img" aria-label="המפיק" ...${rest}>
    <ellipse cx="122" cy="331" rx="92" ry="8" fill="#0a1024" opacity=".45" />
    <g fill=${C.cape} stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M168 244 C196 250 212 270 212 298 L198 300 C196 282 184 270 162 268 Z" /><path d="M205 294 C216 288 232 292 240 304 C228 304 216 308 207 317 C198 309 184 306 172 309 C178 297 192 289 205 294 Z" /></g>
    <path d="M170 200 C186 186 208 188 220 204 C204 206 192 216 184 232 Z" fill=${C.cape} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
    <${Limb} d="M99 266 L96 304" w="27" c=${C.jeans} /><${Limb} d="M143 266 L148 304" w="27" c=${C.jeans} />
    <path d="M83 300 h27 M134 300 h27" stroke="#a9c0ea" stroke-width="7" />
    ${[[62, 0], [115, 0]].map(([x]) => html`<g key=${x} transform=${`translate(${x} 0)`} stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M0 322 C0 312 8 309 17 307 L24 302 H44 C50 306 50 314 49 322 Z" fill=${C.gold} /><path d="M-2 321 H50 V326 Q50 330 46 330 H2 Q-2 330 -2 326 Z" fill="#fffefb" /><path d="M18 307 l5 6 M25 303 l5 6" fill="none" stroke="#fffefb" stroke-width="2.6" stroke-linecap="round" /></g>`)}
    <g class="shark-breathe">
      <path d="M98 160 C74 166 61 184 58 212 L55 272 H187 L183 212 C180 184 166 166 146 160 Z" fill=${C.jacket} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      <path d="M101 160 C97 196 96 236 99 270 H141 C146 236 146 196 143 160 C130 172 114 172 101 160 Z" fill=${C.tee} />
      <path d="M101 160 C97 196 96 236 99 270 M143 160 C146 196 146 236 141 270" fill="none" stroke=${INK} stroke-width="2.6" /><path d="M94 180 C92 210 92 240 94 262 M151 180 C153 210 152 240 149 262" fill="none" stroke=${C.gold} stroke-width="2.6" stroke-dasharray="4 4" />
      <path d="M55 258 H98 V272 H55 Z M142 258 H187 V272 H142 Z" fill=${C.dark} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      <path d="M98 160 C88 166 86 178 92 188 L110 174 Z M146 160 C156 166 158 178 152 188 L134 174 Z" fill=${C.hi} stroke=${INK} stroke-width="2.6" stroke-linejoin="round" />
      <path d="M106 170 L122 200 L139 170" fill="none" stroke="#0038b8" stroke-width="5" stroke-linejoin="round" />
      <g transform="translate(0 -16) rotate(3 122 236)"><rect x="100" y="211" width="44" height="46" rx="6" fill="#fffefb" stroke=${INK} stroke-width="2.6" /><path d="M100 225 V217 Q100 211 106 211 H138 Q144 211 144 217 V225 Z" fill="#0038b8" stroke=${INK} stroke-width="2.6" /><path d="M116 217.5 h12" stroke="#fff" stroke-width="3" stroke-linecap="round" /><text x="122" y="246" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="15" fill=${INK}>הפקה</text></g>
      <g stroke=${INK} stroke-width="2.6" stroke-linejoin="round"><path d="M168 222 V206" stroke-width="4" stroke-linecap="round" /><rect x="156" y="221" width="22" height="34" rx="4" fill="#39435e" /><path d="M161 230 h12 M161 235 h12 M161 240 h12" stroke="#93a3c6" stroke-width="2" /><circle cx="162" cy="248" r="2" fill=${C.gold} stroke="none" /></g>
      <${Limb} d="M72 186 C52 200 46 222 58 238" w="26" c=${C.jacket} />
      <g transform="rotate(-8 52 232)"><rect x="14" y="190" width="68" height="86" rx="7" fill="#b57743" stroke=${INK} stroke-width="3" /><rect x="21" y="201" width="54" height="68" rx="3" fill="#fffefb" stroke=${INK} stroke-width="2" /><rect x="36" y="183" width="24" height="14" rx="4" fill="#c3cbdb" stroke=${INK} stroke-width="2.4" /><path d="M28 215 l4 4 l7 -8 M28 231 l4 4 l7 -8" fill="none" stroke="#0038b8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M45 215 h22 M45 231 h17 M29 247 h34 M29 257 h22" stroke="#a9b8d6" stroke-width="3.4" stroke-linecap="round" /></g>
      <path d="M42 252 C32 254 26 264 30 274 C42 280 56 276 63 267 C67 257 62 249 54 247 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" />
      ${arm === 'up'
        ? html`<g class="producer-wave"><${Limb} d="M172 186 C202 194 216 176 214 148" w="26" c=${C.jacket} /><path d="M200 150 L229 148" stroke=${C.gold} stroke-width="6" /><path d="M203 144 C192 142 186 132 188 122 C196 122 202 126 206 132 C204 112 208 94 220 84 C232 98 236 122 227 143 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g>`
        : html`<g><${Limb} d="M170 190 C194 210 186 246 154 248 L112 248" w="26" c=${C.jacket} /><g transform="translate(0 20)"><g class=${cx(mood === 'think' && 'shark-write')}><path d="M66 236 L88 208 L95 214 L73 241 L64 245 Z" fill=${C.gold} stroke=${INK} stroke-width="2.4" stroke-linejoin="round" /><path d="M104 214 C92 210 80 214 76 224 C78 236 92 242 106 242 Z" fill=${C.skin} stroke=${INK} stroke-width="3" stroke-linejoin="round" /></g></g><path d="M108 234 V262" stroke=${C.gold} stroke-width="6" /></g>`}
    </g>
    <${Head} mood=${mood} talk=${talk} />
  </svg>`;
}

// Only the head, beside a line in the chat.
export const ProducerHead = ({ size = 46, mood }) => html`<span class="block shrink-0 overflow-hidden rounded-full bg-[#1f3f8f] ring-2 ring-white" style=${{ width: `${size}px`, height: `${size}px` }}><svg viewBox="4 2 182 182" class="block h-full w-full" aria-hidden="true"><${Head} mood=${mood} /></svg></span>`;

// ---------- backstage ----------
// The same sharks as at the table (arena.js), seen against the light: the fin, two bright eyes and the teeth.
const Shade = ({ x, y = 250, s = 0.5, d = 0, dim }) => html`<g transform=${`translate(${x - 120 * s} ${y}) scale(${s})`} class=${cx('transition-opacity duration-300', dim && 'opacity-0')}><g class="backstage-shark" style=${{ animationDelay: `${d}ms` }}>
  <path d="M40 120 C40 96 60 88 120 88 C180 88 200 96 200 120 L204 296 H36 Z" fill="#15296b" />
  <path d="M94 164 C70 168 54 180 50 206 L46 290 H194 L190 206 C186 180 170 168 146 164 Z" fill="#0b1740" />
  <path d="M94 40 C98 6 122 -18 160 -26 C146 -4 144 18 150 44 Z M120 26 C84 26 62 56 60 96 C54 104 44 110 34 112 C44 122 56 124 64 122 C72 150 92 168 120 168 C148 168 168 150 176 122 C184 124 196 122 206 112 C196 110 186 104 180 96 C178 56 156 26 120 26 Z" fill="#0b1740" />
  <g class="shark-blink" style=${{ transformOrigin: '120px 92px', animationDelay: `${d * 3}ms` }}><path d="M80 80 L112 94 C108 104 88 104 80 80 Z M160 80 L128 94 C132 104 152 104 160 80 Z" fill="#fff6cf" /><circle cx="99" cy="93" r="4" fill="#0b1740" /><circle cx="141" cy="93" r="4" fill="#0b1740" /></g>
  <path d="M76 120 C100 132 140 132 164 120 C158 144 142 154 120 154 C98 154 82 144 76 120 Z" fill="#fff" /><path d="M78 124 L88 138 L98 128 L109 143 L120 130 L131 143 L142 128 L152 138 L162 124 M92 146 L100 138 L110 149 L120 139 L130 149 L140 138 L148 146" fill="none" stroke="#0b1740" stroke-width="4" stroke-linejoin="round" />
</g></g>`;
const Swim = () => html`<g class="backstage-swim"><g transform="translate(0 214) scale(.36)" fill="#1b4aa6"><path d="M40 45 C24 40 10 22 -10 2 C-10 24 -2 42 4 53 C-2 64 -4 76 -4 88 C10 78 24 66 40 59 Z" /><path d="M126 28 C118 12 106 0 90 -8 C94 8 92 20 86 32 Z M124 72 C112 88 98 100 80 108 C86 92 90 80 98 70 Z" /><path d="M210 50 C194 34 158 24 118 25 C82 26 52 38 24 47 L24 58 C50 66 88 78 124 78 C164 78 194 68 210 50 Z" /></g></g>`;
const BULBS = [...Array.from({ length: 11 }, (_, i) => [12, 508 - i * 31]), ...Array.from({ length: 7 }, (_, i) => [30 + i * 30, 182]), ...Array.from({ length: 11 }, (_, i) => [228, 198 + i * 31])];

let made = 0; // the gradients need their own names: two scenes can be on one page, one of them hidden
const Leaf = ({ left, open }) => {
  const x = left ? 20 : 120;
  return html`<g class="backstage-door" style=${{ transformOrigin: `${left ? 20 : 220}px 360px`, transform: open ? 'scaleX(.1)' : 'none' }} stroke=${INK} stroke-width="3.5" stroke-linejoin="round">
    <path fill-rule="evenodd" d=${`M${x} 194 H${x + 100} V528 H${x} Z M${x + 13} 230 V346 H${x + 87} V230 Z`} fill="#9a5c33" />
    <rect x=${x + 13} y="230" width="74" height="116" rx="3" fill="none" stroke="#e8b44a" stroke-width="6" /><path d=${`M${x + 20} 300 L${x + 52} 236 M${x + 20} 326 L${x + 66} 236`} stroke="#fff" stroke-width="5" opacity=".16" />
    <rect x=${x + 15} y="378" width="70" height="124" rx="7" fill="#85492a" stroke="#6b3a1f" /><path d=${`M${x + 22} 386 H${x + 78}`} stroke="#b57743" stroke-width="3" />
    <rect x=${left ? x + 88 : x + 4} y="356" width="8" height="54" rx="4" fill="#f2c14e" stroke-width="2.6" />
  </g>`;
};
export function Backstage({ box = '0 0 400 640', open = false, lit = false, class: cls = '', ...who }) {
  const [n] = useState(() => ++made);
  const on = open || lit;
  return html`<svg viewBox=${box} preserveAspectRatio="xMidYMid slice" class=${cx('block h-full w-full', cls)}>
    <defs>
      <linearGradient id=${`bsWall${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1230" /><stop offset="1" stop-color="#22356c" /></linearGradient>
      <linearGradient id=${`bsSea${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5ebff" /><stop offset=".45" stop-color="#6fadf5" /><stop offset="1" stop-color="#2459bd" /></linearGradient>
      <linearGradient id=${`bsSpill${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ff" stop-opacity=".85" /><stop offset="1" stop-color="#8fbcff" stop-opacity="0" /></linearGradient>
      <radialGradient id=${`bsGlow${n}`}><stop offset="0" stop-color="#9cc6ff" stop-opacity=".6" /><stop offset="1" stop-color="#8fbcff" stop-opacity="0" /></radialGradient>
    </defs>
    <rect x="-500" y="-300" width="1400" height="840" fill=${`url(#bsWall${n})`} />
    <path d=${Array.from({ length: 19 }, (_, i) => `M${-480 + i * 74} -300 V528`).join(' ')} stroke="#fff" stroke-opacity=".05" stroke-width="3" />
    <rect x="-500" y="526" width="1400" height="420" fill="#5b3720" /><path d="M-500 527 H900 M-500 552 H900 M-500 588 H900 M-500 636 H900" stroke="#3e2413" stroke-width="3" />
    <circle cx="120" cy="350" r="250" fill=${`url(#bsGlow${n})`} class=${cx('transition-opacity duration-500', on ? 'opacity-100' : 'opacity-55')} />
    <path d="M22 528 H218 L330 700 H-90 Z" fill=${`url(#bsSpill${n})`} class=${cx('transition-opacity duration-500', open ? 'opacity-100' : 'opacity-25')} />
    <path d="M96 66 L-10 528 H250 L132 66 Z" fill="#cfe3ff" class=${cx('transition-opacity duration-500', on ? 'opacity-[.2]' : 'opacity-[.08]')} /><path d="M282 66 L196 548 H400 L318 66 Z" fill="#ffe9b0" opacity=".13" />
    <g stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M-500 22 H900" stroke="#0a1024" stroke-width="9" />${[114, 300, -150, 520].map((x) => html`<g key=${x} transform=${`translate(${x} 22)`}><path d="M0 0 V14" stroke="#0a1024" stroke-width="6" /><path d="M-15 14 H15 L23 46 H-23 Z" fill="#39435e" /><ellipse cx="0" cy="46" rx="23" ry="6" fill="#ffe28a" /></g>`)}</g>
    <g stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M-196 436 H-52 V524 H-196 Z" fill="#39435e" /><path d="M-196 466 H-52" /><path d="M-196 436 h16 v14 h-16 Z M-68 436 h16 v14 h-16 Z M-196 510 h16 v14 h-16 Z M-68 510 h16 v14 h-16 Z M-134 458 h20 v16 h-20 Z" fill="#c3cbdb" /><text x="-124" y="502" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="19" fill="#f2c14e" stroke="none">הפקה</text><path d="M-52 520 C-30 540 -8 520 6 526" fill="none" stroke="#0a1024" stroke-width="5" /></g>
    <rect x="2" y="172" width="236" height="356" rx="8" fill="#4a2b17" stroke=${INK} stroke-width="4" />
    <svg x="20" y="194" width="200" height="334" viewBox="20 194 200 334">
      <rect x="20" y="194" width="200" height="334" fill=${`url(#bsSea${n})`} />
      <path d="M50 194 L10 420 H70 L76 194 Z M150 194 L140 420 H230 L176 194 Z" fill="#fff" opacity=".22" />
      <${Swim} />
      <path d="M20 396 H220 V528 H20 Z" fill="#6b3f23" /><path d="M88 396 H152 L196 528 H44 Z" fill="#0038b8" /><path d="M94 396 L56 528 M146 396 L184 528" stroke="#f2c14e" stroke-width="3" />
      <${Shade} x=${120} y=${203} d=${350} dim=${!open} /><${Shade} x=${69} d=${0} /><${Shade} x=${171} d=${700} />
    </svg>
    <${Leaf} left open=${open} /><${Leaf} open=${open} />
    <g>${BULBS.map(([x, y], i) => html`<circle key=${i} cx=${x} cy=${y} r="4.5" fill=${on ? '#ffe28a' : '#c79a3c'} stroke=${INK} stroke-width="1.6" class=${cx(on && 'backstage-bulb')} style=${{ animationDelay: `${(i % 3) * 180}ms` }} />`)}</g>
    <g><path d="M62 106 V122 M178 106 V122" stroke="#0a1024" stroke-width="5" /><rect x="26" y="118" width="188" height="46" rx="12" fill=${on ? '#f2c14e' : '#fff2c9'} stroke=${INK} stroke-width="4" /><rect x="32" y="124" width="176" height="34" rx="8" fill="none" stroke=${INK} stroke-opacity=".25" stroke-width="2" /><text x="120" y="149" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="900" font-size="22" fill=${INK}>${on ? 'נכנסים!' : 'הכרישים בפנים'}</text></g>
    <g stroke=${INK} stroke-width="3" stroke-linejoin="round"><path d="M372 -300 H920 V552 H388 C372 380 396 200 372 -300 Z" fill="#0038b8" /><path d="M408 -300 C424 160 406 360 416 552 M456 -300 C468 160 452 360 462 552 M512 -300 V552 M570 -300 V552 M630 -300 V552" fill="none" stroke="#002a8c" stroke-width="8" /><path d="M388 540 H920" stroke="#f2c14e" stroke-width="7" /></g>
    <${Producer} x="186" y="231" width="224" height="317" ...${who} />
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

// The way in: 3, 2, 1 → the doors open, the light comes out, and we go through them, straight to the table (the stage opens
// from the same light: Arena doors="light"). A tap goes straight in.
export function Entry({ onDone }) {
  const [n, setN] = useState(3);
  const [near, setNear] = useState(false);
  const phone = innerWidth < 768;
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onDone();
    play('tick');
    const at = (ms, f) => setTimeout(f, ms);
    const ids = [at(30, () => setNear(true)), at(700, () => (setN(2), play('tick'))), at(1400, () => (setN(1), play('tick'))), at(2100, () => (setN(0), play('door'))), at(3650, onDone)];
    return () => ids.forEach(clearTimeout);
  }, []);
  const go = n === 0;
  return html`<button type="button" data-go onClick=${onDone} aria-label="להיכנס עכשיו" class="fixed inset-x-0 bottom-0 top-16 z-40 block overflow-hidden bg-[#0b1433] cursor-pointer">
    <span class="absolute inset-0 block" style=${{ transformOrigin: phone ? '28% 42%' : '42% 44%', transform: go ? 'scale(5)' : near ? 'scale(1.06)' : 'none', transition: go ? 'transform 1.25s cubic-bezier(.6, 0, .75, .4) .3s' : 'transform 2.1s linear' }}><${Backstage} box=${phone ? '10 40 390 620' : '-280 96 956 490'} arm="up" mood="happy" talk=${n === 3} lit open=${go} /></span>
    <span class=${cx('absolute right-[2%] top-[3%] flex w-[48%] flex-col items-center gap-1 text-white transition-opacity duration-300 md:right-[5%] md:top-[26%] md:w-[26%]', go && 'opacity-0 delay-500')} role="status">
      <span class="whitespace-nowrap rounded-full bg-[#0b1433] px-4 py-1.5 font-display text-[19px] font-black md:px-6 md:text-[28px]">${go ? 'בהצלחה!' : 'שקט באולפן'}</span>
      ${!go && html`<b key=${n} class="count-pop font-display text-[88px] font-black leading-none text-gold md:text-[180px]" style=${{ textShadow: '0 6px 0 #0b1433' }}>${n}</b>`}
    </span>
    ${go && html`<span class="entry-light absolute inset-0 bg-[#d5ebff]" aria-hidden="true"></span>`}
  </button>`;
}
