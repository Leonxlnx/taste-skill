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
  // A changing heading in an aria-live region is still visible display
  // type. Leave status copy and ordinary control labels out of the scan.
  const headingSkip = skip.replace('[aria-live],', '');
  const candidate = (el, exceptions = skip) => {
    if (!el || el === doc.body || !el.parentElement) return false;
    const r = el.getBoundingClientRect();
    return (visible(r) ? painted(el) : !r.width && !r.height && css(el).display === 'contents') && !el.closest(exceptions);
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
  // Width can be zero on a centered item with inline-size containment.
  // A page-level overflow test misses this completely if an ancestor clips.
  // Read only painted text runs, including those outside a zero-width box.
  const textBlocks = heading + ',p,blockquote,li,dt,dd,figcaption,div,section,small,span,article,a,button';
  if (!options.bindingsOnly) for (const el of doc.querySelectorAll(textBlocks)) {
    if (el.closest(skip)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height < 6 || rect.bottom < 0 || rect.top >= height || rect.left >= width || rect.right < 0) continue;
    if (!Array.from(el.childNodes).some(n => n.nodeType === 3 && n.data.trim().length >= 5)) continue;
    const style = css(el);
    if (!painted(el) || style.writingMode !== 'horizontal-tb' || style.textOverflow === 'ellipsis') continue;
    const em = parseFloat(style.fontSize);
    if (em < 8 || style.webkitLineClamp !== 'none' && parseInt(style.webkitLineClamp) > 0) continue;
    const proseBlock = el.matches('p,blockquote,dd,figcaption');
    if (!el.matches(heading) && !proseBlock && rect.width > em * 5 && rect.height < em * 5) continue;
    const bounds = clip(el);
    if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) continue;
    let column = false, cut = false, first = Infinity;
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || n.data.trim().length < 5) continue;
      range.selectNodeContents(n);
      const boxes = ink(el);
      if (boxes.length && (proseBlock || el.matches(heading)) &&
          bounds.bottom < height - 2 && range.getBoundingClientRect().bottom > bounds.bottom + 5)
        cut = true;
      let narrow = 0, prior = -Infinity;
      for (const box of boxes) {
        first = Math.min(first, box.top);
        if (box.top > prior + em * .48) {
          narrow = box.width <= em * 1.48 && box.top - prior < em * 2.8 ? narrow + 1 : 1;
          prior = box.top;
        }
        if (narrow >= 5 && rect.width < em * 3 && /\p{L}{3}/u.test(n.data)) column = true;
        if (el.matches(heading) || proseBlock) {
          const horizontal = box.left < bounds.left - 4 || box.right > bounds.right + 4;
          const vertical = (bounds.bottom < height - 2 && box.bottom > bounds.bottom + 5) ||
            (bounds.top > 2 && box.top < bounds.top - 5);
          if (horizontal || vertical) cut = true;
        }
      }
    }
    if (column) note('collapsed-copy', el, 'This text runs down a column one letter at a time. Give the grid item an inline size and check its actual width.', first);
    else if (cut && !el.closest('details:not([open])') && !el.getAnimations().length) {
      let scrollable = false;
      for (let p = el; p && p !== doc.body; p = p.parentElement)
        if ((/auto|scroll/.test(css(p).overflowX) && p.scrollWidth > p.clientWidth + 2) ||
            (/auto|scroll/.test(css(p).overflowY) && p.scrollHeight > p.clientHeight + 2) ||
            css(p).textOverflow === 'ellipsis' || parseInt(css(p).webkitLineClamp) > 0) scrollable = true;
      if (!scrollable) note(proseBlock ? 'clipped-copy' : 'clipped-title', el, 'Text extends past its visible edge. Check the track size and any ancestor hiding overflow.', first);
    }
  }
  // A flex item can contain an icon followed by a shrinking anonymous
  // text box. The container still fits while the final letter of the
  // name has dropped to a second line. Measure just the printed word.
  if (!options.bindingsOnly) {
    const scope = 'header,footer,[role=banner],[role=contentinfo]';
    const names = '[class*="wordmark" i],[class*="brand" i],[data-wb-name]';
    const surfaces = scope + ',' + names + ',:is(' + scope + ') :is(a,div,strong,span,p,h1,h2)';
    for (const el of doc.querySelectorAll(surfaces)) {
      if (el.closest('[hidden],[inert],svg,code,pre,table,[contenteditable=true]') || el.childNodes.length > 10) continue;
      const n = Array.from(el.childNodes).find(n => n.nodeType === 3 && /^\s*[\p{Script=Latin}\p{M}]{5,32}\s*$/u.test(n.data));
      if (!n || !visible(el.getBoundingClientRect()) || !painted(el)) continue;
      const s = css(el), em = parseFloat(s.fontSize);
      if (em < 34 || s.writingMode !== 'horizontal-tb' || s.hyphens === 'auto' ||
          s.textOverflow === 'ellipsis' || /nowrap/.test(s.whiteSpace) ||
          el.getAnimations().length) continue;
      range.selectNodeContents(n);
      const rects = Array.from(range.getClientRects()).filter(r => r.width > .06 * em && r.height > 4);
      if (rects.length !== 2) continue;
      const [a, b] = rects;
      if (a.width > em * 1.65 && b.width < em * 1.38 && b.width < a.width * .42 &&
          b.top - a.top > em * .52 && b.top - a.top < em * 2.2 && (visible(a) || visible(b)))
        note('name-wrap', el, 'A large name leaves a fragment on a second line. Fit the word and any mark together. Test the narrowest width again after the font loads.', a.top);
    }
  }
  // A full-size illustration rule can also resize the icon inside an action.
  function crowdedAction(el, style, em) {
    if (!style.display.endsWith('flex') || !style.flexDirection.startsWith('row') ||
        style.flexWrap !== 'nowrap' || !el.children.length || el.children.length > 2) return;
    const icon = el.querySelector(':scope > svg');
    if (!icon || !painted(icon)) return;
    const box = icon.getBoundingClientRect();
    if (box.height < 6 || box.height > em * 2.5 || box.width < box.height * 3 ||
        box.width < el.getBoundingClientRect().width * .48) return;
    const [label, extra] = Array.from(el.childNodes).filter(n =>
      n !== icon && (n.nodeType === 1 || n.nodeType === 3 && n.data.trim()));
    const n = label?.nodeType === 3 ? label :
      label?.matches('span,b,strong,em') && label.childNodes.length === 1 && label.firstChild;
    if (extra || n?.nodeType !== 3 || n.data.trim().length > 40 || !/\p{L}/u.test(n.data) ||
        !painted(n.parentElement)) return;
    range.selectNodeContents(n);
    const boxes = ink(n.parentElement);
    let rows = 0, last = -Infinity;
    for (const r of boxes) if (r.top > last + em * .5) {
      last = r.top;
      if (++rows === 3) return boxes[0];
    }
  }
  const crowded = new WeakSet();
  // A seal or short title can fit its track while one word breaks in two.
  // Inspect the word itself. Separate lines of complete words are fine.
  // Never include the page's text in the report.
  if (!options.bindingsOnly) {
    const short = heading + ',' + action + ',[class*="badge" i],[class~="seal"],[class~="tag"]';
    for (const el of doc.querySelectorAll(short + ',:is(' + short + ') :is(span,b,strong,em)')) {
      if (el.childNodes.length > 10 || el.textContent.length > 104 || !candidate(el) ||
          el.closest('header,footer,[role=banner],[data-wb-name]')) continue;
      const style = css(el), em = parseFloat(style.fontSize);
      if (em < 10 || style.hyphens === 'auto' || style.writingMode !== 'horizontal-tb' ||
          style.whiteSpace.includes('nowrap') || el.getBoundingClientRect().height < em * 1.36) continue;
      if (crowded.has(el.parentElement)) continue;
      const start = el.matches(action) && crowdedAction(el, style, em);
      if (start) {
        crowded.add(el);
        note('action-wrap', el, 'A wide SVG crowds this short label onto three or more lines. Check the icon size and scope any illustration rules to the intended graphic.', start.top);
        continue;
      }
      let broken;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.data.trim()) continue;
        for (const m of node.data.matchAll(/[\p{Script=Latin}\p{M}]{5,42}/gu)) {
          range.setStart(node,m.index);
          range.setEnd(node,m.index + m[0].length);
          const parts = ink(el);
          if (parts.length !== 2) continue;
          const [a,b] = parts;
          if (b.top - a.top > .48 * em && b.top - a.top < 2.1 * em &&
              b.width < 1.44 * em && b.width < a.width * .58) {
            broken = a;
            break;
          }
        }
        if (broken) break;
      }
      if (broken) note('word-break', el, 'A short word fragment has wrapped on its own. Give the label or heading more room, then recheck with the font loaded.', broken.top);
    }
  }
  // Inspect the painted type, including inline fragments. The marketing
  // label can sit below a demo, nowhere near a heading. Keep live output,
  // controls, code, legal notices and data out of this check.
  if (!options.bindingsOnly) {
    // A wordmark baked into an image bypasses font-style entirely.
    // Ask for a visual check. Pixels cannot tell us whether it is script.
    for (const h of doc.querySelectorAll(heading)) {
      if (!candidate(h) || h.closest(action)) continue;
      const image = h.querySelector('img,svg,canvas');
      if (!image || !painted(image)) continue;
      const box = image.getBoundingClientRect();
      if (!visible(box) || box.width < 100 || box.height < 24) continue;
      const words = doc.createTreeWalker(h, 4);
      let text = false;
      for (let n; (n = words.nextNode());) {
        if (!n.data.trim() || n.parentElement.closest('svg,[hidden],[aria-hidden=true]') || !painted(n.parentElement)) continue;
        range.selectNodeContents(n);
        if (ink(n.parentElement).length) { text = true; break; }
      }
      if (!text) note('picture-title', h, 'The title is drawn in an image. Inspect the lettering. Use upright live text unless a supplied wordmark belongs here.', box.top);
    }
    const flagged = new WeakSet();
    for (const el of doc.querySelectorAll(heading + ',h5,h6,span,div,small,p,dt,figcaption,b,strong,i,em,mark')) {
      if (!Array.from(el.childNodes).some(n => n.nodeType === 3 && /\p{L}/u.test(n.data))) continue;
      const title = el.closest(heading + ',h5,h6');
      if (!candidate(el, title ? headingSkip : skip) || el.closest(action + ',kbd,samp,var,textarea')) continue;
      const style = css(el);
      const first = style.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const italic = title && (/^(italic|oblique)/.test(style.fontStyle) ||
        /\bcursive\b|\bscript\b|handwriting|^brush |^dancing |^pacifico$|^lobster$/i.test(first));
      if (italic && !flagged.has(title)) {
        const run = Array.from(el.childNodes).find(n => n.nodeType === 3 && /\p{L}/u.test(n.data));
        range.selectNodeContents(run);
        const box = ink(el)[0];
        if (box) {
          flagged.add(title);
          note('italic-title', el, 'Set the whole heading upright. Remove a script face or an italic accent unless the supplied identity requires it.', box.top);
        }
      }
      if (title || parseFloat(style.fontSize) > 24 ||
          !/mono|consolas|courier|menlo|andale|inconsolata|^source code|^fira code/i.test(first)) continue;
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || n.data.length > 120) continue;
        const s = n.data.trim(), letters = s.replace(/[^\p{L}]/gu, '');
        if (letters.length < 4 || !/[^\s]/.test(s) || utility(s) || price.test(s) || schedule.test(s) ||
            !/[\p{Lu}\p{Ll}]/u.test(letters) || (style.textTransform !== 'uppercase' && /\p{Ll}/u.test(letters))) continue;
        range.selectNodeContents(n);
        const r = ink(el)[0];
        if (!r) continue;
        note('display-label', el, 'Remove the uppercase mono caption. If a result changed, put it next to the control in plain sentence case.', r.top);
        break;
      }
    }
  }
  if (options.typesetOnly) return findings;
  // Only compare values the implementer marked as equivalent. Different
  // units and multiple independent carts should use different keys.
  const values = new Map();
  for (const el of [...doc.querySelectorAll('[data-wb-bind]')].slice(0, 160)) {
    if (el.closest('[hidden],[inert],[aria-hidden=true],input,textarea,select,script,style,[contenteditable]') ||
        !painted(el) || !el.getClientRects().length || el.children.length > 4) continue;
    const key = el.getAttribute('data-wb-bind').trim();
    if (!key || key.length > 80 || el.textContent.length > 256) continue;
    const value = (el.innerText ?? el.textContent).normalize('NFC').trim().replace(/\s+/gu, ' ');
    if (values.has(key) && values.get(key) !== value) {
      const r = el.getBoundingClientRect();
      if (visible(r) || (options.bindingsOnly && r.width > 1 && r.height > 3)) note('state-mismatch', el, 'Two values marked as equal disagree. Recheck the selection, calculation and confirmation together after changing it.', r.top);
    } else values.set(key, value);
  }
  if (options.bindingsOnly) return findings;
  // An absolutely positioned filmstrip can be painted successfully
  // into a zero-width canvas inside a working button.
  for (const el of doc.querySelectorAll('button canvas,a[href] canvas,[role=button] canvas')) {
    if (el.width < 40 || el.height < 20 || el.closest('[hidden],[inert],details:not([open])')) continue;
    const r = el.getBoundingClientRect(), near = r.bottom > 0 && r.top < height && r.left >= 0 && r.left < width;
    if (!near || r.width > 1 || r.height < 20 || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
    note('collapsed-media', el, 'A canvas has drawing space but no visible width. Give its frame a real inline size and check it after resize.', r.top);
  }
  // A decoded slide can still shrink to a line or an empty point.
  // Limit this to large photographs inside a visible presentation area.
  // Zero-sized preloads, collapsed tabs and accessible names are common.
  for (const el of doc.querySelectorAll('img[alt]')) {
    if (!el.complete || !el.alt.trim() || Math.min(el.naturalWidth, el.naturalHeight) < 192 ||
        el.closest('[hidden],[inert],[aria-hidden=true],details:not([open]),button,[role=button],svg')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 1 && r.height > 1 || r.width === 1 && r.height === 1 ||
        r.x < 0 || r.x >= width || r.y < 0 || r.y >= height || !painted(el)) continue;
    let parent = el.parentElement;
    for (let depth = 0; parent && parent !== doc.body && depth < 5; depth++, parent = parent.parentElement) {
      const box = parent.getBoundingClientRect(), style = css(parent);
      if (style.display === 'contents') continue;
      if (style.clipPath !== 'none' || /hidden|clip/.test(style.overflow) && box.width === 1 && box.height === 1) break;
      if (box.width < 168 || box.height < 116) {
        if (box.width > 2 && box.height > 2) break;
        continue;
      }
      if (!visible(box) || !parent.matches('figure,[role=img],[role=group]') &&
          !/grid|flex/.test(style.display) && !/hidden|clip/.test(style.overflow)) break;
      if ([...parent.querySelectorAll('img')].some(other => {
        if (other === el || other.closest('[inert],[hidden],[aria-hidden=true]')) return false;
        const b = other.getBoundingClientRect();
        return b.width > 48 && b.height > 48 && visible(b) && painted(other);
      })) break;
      note('collapsed-media', el, 'A large image loaded inside a visible frame but has no area. Check the image and its parent after resizing.', r.top);
      break;
    }
  }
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
    // Prefer the actual type proof. A wordmark's tight fit, or a single
    // display face without a proof, says little about the rest of the site.
    if (size >= 32 && h.matches('h1,h2,.wb-title,.wb-chapter') && !h.closest(skip)) {
      const printed = parseFloat(css(h).getPropertyValue('--wb-proof-tracking'));
      const actual = parseFloat(css(main.owner).letterSpacing) / main.em;
      const em = n => Number(n.toFixed(3)) + 'em';
      if (Number.isFinite(printed) && printed >= -.1 && printed <= .1) {
        if (actual < -.032 && actual < printed - .012)
          note('title-spacing', h, 'This heading uses ' + em(actual) + ' spacing. Restore the measured ' + em(printed) + ' and compare the same words at both widths. Widen the slot before tightening the letters.', top);
      } else if (h.matches('h1') && actual < -.045 && /\p{L}\s+\p{L}/u.test(title.text)) {
        const face = css(main.owner).fontFamily;
        for (const other of Array.from(doc.querySelectorAll('h2')).slice(0,32)) {
          if (other.closest(skip + ',' + action) || !painted(other)) continue;
          const style = css(other), px = parseFloat(style.fontSize);
          if (px < 32 || style.fontFamily !== face || !/\p{L}\s+\p{L}/u.test(other.textContent)) continue;
          if (parseFloat(style.letterSpacing) / px < -.045) {
            note('title-spacing', h, 'Very close spacing repeats across heading levels. Compare this title at ' + em(actual) + ' with the font default. Inspect word gaps at phone width. Preserve a specified identity.', top);
            break;
          }
        }
      }
    }
    const before = peer(h, 'previousElementSibling');
    const beforeThat = before?.previousElementSibling;
    for (const el of new Set([before, beforeThat, runs[0].owner])) {
      if (!candidate(el) || el.contains(main.n) || el.closest(action) || el.matches('figcaption,header,section,article') ||
          el.querySelector(action + ',img,video,canvas,input,time,select,' + heading)) continue;
      const a = read(el);
      if (!a || a.size > Math.min(bodySize, size * .77) || a.text.length > 65 || a.bottom - a.top > a.size * 2.6 ||
          !/[\p{L}\d]/u.test(a.text) || utility(a.text) || prose(el, a.text) || price.test(a.text) || schedule.test(a.text) ||
          a.bottom > main.first.top + size * .18 || main.first.top - a.bottom > (el === beforeThat ? 104 : 58) ||
          Math.max(a.left - right, left - a.right) > a.size) continue;
      if (el === beforeThat) {
        const near = read(before);
        if (!near || near.text.length > 65 || near.size > bodySize || near.top < a.bottom - 3 ||
            near.bottom > main.first.top + 2 || near.top - a.bottom > 36 || before.closest(action) ||
            before.matches(heading) || before.querySelector(action + ',' + heading)) continue;
      }
      note('eyebrow', el, 'Remove the line above this heading. Move a necessary fact into the title or the action it qualifies.', a.top);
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
    if (crowded.has(el)) continue;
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
    // A name above its percentage is a structured readout, even
    // inside one button. Still check a name that wraps within its row.
    if (words.length === 2 && /^(inline-)?flex$/.test(css(el).display) &&
        css(el).flexDirection === 'column' && el.children.length === 2) {
      const [a, b] = Array.from(el.children);
      if (a.contains(words[0][0]) && b.contains(words[1][0]) &&
          /^\s*\d+(?:[.,]\d+)?%\s*$/.test(b.textContent)) continue;
    }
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
