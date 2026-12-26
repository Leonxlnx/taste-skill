// Runs in the page's isolated world. Keep words, attributes and URLs out of findings.
export function labelScan(options = {}) {
  const doc = document, view = doc.defaultView, width = view.innerWidth, height = view.innerHeight;
  const findings = [], range = doc.createRange(), cache = new WeakMap();
  const heading = 'h1,h2,h3,h4,[role=heading]', action = 'button,a[href],[role=button],[role=link]';
  const skip = 'nav,form,fieldset,footer,dialog,summary,label[for],table,time,address,pre,code,svg,output,select,script,style,[hidden],[inert],[aria-hidden=true],[aria-live],[aria-pressed],[aria-selected],[contenteditable=true],' +
    '[role=navigation],[role=contentinfo],[role=form],[role=tab],[role=tablist],[role=menu],[role=listbox],[role=radio],[role=radiogroup],[role=checkbox],[role=option],[role=status],[role=alert],[role=dialog],[role=timer],[role=grid],' +
    '[class*="credits" i],[id*="credits" i],[class~="credit" i],[class*="privacy-notice" i],[class*="cookie" i],[class*="consent" i]';
  // Exempt concrete notices and attributions. A topic or project type alone is still a label.
  const credit = /©|\bcopyright\b|\b(?:photos?|designed|made|created|built|project) by\s+\S|^(?:(?:project|photo|image|art|design|music)\s+)?(?:credits?|sources?|bildnachweise?)$/iu;
  const notice = /\b(?:cookies?|datenschutz|consent|privacy (?:notice|policy|choices|settings)|no (?:payment|booking|tracking|data)|nothing (?:is sent|leaves)|stays? (?:local|private|on (?:this|your) device|in (?:this|your) browser)|(?:do not|don['’]t) (?:collect|store|send|upload))\b|^(?:privacy|local simulation|simulation only)$/iu;
  const utility = s => credit.test(s) || notice.test(s);
  const prose = (el, s) => el.matches('p') && /[.!?。！？][”"’)]?$/.test(s) && /\p{Ll}/u.test(s) &&
    s.split(/\s+/).length >= 4 && css(el).textTransform !== 'uppercase' && !/eyebrow|kicker|overline|badge/i.test(el.className);
  const price = /\p{Sc}|\b(?:USD|EUR|GBP|CAD|CHF|DKK|SEK|NOK|AUD|JPY|INR)\b/iu;
  const schedule = /\d[:.]\d{2}\b|\d\s*(?:[ap]\.?m|uhr|hours?|days?|weeks?|nights?|minutes?|wochen|tage)\b|\b(?:19|20)\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}*\s+\d|\d+\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/iu;
  const css = el => view.getComputedStyle(el);
  const visible = r => r.width > 1 && r.height > 3 && r.bottom > 0 && r.top < height && r.right > 0 && r.left < width;
  const painted = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  const candidate = el => {
    if (!el || el === doc.body || !el.parentElement) return false;
    const r = el.getBoundingClientRect();
    return (visible(r) ? painted(el) : !r.width && !r.height && css(el).display === 'contents') && !el.closest(skip);
  };
  // Text ranges can extend past a clipped track or a visually hidden accessible name.
  const clips = new WeakMap(), viewport = { left: 0, top: 0, right: width, bottom: height };
  const clip = el => {
    if (!el || el === doc.body) return viewport;
    if (clips.has(el)) return clips.get(el);
    const p = clip(el.parentElement), s = css(el);
    const x = /hidden|clip|auto|scroll/.test(s.overflowX), y = /hidden|clip|auto|scroll/.test(s.overflowY);
    const r = x || y ? el.getBoundingClientRect() : p;
    const bounds = {
      left: x ? Math.max(r.left, p.left) : p.left, top: y ? Math.max(r.top, p.top) : p.top,
      right: x ? Math.min(r.right, p.right) : p.right, bottom: y ? Math.min(r.bottom, p.bottom) : p.bottom
    };
    if (s.clipPath === 'inset(50%)' || s.clip === 'rect(0px, 0px, 0px, 0px)') bounds.right = 0;
    clips.set(el, bounds);
    return bounds;
  };
  const ink = owner => {
    const b = clip(owner);
    return Array.from(range.getClientRects()).filter(r => Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 3 &&
      Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1);
  };
  const note = (check, el, message, top) => {
    const parts = [];
    for (let p = el; p && p !== doc.body; p = p.parentElement)
      parts.unshift(':nth-child(' + (Array.prototype.indexOf.call(p.parentElement.children, p) + 1) + ')');
    const tag = /^(?:h[1-6]|a|button|p|div|span|b|i|em|small|strong|label|dt|dd|section|header)$/.test(el.localName) ? el.localName : '*';
    findings.push({ check, selector: ['body', ...parts].join(' > '), message, tag, y: Math.round(view.scrollY + top) });
  };
  // Measure text nodes, not the full width of a block or nested span boxes.
  const read = el => {
    if (cache.has(el)) return cache.get(el);
    const tree = doc.createTreeWalker(el, 5), runs = [];
    let br = false, text = '', left = Infinity, top = Infinity, right = 0, bottom = 0, size = 0;
    for (let i = 0, n; i < 80 && (n = tree.nextNode()); i++) {
      if (n.nodeType === 1) {
        if (n.localName === 'br' && css(n).display !== 'none' && n.getClientRects().length) br = true;
        continue;
      }
      const owner = n.parentElement;
      if (!n.data.trim() || owner.closest(skip) || (!painted(owner) && css(owner).display !== 'contents')) continue;
      if (text.length + n.length > 640) return null;
      range.selectNodeContents(n);
      const boxes = ink(owner);
      if (!boxes.length) continue;
      const em = parseFloat(css(owner).fontSize);
      for (const r of boxes) {
        top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom);
        left = Math.min(left, r.left); right = Math.max(right, r.right);
      }
      runs.push({ n, owner, em, br, first: boxes[0], last: boxes.at(-1) });
      size = Math.max(size, em);
      text += ' ' + n.data.trim();
      br = false;
    }
    const item = runs.length ? { runs, text: text.trim(), top, bottom, left, right, size } : null;
    cache.set(el, item);
    return item;
  };
  const peer = (el, dir) => {
    for (let i = 0; el && i < 3 && !el.matches('section,article,main,body'); i++, el = el.parentElement) {
      for (let s = el[dir]; s; s = s[dir]) {
        if (s.matches('style,script,template,hr,[hidden]') || css(s).display === 'none') continue;
        return candidate(s) ? s : null;
      }
    }
  };
  const fixed = (a, b) => {
    for (let p = a.owner; p && !p.contains(b.n); p = p.parentElement) {
      const s = css(p);
      if (/^(block|flex|grid|flow-root)$/.test(s.display) || /nowrap|^pre$/.test(s.whiteSpace)) return true;
    }
    return false;
  };
  const sameLine = (a, b) => Math.abs(a.top + a.bottom - b.top - b.bottom) < 1.1 * Math.max(a.height, b.height);
  const bodySize = doc.body ? Math.max(24, Math.min(28, parseFloat(css(doc.body).fontSize))) : 24;
  for (const h of doc.querySelectorAll(heading)) {
    if (!candidate(h) || h.closest(action) || h.querySelector('time,input,select')) continue;
    const title = read(h);
    if (!title || title.size < 22 || utility(title.text) || price.test(title.text) || schedule.test(title.text)) continue;
    const { runs, size, left, right, top, bottom } = title;
    const main = runs.find(r => r.em >= size * .8);
    for (const el of [peer(h, 'previousElementSibling'), runs[0].owner]) {
      if (!candidate(el) || el.contains(main.n) || el.closest(action) || el.matches('figcaption,header,section,article') ||
          el.querySelector(action + ',img,video,canvas,input,time,select,' + heading)) continue;
      const a = read(el);
      if (!a || a.size > Math.min(bodySize, size * .77) || a.text.length > 65 || a.bottom - a.top > a.size * 2.6 ||
          !/[\p{L}\d]/u.test(a.text) || utility(a.text) || prose(el, a.text) || price.test(a.text) || schedule.test(a.text) ||
          a.bottom > main.first.top + size * .18 || main.first.top - a.bottom > 58 ||
          Math.max(a.left - right, left - a.right) > a.size) continue;
      note('eyebrow', el, 'Does this short line add anything? Keep the clearer wording in the heading.', a.top);
    }
    if (width < 960) continue;
    const broken = runs.some((b, i) => {
      const a = runs[i - 1];
      return a && Math.min(a.em, b.em) >= size * .75 && !sameLine(a.last, b.first) &&
        (b.br || fixed(a, b) || fixed(b, a));
    });
    if (broken && !/×|^\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+$/u.test(title.text))
      note('forced-break', h, 'Check the fixed line break on desktop. Keep related words together.', top);
    const next = peer(h, 'nextElementSibling');
    if (!next || left > width * .35 || next.matches('section,article') || next.querySelector(heading)) continue;
    const p = next.matches('p') ? next : next.querySelector('p');
    if (!candidate(p) || p.closest(action)) continue;
    const body = read(p);
    if (!body || body.text.length < 28 || body.size > size * .82 || body.left < width * .57 ||
        body.left - right < width * .18 || body.top > bottom + 12 || body.bottom < top - 12 ||
        utility(body.text) || price.test(body.text) || schedule.test(body.text)) continue;
    const y = (Math.max(0, top, body.top) + Math.min(height, bottom, body.bottom)) / 2;
    if ([.3, .5, .7].every(t => {
      const el = doc.elementFromPoint(right + t * (body.left - right), y);
      return el && (el.contains(h) || el.contains(p)) && !/url\(/i.test(css(el).backgroundImage);
    })) note('split-intro', h, 'A wide empty gap separates this heading and paragraph. Try grouping them.', top);
  }
  // Use only the last two words. Icon boxes and button padding cannot create a wrap.
  const labels = 'p,span,small,strong,b,dt,dd,label,[class*="price" i],[class*="label" i],[class*="tag" i],[class*="badge" i],[class*="cta" i]';
  const seen = new WeakSet();
  for (const el of doc.querySelectorAll(action + ',' + labels)) {
    if (!candidate(el) || el.closest(heading) || el.parentElement.closest(action) ||
        el.querySelector(action + ',br,time,select,input,img,p,' + heading) || el.children.length > 5) continue;
    const box = el.getBoundingClientRect();
    if (box.height < parseFloat(css(el).fontSize) * 1.55 || el.textContent.length > 120) continue;
    const item = read(el);
    if (!item || item.text.length > 55 || utility(item.text) || schedule.test(item.text) && !price.test(item.text)) continue;
    if (!el.matches(action) && !price.test(item.text) && !/label|tag|price|badge|cta|pill/i.test(el.className) &&
        (item.text.length > 32 || /[.!?]$/.test(item.text) || item.size > 22)) continue;
    const words = [];
    for (const { n } of item.runs) for (const m of n.data.matchAll(/\S+/gu))
      if (/[\p{L}\p{N}\p{Sc}]/u.test(m[0])) words.push([n, m.index, m.index + m[0].length]);
    if (words.length < 2 || words.length > 8 || seen.has(words.at(-1)[0])) continue;
    const last = words.slice(-2).map(([n, a, b]) => {
      range.setStart(n, a); range.setEnd(n, b);
      return ink(n.parentElement).at(-1);
    });
    if (last.every(Boolean) && last[1].top > last[0].top && !sameLine(...last)) {
      seen.add(words.at(-1)[0]);
      note('orphan', el, 'A short label, price or action leaves one word alone. Check its width and wrapping.', last[1].top);
    }
  }
  return findings;
}
