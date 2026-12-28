// Only sampleDemos runs in the isolated page. Return geometry, flags and short IDs.
// A mask affects visibility, not painted scale. naturalWidth accounts for srcset.
export function sampleDemos(kind, win = globalThis) {
  const { document: doc, innerWidth: w, innerHeight: h, scrollY } = win;
  if (kind === 'dashboard' || w >= 600 || !doc.body) return [];
  const samples = [], ids = new Map();
  const id = key => {
    if (!key) return 0;
    if (!ids.has(key)) ids.set(key, ids.size + 1);
    return ids.get(key);
  };
  const clean = s => s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const name = el => ['alt','aria-label','id','class'].map(k => el?.getAttribute(k)?.slice(0,200) || '').join(' ');
  const omit = '[hidden],[aria-hidden=true i],[role=none],[role=presentation],dialog:not([open]),nav,footer';
  const skip = /\b(?:logo|avatar|icon|wordmark|decorative|illustration|portrait|photo(?:graph)?|wallpaper|poster|texture|packshot|thumbnail)\b/;
  const capture = /\b(?:screen ?(?:shot|grab|capture)s?|bildschirm(?:foto|aufnahme|ansicht)(?:n|s)?|(?:app|software|desktop) (?:ui|screen|window|interface|demo|preview|mockup)|product (?:interface|ui|screen)|ui (?:preview|demo|mockup))\b/;
  const ui = /\b(?:dashboard|editor|workspace|inbox|kanban|terminal|spreadsheet|toolbar|sidebar|interface|composer|chat|panes?|settings|console)\b/;
  const specific = /\b(?:dashboard|kanban|inbox|spreadsheet|interface|(?:code|text|image) editor|chat panes?|app window)\b/;
  const context = /\b(?:shot|window|panel|showing|view|open|product|app|screen|demo|preview|ui)\b/;
  const style = el => win.getComputedStyle(el);
  const ok = el => el.checkVisibility({opacityProperty:true,visibilityProperty:true}) && !el.closest(omit);
  const rect = el => el.getBoundingClientRect();
  const clip = (a,b) => ({
    left: Math.max(a.left,b.left), top: Math.max(a.top,b.top),
    right: Math.min(a.right,b.right), bottom: Math.min(a.bottom,b.bottom)
  });
  const box = (x,y,width,height) => ({left:x, top:y, right:x+width, bottom:y+height});

  function visible(el, r, includeSelf=false) {
    let a = clip(r, box(0,-scrollY,w,doc.documentElement.scrollHeight));
    for (let p = el, i = 0; p && p !== doc.body && i < 20; p = p.parentElement, i++) {
      const s = style(p);
      if (+s.opacity < .12) return;
      if (s.position === 'fixed') a = clip(a,box(0,0,w,h));
      if (s.clipPath && s.clipPath !== 'none') {
        const inset = /^inset\(([^)]+)\)$/.exec(s.clipPath);
        if (!inset) return;
        const [t,r=t,b=t,l=r] = inset[1].split(' round ')[0].split(' ');
        const q = rect(p), sx = q.width/p.offsetWidth, sy = q.height/p.offsetHeight;
        a = clip(a,{left:q.left+offset(l,p.offsetWidth)*sx,right:q.right-offset(r,p.offsetWidth)*sx,
          top:q.top+offset(t,p.offsetHeight)*sy,bottom:q.bottom-offset(b,p.offsetHeight)*sy});
      }
      if (p === el && !includeSelf || s.display === 'contents' || s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const b = rect(p), sx = b.width / p.offsetWidth, sy = b.height / p.offsetHeight;
      const frame = box(b.left+p.clientLeft*sx,b.top+p.clientTop*sy,p.clientWidth*sx,p.clientHeight*sy);
      if (s.overflowX === 'visible') { frame.left = a.left; frame.right = a.right; }
      if (s.overflowY === 'visible') { frame.top = a.top; frame.bottom = a.bottom; }
      a = clip(a,frame);
    }
    if (a.right > a.left && a.bottom > a.top) return a;
  }
  function record(el,a,label,data) {
    if (!a || a.right-a.left < w*.43 || a.bottom-a.top < 74) return;
    samples.push({
      y: Math.max(0,Math.round(a.top+scrollY)), group: id(el.closest('figure,[role=figure],[role=group]')),
      section: id(el.closest('section,article,[role=region]') || el.closest('figure')),
      overview: /\b(?:overview|context|miniature|full view)\b/.test(label),
      detail: /\b(?:detail|close up|magnified|enlarged|crop|inset)\b/.test(label),
      ...data
    });
  }
  const px = v => parseFloat(v) || 0;
  const offset = (v,free) => v?.endsWith('%') ? free*parseFloat(v)/100 : v?.endsWith('px') ? parseFloat(v) : NaN;
  for (let i=0; i<Math.min(doc.images.length,240) && samples.length<32; i++) {
    const img = doc.images[i], nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh || !img.complete) continue;
    const owner = img.parentElement?.localName === 'picture' ? img.parentElement.parentElement : img.parentElement;
    const url = img.currentSrc || img.src, file = /^(?:data|blob):/.test(url) ? '' : url.split(/[?#]/)[0].split('/').pop();
    const own = clean(name(img)+' '+file), label = own+' '+clean(name(owner));

    const proof = kind === 'software' && (specific.test(own) || ui.test(own) && context.test(label));
    if (skip.test(label) || !(capture.test(label) || proof)) continue;
    if (img.getAttribute('alt') === '' && !img.getAttribute('aria-label') && !capture.test(clean(owner?.getAttribute('aria-label') || ''))) continue;
    if (!ok(img)) continue;
    const r = rect(img), s = style(img);
    const sx = r.width/img.offsetWidth, sy = r.height/img.offsetHeight;
    const cw = img.clientWidth-px(s.paddingLeft)-px(s.paddingRight);
    const ch = img.clientHeight-px(s.paddingTop)-px(s.paddingBottom);
    if (!(cw>0 && ch>0 && sx>0 && sy>0)) continue;
    const x = r.left+(img.clientLeft+px(s.paddingLeft))*sx, y = r.top+(img.clientTop+px(s.paddingTop))*sy;
    const fit = s.objectFit, small = Math.min(cw/nw,ch/nh);
    const k = fit === 'cover' ? Math.max(cw/nw,ch/nh) : fit === 'none' ? 1 :
      fit === 'scale-down' ? Math.min(1,small) : small;
    const pw = fit === 'fill' ? cw : nw*k, ph = fit === 'fill' ? ch : nh*k;
    const [ox,oy] = s.objectPosition.split(' ');
    const painted = box(x+offset(ox,cw-pw)*sx, y+offset(oy,ch-ph)*sy, pw*sx, ph*sy);
    const a = visible(img,clip(painted,box(x,y,cw*sx,ch*sy)));

    const responsive = img.srcset || img.parentElement?.localName === 'picture' && img.parentElement.querySelector('source[srcset]');
    const density = responsive ? 1 : Number(file.match(/[@_-]([1234])x(?=[._-])/i)?.[1]) || 0;
    record(img,a,label,{source:id(url.length<2048 && url), nw, nh, density, painted:pw*sx, tall:ph*sy});
  }

  const roots = doc.querySelectorAll('figure,[role=img],[role=application],[aria-label],[class],[id]');
  const range = doc.createRange();
  let budget = 480;
  for (let i=0; i<Math.min(roots.length,1800) && budget>0 && samples.length<48; i++) {
    const el = roots[i], label = clean(name(el));
    if (skip.test(label) || !(capture.test(label) || kind === 'software' &&
      (ui.test(label) || /\b(?:demo|mockup|app shell|app frame|ui panel)\b/.test(label)))) continue;
    const r = rect(el);
    if (r.width < w*.43 || r.height < 74 || !ok(el)) continue;
    const a = visible(el,r);
    if (!a || a.right-a.left < w*.43 || a.bottom-a.top < 74) continue;
    const walk = doc.createTreeWalker(el,4);
    const lines = [];
    for (let j=0; j<80 && budget>0 && lines.length<22; j++) {
      const node = walk.nextNode();
      if (!node) break;
      budget--;
      const p = node.parentElement;
      if (!/[\p{L}\p{N}]{3}/u.test(node.data.slice(0,100)) || p.closest('svg,script,style,noscript') || !ok(p)) continue;
      range.setStart(node,0);
      range.setEnd(node,Math.min(node.length,100));
      const b = range.getClientRects()[0];
      if (!b || b.width < 5) continue;
      const part = visible(p,clip(a,b),true);
      if (!part || part.right-part.left < b.width*.5 || part.bottom-part.top < b.height*.75) continue;
      const size = parseFloat(style(p).fontSize)*rect(p).height/p.offsetHeight;
      if (!(size>0 && Number.isFinite(size))) continue;
      const row = lines.find(line => Math.abs(line.y-b.top)<3);
      if (row) row.px = Math.max(row.px,size);
      else lines.push({y:b.top,px:size});
    }
    if (lines.length>=4) record(el,a,label,{lines:lines.map(row => +row.px.toFixed(1))});
  }
  return samples;
}

export function reviewDemos(width,samples) {
  if (!(width>=280 && width<600)) return [];
  const measured = samples.map(s => {
    if (s.lines) {
      const rows = s.lines.toSorted((a,b) => a-b);
      return {...s, tiny: rows.length>=4 && rows[Math.ceil(rows.length*.7)-1]<9,
        readable: rows.length>=4 && rows[Math.floor(rows.length*.3)]>=12,
        size: Math.round(rows[Math.floor(rows.length/2)])};
    }
    const density = s.density || (s.nw>2048 ? 3 : 2);
    const scale = Math.max(s.painted/s.nw,s.tall/s.nh);

    const close = Math.min(s.painted/s.nw,s.tall/s.nh)*(s.density || (s.nw>=2400 ? 2 : 1));
    return {...s, tiny: s.nw/s.nh>=1.2 && s.nw/density>=640 && scale*density<.56,
      readable: close>=.65};
  });
  for (const s of measured) {
    if (!s.tiny) continue;
    const paired = measured.some(t => t.readable && Math.abs(t.y-s.y)<850 &&
      (s.section && s.section===t.section && s.source && s.source===t.source ||
       s.group && s.group===t.group && s.overview && t.detail));
    if (paired) continue;
    const evidence = s.lines ? 'Several labels in this demo render near '+s.size+'px.' :
      'This interface image is drawn about '+Math.round(s.painted)+'px wide.';
    return [{level:'review',code:'demo-scale',where:'scroll '+s.y+'px',what:
      evidence+' Can you read the controls? Show one task at phone scale or enlarge the key detail.'}];
  }
  return [];
}
