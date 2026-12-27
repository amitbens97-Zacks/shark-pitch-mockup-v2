// After the stage and the offer page (mine.js): the third shark's condition (bring one customer) starts today, with one
// message to somebody who already knows him. The sending first; everything else opens on a tap, or after it was sent.
import { html, useState, useEffect, useRef, Icon, cx } from './lib.js';
import { Button } from './components.js';
import { PANEL, SEND_TO, CONSULT, sendList, messageOf } from './data.js';
import { conditionOf } from './react.js';
import { Talk, TalkButton } from './talk.js';
import { SharkHead } from './arena.js';
import { copyText } from './mine.js';
import { shareCard, shareText, shareLink } from './sharecard.js';

const toast = (t) => window.dispatchEvent(new CustomEvent('fb:toast', { detail: t }));
const Quote = ({ children, class: cls = '' }) => html`<p class=${cx('rounded-2xl rounded-ss-sm bg-[#101b3d] px-4 py-2.5 font-display text-[17px] font-bold leading-snug text-white md:text-[20px]', cls)}>${children}</p>`;

// ---------- the message ----------
// to = the first name. kind = who he is (SEND_TO): it changes the words. Sent from the visitor's own WhatsApp.
export function Today({ s, to, setTo, sent, onSent, friend, wa, onWa, onNext }) {
  const { a, said, lines, game } = s;
  const list = sendList(a);
  const [kind, setKind] = useState(list[0]);
  const [own, setOwn] = useState(null); // edited by hand, or taken from the consultation
  const [ask, setAsk] = useState(false);
  const text = own ?? messageOf(a, to, kind);
  const ready = !/___/.test(text) && !!text.trim(); // ready also without a name
  const box = useRef();
  useEffect(() => {
    const el = box.current;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);
  // The name also changes inside a message that was already edited.
  const rename = (v) => {
    if (own !== null) setOwn(own.replace(to.trim() ? `היי ${to.trim()}` : 'היי', v.trim() ? `היי ${v.trim()}` : 'היי'));
    setTo(v);
  };
  const send = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    onSent();
  };
  return html`<div class="mx-auto flex min-h-full max-w-[680px] flex-col justify-center px-4 py-5 md:px-8">
    <div class="mb-3 flex items-center gap-3"><${SharkHead} id="growth" mood=${sent ? 'smile' : 'listen'} size=${52} /><${Quote}>${conditionOf(a, said)}<//></div>
    <h1 class="fb-h1 mb-4 text-[29px] leading-tight md:text-[40px]">מתחילים <span class="fb-marker">מאדם אחד.</span></h1>
    <div role="radiogroup" aria-label="למי שולחים" class="mb-3 flex flex-wrap gap-2">${list.map((id) => html`<button key=${id} type="button" role="radio" aria-checked=${kind === id} onClick=${() => (setKind(id), setOwn(null))} class=${cx('min-h-[44px] rounded-xl px-3.5 text-[16px] font-bold cursor-pointer', kind === id ? 'bg-brand-600 text-white' : 'bg-white ring-[1.5px] ring-line hover:ring-brand-600')}>${SEND_TO[id].t}</button>`)}</div>
    <div class="wa-screen rounded-3xl p-3.5 ring-1 ring-line md:p-4">
      <input value=${to} onInput=${(e) => rename(e.target.value)} placeholder="השם הפרטי שלו (לא חובה)" aria-label="השם הפרטי שלו" class="mb-2.5 h-[46px] w-full rounded-xl border-0 bg-white px-3.5 text-[17px] ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-[#1fa855]" />
      <textarea ref=${box} aria-label="ההודעה. אפשר לשנות כל מילה" rows="4" value=${text} onInput=${(e) => setOwn(e.target.value)} class="wa-bubble wa-out block !max-w-full w-full resize-none overflow-hidden !px-3.5 !py-3 !text-[17px] !leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1fa855]"></textarea>
      <div class="mt-3 flex items-center gap-2.5">
        <button type="button" data-send onClick=${send} disabled=${!ready} class="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1fa855] px-5 text-[18px] font-bold text-white hover:bg-[#178a45] disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="send" size=${19} />לשלוח בווצאפ</button>
        <button type="button" aria-label="להעתיק את ההודעה" title="להעתיק" onClick=${() => copyText(text, onSent)} disabled=${!ready} class="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-xl bg-white ring-1 ring-line disabled:opacity-50 cursor-pointer disabled:cursor-default"><${Icon} name="copy" size=${19} /></button>
      </div>
    </div>
    ${ask && html`<${Talk} class="mt-3" ctx=${{ at: 'msg', a, said, to, kind, lines, msg: text }} ready=${CONSULT(a, said).map((c) => ({ q: c.q, bot: c.bot, msg: c.tone && messageOf(a, to, kind, c.tone) }))} first="מה לשנות? או מה מטריד אותך?" place="לכתוב לי כל דבר על ההודעה" onUse=${(u) => (setOwn(u.v), toast('ההודעה הוחלפה.'))}
      foot=${html`<button type="button" onClick=${onWa} class="mt-3 inline-flex items-center gap-1.5 text-[14.5px] font-bold text-ink-2 hover:text-brand-600 cursor-pointer"><${Icon} name="message-circle" size=${16} class="text-[#1fa855]" />${wa ? 'אני אצלך גם בווצאפ' : 'לקחת אותי גם לווצאפ'}</button>`} />`}
    ${sent && html`<p role="status" class="slide-in mt-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[16px] font-bold text-brand-900">יופי. כשעונים לך, חוזרים אליי ומחליטים ביחד מה לכתוב.</p><${Challenge} a=${a} lines=${lines} game=${game} friend=${friend} />`}
    <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
      ${!ask && html`<${TalkButton} onClick=${() => setAsk(true)}>להתייעץ על ההודעה<//>`}
      <${Button} data-go variant=${sent ? 'primary' : 'secondary'} onClick=${onNext} class="ms-auto max-md:w-full">${sent ? 'ומה עם שאר התנאים?' : 'אשלח אחר כך, ממשיכים'}<${Icon} name="arrow-left" size=${20} /><//>
    </div>
  </div>`;
}

// The picture for a friend. On a phone: the share sheet with it. Elsewhere: WhatsApp with the text, and a download.
// friend = whoever sent him here: the two results stand side by side.
export function Challenge({ a, lines, game, friend, class: cls = 'mt-3 ring-2 ring-[#1fa855]/50' }) {
  const [card, setCard] = useState(null);
  const scene = useRef();
  const count = game.ins.filter(Boolean).length;
  useEffect(() => {
    shareCard({ svgs: [...scene.current.querySelectorAll('[data-shark]')], ins: game.ins, name: a.name, line: lines.close }).then(setCard, (e) => console.warn('share card', e));
  }, []);
  const share = async () => {
    const text = shareText(count, a.name);
    const file = card && new File([card.blob], 'flowbiz-sharks.png', { type: 'image/png' });
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text });
      } catch {}
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return html`<div class=${cx('rise relative flex items-center gap-4 rounded-2xl bg-white p-3.5', cls)}>
    <span ref=${scene} class="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">${PANEL.map((p, i) => html`<${SharkHead} key=${p.id} id=${p.id} mood=${game.ins[i] ? 'smile' : 'listen'} />`)}</span>
    <div class="aspect-[4/5] w-[116px] shrink-0 overflow-hidden rounded-xl bg-brand-100 md:w-[136px]">${card && html`<img src=${card.url} alt="הכרטיס לשיתוף" class="pop-in h-full w-full object-cover" />`}</div>
    <div class="flex min-w-0 flex-1 flex-col items-start gap-3">
      <p class="font-display text-[19px] font-black leading-tight md:text-[23px]">${friend ? `אצל ${friend.name} ${friend.n} מתוך 3. אצלך ${count}.` : 'מי מהחברים שלך ישכנע יותר?'}</p>
      <button type="button" data-share onClick=${share} class="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#1fa855] px-4 text-[17px] font-bold text-white hover:bg-[#178a45] cursor-pointer max-md:w-full"><${Icon} name="send" size=${17} />לאתגר חבר</button>
      <span class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14.5px] font-bold text-brand-600">
        <button type="button" onClick=${() => copyText(shareLink(count, a.name))} class="inline-flex items-center gap-1.5 hover:underline cursor-pointer"><${Icon} name="link" size=${15} />להעתיק קישור</button>
        ${card && html`<a href=${card.url} download="flowbiz-sharks.png" class="inline-flex items-center gap-1.5 hover:underline"><${Icon} name="download" size=${15} />התמונה</a>`}
      </span>
    </div>
  </div>`;
}
