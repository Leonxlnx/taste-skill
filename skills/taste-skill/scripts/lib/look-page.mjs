// Serialized into a Chrome isolated world by look.mjs. Return geometry and small closed-vocabulary
// findings. No project copy, data values, URLs or browser code become commands or report paths.
export function inspectPage({ width, kind, full = false, opening = full, offline = false, checkpoint = false }) {
  const page = document.scrollingElement || document.documentElement;
  const height = innerHeight;
  const findings = [];
  const memo = new WeakMap();
  const css = (el) => getComputedStyle(el);
  const rect = (el) => el.getBoundingClientRect();
  const visible = (el) => {
    if (!el) return false;
    if (!memo.has(el)) {
      const { width, height } = rect(el);
      memo.set(el, width > 1 && height > 1 && el.checkVisibility({ visibilityProperty: true }));
    }
    return memo.get(el);
  };
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  const text = (el) => clean(el.innerText || el.textContent || '');
  const locationOf = (el) => {
    if (!el) return 'page';
    const parts = [];
    for (let at = el; at && at !== document.body && parts.length < 4; at = at.parentElement) {
      const tag = at.localName;
      if (!checkpoint && at.id && /^[a-z][\w-]{0,40}$/i.test(at.id) && document.getElementById(at.id) === at) {
        parts.unshift('#' + at.id);
        break;
      }
      let n = 1;
      for (let sib = at.previousElementSibling; sib; sib = sib.previousElementSibling) if (sib.localName === tag) n++;
      parts.unshift(tag + ':nth-of-type(' + n + ')');
    }
    return parts.join(' > ') || 'body';
  };
  const counts = {};
  const note = (level, code, el, what) => {
    counts[code] = (counts[code] || 0) + 1;
    if (counts[code] <= 4) findings.push({ level, code, where: locationOf(el), what });
  };
  const fail = (id, el, why) => note('fix', id, el, why);
  const review = (id, el, why) => note('review', id, el, why);
  const list = (sel, node = document) => Array.from(node.querySelectorAll(sel));
  const rendered = (sel) => list(sel).filter(visible);
  const interactive = 'button,a[href],input:not([type="hidden"]),textarea,select,summary,[role="button"],[role="link"],[role="switch"],[role="tab"]';
  const items = checkpoint ? [] : list(interactive);
  const actions = items.filter(visible);
  const headings = checkpoint ? [] : rendered('h1,h2,[role="heading"]');
  const media = rendered('img,video,canvas,svg,picture,iframe,[role="img"]');
  const controls = 'button,input,textarea,select,summary,[role="button"],[role="switch"]';
  const ui = kind === 'dashboard';

  if (innerWidth > width + 1 && page.scrollWidth <= page.clientWidth + 2)
    fail('viewport', null, 'Layout is ' + innerWidth + 'px at ' + width + 'px. Check the viewport meta tag and fixed widths.');
  if (page.scrollWidth > page.clientWidth + 2) {
    // A mobile viewport can expand to the widest box. The root client width
    // stays at the requested size. Stay outside clipped images and scrollers.
    const rtl = css(page).direction === 'rtl';
    const extra = page.scrollWidth - page.clientWidth;
    let over, far = 2;
    // A heading may be the first item to cross the edge even when a sibling
    // image sizes the grid. Report the item reaching the actual scroll limit.
    boxes: for (const el of list('body *').slice(0, 3000)) {
      const r = rect(el);
      const n = rtl ? -r.left - page.scrollLeft : r.right + page.scrollLeft - page.clientWidth;
      if (n <= far || !visible(el) || css(el).position === 'fixed') continue;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (css(p).overflowX !== 'visible' || css(p).position === 'fixed') continue boxes;
      }
      far = n;
      over = el;
      if (n >= extra - 1) break;
    }
    const parent = over?.parentElement;
    const hint = over && css(over).transform !== 'none' ?
      'Contain the moving layer inside a stationary frame. Keep controls outside it.' :
      parent && css(parent).display.endsWith('grid') && rect(over).width > parent.clientWidth + 2 ?
      'Grid item wider than its container. Try minmax(0,1fr) on the parent and min-width:0 on its children. Fit the media inside.' :
      'Fix the box before clipping.';
    fail('overflow', over, extra + 'px too wide. ' + hint);
  }
  const named = el => el.title?.trim() || el.ariaLabel?.trim() ||
    el.getAttribute('aria-labelledby')?.split(/\s+/).some(id => {
      const other = document.getElementById(id);
      return other && text(other);
    });
  for (const el of rendered('dialog[open],[role="dialog"],[role="alertdialog"]').slice(0, 40)) {
    if (!el.closest('[inert],[aria-hidden="true"]') && !named(el))
      review('dialog-name', el, 'Name the dialog with aria-labelledby or aria-label.');
  }
  if (!checkpoint) {
    if (!document.body || (!clean(document.body.innerText) && !actions.length && !media.length))
      review('empty', null, 'Empty page.');
    if (!document.title.trim()) review('title', null, 'Name the page.');
    if (!document.documentElement.lang) review('language', null, 'Set the page language.');
    // Absolute children do not size an auto grid row. During a motion
    // fallback the frame can be visible even when all photos have collapsed.
    if (full) for (const field of rendered('[data-ts-planes]')) {
      const photos = list('img', field).filter(el => el.checkVisibility({ visibilityProperty: true }));
      if (photos.length && photos.every(img => img.naturalWidth && !(img.clientHeight && img.clientWidth)))
        review('image-size', field, 'Empty stage. Set a size for the grid cells.');
    }
    for (const img of rendered('img')) {
      if (img.complete && !img.naturalWidth && (img.currentSrc || img.hasAttribute('src')))
        fail('image', img, 'Check image path and format.');
      if (img.closest('[aria-hidden="true"],[role="presentation"],[role="none"]')) continue;
      if (!img.hasAttribute('alt') && !img.ariaLabel && !img.hasAttribute('aria-labelledby'))
        review('alt', img, 'Add alt text or alt="" for decoration.');
      // One dimension may still come from the HTML. Even object-fit:cover
      // can leave a thumbnail as tall as the source in a narrow column.
      if (full && img.naturalHeight && img.naturalWidth && img.checkVisibility({ opacityProperty: true })) {
        const w = img.clientWidth, h = img.clientHeight;
        const originalWidth = w === Number(img.getAttribute('width'));
        const originalHeight = h === Number(img.getAttribute('height'));
        if (w && h && Math.max(w, h) > 160 && originalWidth !== originalHeight) {
          const ratio = w * img.naturalHeight / (h * img.naturalWidth);
          if (Math.max(ratio, 1 / ratio) > (css(img).objectFit === 'fill' ? 2 : 6))
            review('image-size', img, 'Check the fixed image dimension. Try auto.');
        }
      }
    }
    const ids = new Set();
    for (const el of list('[id]')) {
      if (el.id && ids.has(el.id)) review('duplicate-id', el, 'Repeated ID. Check labels and links.');
      ids.add(el.id);
    }
    const decorated = new Map();
    for (const a of rendered('a[href]')) {
      const href = a.getAttribute('href').trim();
      if (/^#(?![!/?])[^:]+$/.test(href) && !/^#top$/i.test(href)) {
        const group = !ui && a.closest('nav,[role="navigation"],header');
        if (group && !a.closest('[inert],[aria-hidden="true"]') &&
            a.checkVisibility({ opacityProperty: true }) && /\p{L}/u.test(text(a))) {
          const arrow = /^[←-↙⟶➜]|[←-↙⟶➜]$/u;
          if (arrow.test(text(a)) || ['::before','::after'].some(p =>
            arrow.test(getComputedStyle(a, p).content.replace(/["'\s]/g, '')))) {
            const n = (decorated.get(group) || 0) + 1;
            decorated.set(group, n);
            if (n === 2) review('menu-arrows', group, 'Drop decorative menu arrows.');
          }
        }
        let target = href.slice(1);
        try { target = decodeURIComponent(target); } catch { /* malformed fragment */ }
        if (!ids.has(target) && !document.getElementsByName(target).length)
          review('fragment', a, 'Check the link target.');
      } else if (href === '#' || !href || /^javascript:/i.test(href))
        review('placeholder', a, 'Use a button for local actions.');
    }
    // A link with display:contents is clickable through its children,
    // yet Chrome can skip it entirely when tabbing.
    for (const el of items.slice(0, 800)) {
      if (visible(el) || css(el).display !== 'contents' || css(el).visibility !== 'visible' ||
          el.closest('[inert],[aria-hidden=true],:disabled,[aria-disabled=true]')) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      if (range.getBoundingClientRect().width > 1)
        review('keyboard', el, 'Drop display:contents. Test Tab.');
    }
    // A positioned illustration can cover the entire menu even when every box
    // fits. Probe only controls in full view. A label can also receive the tap.
    // Buttons beyond the edge of a scrollable list can sit geometrically
    // under other panels. A button still painted under an overlay is covered.
    const outsideList = (el, x, y) => {
      if (document.elementsFromPoint(x, y).includes(el)) return false;
      const beyond = (v, lo, hi, pos, max, mode) => max > 0 && /auto|scroll/.test(mode) &&
        (v < lo ? v + pos >= lo : v >= hi && v - hi < max - pos);
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = css(p), b = rect(p), dx = p.scrollWidth - p.clientWidth;
        if (beyond(y, b.top, b.bottom, p.scrollTop, p.scrollHeight - p.clientHeight, s.overflowY) ||
            beyond(x, b.left, b.right, p.scrollLeft + (s.direction === 'rtl' ? dx : 0), dx, s.overflowX)) return true;
      }
    };
    const hit = (el, x, y) => {
      const top = document.elementFromPoint(x, y);
      if (!top) return;
      if (el.contains(top) || top.closest('label')?.control === el) return true;
      if (!top.contains(el) && !top.closest('dialog[open],[aria-modal="true"],[popover]')) return false;
    };
    // An absolutely positioned photo can leave its button at zero height.
    // Probe the visible part of the picture before discarding empty boxes.
    // Links may still have usable children, and a pseudo-element can extend
    // a control's hit area. Never change pointer-events to check a hit.
    for (const el of items.slice(0, 800)) {
      if (visible(el) || !el.matches('button,a[href],[role="button"],[role="link"],[role="tab"]') ||
          el.closest('[inert],[aria-hidden=true],:disabled,[aria-disabled=true]') ||
          css(el).display === 'contents' || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      for (const art of list('img,canvas,svg,video,[role="img"]', el).slice(0, 6)) {
        const s = css(art);
        if (s.pointerEvents !== 'none' || !art.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        let { left, top, right, bottom } = rect(art);
        left = Math.max(0, left); top = Math.max(0, top);
        right = Math.min(innerWidth, right); bottom = Math.min(height, bottom);
        // Ignore images outside an overflow clip, including inactive slides.
        for (let at = art.parentElement; at && at !== document.body; at = at.parentElement) {
          const style = css(at), box = rect(at);
          if (style.clipPath !== 'none' || style.clip !== 'auto') { right = left; break; }
          if (style.overflowX !== 'visible') { left = Math.max(left, box.left); right = Math.min(right, box.right); }
          if (style.overflowY !== 'visible') { top = Math.max(top, box.top); bottom = Math.min(bottom, box.bottom); }
        }
        if (right - left < 28 || bottom - top < 28) continue;
        const x = (left + right) / 2, y = (top + bottom) / 2;
        const dx = (right - left) / 4, dy = (bottom - top) / 4;
        if ([[x,y],[x-dx,y],[x+dx,y],[x,y-dy],[x,y+dy]].some(([u,v]) => hit(el,u,v))) continue;
        const front = document.elementFromPoint(x, y);
        if (!front || front.closest('dialog[open],[aria-modal="true"],[popover]')) continue;
        review('image-target', el, 'The picture is visible but its control has no size. Size the control and try the picture.');
        break;
      }
    }
    // A flexed field can have full height but no room for even a
    // character. Test before filtering for visible button-sized boxes.
    for (const el of items.slice(0, 800)) {
      if (!el.matches('input,textarea') || !/^(text(area)?|url|search|email|password|tel)$/.test(el.type) ||
          el.tabIndex < 0 || el.readOnly || el.closest('[inert],[aria-hidden="true"],:disabled') ||
          !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = rect(el), s = css(el);
      if (r.height >= 18 && r.right >= 0 && r.left < innerWidth && s.pointerEvents !== 'none' &&
          s.clipPath === 'none' && s.clip === 'auto' &&
          el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) < 4)
        review('field-width', el, 'No room to type. Check the flex row and width rules at this breakpoint.');
    }
    for (const el of actions.slice(0, 800)) {
      if (el.closest('[inert],[aria-hidden="true"]')) continue;
      if (!(text(el) || named(el) || el.alt ||
        (el.labels && Array.from(el.labels).some(text)) || el.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]') ||
        el.matches('input[type="submit"],input[type="reset"],input[type="button"][value]')))
        review('name', el, 'Check the accessible name.');
      if (!el.matches(':disabled,[aria-disabled="true"]') && el.matches(controls) &&
          el.tabIndex < 0 && !el.closest('[role="toolbar"],[role="menu"],[role="tablist"],[role="grid"],[role="radiogroup"]'))
        review('keyboard', el, 'Check keyboard access.');
      if (el.matches(':disabled,[aria-disabled="true"]')) continue;
      const r = rect(el), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const inside = r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= height;
      // The document can fit while a wide URL in a clipped toolbar pushes
      // an icon button right out of reach. Allow scroll rails and carousels.
      if ((r.left < -3 || r.right > innerWidth + 3) && Math.min(r.width, r.height) >= 18 &&
          el.tabIndex >= 0 && css(el).pointerEvents !== 'none' && el.checkVisibility({ opacityProperty: true }) &&
          !el.closest('[aria-roledescription]') && !outsideList(el, x, y)) {
        for (let p = el.parentElement; p; p = p.parentElement) {
          const b = rect(p);
          if (b.right > 24 && b.left < innerWidth - 24 && (x < b.left || x > b.right) &&
              /hidden|clip/.test(css(p).overflowX)) {
            review('off-edge', el, 'Control clipped at the edge. Let long text shrink and keep controls in view.');
            break;
          }
        }
      }
      const cross = (w, h, expected) => [-1, 1].every(d =>
        hit(el, x + d * w, y) === expected && hit(el, x, y + d * h) === expected);
      if (inside && Math.min(r.width, r.height) >= 14 && css(el).pointerEvents !== 'none' &&
          el.checkVisibility({ opacityProperty: true }) && hit(el, x, y) === false && cross(r.width / 3, r.height / 3, false) &&
          !outsideList(el, x, y))
        review('covered', el, 'Check what covers this control.');
      if (width <= 390 && el.matches(controls) && Math.min(r.width, r.height) < 24 &&
          !el.matches('[type="radio"],[type="checkbox"]') &&
          !(inside && hit(el, x, y) && cross(11.5, 11.5, true)))
        review('touch', el, 'Check tap size and gap.');
    }
  }

  // Computed color-mix and relative colors can stay in a modern color
  // space. Convert solid paints to the same sRGB bytes as the screenshot.
  let pixel;
  const colors = new Map();
  const rgb = raw => {
    if (/^rgb\(\d+, \d+, \d+\)$/.test(raw)) return raw.match(/\d+/g).map(Number);
    if (!/^(?:color|(?:ok)?l(?:ab|ch))\(/.test(raw) || raw.includes('/')) return null;
    if (colors.has(raw)) return colors.get(raw);
    const c = pixel ??= new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true});
    if (!c) return null;
    c.clearRect(0,0,1,1);
    c.fillStyle = 'transparent';
    c.fillStyle = raw;
    c.fillRect(0,0,1,1);
    const [r,g,b,a] = c.getImageData(0,0,1,1).data;
    const value = a === 255 ? [r,g,b] : null;
    colors.set(raw,value);
    return value;
  };
  const luminance = (c) => c.reduce((sum, val, i) => {
    const s = val / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4);
  }, 0);
  // A sibling photograph can sit between the text and the first solid CSS color.
  // Collect just the initial visible line boxes. The isolated renderer will read
  // the existing screenshot instead. Never pass the words themselves.
  const swatches = [], exposed = new Set();
  const layers = media.slice(0, 240).map(el => [el, rect(el)]).filter(([, r]) =>
    r.width > 40 && r.height > 32 && r.bottom > 0 && r.top < height);
  // A corner cut only counts as a fill if the label lies inside every
  // edge. Keep unusual masks and partial highlights out of this fast path.
  function covers(shape, p, nodes) {
    if (shape === 'none') return true;
    if (!shape.startsWith('polygon(') || shape.length > 720) return false;
    const b = rect(p), corners = shape.slice(8, -1).replace(/calc\(100% - ([\d.]+)px\)/g, '~$1px')
      .split(',').map(pair => pair.trim().split(/\s+/).map((token, i) => {
        const d = i ? b.height : b.width;
        if (token[0] === '~') return d - parseFloat(token.slice(1));
        const n = parseFloat(token);
        if (token.endsWith('%')) return d * n / 100;
        if (token.endsWith('px')) return n;
      }));
    if (corners.length < 3 || corners.length > 16 || nodes.length > 10) return false;
    let sign;
    for (const n of nodes) {
      copy.selectNodeContents(n);
      const t = copy.getBoundingClientRect();
      if (!t.width || !t.height) continue;
      for (let i = 0; i < corners.length; i++) {
        const [x,y] = corners[i], [u,v] = corners[(i+1) % corners.length];
        if (x === u && y === v) continue;
        for (const l of [t.left,t.right]) for (const a of [t.top,t.bottom]) {
          const cross = (u-x)*(a-b.top-y) - (v-y)*(l-b.left-x);
          if (!Number.isFinite(cross) || sign * cross < 0) return false;
          if (!sign && cross) sign = Math.sign(cross);
        }
      }
    }
    return !!sign;
  }
  const contrast = (el, nodes) => {
    const style = css(el);
    const foreground = rgb(style.webkitTextFillColor || style.color);
    if (!nodes.some(n => /[\p{L}\p{N}]/u.test(n.data)) || !foreground ||
        style.textShadow !== 'none' || el.closest(':disabled,[aria-disabled="true"],svg,[aria-hidden="true"]')) return;
    let surface, background;
    for (let p = el; p; p = p.parentElement) {
      const s = css(p);
      if (s.opacity !== '1' || s.filter !== 'none' || s.mixBlendMode !== 'normal' || s.clip !== 'auto' || s.clipPath !== 'none') return;
      // An isolated control can paint a solid plate behind its text while
      // its own computed background remains completely transparent.
      if (s.isolation === 'isolate' && s.position !== 'static' && p.matches('button,a,[role=button],label,summary')) {
        for (const side of ['::after','::before']) {
          const f = getComputedStyle(p, side);
          if (f.content !== '""' || f.position !== 'absolute' || !(+f.zIndex < 0) ||
              f.inset !== '0px' || f.visibility !== 'visible' || f.display === 'none' ||
              f.opacity !== '1' || f.transform !== 'none' || f.translate !== 'none' || f.scale !== 'none' || f.rotate !== 'none' || f.maskImage !== 'none' ||
              f.filter !== 'none' || f.mixBlendMode !== 'normal' || f.backgroundImage !== 'none' ||
              Math.abs(parseFloat(f.width) - p.clientWidth) > 1 || Math.abs(parseFloat(f.height) - p.clientHeight) > 1 ||
              !covers(f.clipPath, p, nodes)) continue;
          background = rgb(f.backgroundColor);
          if (background) break;
        }
        if (background) { surface = p; break; }
      }
      if (s.backgroundImage !== 'none') {
        surface = p;
        break;
      }
      if (s.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
      background = rgb(s.backgroundColor);
      surface = p;
      break;
    }
    const a = luminance(foreground);
    const minimum = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 56 / 3 : 24) ? 3 : 4.5;
    const r = rect(el);
    if (r.bottom > 0 && r.top < height && swatches.length < 36 && ((!background && surface) || layers.some(([pic, b]) =>
      (!surface || surface.contains(pic)) && r.top < b.bottom && r.bottom > b.top && r.left < b.right && r.right > b.left))) {
      const lines = [];
      collect: for (const n of nodes.slice(0, 8)) {
        copy.selectNodeContents(n);
        for (const t of copy.getClientRects()) {
          if (t.width >= 12 && t.height >= 8 && t.height <= 320 && t.top >= 0 && t.bottom <= height && t.left >= 0 && t.right <= width)
            lines.push([t.x, t.y, t.width, t.height]);
          if (lines.length >= 12) break collect;
        }
      }
      if (lines.length) {
        swatches.push({ where: locationOf(el), lines, a, minimum });
        return true;
      }
    }
    const ratio = b => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const actual = background && ratio(luminance(background));
    if (actual && actual < minimum)
      review('contrast', el, 'Contrast ' + actual.toFixed(2) + ':1 on solid color. Check pixels for ' + minimum + ':1.');
    // A file host may paint html/body. Compare #111 and white without
    // changing page styles, firing observers or triggering transitions.
    if (opening && (!surface || background && surface.matches('html,body')) &&
        Math.min(ratio(.0056), ratio(1)) < minimum) {
      const area = el.closest('section,header,nav,footer,main') || document.body;
      if (!exposed.has(area)) {
        exposed.add(area);
        review('preview-contrast', area, 'Pair text and background inside the body for previews.');
      }
    }
    if (!background) return;
    return true;
  };
  const copy = document.createRange();
  // Compare the actual letters. Padding and a wide parent can hide a lost gap.
  const menu = [];
  const checkMenu = (el, nodes) => {
    if (menu.length >= 60 || !el.closest('header,nav,[role="banner"],[role="navigation"]')) return;
    const link = el.closest(interactive);
    if (!link || link.closest('[inert],[aria-hidden="true"]') || rect(link).top > 180 ||
        !el.checkVisibility({ opacityProperty: true })) return;
    for (const n of nodes) {
      copy.setStart(n, n.data.search(/\S/));
      copy.setEnd(n, n.data.trimEnd().length);
      for (const a of copy.getClientRects()) {
        if (a.width < 8 || a.height < 8 || a.right < 4 || a.left > innerWidth - 4 || a.top > 180 || a.bottom < 4) continue;
        if (menu.some(([other, b]) => link !== other && Math.max(a.left - b.right, b.left - a.right) < 2 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .5 * Math.min(a.height, b.height))) {
          review('menu-gap', link, 'Menu labels touch. Space or wrap.');
          return;
        }
        menu.push([link, a]);
        if (menu.length >= 60) return;
      }
    }
  };
  const cut = (el, nodes) => {
    const b = rect(el);
    if (b.top >= height || b.bottom <= 0 || b.left >= innerWidth || b.right <= 0 ||
        (b.left >= -4 && b.right <= innerWidth + 4 && el.scrollWidth <= el.clientWidth + 4) ||
        el.closest('svg,pre,[aria-hidden="true"],[inert]')) return false;
    for (let p = el; p; p = p.parentElement) {
      const s = css(p);
      if (s.clip !== 'auto' || s.clipPath !== 'none' || +s.opacity < .65 ||
          ((/auto|scroll/.test(s.overflowX) || s.textOverflow === 'ellipsis') && p.scrollWidth > p.clientWidth + 2)) return false;
    }
    return nodes.some(n => {
      copy.selectNodeContents(n);
      return [...copy.getClientRects()].some(r => r.height >= 8 && r.top < height && r.bottom > 0 &&
        r.left < innerWidth - 5 && r.right > 5 && (r.left < -4 || r.right > innerWidth + 4));
    });
  };
  // Overlay two glyphs using their actual advance on this line. Check only
  // tightly tracked Latin display type. Known ligatures can join on purpose.
  let ink, pairs = 72;
  const lettering = (el, nodes) => {
    const s = css(el), size = parseFloat(s.fontSize);
    if (!pairs || size < 32 || !(parseFloat(s.letterSpacing) < -.032 * size) ||
        s.direction !== 'ltr' || s.writingMode !== 'horizontal-tb' || s.fontStyle !== 'normal' ||
        s.textTransform !== 'none' || s.fontVariationSettings !== 'normal' ||
        el.closest('svg,[aria-hidden="true"],[inert]') ||
        !el.checkVisibility({ opacityProperty: true })) return;
    if (!ink) {
      const strip = document.createElement('canvas');
      strip.width = 192;
      strip.height = 160;
      ink = strip.getContext('2d', { willReadFrequently: true });
    }
    if (!ink) return;
    ink.font = s.fontWeight + ' 128px ' + s.fontFamily;
    ink.textAlign = 'left';
    ink.direction = 'ltr';
    for (const n of nodes.slice(0, 6)) {
      for (const m of n.data.slice(0, 150).matchAll(/(?=([\p{Script=Latin}]{2}))/gu)) {
        if (!pairs) return;
        const [a, b] = m[1];
        if (a === 'f' && 'fil'.includes(b)) continue;
        pairs--;
        copy.setStart(n, m.index);
        copy.setEnd(n, m.index + m[1].length);
        if (copy.getClientRects().length !== 1) continue;
        copy.setEnd(n, m.index + a.length);
        const box = copy.getBoundingClientRect();
        const advance = box.width * 128 / size;
        if (box.height < size * .85 || box.height > size * 1.6 || advance < 5 ||
            Math.abs(advance - ink.measureText(a).width - parseFloat(s.letterSpacing) * 128 / size) > 10) continue;
        ink.clearRect(0, 0, 192, 160);
        ink.globalCompositeOperation = 'source-over';
        ink.fillText(a, 8, 122);
        ink.globalCompositeOperation = 'source-in';
        ink.fillText(b, 8 + advance, 122);
        const pixels = ink.getImageData(advance - 16, 0, 48, 160).data;
        let area = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 128 && ++area >= 12)
          return review('tracking', el, 'Loosen tracking if letters touch.');
      }
    }
  };
  let samples = 0;
  for (const el of list('h1,h2,h3,a,p,li,button,label,td,th,span,div,small,strong,summary,output').slice(0, 900)) {
    const nodes = Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.data.trim());
    if (!nodes.length || !visible(el)) continue;
    if (checkpoint) {
      const r = rect(el);
      if (r.bottom < 0 || r.top > height) {
        // With --full a theme can also change the footer or another distant section.
        if (!full || r.right <= 0 || r.left >= width || el.closest('[inert]')) continue;
      } else if (!el.contains(document.elementFromPoint(
        (Math.max(0, r.left) + Math.min(width, r.right)) / 2, (Math.max(0, r.top) + Math.min(height, r.bottom)) / 2))) continue;
    }
    if (page.scrollWidth <= page.clientWidth + 2 && cut(el, nodes))
      review('cut-text', el, 'Check for clipped words or amounts.');
    if (!checkpoint) {
      checkMenu(el, nodes);
      lettering(el, nodes);
    }
    if (contrast(el, nodes)) samples++;
    if (samples >= 240) break;
  }

  if (checkpoint) return findings;

  // Taste is advisory. Measure visible patterns, never infer visual quality from a pass count.
  // A pre-title is sometimes the only h1, with the real display line in a paragraph.
  // Read the hierarchy people see. Leave data, buttons and navigation out of this heuristic.
  const typeSize = el => parseFloat(css(el).fontSize);
  const display = [...headings];
  const data = 'table,time,nav,form,pre,code,output,data,meter,kbd,svg,[role="img"],[role="grid"],[role="listbox"],[role="timer"],[role="spinbutton"]';
  // A brand and a heading may each own the entire row while the words
  // sit at opposite ends. Measure text nodes, including nested lines.
  const extent = el => {
    const tree = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let left = Infinity, right = -Infinity;
    for (let n; (n = tree.nextNode());) {
      if (!n.data.trim()) continue;
      copy.selectNodeContents(n);
      const r = copy.getBoundingClientRect();
      if (r.width && r.height) {
        left = Math.min(left, r.left);
        right = Math.max(right, r.right);
      }
    }
    return right > left ? { left, right } : rect(el);
  };
  const label = (el, h) => {
    if (!el || el.closest('label')?.control || el.closest(data + ',button,a,address,[role="button"],[role="navigation"]') ||
        el.matches('header,svg') || el.querySelector('a,button,input,time,img,[role="button"]') || !visible(el)) return;
    // Small icons are often part of the pre-title. Preserve actual wordmarks and artwork.
    if (list('svg', el).some(icon => visible(icon) && Math.max(rect(icon).width, rect(icon).height) > 28)) return;
    const words = clean(el.innerText || '');
    if (!headings.includes(h) && (el.matches('figcaption') ||
        [words, text(h)].every(s => /\p{Sc}\s*\d|\d\s*\p{Sc}/u.test(s)))) return;
    // A description between a heading and a price can look like a pre-title.
    if (!headings.includes(h) && el.matches('p') && /[.!?。！？]$/.test(words) &&
        el.previousElementSibling?.matches('h1,h2,h3,[role="heading"]')) return;
    if (rect(el).right <= rect(h).left || rect(el).left >= rect(h).right || !/\p{L}/u.test(words)) return;
    // A display-size word inside the heading can be the first line of a two-part name.
    if (h.contains(el) && typeSize(el) >= 32) return;
    if (typeSize(el) > .72 * typeSize(h) || rect(el).height >= 46 || words.length >= 65) return;
    if (!h.contains(el)) {
      const a = extent(el), b = extent(h);
      if (Math.max(a.left - b.right, b.left - a.right) > typeSize(el)) return;
    }
    review('eyebrow', el, 'Move facts from above the heading to the choice.');
  };
  if (!ui) {
    // A heading with display:contents has no box of its own. Its two lines
    // can wrap a third grid item, such as a full-width photograph.
    for (const h of list('h1,h2,[role="heading"]').slice(0, 60)) {
      if (css(h).display !== 'contents') continue;
      for (const part of [...h.children].slice(0, 12)) {
        if (visible(part) && text(part) && !part.closest('[aria-hidden="true"]')) display.push(part);
      }
    }
    const min = Math.max(32, typeSize(document.body || page) * 1.7);
    for (const el of list('p,div,span,strong').slice(0, 900)) {
      if (display.length >= headings.length + 20) break;
      if (el.children.length > 10 || el.closest(data + ',button,a,h1,h2,h3,[role="heading"],[role="button"],[aria-hidden="true"]') ||
          !visible(el) || typeSize(el) < min || el.querySelector('button,input,textarea,select,p,div,h1,h2,h3,img,video,canvas')) continue;
      const s = text(el);
      if (s.length > 160 || !/\p{L}{2}/u.test(s) || display.some(parent => parent.contains(el))) continue;
      if (/^[\p{Sc}\p{P}\s]*\p{N}[\p{N}\p{P}\s]*\p{L}{0,3}$/u.test(s)) continue; // large reading with a unit
      if (/^(?:\d{1,2}[\p{L}\s]{0,16}:\s*){2}\d{2}/u.test(s)) continue; // timecode with field names
      // A large paragraph explaining a section can take several lines.
      if (el.matches('p') && s.length > 72 && /[.!?。！？]\s+\S.*[.!?。！？]$/.test(s)) {
        const h = el.closest('section,article')?.querySelector('h2,h3,[role="heading"]');
        if (h && visible(h) && (h.compareDocumentPosition(el) & 4)) continue;
      }
      display.push(el);
    }
  }
  const face = new Map();
  const inkSize = el => typeSize(face.get(el) || el);
  const lineCount = (el) => {
    const range = document.createRange();
    const ys = [];
    const size = typeSize(el);
    // CSS tracking applies twice between words. Measure the actual advance between carets,
    // ignoring line breaks. This is a prompt to inspect the ink, not a font prescription.
    let tight = false;
    const checkGap = node => {
      const s = css(node.parentElement), em = parseFloat(s.fontSize);
      const tracking = parseFloat(s.letterSpacing) || 0, word = parseFloat(s.wordSpacing) || 0;
      const change = tracking * 2 + word;
      if (em < 28 || change >= -.1 * em || s.direction !== 'ltr' || s.writingMode !== 'horizontal-tb') return;
      const caret = i => {
        range.setStart(node, i);
        range.collapse(true);
        return range.getBoundingClientRect();
      };
      for (const m of node.data.slice(0, 200).matchAll(/\p{Script=Latin}[ \u00a0](?=\p{Script=Latin})/gu)) {
        const i = m.index + m[0].length;
        const left = caret(i - 1), right = caret(i);
        if (left.height < .85 * em || Math.abs(left.y - right.y) > 1) continue;
        const gap = right.x - left.x + tracking;
        if (gap < .07 * em && gap < .36 * (gap - change)) {
          review('word-gap', el, 'Check word spacing.');
          tight = true;
        }
        break;
      }
    };
    const wraps = () => {
      const boxes = [...range.getClientRects()].filter(r => r.width > 0);
      return boxes.some(r => Math.abs(r.top - boxes[0].top) > size * .55);
    };
    let at = el.textContent.search(/\d\s*(?:[mck]?m[²³]?|[km]?g|m[lL]|ms|px|ft|oz|mph|km\/h|Uhr|[€£%°]|°[CF])[.!?]?\s*$/u);
    // A wrapping span contributes an extra box of its own. Count visible lines of ink only.
    const tree = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    nodes: for (let node = tree.nextNode(); node; node = tree.nextNode()) {
      // The accessible name of a drawn wordmark can wrap at every letter
      // in a clipped 1px box. Keep real text in inline and contents spans.
      for (let p = node.parentElement; p !== el; p = p.parentElement) {
        if (p.clientHeight > 2) continue;
        const s = css(p);
        if (s.display !== 'contents' && (s.clipPath === 'inset(50%)' ||
            s.display !== 'inline' && ['hidden', 'clip'].includes(s.overflowY))) {
          at -= node.length;
          continue nodes;
        }
      }
      if (at >= 0 && at < node.length) {
        range.selectNodeContents(el);
        range.setStart(node, at);
        if (wraps())
          review('unit', el, 'Use a nonbreaking space before the unit.');
      }
      at -= node.length;
      if (!node.data.trim()) continue;
      range.selectNodeContents(node);
      const lines = range.getClientRects();
      const em = typeSize(node.parentElement);
      if (!tight && em >= 28 && lines.length) checkGap(node);
      if (lines.length > 1 && css(node.parentElement).hyphens !== 'auto') {
        for (const m of node.data.slice(0, 400).matchAll(/[\p{Script=Latin}\p{M}]{3,}/gu)) {
          if (node.data[m.index - 1] === '\u00ad') continue;
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          if (wraps()) {
            review('split-word', el, 'Fit the word or use a soft hyphen.');
            break;
          }
        }
      }
      for (const r of lines) {
        if (r.height <= em * .55 || r.width < 1) continue;
        // A product name can dwarf its heading's base font. Reuse the text
        // boxes and avoid promoting a lone initial or a line below the fold.
        if (em > inkSize(el) && r.right > 0 && r.left < innerWidth &&
            r.bottom > .5 * em && r.top < height - .5 * em && /[\p{L}\p{N}]{2}/u.test(node.data) &&
            node.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          face.set(el, node.parentElement);
        const line = ys.find(l => Math.abs(r.top - l.y) < Math.max(em, l.em) * .55);
        if (line) line.em = Math.max(line.em, em);
        else ys.push({ y: r.top, em });
      }
    }
    // A heading may contain both a two-line title and small booking details.
    // Use the second largest line so a single drop cap cannot hide a long title.
    const ref = ys.map(l => l.em).sort((a, b) => b - a)[1] || 0;
    return ys.filter(l => l.em >= ref * .65).length;
  };
  if (!ui) {
    for (const h of display.slice(0, 60)) {
      if (h.closest('nav,[role="dialog"],dialog,[role="navigation"]')) continue;
      const lines = lineCount(h);
      if (lines > 2) review('headline', h, lines + ' lines. Aim for two at most. Try more width, a new break or a smaller readable size. Keep the subject, verb and conditions. Fit the place, date or price beside the heading.');
      let before = h.previousElementSibling;
      while (before && !visible(before)) before = before.previousElementSibling;
      if (before && rect(before).bottom <= rect(h).top + 8 && rect(h).top - rect(before).bottom < 60) label(before, h);
      const lead = h.firstElementChild;
      if (lead && rect(lead).top < rect(h).top + 12 && rect(lead).bottom < rect(h).bottom - typeSize(h) * 0.5 &&
          text(h) !== text(lead) && text(h).startsWith(text(lead)) && ['block', 'flex', 'grid'].includes(css(lead).display)) label(lead, h);
      const accents = list('em,i,span,strong,b', h).filter(el => visible(el) && !el.closest('[aria-hidden="true"]'));
      if (css(h).fontStyle === 'normal' && accents.some(el =>
          /^(italic|oblique)/.test(css(el).fontStyle) && typeSize(el) >= typeSize(h) * 0.8 && text(el) && text(el) !== text(h)))
        review('italic', h, 'Does the brief call for italics here?');
      const family = css(h).fontFamily.split(',')[0].replace(/['"]/g, '');
      const serif = /^(serif|ui-serif|Georgia|Times( New Roman)?|Garamond|EB Garamond|TimesNewRoman|Baskerville|Newsreader|Playfair Display|Bodoni Moda|DM Serif Display|Source Serif.*|Fraunces|Cormorant.*|Instrument Serif)$/i;
      if (serif.test(family) || accents.some(s => serif.test(css(s).fontFamily.split(',')[0].replace(/['"]/g, ''))))
        review('serif', h, 'Does the brief call for a serif?');
    }
    for (const el of rendered('h1,h2,h3,p,strong,span,small,em,div').slice(0, 800)) {
      if ((el.children.length > 1 && !el.matches('h1,h2,p')) ||
          el.closest(data)) continue;
      const s = text(el);
      // Catch paragraphs squeezed beside a picture or a grid track. A pair
      // of short captions can stay side by side even on a narrow phone.
      if (el.matches('p') && s.length > 47 && rect(el).width < typeSize(el) * 9.5 &&
          !el.querySelector('br') && css(el).writingMode === 'horizontal-tb' &&
          !display.includes(el) && lineCount(el) >= 6)
        review('thin-column', el, 'Widen the copy or stack it.');
      if (/^0[1-9]\s*[./—-]?$/.test(s) && !el.children.length && !el.closest('button,a,[aria-valuenow]'))
        review('ordinal', el, 'Drop decorative section numbers.');
      if (el.matches('h1,h2,p') && /(?:unlock (?:the|your) (?:future|full|power|potential)|designed (?:for|with) (?:the future|you in mind)|shaping the future|elevate your|^where \w+ meets \w+|reimagine (?:what|your)|game[ -]changing|seamlessly (?:connect|integrate)|supercharge your)/i.test(s))
        review('generic-copy', el, 'Give one verifiable detail.');
      if (s.length > 1 && s.length < 48 && /[A-Z]{3}/.test(s) && s === s.toUpperCase() &&
          /mono|consolas|courier/i.test(css(el).fontFamily))
        review('mono-label', el, 'Use sentence case and body type.');
    }
    for (const wrap of list('section,div,ul').slice(0, 600)) {
      if (wrap.children.length !== 3 || !visible(wrap) || wrap.closest('nav,header,form,footer,article,[role="listbox"]')) continue;
      const group = Array.from(wrap.children);
      if (!group.every(el => visible(el) && el.querySelector('h2,h3,h4') && el.querySelector('p') && !el.querySelector('img,video,canvas'))) continue;
      const first = rect(group[0]);
      if (group.every(el => Math.abs(rect(el).width - first.width) < 4 && Math.abs(rect(el).height - first.height) < 12))
        review('triplet', wrap, 'Three equal blocks. Compare or vary scale.');
    }
  } else {
    const scopes = rendered('table,[role="table"],[role="grid"],[role="listbox"]');
    for (const grid of scopes) {
      if (grid.matches('table') && grid.rows.length > 1 && !grid.querySelector('th,[role="columnheader"]'))
        review('table', grid, 'Use visible, semantic column headers.');
      if (grid.scrollWidth > width + 10 && width <= 390)
        review('narrow-data', grid, 'Keep row names beside actions. Test every column.');
    }
    if (!actions.length) review('static', null, 'No visible controls. Test the main task.');
  }

  // A full page needs distinct destinations in the scroll. Approximate their
  // positions from the rendered layout, never by counting section tags. A
  // row of cards, one purchase form or a group of disclosures reads together.
  // Keep the result advisory. A visual sequence may have no headings at all.
  const bands = [];
  if (full && !ui) {
    const skip = 'nav,footer,dialog,[role="navigation"],[role="contentinfo"],[role="dialog"],[aria-hidden="true"],[hidden]';
    const group = 'form,[role="form"],ul,ol,[role="list"],[role="tabpanel"]';
    const scope = 'article,section,[role="region"]';
    const levels = 'h1,h2,[role="heading"][aria-level="2"]';
    const blocks = new Set(), within = new Set();
    const markers = list(scope + ',form,' + levels + ',main > figure,main > video').slice(0, 480);
    // One pinned preview with several control panels is still one builder.
    // Keep an independent comparison, article or price explanation alongside it.
    const setting = 'input:not([type="hidden"]),select,[aria-pressed],[role="slider"],[role="radio"]';
    for (const el of markers) {
      if (!el.matches(scope) || el.closest(skip + ',' + group) || !visible(el) || css(el).position !== 'sticky') continue;
      if (css(el).top === 'auto' && css(el).bottom === 'auto') continue;
      const frame = rect(el), host = el.parentElement;
      if (frame.width < width * .24 || frame.height < height * .25 || rect(host).height < frame.height + height * .4 ||
          !el.querySelector('img,svg,video,canvas,[role="img"]') || host.matches('main,body,[role="main"]')) continue;
      const panels = Array.from(host.children).filter(p => p !== el && p.matches(scope) && !p.matches(skip) &&
        visible(p) && Array.from(p.querySelectorAll(setting)).some(visible) && !p.querySelector(scope + ',form'));
      if (panels.length < 2) continue;
      blocks.add(el);
      for (const p of panels) {
        within.add(p);
        for (const item of p.querySelectorAll(levels)) within.add(item);
      }
    }
    for (const el of markers) {
      if (within.has(el) || !visible(el) || el.closest(skip)) continue;
      const owner = el.closest(group);
      const region = el.closest(scope);
      let block = owner || region || el;
      if (!owner && el === region && el.querySelector(scope + ',form')) {
        // Count a form, named output or set of articles under one heading once.
        if (!el.querySelector('section')) {
          const titles = el.querySelectorAll(levels);
          if (titles.length === 1 && titles[0].closest(scope) === el && visible(titles[0])) {
            blocks.add(el);
            within.add(titles[0]);
            for (const piece of el.querySelectorAll('article,form,[role="region"]')) within.add(piece);
          }
        }
        continue;
      }
      if (!owner && el.matches('h1,h2,[role="heading"]')) {
        if (el.closest('details, summary, table, [role="tablist"]')) continue;
        if (!text(el)) continue;
        if (!region || css(region).display === 'contents' || region.querySelector(scope + ',form')) {
          const parent = el.parentElement;
          block = parent && !parent.matches('main,body,[role="main"]') && parent.querySelectorAll('h1,h2').length === 1 ? parent : el;
        }
      }
      if (visible(block) && !block.closest(skip)) blocks.add(block);
    }
    const starts = [];
    for (const el of blocks) {
      const r = rect(el);
      if (r.right <= 0 || r.left >= innerWidth || r.top + scrollY < -height || css(el).position === 'fixed') continue;
      const lead = el.matches('h1,h2,[role="heading"]');
      if (!lead && (r.height < 96 || r.width < width * .26)) continue;
      const label = lead ? el : el.querySelector(levels);
      if (label?.matches('h2,[aria-level="2"]') &&
          /^(?:(?:image|photo) (?:credits|sources)|bild(?:nachweise?|quellen)|fotonachweise?|crédits? photos?)$/iu.test(text(label))) continue;
      if (!lead && !el.matches('video') && !text(el) && !el.querySelector('img,video,canvas,figure,[role="img"],input,svg') &&
          !css(el).backgroundImage.includes('url(')) continue;
      starts.push(Math.max(0, Math.round(r.top + scrollY)));
    }
    for (const top of starts.sort((a, b) => a - b)) {
      if (!bands.length || top - bands.at(-1) >= Math.min(140, height * .18)) bands.push(top);
    }
    if (bands.length < 8)
      review('depth', null, 'Under eight sections? Exclude credits. Count each form, gallery or comparison once.');
  }

  const nav = performance.getEntriesByType('navigation')[0];
  // Interception for offline checks can fetch a static image once per use.
  // Keep the raw request count in bytes and review the distinct file weight.
  const seen = new Set();
  let bytes = nav?.encodedBodySize || 0, loaded = bytes;
  for (const { name, encodedBodySize: size } of performance.getEntriesByType('resource')) {
    loaded += size;
    const key = size + ' ' + name;
    if (!offline || !seen.has(key)) bytes += size;
    if (offline) seen.add(key);
  }
  if (bytes > 4000000) review('weight', null, (bytes / 1e6).toFixed(1) + ' MB. Use srcset and defer originals.');
  const firstView = el => rect(el).top < height && rect(el).bottom > 0 && rect(el).right > 0 && rect(el).left < innerWidth;
  const prominent = el => Math.min(inkSize(el), height - rect(el).top, rect(el).bottom);
  const visibleTitles = display.filter(el => firstView(el) && el.checkVisibility({ opacityProperty: true }));
  let title = ui ? headings.find(firstView) : visibleTitles.sort((a, b) => prominent(b) - prominent(a))[0];
  // On a phone the next section can have a slightly larger heading.
  if (!ui && title && rect(title).top > height / 2) {
    title = visibleTitles.find(h => h.closest('h1,[aria-level="1"]') && rect(h).top < height / 3 &&
      prominent(h) >= .8 * prominent(title)) || title;
  }
  const area = (el, r = rect(el)) => {
    return Math.max(0, Math.min(height, r.bottom) - Math.max(0, r.top)) * Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left));
  };
  // A wide, full site can put a framed preview beside a pitch and shrink
  // its useful content to fit. Check the visible ink, including inside a hero
  // header. Keep the labels of real grids and controls out of the count.
  if (opening && !ui && document.body) {
    const desk = width >= 1024 && height >= 600;
    // A taller next heading can enter a short viewport. Only group the opening.
    const primary = visibleTitles.find(h => h.matches('h1,[aria-level="1"]')) || title;
    const hero = primary?.closest('section,article') || primary?.closest('header,main');
    let total = 0, small = 0, left = width, top = height, right = 0, bottom = 0;
    const skip = 'nav,footer,dialog,form,table,pre,code,svg,time,select,[role="treegrid"],[role="menu"],[role="navigation"],[role="grid"],[role="table"],[role="listbox"],[role="dialog"],[aria-hidden="true"],[inert],[hidden]';
    const tree = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const parts = new Map();
    const wide = [];
    const size = desk && title && inkSize(title);
    const lines = [], nearby = [];
    for (let n = 0; n < 3000; n++) {
      const node = tree.nextNode();
      if (!node) break;
      if (node.nodeType === 1) {
        if (!desk || !title || !firstView(node) || area(node) < innerWidth * height * .14 || node.contains(title) ||
            node.closest(skip) || !visible(node) || rect(node).top > height * .62) continue;
        wide.push(node);
        continue;
      }
      if (!node.data.trim()) continue;
      const el = node.parentElement;
      if (el.closest(skip + ',script,style,noscript,template') || !visible(el)) continue;
      const item = el.closest('a,button,h1,h2,h3,p,label,summary,[role="button"],[role="heading"]') || el;
      const lead = size >= 32 && title.contains(el);
      const side = size >= 32 && !lead && !item.contains(title) && item.matches('p,a,button,summary,[role="button"]');
      const group = lead ? lines : side ? nearby : null;
      if (parts.has(item) && (!group || group.length >= 96)) continue;
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 6 || r.top >= height || r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth ||
          !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const px = typeSize(el);
      if (!parts.has(item)) {
        parts.set(item, px);
        // Use the glyph position. A full-width container can hold a single short word.
        if (hero?.contains(item)) {
          total++;
          if (px < 20) {
            small++;
            left = Math.min(left, r.left);
            right = Math.max(right, r.left);
            top = Math.min(top, r.top);
            bottom = Math.max(bottom, r.top);
          }
        }
      }
      if (group && group.length < 96 && (lead ? px >= size * .75 : px < size * .75)) {
        for (const line of range.getClientRects()) {
          if (group.length >= 96) break;
          if (line.width >= 2 && line.height >= 6 && line.top < height && line.bottom > 0 &&
              line.left < innerWidth && line.right > 0) group.push(line);
        }
      }
    }
    // Compare each line with separate, smaller text. The heading box can
    // fill a column even when the words end far from the next paragraph.
    if (lines.some(a => nearby.some(b =>
      Math.max(a.left - b.right, b.left - a.right) < 8 &&
      Math.min(a.bottom - a.height * .12, b.bottom) - Math.max(a.top + a.height * .12, b.top) > .3 * b.height)))
      review('heading-gap', title, 'Space headings or stack.');
    const ink = [...parts];
    const fill = el => {
      for (let at = el; at; at = at.parentElement) {
        const s = css(at);
        if (s.backgroundImage !== 'none' || s.opacity !== '1' || s.filter !== 'none') return;
        if (s.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
        const color = rgb(s.backgroundColor);
        return color && luminance(color) + .05;
      }
      return 1.05;
    };
    let frame, tiny;
    for (const el of wide.sort((a, b) => area(b) - area(a)).slice(0, 24)) {
      const a = rect(el), b = rect(title);
      const side = (a.left >= b.right - 1 || a.right <= b.left + 1) && a.top < b.bottom && a.bottom > b.top;
      if (el.matches('main,header,[role="main"]') || el.closest('ul,ol,[role="list"]')) continue;
      const s = css(el);
      const image = el.matches('img,video,picture') || s.backgroundImage.includes('url(');
      const rim = s.boxShadow !== 'none' || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0);
      if (!frame && side && a.left > 12 && a.right < innerWidth - 12 && parseFloat(s.borderTopLeftRadius) >= 6 &&
          (image || rim) && !el.querySelector('table,[role="grid"],[role="table"],form')) {
        const back = fill(el.parentElement), face = image ? back : fill(el);
        if (back && face && Math.max(back, face) < 1.2 * Math.min(back, face)) frame = el;
      }
      if (tiny || el.matches('canvas,[role="img"]')) continue;
      const local = ink.filter(([item]) => el.contains(item));
      const small = local.filter(([, size]) => size < 14).length;
      if (local.length >= 10 && small > .6 * local.length) tiny = { el, small, total: local.length };
    }
    if (frame) review('framed-split', frame, 'Keep only real device frames.');
    if (tiny) review('small-parts', tiny.el, tiny.small + ' of ' + tiny.total + ' text groups under 14px. Enlarge key facts.');
    else if (desk && (ink.length > 32 || (kind === 'software' && ink.length >= 16)))
      review('busy-opening', null, ink.length + ' visible text groups up front. Move controls to the demo.');
    else if (total >= 9 && small >= 5 && right - left > width / 4 && bottom - top > height / 4)
      review('scattered-copy', hero, small + ' small text groups. Merge sentences.');
  }
  // A small magnifier can contain a greatly enlarged duplicate of the work.
  // Compare the visible frame, keeping ordinary edge-to-edge art unchanged.
  const crops = new Map();
  const crop = el => {
    if (crops.has(el)) return crops.get(el);
    const r = rect(el);
    let { left, right, top, bottom } = r;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = css(p);
      if (s.display === 'contents') continue;
      const frame = rect(p);
      if (s.overflowX !== 'visible') {
        left = Math.max(left, frame.left);
        right = Math.min(right, frame.right);
      }
      if (s.overflowY !== 'visible') {
        top = Math.max(top, frame.top);
        bottom = Math.min(bottom, frame.bottom);
      }
    }
    const box = { left, right, top, bottom, width: right - left, height: bottom - top };
    crops.set(el, box);
    return box;
  };
  const largest = els => els.filter(firstView).filter(el => el.checkVisibility({ opacityProperty: true }))
    .reduce((best, el) => area(el, crop(el)) > (best ? area(best, crop(best)) : 0) ? el : best, null);
  const visual = largest([...media, ...list('main,header,section,figure,div').slice(0, 400)
    .filter(el => visible(el) && css(el).backgroundImage.includes('url('))]);
  // Keep the first navigation group and any short header controls on its row.
  // A header may also hold a full product demo. Never collect its text or IDs.
  const navigation = 'nav,[role="navigation"]';
  const landmark = ui ? null : actions.find(el => el.closest(navigation) && firstView(el) &&
    el.checkVisibility({ opacityProperty: true }))?.closest(navigation);
  const links = landmark ? actions.filter(el => {
    if (!firstView(el) || !el.checkVisibility({ opacityProperty: true })) return false;
    const r = rect(el);
    if (r.width < 8 || r.height < 9 || r.height > height * .16 || area(el) < r.width * r.height * .6) return false;
    if (landmark.contains(el)) return true;
    const bar = landmark.closest('header,[role="banner"]'), n = rect(landmark);
    return bar?.contains(el) && n.height < height * .18 && r.top < n.bottom && r.bottom > n.top;
  }).slice(0, 12) : [];
  const action = largest(actions.filter(el => !el.closest(navigation) && !links.includes(el)));
  const box = (el) => {
    if (!el) return null;
    const r = crop(el);
    return [r.left / innerWidth, r.top / height, r.width / innerWidth, r.height / height].map(v => Math.round(100 * v));
  };
  // In a broad row, the largest image alone can miss the relation between the pieces.
  // Merge image wrappers. Skip overlays, thumbnail strips and partial slivers at edges.
  const row = [];
  if (width >= 1024 && !ui) for (const [el] of layers) {
    const r = crop(el);
    if (r.width < .16 * width || r.width > .72 * width || r.left < -5 || r.right > width + 5 ||
        Math.min(r.bottom, height) - Math.max(r.top, 0) < .24 * height) continue;
    const b = box(el);
    if (!row.some(a => a.every((v, i) => Math.abs(v - b[i]) <= 1))) row.push(b);
    if (row.length > 5) break;
  }
  row.sort((a, b) => a[0] - b[0]);
  const spread = row.length >= 2 && row.length <= 5 && row.every(([x], i) => !i || x >= row[i - 1][0] + row[i - 1][2] - 1) &&
    Math.min(...row.map(r => r[1] + r[3])) - Math.max(...row.map(r => r[1])) >= 20;
  const sections = rendered('main > section, body > section, main > article');
  // Compare peers within a page. An isolated title or a third strong
  // ground can be art direction, so suggest a review without blocking it.
  if (full && !ui && sections.length >= 4) {
    const families = new Map(), hues = [];
    const familyOf = h => css(face.get(h) || h).fontFamily.split(',')[0].toLowerCase();
    for (const section of sections.slice(0, 40)) {
      const r = rect(section);
      if (r.width < .7 * width || r.height < Math.min(160, height / 3)) continue;
      const h = section.querySelector('h2,[role="heading"][aria-level="2"]');
      if (visible(h) && typeSize(h) >= 24 && !h.isContentEditable && text(h) && !h.closest('[aria-hidden="true"]')) {
        const name = familyOf(h);
        if (!families.has(name)) families.set(name, []);
        families.get(name).push(h);
      }
      const c = css(section);
      const paint = c.backgroundImage === 'none' && rgb(c.backgroundColor);
      if (!paint || Math.max(...paint) - Math.min(...paint) < 70) continue;
      const [red, green, blue] = paint;
      const angle = Math.atan2(1.732 * (green - blue), 2 * red - green - blue);
      if (hues.every(a => Math.cos(angle - a) < .5)) {
        hues.push(angle);
        if (hues.length === 3) review('color-roles', section, 'Three strong background hues. Check their roles against the opening.');
      }
    }
    const groups = Array.from(families.values()).sort((a,b) => b.length - a.length);
    const lone = groups.find(g => g.length === 1 && (!title || familyOf(g[0]) !== familyOf(title)));
    if (lone && groups[0].length >= 3 && (groups.length >= 3 || groups[0].length >= 4))
      review('heading-family', lone[0], 'Only one section title uses this face. Is that a deliberate change?');
  }
  const headline = title && text(title);
  // Compare treatments across projects, without recording copy or font names.
  // A large clickable image can be the main action. Look for filled text
  // controls separately. Only solid RGB fills have a meaningful hue here.
  const font = !ui && title && css(face.get(title) || title);
  const em = font && parseFloat(font.fontSize);
  if (em >= 30 && parseFloat(font.letterSpacing) < -.03 * em) {
    const id = font.fontFamily.split(',')[0].toLowerCase().replace(/[^a-z]/g, '');
    const raw = font.getPropertyValue('--taste-gap-' + id).trim();
    const gap = raw === 'normal' ? 0 : parseFloat(raw);
    if (gap <= 0 && gap >= -.04 && parseFloat(font.letterSpacing) / em < gap - .009)
      review('title-spacing', title, 'Check at ' + +gap.toFixed(3) + 'em from font.css or break earlier.');
  }
  const button = !ui && largest(actions.filter(el => {
    const r = rect(el);
    return r.height >= 28 && r.height < height * .16 && r.width >= 60 &&
      firstView(el) && !el.closest(navigation) && !links.includes(el) && text(el) &&
      css(el).backgroundImage === 'none' && rgb(css(el).backgroundColor);
  }));
  const shape = {
    ...(em && { type: [em, +font.fontWeight, parseFloat(font.lineHeight) * 100 / em || 0,
      parseFloat(font.letterSpacing) * 1000 / em || 0].map(Math.round) }),
    ...(button && { fill: rgb(css(button).backgroundColor) }),
    ...(full && !ui && { bands: bands.slice(0, 40) }),
    ...(spread && { spread: row }),
    ...(links.length && { menu: links.map(box) }),
    heading: box(title),
    ...(headline && /[?？]$/.test(headline) ? { question: true, numbered: /\p{Nd}/u.test(headline) } : {}),
    media: visual && area(visual, crop(visual)) > 0.04 * height * innerWidth ? box(visual) : null,
    action: box(action),
    rhythm: sections.slice(0, 6).map(el => Math.round(100 * rect(el).height / height))
  };
  return {
    height, width, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    scroll: Math.max(0, page.scrollHeight - page.clientHeight), firstBytes: loaded, ...(offline && { assetBytes: bytes }),
    swatches, samples, shape, controls: actions.length, findings, counts
  };
}

// Read the destination of a direct link before taking the first still.
// Never scroll it into view here. Doing that would conceal a broken entry.
// A client-rendered page may add the target a frame after navigation.
export async function inspectLanding(hash) {
  if (!hash || hash !== location.hash || hash.length > 512) return null;
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
  // Leave router state, text fragments and named controls to task checks.
  if (!id || /^top$/i.test(id) || /[!/?#:=&]/.test(id)) return null;
  const position = () => {
    if (location.hash !== hash || document.querySelector('dialog[open],[aria-modal="true"]') ||
        (CSS.supports('selector(:popover-open)') && document.querySelector(':popover-open'))) return null;
    const target = document.getElementById(id);
    if (!target) return false;
    if (!target.matches('section,article,main,footer,h1,h2,h3,h4,[role=heading],[role=region],[data-chapter]') ||
        target.closest('[inert],[hidden],[aria-hidden=true],[role=tabpanel],[role=tab],dialog') ||
        target.checkVisibility?.({ checkVisibilityCSS: true }) === false || getComputedStyle(target).position === 'fixed') return null;
    const r = target.getBoundingClientRect();
    if (r.height < 6 || r.width < 6 || r.left >= innerWidth || r.right <= 0) return null;
    return { top: r.top, away: r.bottom <= 0 || r.top >= innerHeight };
  };
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const start = performance.now();
  let state = position();
  if (state === null) return null;
  // Defer diagnosis until the section stops moving. This also covers
  // smooth scrolling, replacing a shell and a late adjustment by the app.
  let stable = 0;
  do {
    const previous = state;
    await pause(state && !state.away ? 36 : 90);
    state = position();
    if (state === null) return null;
    if (!state && performance.now() - start > 450) return null;
    stable = state && previous && Math.abs(state.top - previous.top) < 1 ? stable + 1 : 0;
  } while (stable < (state && !state.away ? 2 : 5) && performance.now() - start < 1400);
  return { missed: !!state && state.away && stable >= 5, offset: Math.max(0, Math.round(scrollY)) };
}

// Completed async images can reach the screen as blank tiles while they decode.
export async function move({ to, track, checkInk, entry, last }) {
  const page = document.scrollingElement || document.documentElement;
  const end = () => Math.max(0, page.scrollHeight - page.clientHeight);
  if (last) to = end();
  if (to || window.scrollY) {
    window.scrollTo({ top: to, left: 0, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const items = Array.from(document.images).filter(img => {
      if (img.complete && img.decoding !== 'async') return false;
      const r = img.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
    });
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const start = performance.now();
    if (items.length) await Promise.race([Promise.allSettled(items.map(img => img.decode())), sleep(900)]);
    // Slow decodes can finish several paints before the compositor swaps in the pixels.
    const settle = items.length || entry === undefined;
    if (settle) await sleep(performance.now() - start > 32 ? 250 : 36);
    if (entry === undefined || document.fonts.status === 'loading' || document.getAnimations().some(a => {
      if (a.playState !== 'running') return false;
      if (Number.isFinite(a.effect?.getComputedTiming().endTime)) return true;
      const r = a.effect?.target?.getBoundingClientRect?.();
      return !r || (r.bottom > 0 && r.top < innerHeight);
    })) await sleep(settle ? 74 : 110);
    // Unsized lazy images can move the exit. Follow it once.
    if (last && to !== end()) {
      window.scrollTo({ top: end(), left: 0, behavior: 'instant' });
      await sleep(110);
    }
  }
  const y = Math.round(window.scrollY);
  // Return positions of glyph runs. Skip clipped edges and fades.
  const ink = [];
  if (checkInk) {
    const range = document.createRange();
    const visible = el => {
      for (let p = el; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (+s.opacity < 0.94 || s.visibility !== 'visible' || s.mixBlendMode !== 'normal' ||
            p.matches('svg,[aria-hidden="true"],[inert]')) return false;
        // A hidden name can still have a full-size Range next to its visible logo.
        if (s.clip !== 'auto' || s.clipPath !== 'none' ||
            (p.clientHeight <= 2 && ['hidden', 'clip'].includes(s.overflowY))) return false;
      }
      return true;
    };
    // A heading passing behind ordinary sticky navigation is expected. Check
    // the initial frame even there, especially on deep links.
    const underBar = (el, x, y) => {
      if (entry) return false;
      for (let p = document.elementFromPoint(x, y); p && !p.contains(el); p = p.parentElement) {
        const bar = getComputedStyle(p);
        if (!['sticky', 'fixed'].includes(bar.position)) continue;
        const r = p.getBoundingClientRect();
        if (r.width < innerWidth * .6 || (r.top > 4 && r.bottom < innerHeight - 4)) continue;
        if (r.height <= innerHeight / 4) return true;
        // A temporary pass behind an opaque pinned editor is expected too.
        if (bar.position === 'sticky' && r.height <= innerHeight * .55 && bar.opacity === '1' &&
            bar.backgroundColor.startsWith('rgb(') && p.querySelector('input,button[aria-pressed]')) return true;
      }
      return false;
    };
    const read = (selector, size, menu) => {
      const blocks = document.querySelectorAll(selector), limit = ink.length + 16;
      let budget = 160;
      for (let i = 0; i < Math.min(blocks.length, 80) && budget > 0 && ink.length < limit; i++) {
        const el = blocks[i], box = el.getBoundingClientRect();
        // Chromium can give closed disclosure contents a full Range and box.
        if (box.bottom < 0 || box.top > innerHeight || box.height < size || box.width < 24 ||
            !el.checkVisibility()) continue;
        const tree = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = tree.nextNode(); n && budget-- > 0 && ink.length < limit; n = tree.nextNode()) {
          if (!n.data.trim() || !visible(n.parentElement)) continue;
          for (const part of n.data.slice(0, 180).matchAll(/[\p{L}\p{M}]{3,5}/gu)) {
            if (budget-- <= 0) break;
            range.setStart(n, part.index);
            range.setEnd(n, part.index + part[0].length);
            const rects = range.getClientRects();
            if (rects.length !== 1) continue;
            const { left, top, width, height, bottom, right } = rects[0];
            if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight || height < size || width < 24) continue;
            if (underBar(el, left + width / 2, top + height / 2)) continue;
            ink.push([left / innerWidth, top / innerHeight, width / innerWidth, height / innerHeight, menu]);
            if (ink.length === limit) break;
          }
        }
      }
    };
    read('h1,h2,h3,[role="heading"]', 22, false);
    if (entry) read(':is(header,nav,[role="navigation"]) :is(a,button:enabled)', 12, true);
  }
  const frame = { y, ink, end: end(), over: page.scrollWidth - page.clientWidth };
  if (!track) return frame;
  let best = 0.14, hold = null;
  const visuals = document.querySelectorAll('img,video,canvas,svg,iframe,[role="img"],figure');
  for (let i = 0; i < Math.min(visuals.length, 450); i++) {
    const el = visuals[i];
    const r = el.getBoundingClientRect();
    const l = Math.max(0, r.left), t = Math.max(0, r.top);
    const w = Math.min(innerWidth, r.right) - l, h = Math.min(innerHeight, r.bottom) - t;
    const area = (w / innerWidth) * (h / innerHeight);
    if (w <= 0 || h <= 0 || area <= best || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
        el.closest('nav,dialog,[role="navigation"]')) continue;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (!['sticky', 'fixed'].includes(getComputedStyle(p).position)) continue;
      hold = [l / innerWidth, t / innerHeight, w / innerWidth, h / innerHeight];
      best = area;
      break;
    }
  }
  return { ...frame, hold };
}
