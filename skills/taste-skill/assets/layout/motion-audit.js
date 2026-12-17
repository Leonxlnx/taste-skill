// Installed before navigation by both browser checks. Record completed short animations too.
(() => {
  if (window.readMotionAudit) return;
  const entrance = new Map();
  const sections = new Map();
  const findings = new Map();
  const fragments = new Map();
  const seen = new WeakSet();
  let loadedAt = Infinity;
  addEventListener('load', () => { loadedAt = performance.now(); }, { once:true });
  let scrolled = false, lastPointer = -Infinity, lastAction = -Infinity;
  addEventListener('scroll', () => { if (scrollY) scrolled = true; }, { passive: true });
  addEventListener('pointermove', () => { lastPointer = performance.now(); }, { passive: true });
  for (const type of ['pointerdown', 'keydown', 'click']) addEventListener(type, () => { lastAction = performance.now(); }, true);
  const name = el => el.id ? '#' + el.id : el.localName + (el.classList[0] ? '.' + el.classList[0] : '');
  function warn(rule, el, detail) {
    const where = name(el);
    findings.set(rule + ' ' + where, { rule, where, detail, sev: 'WARN' });
  }
  function sample(animation) {
    const effect = animation.effect, el = effect?.target;
    // the kit's dealt hero entrance and picture reveal (motion.js) move a picture or window 40 to 72px by design
    if (animation.id === 'kit-hero-entrance' || animation.id === 'kit-picture-reveal') return;
    if (!(el instanceof Element) || seen.has(animation) || effect.getTiming().iterations === Infinity) return;
    seen.add(animation);
    // The renderer swaps its fallback for the first completed WebGL frame.
    if (animation.transitionProperty === 'opacity' && el.matches('[data-fx] > canvas.fx-canvas[aria-hidden=true]')) return;
    const frames = effect.getKeyframes();
    const changes = key => frames.some(f => f[key] != null) && new Set(frames.map(f => f[key])).size > 1;
    const geometry = ['transform','translate','scale','rotate'].some(changes);
    const filter = changes('filter'), clip = changes('clipPath');
    const blur = filter && frames.some(frame => /blur\(/i.test(frame.filter || ''));
    if (!(geometry || filter || clip || changes('opacity'))) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return;
    if (document.documentElement.dataset.temper === 'loud' &&
        el.closest('.hero[data-enter="set-type"], .hero[data-enter="line-blocks"], [data-moment="lines-rise"]')) return;
    const pseudo = effect.pseudoElement;
    if (pseudo) {
      const style = getComputedStyle(el, pseudo);
      // A text underline may grow from its edge without moving the link or a glyph.
      if (parseFloat(style.height) <= 3 && parseFloat(style.width) > 3) return;
    }
    const hovered = el.closest('a:hover, button:hover, summary:hover, [role="button"]:hover, .card:hover, .tile:hover');
    if (hovered && performance.now() - lastPointer < 500 && performance.now()-lastAction > 500) {
      // 2.5.4 (the motion contract): a hover may move a button, a card, a link or a picture a little (a lift, a
      // small scale, an arrow); a tilt, a move over 8px or a scale over 1.06 is still told
      if (geometry && !el.closest('[aria-expanded="true"], [aria-expanded="true"] + .nav__menu') && !el.closest('.nav__menu, [role="tooltip"]')) {
        let far = false;
        for (const f of frames) {
          if (f.rotate && f.rotate !== 'none' && parseFloat(f.rotate)) far = true;
          if (f.transform && f.transform !== 'none') try {
            const m = new DOMMatrixReadOnly(f.transform), s = Math.hypot(m.m11, m.m12);
            if (Math.hypot(m.m41, m.m42) > 8 || s > 1.06 || Math.abs(Math.atan2(m.m12, m.m11)) > 0.01 || !m.is2D) far = true;
          } catch { /* a transform the matrix cannot read */ }
        }
        if (far) warn('hover-shift', el, 'The control or its contents tilt, or move over 8px or scale over 1.06, on hover.');
      }
      return;
    }
    if (performance.now()-lastAction < 500 || el.closest('[data-ui], [data-m-loop], [role="dialog"], dialog')) return;
    const xy = (value, span) => parseFloat(value || 0) * (String(value).endsWith('%') ? span/100 : 1);
    const points = frames.map(frame => {
      const move = (frame.translate || '').split(/\s+/);
      let x = xy(move[0], rect.width) || 0, y = xy(move[1], rect.height) || 0, scaled = false;
      if (frame.transform && frame.transform !== 'none') {
        // The matrix parser takes CSS pixels. Resolve percentage translates against this box first.
        const transform = frame.transform.replace(/translate(X|Y)?\(([^)]+)\)/gi, (_, axis, args) => {
          const coords = args.split(/,\s*|\s+/);
          const resolved = coords.map((v, i) => v.endsWith('%') ? xy(v, axis?.toLowerCase() === 'y' || i === 1 ? rect.height : rect.width)+'px' : v);
          return 'translate'+(axis || '')+'('+resolved.join(',')+')';
        });
        try {
          const m = new DOMMatrixReadOnly(transform);
          x += m.m41; y += m.m42;
          scaled = Math.abs(Math.hypot(m.m11,m.m12,m.m13)-1) > .001 || Math.abs(Math.hypot(m.m21,m.m22,m.m23)-1) > .001;
        } catch { scaled = /scale/i.test(transform); }
      }
      return { x,y,scaled };
    });
    const scaled = changes('scale') || points.some(p => p.scaled);
    const distance = Math.max(0,...points.flatMap(a => points.map(b => Math.hypot(a.x-b.x,a.y-b.y))));
    if (!scrolled && !scrollY) {
      if (performance.now() - loadedAt > 3000) return;
      entrance.set(el, [Math.max(0,rect.left),Math.min(innerWidth,rect.right),Math.max(0,rect.top),Math.min(innerHeight,rect.bottom)]);
      // 2.5.4 (the motion contract): the hero enters as dealt (motion.js, skipped above); an entrance of the page's own
      // that blurs or travels over 32px is still told
      if (blur || distance > 32) warn('entrance-heavy', el, blur ? 'A blur changes on load.' : 'The entrance travels '+Math.round(distance)+'px (the copy rises 16 to 28px; only the dealt data-enter moves a picture or window further).');
    } else {
      const section = el.closest('section, footer') || el.closest('main > *, article');
      if (!section) return;
      const group = sections.get(section) || new Set();
      group.add(el); sections.set(section, group);
      // 2.5.4 (the motion contract): every section reveals, its heading as dealt, its content in a stagger, its pictures
      // by the dealt picture reveal (skipped above); a heading cut into words or letters (over 6 parts), a travel over 32px
      // or a blur is still told
      // 2.5.4 motion-1 (the peak of rule 5): inside the page's big moment or another dealt set piece (a scene, a moment,
      // a dealt pattern or kit section, a [data-scroll] part) display type may come in by word or letter and travel its
      // own range, and a scene's parts keep the scene's ranges; the 32px and six-part rules are for reveals
      const piece = el.closest('[data-big-scene], [data-moment], [data-pattern], [data-scroll]');
      const display = piece && (el.closest('h1,h2,h3,h4,h5,h6,[data-line],[data-gap]') || parseFloat(getComputedStyle(el).fontSize) >= 40);
      if (el.closest('[data-big-scene]') || display) return;
      const heading = el.parentElement?.closest('h1,h2,h3,h4,h5,h6');
      if (heading) { const n = (fragments.get(heading) || 0) + 1; fragments.set(heading, n); if (n === 7) warn('reveal-heavy', heading, 'A heading reveals in more than 6 parts (words or letters): reveal it by line. (Display type inside the dealt big moment, a scene, a moment or a kit section may split further.)'); }
      if (distance > 32 || blur) warn('reveal-heavy', el, distance > 32 ? 'Scroll travel is '+Math.round(distance)+'px (a reveal moves text 16px and a picture 40px through the dealt picture reveal, data-reveal="up" or "stagger"; the big moment, a scene or a kit section keeps its own range).' : 'A blur changes on scroll.');
    }
  }
  for (const type of ['animationstart','transitionrun']) document.addEventListener(type, e => {
    for (const animation of e.target.getAnimations()) sample(animation);
  }, true);
  const animate = Element.prototype.animate;
  Element.prototype.animate = function(...args) {
    const animation = animate.apply(this,args);
    sample(animation);
    return animation;
  };
  window.readMotionAudit = () => {
    if (!['lively','loud'].includes(document.documentElement.dataset.temper)) {
      const selector = '[data-part="demo-loop"],[data-part="feature-tabs"],[data-part="logo-row"],[data-part="video-inview"],video[autoplay],[data-m-loop],[data-ui-loop],[data-show-field][data-fx-live]';
      const players = [...document.querySelectorAll(selector)].filter(el => !el.parentElement?.closest(selector) && !el.matches('[data-playback="manual"]') && el.getClientRects().length);
      const ranges = players.map(el => {
        const frame = el.hasAttribute('data-show-field') ? el.closest('[data-media-frame]') : el.querySelector('.part-frame,video');
        return (frame || el).getBoundingClientRect();
      }).sort((a,b) => a.top-b.top);
      if (players.length > 2 || ranges.some((r,i) => i && r.top-ranges[i-1].bottom < innerHeight))
        warn('autoplay-many', document.body, players.length+' autoplay elements. Allow at most two and separate their frames by a viewport.');
    }
    // Union of clipped rectangles. Nested and overlapping entrance boxes count only once.
    const boxes = [...entrance.values()];
    const xs = [...new Set(boxes.flatMap(b => b.slice(0,2)))].sort((a,b) => a-b);
    let area = 0;
    for (let i = 1; i < xs.length; i++) {
      const ranges = boxes.filter(b => b[0] < xs[i] && b[1] > xs[i-1]).sort((a,b) => a[2]-b[2]);
      let bottom = 0;
      for (const b of ranges) {
        area += (xs[i]-xs[i-1])*Math.max(0,b[3]-Math.max(bottom,b[2]));
        bottom = Math.max(bottom,b[3]);
      }
    }
    // 2.5.4: a staggered entrance of several parts is the contract; only a first screen that is all entrance (over 85%
    // of it waits for its parts) is told
    const share = area/(innerWidth*innerHeight);
    if (share > 0.85) warn('entrance-heavy', document.body, boxes.length+' entrance '+(boxes.length === 1 ? 'element covers ' : 'elements cover ')+Math.round(share*100)+'% of the first screen: '+[...entrance.keys()].slice(0,3).map(name).join(', ')+'.');
    return [...findings.values()];
  };
})();

