/*
  taste-skill layout-check.js - the layout v4 checks, run in the page (references/layout-v4.md, sections 1c and 2).
  A plain script with no imports, so a checker can evaluate its source in any page:
      const src = fs.readFileSync('<skill>/assets/layout/layout-check.js', 'utf8');
      await page.evaluate(src + '; window.lyCheck()')      // -> { vw, vh, L, R, nav, sections, findings }
  assets/layout/check.mjs runs it in one headless Chrome at 1440x900 and 390x844.

  Rules checked (each finding: { rule, where, detail }):
    edge-left / edge-right   a block of the page (text column, frame, card, grid, button row, the nav's
                             logo and actions, the footer) starts or ends off the page's lines: L, R
                             and the 12 column lines between them. A centred block is centred on the page
                             axis; a full-bleed one runs edge to edge.
    bleed-one-side           a block runs out to one viewport edge only (house rule: left and right edges
                             always the same): it stands on the lines or runs edge to edge.
    lines                    section-level text starts on more than two left lines (L and one split line).
    spill                    a block runs past L or R without reaching the viewport edge.
    one-sided                a section's visuals stop short of R (or of L) while the text holds the other
                             line, and the composition is not centred.
    section-height           a section is stretched past its content: the empty band beyond its own padding
                             (each side's padding counted as air up to 240px, 144 on a phone), or the largest
                             empty strip between two pieces of its content, is a third of its height or more. A
                             section is as tall as its content and its air (system.css pads it --padt and --padb).
                             The hero, a scene, a moment that holds its stage and a section its layer fills are
                             left out.
    section-air              neighbouring content closer than 72px (56 on a phone), scaled by density.
    hero-letter              a picture, canvas or filled box in front of the hero's headline hides more than a
                             third of one letter's ink (lyRules.heroLetters, read on the glyph's own inked points;
                             the sig's cover), at every width.
    close-chip               (WARN, from 1024 up) a small box of its own ground, border or shadow holding words
                             floats beside the close's headline (the last section of main): the close is words and
                             the one action, or one picture in the grid.
    hero-fold                the hero does not fill the first screen, runs past it (taller than one
                             screen), or the next section shows on it.
  Elements inside a visual (cards, frames, panels, stages, UI fragments, a collage) are not page edges.
  data-edge-free on an element skips it; data-screen="free" on a section skips the section rules.

  window.lyFinish({ reveal, wide }) (async: it scrolls) - the finish checks, the faults the 2.5.2 test builds
  shipped. Each finding: { rule, where, detail, fix, sev } (sev 'WARN' never blocks; no sev is a FAIL).
    empty-band       the empty strip above a section's first content and under its lowest (text, picture, control,
                     a box with its own ground) beyond its own padding (240px a side at most, 144 on a phone), or
                     a strip between two pieces of it, a third of the section's height or more (FAIL). A section that holds a pinned moment or a scene is left out: it
                     holds its stage on purpose.
    uneven-columns   a split (.grid columns side by side, at any width where they still stand side by side) whose
                     shorter column's lowest content ends above the taller one's by over 30% of the section's
                     height (FAIL), over 20% (WARN). Sticky columns, moments, scenes and the hero are left out.
    blank-screen    one screen of a section (its first, or a later one when it is taller than a screen) shows
                     nothing, after the check scrolled to it and waited for what reveals there.
    placeholder      a [data-placeholder] element, or an .example address or domain printed in the page's words.
    moment-target    a [data-moment] root that lacks what its moment needs (picture-develops: one <img> as its
                     direct child), so the moment does nothing or hides what it holds.
    moment-hidden    a dealt moment that shows nothing once it is scrolled into view.
    moment-idle      (WARN) a moment whose root the page left exactly as written after it came into view.
    subject-repeat   (WARN) different photographs with one data-subject in two sections or more (the same file
                     twice is the checker's photo-repeat, which the gate holds as a FAIL).
    number-repeat    (WARN) one UI number ("2,412 ms", "$48") printed in three sections or more.
    heading-repeat   (WARN) two headings with the same words, or one holding the whole of the other.
*/
// Geometry and resting-state probes used by both browser checks.
window.lyRules = (() => {
  const own = 'section[data-own]';
  const isPeek = hero => hero?.matches('.hero--peek, .hero--centred:has(.hero__window)');
  const peekFrame = hero => hero.querySelector('.hero__window,.app-frame,.device') || hero.querySelector('.hero__collage,.hero__media,.hero__art,.hero-visual,.panel');
  // what of the window the first screen must show: 44% of the screen's height, never under 300px (396px at 1440x900,
  // 338px at 1024x768: a fixed 420px left no room for a two-line headline on a short laptop), all of a shorter window;
  // on a phone 300px (layout-v4.md, Product window; gate.md)
  const peekNeed = h => Math.min(h, innerWidth < 640 ? 300 : Math.max(300, Math.round(innerHeight * 0.44)));
  function peek(hero) {
    if (!isPeek(hero)) return null;
    const frame = peekFrame(hero);
    if (!frame) return null;
    const r = frame.getBoundingClientRect(), top = r.top + scrollY;
    return top >= 0 && r.height <= 761 && r.height > 0 && innerHeight - top >= peekNeed(r.height) - 1 ? frame : null;
  }
  function picks(hero) {
    const row = hero?.querySelector(':scope > .hero-picks');
    if (!row || !row.clientHeight || !row.children.length || row.children.length > 3) return null;
    const valid = [...row.children].every(link => {
      if (!link.matches('a[href^="#"]') || link.hash.length < 2) return false;
      const target = document.getElementById(link.hash.slice(1));
      const image = link.querySelector('img'), price = link.querySelector('small');
      if (!target || hero.contains(target) || !image?.getBoundingClientRect().width || !price?.innerText.trim()) return false;
      const name = link.innerText.replace(price.innerText, '').trim();
      return name.length > 0 && link.getBoundingClientRect().height > 0;
    });
    return valid ? row : null;
  }
  function edgePicture(el) {
    const frame = el.closest('.edge-split > .edge-photo,.colour-half > .edge-photo,.near-stack > .frame--near') || (el.matches('.near-stack') && el);
    if (!frame) return false;
    const r = frame.getBoundingClientRect(), w = document.documentElement.clientWidth;
    const close = (a,b) => Math.abs(a-b) <= 2;
    if (frame.matches('.frame--near,.near-stack')) {
      const near = parseFloat(getComputedStyle(frame).getPropertyValue('--near')) || 8;
      return close(r.left,near) && close(r.right,w-near);
    }
    if (innerWidth < 768) return close(r.left,0) && close(r.right,w);
    const wrap = frame.parentElement.querySelector(':scope > .wrap')?.getBoundingClientRect();
    if (!wrap) return false;
    const gap = parseFloat(getComputedStyle(frame).getPropertyValue('--gutter'));
    const start = frame.parentElement.matches('.colour-half') ? w / 2 : wrap.left + (wrap.width + gap) * 5 / 12;
    return (close(r.left,start) && close(r.right,w)) || (close(r.left,0) && close(r.right,w-start));
  }
  function edgeWords(el) {
    const block = el.closest('.edge-split > .wrap > .edge-copy,.colour-half > .wrap > .edge-copy');
    if (!block) return null;
    const wrap = block.parentElement.getBoundingClientRect(), r = block.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(block).getPropertyValue('--gutter')) || 24;
    const width = innerWidth < 768 ? wrap.width : (wrap.width + gap) * 5 / 12 - gap;
    return Math.abs(r.width-width) <= 2 && (Math.abs(r.left-wrap.left)<=2 || Math.abs(r.right-wrap.right)<=2) ? block : null;
  }
  function itemRail(el) {
    return innerWidth < 640 && el.matches('.wrap .item-row') && getComputedStyle(el).overflowX === 'auto' &&
      getComputedStyle(el).scrollSnapType.startsWith('x ') && el.children.length >= 3 && el.children.length <= 5;
  }
  function mirrored(el) {
    const grid=el?.closest('.grid.grid--mirror');
    if (!grid || grid.children.length!==2 || innerWidth<1024) return null;
    const first=[...document.querySelectorAll('main .grid.grid--mirror')].find(g=>!g.closest('section[data-own]'));
    if (grid !== first) return null;
    const [words,picture]=grid.children, wr=words.getBoundingClientRect(), pr=picture.getBoundingClientRect();
    return words.querySelector('h1,h2,h3') && (picture.matches('img,svg,canvas,video') || picture.querySelector('img,svg,canvas,video')) && wr.left>=pr.right-2 ? words : null;
  }
  function booking(hero) {
    const band = hero?.nextElementSibling?.matches('details.booking-band') ? hero.nextElementSibling : null;
    const form = (band || hero)?.querySelector('.hero-book:is(form,[role="form"])');
    if (!form || form.querySelectorAll('input:not([type=hidden]),select').length < 2 || !form.querySelector('button:not([type]),button[type=submit],input[type=submit]')) return null;
    const visible = el => !!el?.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden],[inert]');
    const link = form.nextElementSibling?.matches('.hero-book-link') ? form.nextElementSibling :
      [...hero.querySelectorAll('a[href]')].find(a => a.getAttribute('href') === form.getAttribute('action') && visible(a));
    return visible(form) || visible(link) || visible(band?.querySelector('summary')) ? form : null;
  }
  // where the page's booking bar stands (deal.mjs BOOK_PLACES; the gate's book-match holds it to the dealt place):
  // foot (in the hero, below its words), words (in the hero's words column), nav (in the header: the nav's button opens
  // it), ride (outside the hero, on a sticky or fixed bar), section (in the first block after the hero). Every place a
  // working bar (form.hero-book with two fields and a submit) stands in, in page order; a bar elsewhere (the close's
  // full form is no .hero-book) is not counted. On a phone the hero's bar may sit in its band after the hero: still foot.
  function bookPlace(hero) {
    const bars = [...document.querySelectorAll('.hero-book:is(form,[role="form"])')].filter(f =>
      f.querySelectorAll('input:not([type=hidden]),select').length >= 2 && f.querySelector('button:not([type]),button[type=submit],input[type=submit]'));
    let after = hero?.nextElementSibling;
    while (after && after.matches('details.booking-band, script, template, style')) after = after.nextElementSibling;
    const places = [];
    for (const f of bars) {
      let place = null;
      if (f.closest('header, .nav, body > nav')) place = 'nav';
      else if (hero && (hero.contains(f) || f.closest('details.booking-band') === hero.nextElementSibling)) place = f.closest('.hero__text, .hero-text') ? 'words' : 'foot';
      else {
        let rides = false;
        for (let e = f; e && e !== document.body && !e.matches('main'); e = e.parentElement) if (/sticky|fixed/.test(getComputedStyle(e).position)) { rides = true; break; }
        if (rides) place = 'ride';
        else if (after && after.contains(f)) place = 'section';
      }
      if (place && !places.includes(place)) places.push(place);
    }
    return places;
  }
  // a held stage: a kit scene, an objects-kit mount or a composed scene role (data-scene other than practical: a pinned
  // bleed or display scene holds its screen on purpose); a practical section is judged like any other
  function holdsStage(section) {
    if (section.matches('.mo-cl__under') && section.parentElement?.matches('[data-moment="closing-lift"].is-live') &&
        section.previousElementSibling?.matches('.mo-cl__sheet') && getComputedStyle(section).position === 'sticky') return true;
    if (section.matches('[data-big-scene],[data-scene]:not([data-scene=practical]),.sc') || section.querySelector('[data-big-scene],[data-scene]:not([data-scene=practical])')) return true;
    // the dealt architecture's track (or a section of its wrapper) holds its screens by itself, no data-scene needed
    if (section.closest('[data-ar-track]') || section.querySelector('[data-ar-track]')) return true;
    return [section,...section.querySelectorAll('[data-moment]')].filter(m=>m.matches('[data-moment]')).some(m=>
      [m,...m.querySelectorAll('*')].some(e=>getComputedStyle(e).position==='sticky' && e.getBoundingClientRect().height>0));
  }
  // The distance a full-width sticky stage travels is scroll space, not a blank band.
  function stickyStage(section) {
    for (const el of section.querySelectorAll('*')) {
      const style = getComputedStyle(el);
      if (style.position !== 'sticky' && !el.parentElement?.matches('.pin-spacer')) continue;
      const host = el.parentElement, stage = el.getBoundingClientRect(), box = host.getBoundingClientRect();
      if (stage.width >= section.clientWidth * .6 && stage.height >= innerHeight * .35 &&
          box.height > stage.height + innerHeight * .25) return {stage, box};
    }
    return null;
  }
  function colour(el) {
    for (let p = el; p; p = p.parentElement) {
      const c = getComputedStyle(p).backgroundColor;
      if (!/transparent|rgba\([^)]*,\s*0\)$/.test(c)) return c;
    }
    return 'rgb(255, 255, 255)';
  }
  function air(a, b) {
    const root = document.documentElement, phone = root.clientWidth < 640;
    const scale = parseFloat(getComputedStyle(root).getPropertyValue('--density')) || ({open:1.25,compact:.875}[root.dataset.density] || 1);
    const normal = (phone ? 56 : 72) * scale;
    const compact = a?.matches('.section--compact') || b?.matches('.section--compact');
    const min = compact ? Math.min(normal, Math.max(32, Math.min(48,root.clientWidth * .0334))) : normal;
    // the longest empty run between two sections on one ground: the same-ground air (--same-distance, 288 at 1440 and 176
    // on a phone) and a little leading
    return {min, max:(phone ? 256 : 392) * scale};   // (clean-1 item 2: air 144 and 88, the limit moved with it)
  }
  function emptyRun(above, below, inside, height, limit = air().max) {
    const edge = Math.max(above, below), longest = Math.max(edge, inside);
    return {edge, longest, fails: longest >= height / 3 || longest > limit};
  }
  function fullPicture(sec) {
    return /url\(|image-set\(/.test(getComputedStyle(sec).backgroundImage) || [...sec.querySelectorAll('img,video,canvas,svg,[role="img"]')].some(e => {
      const r = e.getBoundingClientRect();
      return r.width >= document.documentElement.clientWidth - 3 && r.height >= 120;
    });
  }
  function blankRun(sections, top, bottom) {
    const painted=[];
    for (const section of sections) {
      const hold = stickyStage(section);
      if (hold) {
        for (const [a,b] of [[hold.box.top, hold.stage.top], [hold.stage.bottom, hold.box.bottom]]) {
          if (b > top && a < bottom && b > a) painted.push([Math.max(top,a),Math.min(bottom,b)]);
        }
      }
      const layers=[...section.querySelectorAll('img,video,canvas,svg,.app-frame,[role=img],.layer,[data-scene]:not([data-scene=practical]),[data-big-scene],[data-moment]:not(section)')];
      if (/url\(|image-set\(/.test(getComputedStyle(section).backgroundImage)) layers.push(section);
      for (const el of layers) {
        const r=el.getBoundingClientRect();
        if (r.width<120 || r.height<48 || r.bottom<=top || r.top>=bottom) continue;
        const style=getComputedStyle(el);
        if (style.visibility!=='hidden' && +style.opacity>0) painted.push([Math.max(top,r.top),Math.min(bottom,r.bottom)]);
      }
    }
    let edge=top, longest=0;
    for (const [from,to] of painted.sort((a,b)=>a[0]-b[0])) { longest=Math.max(longest,from-edge); edge=Math.max(edge,to); }
    return Math.max(longest,bottom-edge);
  }
  const explaining = /\b(?:illustrative (?:image|picture|photo(?:graph)?|render(?:ing)?)|(?:drawing|illustration|picture|photo(?:graph)?|render(?:ing)?|image) of|(?:this|the) (?:picture|photo(?:graph)?|image|drawing|illustration) (?:is|shows|depicts|represents)|for (?:illustrative purposes|illustration only)|stock photo(?:graph)?|stand[- ]in|placeholder|shown (?:above|below|here)|made (?:in|with) code)\b/i;
  function factOwner(line) {
    const scope=line.closest('figure,article,.item-row > li') || line.parentElement;
    if (!scope) return null;
    const nodes=[...scope.querySelectorAll('picture,img,video,svg,canvas,.app-frame,[data-chart],[data-diagram],[data-ui],[role="img"],[aria-hidden="true"],.fact-line')];
    const pictures=nodes.filter(n=>!n.matches('.fact-line') && !n.parentElement?.closest('picture,svg,.app-frame,[role="img"]'));
    const index=nodes.indexOf(line);
    return pictures.findLast(n=>nodes.indexOf(n)<index) || pictures[0] || null;
  }
  function fact(e) {
    const line = e.closest('.fact-line');
    if (!line) return null;
    const t = line.textContent.trim().replace(/\s+/g,' '), frame = line.closest('figure,article,.item-row > li') || line.parentElement;
    const picture = factOwner(line);
    return Boolean(picture && [...frame.querySelectorAll('.fact-line')].filter(x=>factOwner(x)===picture).length===1 && t && [...t].length <= 60 && !explaining.test(t) && !/^(?:illustration|drawing|render|image|photograph)[.!]?$/i.test(t));
  }
  // Measure the outer composition. A pair of columns inside a table or a product screen is one subject.
  function familyOf(section) {
    const declared = section.dataset.family?.trim().toLowerCase();
    if (declared) return declared.replace(/^split-.+$/, 'split');
    if (section.matches('footer,.closing')) return 'closing-action';
    if (section.querySelector('h1')) return 'hero';
    const wrap = section.querySelector(':scope > .wrap,:scope > .container') || section;
    if (section.matches('[class*="split-"],.split') || wrap.querySelector(':scope > [class*="split-"],:scope > .split')) return 'split';
    const surface = [...wrap.children].find(e => e.matches('.grid,[class*="split"],[class*="columns"]') || ['grid','flex','inline-grid','inline-flex'].includes(getComputedStyle(e).display)) || wrap;
    const items = [...surface.children].filter(e => e.getBoundingClientRect().height && e.getBoundingClientRect().width);
    if (items.length >= 2 && items.every(e => e.matches('article,li,.card,[class*="card--"]'))) {
      if (items.every(e => e.querySelector('[itemprop=price],.price,.plan-price'))) return 'pricing';
      return 'feature-grid';
    }
    const tracks = items.map(e => e.getBoundingClientRect());
    if (tracks.length === 2 && (tracks[0].right <= tracks[1].left + 2 || tracks[1].right <= tracks[0].left + 2) &&
        Math.min(tracks[0].bottom,tracks[1].bottom) > Math.max(tracks[0].top,tracks[1].top)) return 'split';
    for (const [selector,family] of [['table,[role=table]','comparison'],['details','questions'],['figure:has(img) + figure:has(img)','photo-gallery'],['.logo-row,[data-part=logo-row]','logo-wall'],['.work-board,[data-chart]','wide-product-view'],['[role=tablist]','tabs'],['blockquote','single-quote'],['ol','steps'],['.app-frame,[data-ui],video','wide-product-view']]) {
      if (wrap.querySelector(selector)) return family;
    }
    if (tracks.length >= 3 && Math.abs(tracks[0].top-tracks[2].top)<3) return 'feature-grid';
    return 'editorial-statement';
  }
  function checkFamilies(secs, add) {
    const subjects = secs.filter(sec => !sec.matches('footer') || sec.querySelector('.closing__cta,h2'));
    if (subjects.length > 4) {
      const families = subjects.map(familyOf);
      for (let i=2; i<families.length; i++) {
        if (families.slice(i-2,i+1).every(f => f==='split') && families[i-3]!=='split')
          add('split-run',subjects[i].id || 'section '+(i+1),'Three consecutive split layouts.', 'WARN');
      }
      if (families.length >= 6 && new Set(families).size < 3)
        add('one-family','page',families.length+' sections use fewer than three layout families.', 'WARN');
    }
  }
  function page(kindOverride='') {
    const secs = [...document.querySelectorAll('main > section,main > .section,main > [data-ar-track]:not(section):not(article) > section')].filter(e => e.getBoundingClientRect().height);
    const out = [], ownSections = secs.filter(s => s.matches(own));
    const add = (rule, where, detail, sev = 'FAIL') => out.push({rule, where, detail, sev});
    if (secs.length && ownSections.length < (secs.length >= 6 ? 2 : 1)) add('own-count','page',secs.length + ' sections include ' + ownSections.length + ' own sections','WARN');
    const kind = kindOverride || document.documentElement.dataset.type || document.querySelector('meta[name="page-type"],meta[name="page-kind"]')?.content;
    checkFamilies(secs, add);
    const photosIn = section => [...section.querySelectorAll('img')].filter(img => {
      const r = img.getBoundingClientRect(), src = img.currentSrc || img.src;
      return !/[.]svg(?:[?#]|$)|^data:image[/]svg/i.test(src) && r.width >= 80 && r.height >= 64 && img.checkVisibility();
    });
    const pictures = secs.map(photosIn);
    if (pictures.flat().length >= 4) {
      let run = [];
      secs.forEach((sec,i) => {
        const bounds = sec.querySelector('.wrap,.container')?.getBoundingClientRect();
        const boxed = !sec.matches('.hero,footer') && bounds && pictures[i].length && pictures[i].every(img => {
          const r = img.getBoundingClientRect(), rail = img.closest('.item-row')?.getBoundingClientRect();
          return (rail || r).left >= bounds.left-2 && (rail || r).right <= bounds.right+2;
        });
        run = boxed ? [...run,sec] : [];
        if (run.length === 3) add('boxed-run',run.map(s => s.id ? '#' + s.id : s.querySelector('h2')?.textContent).join(' / '),
          'Three consecutive sections keep every photograph inside the wrap. Let one reach a screen edge.', 'WARN');
      });
    }
    if (kind === 'place' && secs.length) {
      const visiblePicture=e=>{const r=e.getBoundingClientRect();return r.width>=120 && r.height>=80};
      const photos = new Set([...document.querySelectorAll('main img')].filter(visiblePicture).map(e=>e.currentSrc || e.src));
      const built = [...document.querySelectorAll('main svg,main canvas,main [data-ui],main [data-chart],main [data-diagram],main .chart,main .app-frame,main [role="img"]')].some(visiblePicture);
      const target = secs.length >= 6 ? 12 : 8;
      if (built && photos.size < target) add('photo-set','page',photos.size+' photographs and a built subject view. The photo-led reference for this length is '+target+'.','WARN');
    }
    for (const sec of secs) {
      const element = 'ul,ol,dl,table,form,[role="table"],[data-chart],.chart,[data-diagram],[data-ui],[data-own],[role="tablist"],input[type="range"]';
      if (sec.matches('.hero,.section--hero,footer,.closing,[data-moment],[data-big-scene],[data-own]') ||
          sec.querySelector(element + ',[data-moment],[data-big-scene],.closing__cta') || sec === secs[0] && sec.querySelector('h1')) continue;
      const copy = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
      const words = [];
      while (copy.nextNode()) {
        const node = copy.currentNode, parent = node.parentElement;
        if (parent.closest('h1,h2,h3,h4,h5,h6,script,style,template,svg,[hidden],[aria-hidden="true"]') || !parent.checkVisibility()) continue;
        words.push(...(node.textContent.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []));
      }
      if (words.length < 25) add('thin-section',sec.id ? '#' + sec.id : sec.querySelector('h2')?.textContent || 'section',
        words.length + ' words outside headings. Merge with a neighbour or show the fact that earns this section.', 'WARN');
    }
    for (const sec of ownSections) {
      const at = sec.id ? '#' + sec.id : 'section[data-own="' + sec.dataset.own + '"]';
      const sticky = [sec,...sec.querySelectorAll('*')].filter(e => getComputedStyle(e).position === 'sticky' && e.getClientRects().length);
      // 2.5.4 (the motion contract: a pin with steps, a sticky stack or a horizontal pan is a scroll moment): only a hold
      // over 5 screens is told, as a WARN
      // (the dealt architecture's track or the big piece may hold up to 8 screens: motion-hold reads its beats; 9 with the
      // screen it enters and leaves on)
      const long = sec.closest('[data-ar-track], [data-big]') || sec.querySelector('[data-ar-track], [data-big]') ? 9 : 5;
      if (sticky.length && sec.getBoundingClientRect().height > innerHeight * long) add('pinned',at,sticky.length + ' sticky elements in a section ' + (sec.offsetHeight / innerHeight).toFixed(2) + ' screens tall: over ' + long + ' screens is a long hold','WARN');
      const auto = '[data-autoplay]:not([data-autoplay="false"]),[data-auto-advance]:not([data-auto-advance="false"]),[aria-roledescription="carousel"][data-interval],swiper-container[autoplay]';
      const timer = sec.matches(auto) || !!sec.querySelector(auto) || [...document.scripts].some(s => {
        const code=s.textContent;
        const local=sec.contains(s) || (sec.id && ["'#"+sec.id+"'",'"#'+sec.id+'"',"getElementById('"+sec.id+"')",'getElementById("'+sec.id+'")'].some(key=>code.includes(key)));
        return local && /\bsetInterval\s*\(/.test(code) && /\b(nextSlide|advance|selectedIndex|aria-selected|showSlide)\b/i.test(code);
      });
      const pause = [...sec.querySelectorAll('button,[role="button"]')].some(b =>
        !b.disabled && b.getAttribute('aria-disabled')!=='true' && b.getClientRects().length && (/pause|stop/i.test((b.getAttribute('aria-label') || '')+' '+b.textContent) || b.hasAttribute('data-pause')));
      if (timer && !pause) add('own-timer',at,'content advances on a timer without a pause control');
    }
    for (const el of document.querySelectorAll('svg,canvas,img,[role="img"]')) {
      const desc=[el.getAttribute('aria-label'),el.getAttribute('alt'),el.querySelector('title')?.textContent,el.getAttribute('data-lookalike')].filter(Boolean).join(' ');
      if (el.hasAttribute('data-lookalike') || /\b(?:redrawn|imitation|look[- ]?alike|replica)\b.{0,45}\b(?:logo|trademark)\b|\b(?:logo|trademark)\b.{0,45}\b(?:redrawn|imitation|look[- ]?alike|replica)\b/i.test(desc))
        add('brand-lookalike',el.id || el.localName,'The mark is identified as a reproduction. Use the supplied or licensed brand artwork.');
    }
    for (const line of document.querySelectorAll('.fact-line')) if (!fact(line)) add('visual-caption',line.id || '.fact-line','Use one factual line of up to 60 characters for this picture.');
    return out;
  }
  const countSelector='[data-count],[data-m-count],[data-count-to],[data-counter-end],[data-counter],.counter,.count-up,[data-count-up]';
  function counterKey(e) {
    if (e.id) return '#'+e.id;
    const parts=[];
    for (let p=e;p && p!==document.body;p=p.parentElement) {
      if (p.id) { parts.unshift('#'+p.id); break; }
      parts.unshift(p.localName+':'+([...p.parentElement.children].indexOf(p)+1));
    }
    return parts.join('/');
  }
  const numberLeaf = 'section[data-own] *,strong,b,output,[class*=stat],[class*=count]';
  const counterCandidates = () => [...document.querySelectorAll(countSelector+','+numberLeaf)].filter(e =>
    e.getClientRects().length && (e.matches(countSelector) || (!e.children.length && /^[-+]?\d[\d,.\s]*\s*(?:[%×x]|sec|ms)?$/i.test(e.textContent.trim()) && !e.closest('time,[role=timer],input,button,select,script,style'))));
  const targetValue = e => ['data-count-to','data-counter-end','data-final','data-target','data-to','data-count','data-m-count','data-counter','data-count-up'].map(a=>e.getAttribute(a)).find(v=>v && /^\s*[-+]?\d[\d.,\s]*%?\s*$/.test(v));
  function counters(undeclaredOnly=false, live=true) {
    const values = {};
    for (const el of counterCandidates()) {
      if (undeclaredOnly && targetValue(el)) continue;
      const text = el.textContent.trim();
      // A running demo can be between steps. Its authored data-final is checked by still().
      if (live && (el.closest('[data-part="demo-loop"]') || el.getAttribute('data-start')?.trim() === text)) continue;
      values[counterKey(el)] = text;
    }
    return values;
  }
  const number = s => String(s).replace(/[,\s]/g,'').match(/[-+]?\d+(?:\.\d+)?/)?.[0];
  function changedCounters(resting, live) {
    const out=[];
    for (const [key, value] of Object.entries(resting)) if (key in live && number(value)!=null && number(live[key])!=null && Number(number(value)) !== Number(number(live[key])))
      out.push({rule:'still-wrong',sev:'FAIL',where:key,detail:'counter rests at "'+value+'", live value '+live[key]});
    return out;
  }
  function faqAnswers(el) {
    return [...el.querySelectorAll('.faq__item, .faq-item, [data-faq-item], details')].some(item => {
      const question = item.querySelector('h2,h3,h4,summary');
      return question?.textContent.trim() && [...item.querySelectorAll('p,dd')].some(p => p.textContent.trim() && !question.contains(p) && p.getClientRects().length);
    });
  }
  // A choice indicator repeats for each option; only the selected option shows it.
  function choiceStatus(el) {
    if (!el?.matches('h2 > span, h3 > span, h4 > span, h2 > small, h3 > small, h4 > small')) return false;
    const option = el.closest('article,li,[role=option]');
    if (!option || !option.closest('section')?.querySelector('input[type=range],select,[role=radiogroup]')) return false;
    const text = el.textContent.trim();
    if (!text || text.length > 30) return false;
    const choices = [...option.parentElement.children];
    const selected = choices.filter(c => c.matches('[data-fit],[aria-selected=true],[aria-checked=true]'));
    if (selected.length !== 1) return false;
    const peers = choices.flatMap(c => [...c.querySelectorAll('h2 > span,h3 > span,h4 > span,h2 > small,h3 > small,h4 > small')])
      .filter(p => p.tagName === el.tagName && p.textContent.trim() === text);
    return peers.some(p => p !== el) && peers.some(p => selected[0].contains(p) && p.checkVisibility({visibilityProperty:true, opacityProperty:true}));
  }
  function still(finals={}) {
    const out = [];
    const candidates = new Set(counterCandidates());
    for (const e of new Set([...document.querySelectorAll('section[data-own] *'),...candidates])) {
      if (e.closest('template,script,style,noscript,[hidden],details:not([open]) > :not(summary)') || !e.getBoundingClientRect().width) continue;
      if (e.matches('input[type=radio]') && !e.disabled && [...e.labels].some(l => l.getBoundingClientRect().width && l.checkVisibility({opacityProperty:true,visibilityProperty:true}))) continue;
      let reason = '';
      const t = e.textContent.trim();
      if (candidates.has(e)) {
        const expected=targetValue(e) || finals[counterKey(e)];
        if (expected && number(expected)!=null && Number(number(t)) !== Number(number(expected))) reason = 'counter rests at "' + t + '", final value ' + expected +
          (e.getAttribute('data-m-count') === expected ? ' (data-m-count names the final value, the number written in the HTML; how long it counts goes in data-m-count-ms)' : '');
      }
      if (!reason && e.closest(own) && !choiceStatus(e) && (e.matches('img,svg,canvas,input,select,textarea') || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))) {
        for (let p = e; p; p = p.parentElement) {
          const c = getComputedStyle(p);
          if (+c.opacity === 0 || c.visibility === 'hidden') { reason = 'content is hidden without script'; break; }
        }
      }
      if (reason) out.push({rule:'still-wrong',sev:'FAIL',where:e.id ? '#' + e.id : (e.closest(own)?.dataset.own || 'counter') + ' ' + e.localName,detail:reason});
    }
    return out;
  }
  // The hero's composition on the first screen, as plain words (heroes.json sig; sig.mjs writes the kit demos' at
  // 1440x900 and the gate's hero-match holds the built hero to the dealt one's):
  //   text    where the words stand: left, centre or right of the page, or over the picture
  //   align   how the h1's lines align: left, centre or right
  //   media   the largest picture or window on the first screen (5% of it or more): none, right or left of the words,
  //           below or above them, or behind them (the words over it)
  //   bleed   true when that picture runs edge to edge (a band above or below, or a full-bleed photograph behind)
  //   h1      the headline's size band at 1440: quiet under 80px, large 80 to 94px, display from 95px
  //   words   how many words the headline says; second the largest other line of text in the hero (px), for the hero
  //           rule (clean-5 item 3): 80px and up only for a name or four words, never beside a second headline; mark
  //           the height of a drawn wordmark beside the headline (px), never as large as the headline (clean-8a item 3)
  //   height  short (under 90% of the screen), screen, or tall (past the fold: a peek window)
  //   scene   true when a scene holds the hero (its composition is the scene's)
  // An effect ground ([data-fx]) is a ground, never the picture; a CSS gradient is no picture either.
  function heroSig(hero) {
    if (!hero) return null;
    const vw = innerWidth, vh = innerHeight, sy = scrollY;
    const h1 = hero.querySelector('h1');
    if (!h1) return null;
    const doc = r => ({ l: r.left, r: r.right, t: r.top + sy, b: r.bottom + sy });
    const area = q => Math.max(0, q.r - q.l) * Math.max(0, q.b - q.t);
    const cut = (a, b) => ({ l: Math.max(a.l, b.l), r: Math.min(a.r, b.r), t: Math.max(a.t, b.t), b: Math.min(a.b, b.b) });
    const join = list => list.reduce((u, q) => u ? { l: Math.min(u.l, q.l), r: Math.max(u.r, q.r), t: Math.min(u.t, q.t), b: Math.max(u.b, q.b) } : q, null);
    const seen = e => { if (!e || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none'; };
    // the h1 as its lines of ink (a wide h1 box with short left-aligned lines is still left)
    const lines = [];
    let said = '';
    const tw = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim() || n.parentElement.closest('.ly-word > .is-next, .ly-word > .is-out, .sr-only')) continue;
      said += ' ' + n.textContent;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) {
        if (q.width < 2) continue;
        const l = lines.find(x => Math.abs(x.top - q.top) < q.height * .5);
        if (l) { l.left = Math.min(l.left, q.left); l.right = Math.max(l.right, q.right); } else lines.push({ top: q.top, left: q.left, right: q.right, bottom: q.bottom });
      }
    }
    const H = lines.length ? join(lines.map(l => ({ l: l.left, r: l.right, t: l.top + sy, b: l.bottom + sy }))) : doc(h1.getBoundingClientRect());
    const hr = doc(hero.getBoundingClientRect());
    const screen = { l: 0, r: vw, t: Math.max(0, hr.t), b: Math.min(hr.b, sy + vh, hr.t + vh) };
    // the words: the h1, its lead and its first action
    const lead = hero.querySelector('.hero__lead') || [...hero.querySelectorAll('p')].find(p => seen(p) && p.textContent.trim().length > 20 && (h1.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING));
    const action = [...hero.querySelectorAll('.btn, a.button, button[type="submit"]')].find(b => seen(b) && !b.closest('.hero-book, nav'));
    // the picture: the largest picture, window or photograph frame on the first screen
    const PIC = 'img, picture, video, canvas, svg, iframe, [data-ui], [data-product], [role="img"], .app-frame, .hero__window, .hero__media, .hero__art, .hero__stage, .ly-collage, .hero__bg, figure, .frame, .device, .ly-piece';
    const pics = [hero, ...hero.querySelectorAll('*')].filter(e => {
      if (e.closest('[data-fx], [data-fx-mounted], .hero-book, .btn, nav') || e === h1 || h1.contains(e)) return false;
      if (e !== hero && e.matches(PIC)) return true;
      // a dealt show gradient or a ground painted as a background image is the hero's ground, never its picture
      if (e.matches('.ts-gradient, [data-gradient], [data-ground], [class*="ground-"], [class*="bg-"]:not(.bg-photo)')) return false;
      const bg = getComputedStyle(e).backgroundImage;
      return /url\(/.test(bg || '');
    }).filter(seen);
    let media = null, best = 0;
    for (const e of pics) {
      const q = cut(cut(doc(e.getBoundingClientRect()), hr), screen), a = area(q);
      // a picture that holds the words (a film frame with its words on it) still counts; the hero itself only by its own photograph
      if (a > best) { best = a; media = { el: e, q, full: doc(e.getBoundingClientRect()) }; }
    }
    if (best < vw * vh * .04) media = null;   // (4%: a 1240 column makes a row of four hero pictures 4.9% each, clean-1)
    const T = join([H, ...[lead, action].filter(seen).filter(e => !media || !media.el.contains(e) || media.el.contains(h1)).map(e => doc(e.getBoundingClientRect()))]);
    const ta = getComputedStyle(h1).textAlign;
    const centres = lines.map(l => (l.left + l.right) / 2);
    const lineCentred = lines.length > 1 && Math.max(...centres) - Math.min(...centres) < 8 && Math.max(...lines.map(l => l.left)) - Math.min(...lines.map(l => l.left)) > 12;
    const align = ta === 'center' || lineCentred ? 'centre' : ta === 'right' || ta === 'end' ? 'right' : 'left';
    const wrap = hero.querySelector('.wrap, .container');
    const wrapW = wrap ? wrap.getBoundingClientRect().width : Math.min(vw - 160, 1280);
    const hC = (H.l + H.r) / 2;
    let text = Math.abs(hC - vw / 2) < vw * .04 && (H.r - H.l < wrapW * .92 || align === 'centre') ? 'centre' : align === 'right' && hC > vw / 2 ? 'right' : hC <= vw / 2 + vw * .04 ? 'left' : 'right';
    let place = 'none';
    if (media) {
      const M = media.q;
      const over = area(cut(H, M)) / Math.max(1, area(H));
      if (over > .5) { place = 'behind'; text = 'over'; }
      else if (M.l >= T.r - 16) place = 'right';
      else if (M.r <= T.l + 16) place = 'left';
      else if (M.t >= T.b - 16) place = 'below';
      else if (M.b <= T.t + 16) place = 'above';
      else {
        const dx = (M.l + M.r) / 2 - (T.l + T.r) / 2, dy = (M.t + M.b) / 2 - (T.t + T.b) / 2;
        place = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'below' : 'above');
      }
    }
    const size = parseFloat(getComputedStyle(h1).fontSize);
    const ratio = (hr.b - hr.t) / vh;
    // the largest other text in the hero on the first screen: a second headline, a large wordmark set in type
    let second = 0;
    for (const e of hero.querySelectorAll('h2, h3, p, span, a, div, strong, em, figcaption')) {
      if (h1.contains(e) || e.contains(h1) || e.closest('nav, .nav, .btn, button, .hero-book, [data-fx], svg') || !seen(e)) continue;
      if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 1)) continue;
      const q = e.getBoundingClientRect();
      if (q.bottom <= 0 || q.top >= vh) continue;
      second = Math.max(second, parseFloat(getComputedStyle(e).fontSize) || 0);
    }
    // a drawn wordmark beside the headline (clean-8a item 3; r24 Tracewell: the name drawn huge over the real headline
    // at body size, "upside down"): the tallest mark of the name outside the h1 on the first screen, an svg or img that
    // is the name (a wordmark class or attribute, or its label or alt the nav logo's name), its height in px
    let mark = 0;
    const logo = document.querySelector('.nav__logo, header a[aria-label], [data-part^="nav"] a[aria-label]');
    const brand = ((logo && (logo.getAttribute('aria-label') || logo.textContent)) || '').split(',')[0].trim().toLowerCase();
    for (const e of hero.querySelectorAll('svg, img, [data-wordmark], .tt-wordmark')) {
      if (h1.contains(e) || e.contains(h1) || e.closest('nav, .nav, .btn, button, [data-ui], .app-frame, .hero__window') || !seen(e)) continue;
      const label = (e.getAttribute('aria-label') || e.getAttribute('alt') || '').trim().toLowerCase();
      if (!(e.matches('[data-wordmark], .tt-wordmark, svg.tt-wordmark-svg, img[src*="wordmark"]') || (brand && label === brand))) continue;
      const q = e.getBoundingClientRect();
      if (q.bottom <= 0 || q.top >= vh || q.width < 40) continue;
      mark = Math.max(mark, q.height);
    }
    return {
      text, align, media: place, bleed: !!media && media.full.r - media.full.l >= vw * .97,
      h1: size < 80 ? 'quiet' : size < 95 ? 'large' : 'display',
      height: ratio < .9 ? 'short' : ratio <= 1.06 ? 'screen' : 'tall',
      ...(hero.matches('[data-big-scene]') || hero.querySelector('[data-big-scene]') ? { scene: true } : {}),
      // where the booking bar stands (bookPlace), for the gate's book-match; absent with no bar
      ...(() => { const b = bookPlace(hero); return b.length ? { book: b } : {}; })(),
      px: Math.round(size),
      // the picture's or window's share of the screen's width beside the words (clean-11a item 4: a software hero keeps its
      // window to about 60% of the width)
      ...(media ? { mediaW: Math.round((media.q.r - media.q.l) / vw * 100) / 100 } : {}),
      words: said.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length,
      second: Math.round(second),
      ...(mark ? { mark: Math.round(mark) } : {}),
      // the headline is drawn (an svg, img or canvas in the h1) or shows no line of its own: its font size says nothing
      ...(h1.querySelector('svg, img, canvas') || !lines.length ? { drawn: true } : {}),
      // the share of the most hidden letter of the headline under a picture in front of it (heroLetters)
      ...(() => { const c = heroLetters(hero); return c ? { cover: Math.round(c.share * 100) / 100 } : {}; })(),
    };
  }
  // The name stays readable (clean-6c item 2; r23 Nordlicht: a lamp stood over the whole d of its giant name, and over
  // the whole r on a phone): the headline's letter most hidden by a picture, film, canvas or box painted in front of it,
  // measured on the letter's own ink at the resting state (clean-10b item 4: the glyph drawn in the headline's face, its
  // inked points read on a 16 x 20 grid, so a post across the N's right stem counts as the stem it hides, never as the
  // empty corner of the letter's box: r26 Nordlicht, the 6-column box sample read 50% of the N and heroes-b.js's 8-column
  // one 25%), the picture's own pixels deciding (an <img>'s alpha, a canvas's pixels where it can be read, a 3D piece
  // drawn again and read at once), a filled box by its ground. The nav and the header are left out. Returns
  // { ch, share, word } or null (no letter covered, or nothing in front of the headline).
  const alphaCache = new Map();
  function alphaAt(el, x, y) {
    try {
      if (el.tagName === 'IMG') {
        if (!el.complete || !el.naturalWidth) return 0;
        const key = el.currentSrc || el.src;
        let m = alphaCache.get(key);
        if (m === undefined) {
          const k = Math.min(1, 400 / Math.max(el.naturalWidth, el.naturalHeight)), w = Math.max(1, Math.round(el.naturalWidth * k)), h = Math.max(1, Math.round(el.naturalHeight * k));
          const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(el, 0, 0, w, h); m = { w, h, d: g.getImageData(0, 0, w, h).data }; alphaCache.set(key, m);
        }
        // the picture's layout box (a scale or a move on it, or on a wrapper, maps the point back into that box)
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el), nw = el.naturalWidth, nh = el.naturalHeight;
        const bw = el.offsetWidth || r.width, bh = el.offsetHeight || r.height, lx = (x - r.left) * bw / r.width, ly = (y - r.top) * bh / r.height;
        let sx, sy;
        if (cs.objectFit === 'fill') { sx = bw / nw; sy = bh / nh; }
        else { let s = cs.objectFit === 'cover' ? Math.max(bw / nw, bh / nh) : cs.objectFit === 'none' ? 1 : Math.min(bw / nw, bh / nh); if (cs.objectFit === 'scale-down') s = Math.min(1, s); sx = sy = s; }
        const dw = nw * sx, dh = nh * sy, p = String(cs.objectPosition || '50% 50%').split(/\s+/);
        const at = (v, free) => /%$/.test(v) ? parseFloat(v) / 100 * free : /px$/.test(v) ? parseFloat(v) : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? free : free / 2;
        const ox = at(p[0] || '50%', bw - dw), oy = at(p[1] || '50%', bh - dh);
        const mx = Math.floor((lx - ox) / dw * m.w), my = Math.floor((ly - oy) / dh * m.h);
        if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) return 0;
        return m.d[(my * m.w + mx) * 4 + 3] / 255;
      }
      if (el.tagName === 'CANVAS') {
        const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || !el.width || !el.height) return 0;
        // a small copy of the whole canvas, once; a WebGL canvas that reads back empty (its drawing buffer is not kept)
        // stands as its poster, the still the kit's three pieces lay under it in the same framing
        let c = alphaCache.get(el);
        if (c === undefined) {
          const w = Math.min(240, el.width), h = Math.max(1, Math.round(el.height * w / el.width));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
          g.drawImage(el, 0, 0, w, h);
          let d = g.getImageData(0, 0, w, h).data;
          let any = false; for (let i = 3; i < d.length && !any; i += 4) any = d[i] > 0;
          // (a WebGL canvas keeps no drawing buffer: the kit's 3D piece draws its frame again and it is read in the same
          // task, so the letters are measured against what is drawn, never a poster of another framing)
          const three = !any && el.closest('.three')?.__three;
          if (three && three.ctx && three.ctx.renderer) { try { three.ctx.renderer.render(three.ctx.scene, three.ctx.camera); g.clearRect(0, 0, w, h); g.drawImage(el, 0, 0, w, h); d = g.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length && !any; i += 4) any = d[i] > 0; } catch { /* the poster stands */ } }
          c = any ? { w, h, d } : null; alphaCache.set(el, c);
        }
        if (!c) { const poster = el.parentElement && el.parentElement.querySelector(':scope > img.three-poster, :scope > img[data-poster]'); return poster ? alphaAt(poster, x, y) : -1; }
        const mx = Math.floor((x - r.left) / r.width * c.w), my = Math.floor((y - r.top) / r.height * c.h);
        if (mx < 0 || my < 0 || mx >= c.w || my >= c.h) return 0;
        return c.d[(my * c.w + mx) * 4 + 3] / 255;
      }
      if (el.tagName === 'VIDEO') return 1;
    } catch { return -1; }   // (a picture that cannot be read: told as not covering)
    return -1;
  }
  // an element nobody sees through to: at least half its opacity left, counting every wrapper up to the hero
  const seenThrough = (el, hero) => { let o = 1; for (let e = el; e && e !== hero.parentElement; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity) || 0; return o < .5; };
  // the canvas's font-stretch keyword nearest a computed font-stretch (a percentage)
  const STRETCH = [[50, 'ultra-condensed'], [62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded'], [200, 'ultra-expanded']];
  const stretchKey = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? STRETCH.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a))[1] : 'normal'; };
  // a letter's inked points on the screen: the glyph drawn in the headline's own face at its size into a canvas the size
  // of its box, read on a 16 x 20 grid (a glyph the canvas cannot draw: the box's 8 x 10 grid, as before)
  function inkPoints(ch, cs, q, base, t, b) {
    const GX = 16, GY = 20, pts = [], W = Math.max(1, Math.ceil(q.width)), H = Math.max(1, Math.ceil(q.height));
    try {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      try { g.fontStretch = stretchKey(cs.fontStretch); } catch { /* an older canvas */ }
      g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
      // drawn at the size and width the headline is drawn: its scale from the face's ascent, its width from the letter's
      // advance on the screen (a fitted, stretched or entering word: r26 Nordlicht's Archivo at 125% width)
      const m = g.measureText(ch), ky = (base - q.top) / Math.max(1, m.fontBoundingBoxAscent || (base - q.top));
      const adv = q.width - (parseFloat(cs.letterSpacing) || 0) * ky, kx = m.width > 0 && adv > 0 ? adv / m.width : ky;
      g.setTransform(kx, 0, 0, ky, 0, 0); g.fillText(ch, 0, m.fontBoundingBoxAscent || (base - q.top) / ky);
      const d = g.getImageData(0, 0, W, H).data;
      for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) {
        const x = q.left + (q.right - q.left) * (i + .5) / GX, y = t + (b - t) * (j + .5) / GY;
        const px = Math.min(W - 1, Math.floor(x - q.left)), py = Math.min(H - 1, Math.max(0, Math.floor(y - q.top)));
        if (d[(py * W + px) * 4 + 3] >= 128) pts.push([x, y]);
      }
    } catch { /* no canvas */ }
    if (pts.length >= 6) return pts;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) pts.push([q.left + (q.right - q.left) * (i + .5) / 8, t + (b - t) * (j + .5) / 10]);
    return pts;
  }
  function heroLetters(hero) {
    const h1 = hero && hero.querySelector('h1');
    if (!h1) return null;
    const cs = getComputedStyle(h1), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const letters = [];
    const tw = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.parentElement.closest('.sr-only, .ly-word > .is-next, .ly-word > .is-out')) continue;
      for (let i = 0; i < n.data.length; i++) {
        const ch = n.data[i];
        if (!/[\p{L}\p{N}]/u.test(ch)) continue;
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
        const q = rg.getBoundingClientRect();
        if (q.width < 2 || q.height < 2 || q.bottom <= 0 || q.top >= innerHeight || q.right <= 0 || q.left >= innerWidth) continue;
        const m = ctx.measureText(ch), fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent, k = fa + fd > 0 ? q.height / (fa + fd) : 1, base = q.top + fa * k;
        const t = Number.isFinite(m.actualBoundingBoxAscent) ? Math.max(q.top, base - m.actualBoundingBoxAscent * k) : q.top;
        const b = Number.isFinite(m.actualBoundingBoxDescent) ? Math.min(q.bottom, Math.max(t + 2, base + m.actualBoundingBoxDescent * k)) : q.bottom;
        letters.push({ ch, l: q.left, r: q.right, t, b, ink: inkPoints(ch, cs, q, base, t, b) });
      }
    }
    if (!letters.length) return null;
    // every picture and box in the hero answers the hit test while it is measured (a render with pointer-events: none
    // is still painted over the letters)
    const probe = document.createElement('style');
    probe.textContent = '[data-ly-letters], [data-ly-letters] * { pointer-events: auto !important; }';
    document.head.append(probe); hero.setAttribute('data-ly-letters', '');
    let worst = null;
    try {
      for (const L of letters) {
        let hit = 0, n = 0;
        for (const [x, y] of L.ink) {
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
          n++;
          for (const el of document.elementsFromPoint(x, y)) {
            if (el === h1 || h1.contains(el)) break;
            if (el.closest('header, nav, .nav') || !hero.contains(el) || el.contains(h1) || seenThrough(el, hero)) continue;
            const a = alphaAt(el, x, y);
            if (a >= .5) { hit++; break; }
            if (a >= 0) continue;
            // an svg shape answers the hit test where it is painted; a box by its own ground
            if (el instanceof SVGElement && el.tagName !== 'svg') { hit++; break; }
            const st = getComputedStyle(el), bg = st.backgroundColor, alpha = /rgba?\(([^)]+)\)/.exec(bg);
            const filled = (alpha && (alpha[1].split(',').length < 4 || parseFloat(alpha[1].split(',')[3]) >= .5)) || /url\(/.test(st.backgroundImage);
            if (filled && parseFloat(st.opacity) >= .5) { hit++; break; }
          }
        }
        const share = n ? hit / n : 0;
        if (!worst || share > worst.share) worst = { ch: L.ch, share };
      }
    } finally { hero.removeAttribute('data-ly-letters'); probe.remove(); }
    return worst && worst.share > 0 ? { ...worst, word: h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) } : null;
  }
  return {faqAnswers,choiceStatus,isPeek,peek,peekNeed,peekFrame,picks,edgePicture,edgeWords,itemRail,mirrored,booking,bookPlace,colour,air,holdsStage,stickyStage,fullPicture,emptyRun,blankRun,explaining,fact,page,still,counters,changedCounters,heroSig,heroLetters};
})();

window.lyCheck = function lyCheck(opts = {}) {
  const tol = opts.tol ?? 1.5;
  const vw = document.documentElement.clientWidth, vh = innerHeight, sy = scrollY;
  const out = window.lyRules.page(), add = (rule, where, detail, fix) => out.push({ rule, where, detail, fix });
  const R1 = n => Math.round(n * 10) / 10;
  const name = el => {
    if (!el) return '?';
    const sec = el.closest('main > *, header, footer');
    const sid = sec ? (sec.id ? '#' + sec.id : sec.tagName.toLowerCase() + (sec.className ? '.' + String(sec.className).trim().split(/\s+/).slice(0, 2).join('.') : '')) : '';
    const own = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32);
    return `${sid} ${own}${txt ? ` "${txt}"` : ''}`.trim();
  };
  const shown = el => {
    const c = getComputedStyle(el);
    if (c.display === 'none' || c.visibility === 'hidden') return false;
    // the body of a closed <details> keeps a laid-out box that nobody sees (a foldout's rows below its section): only
    // its summary shows
    const fold = el.closest('details:not([open])');
    if (fold && !el.closest('summary') && el !== fold) return false;
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ contentVisibilityAuto: false })) return false;
    for (let e = el; e && e !== document.body; e = e.parentElement) if (parseFloat(getComputedStyle(e).opacity) === 0 || e.hasAttribute('inert')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };

  /* the lines */
  const box = document.querySelector('main :is(.wrap, .container)') || document.querySelector('.wrap, .container');
  if (!box) return { vw, vh, findings: [{ rule: 'container', where: 'page', detail: 'no .wrap' }] };
  const bc = getComputedStyle(box), br = box.getBoundingClientRect();
  const L = br.left + parseFloat(bc.paddingLeft), R = br.right - parseFloat(bc.paddingRight);
  const gut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 24;
  const cols = 12;   // system.css's .grid has 12 columns at every width (a phone spans them all, a footer column six)
  const col = (R - L - (cols - 1) * gut) / cols;
  const starts = [], ends = [];
  for (let k = 0; k < cols; k++) { starts.push(L + k * (col + gut)); ends.push(L + k * (col + gut) + col); }
  const onStart = x => starts.some(s => Math.abs(x - s) <= tol);
  const onEnd = x => ends.some(e => Math.abs(x - e) <= tol);
  const centred = r => Math.abs((r.left + r.right) / 2 - vw / 2) <= tol + 0.5;

  /* the blocks: page-level elements, never what sits inside a visual */
  const INSIDE = 'ul, ol, dl, [role="img"], [aria-hidden="true"], .card, .tile, .ui, [data-ui], [data-ui-load], .stage, .nav__menu, .menu-card, .frame, .panel, figure, .hero__media, .hero__art, .hero__stage, .hero__window, .ly-collage, .btn-row, svg, [data-edge-free], table, .photo-band__text .btn-row, details';
  const SEL = 'main section > :is(.wrap, .container) > *, main .hero-text > *, main .grid > *, main :is(h1, h2, h3, p, .btn-row, figure, .frame, .panel, .card, .tile, .hero__media, .hero__art, .hero__stage, .hero__window, .ly-collage, .hero__facts, table, ul, ol, dl), footer :is(.wrap, .container) > *, footer .grid > *';
  const TEXT = /^(H1|H2|H3|H4|P|UL|OL|DL|BLOCKQUOTE)$/;
  const VISUAL = 'img, video, canvas, picture, iframe, table, .card, .frame, .panel, .tile, .grid, .hero__media, .hero__art, .hero__stage, .hero__window, .ly-collage, .ly-piece';
  // words in a solid box (the photo hero's box, a photo band's box): the box stands on the line and its
  // words sit its padding in, so they are measured as the box, not as a page column
  const inBox = el => {
    for (let a = el.parentElement; a && !a.matches('main > *, body'); a = a.parentElement) {
      const cs = getComputedStyle(a), bg = cs.backgroundColor;
      if (parseFloat(cs.paddingLeft) > 0 && bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) return true;
    }
    return false;
  };
  const blocks = [...new Set([...document.querySelectorAll(SEL), ...document.querySelectorAll('section[data-own] > .wrap')])].filter(el => {
    if (el.closest('section[data-own]') && !el.matches('section[data-own] > .wrap')) return false;
    if (el.matches('[data-edge-free],button.loop-pause[aria-pressed], script, style, template')) return false;
    if (el.parentElement && el.parentElement.closest(INSIDE)) return false;
    const mask = el.closest('[data-part="logo-row"] .stock-mask');
    if (mask && mask !== el && ['clip','hidden'].includes(getComputedStyle(mask).overflowX)) return false;
    if (inBox(el)) return false;
    const p = getComputedStyle(el).position;
    if (p === 'absolute' || p === 'fixed') return false;
    if (getComputedStyle(el).display.startsWith('inline') && !el.matches('.btn-row')) return false;
    return shown(el);
  });
  const bySection = new Map();
  for (const el of blocks) {
    const r = el.getBoundingClientRect();
    const full = r.left <= 0.5 && r.right >= vw - 0.5;
    const bleedR = !full && r.right >= vw - 0.5, bleedL = !full && r.left <= 0.5;
    // a text block (a heading, a paragraph, a list, a button row, or a wrapper holding only those) must start on a
    // line; only frames, cards, grids and pictures must also end on one
    const text = TEXT.test(el.tagName) || el.matches('.section-head, .hero__text, .btn-row, .hero__head > div') || ((el.textContent || '').trim().length > 0 && !el.querySelector(VISUAL));
    const cen = centred(r) && (getComputedStyle(el).textAlign === 'center' || el.parentElement && getComputedStyle(el.parentElement).textAlign === 'center' || getComputedStyle(el.parentElement || el).justifyItems === 'center' || Math.abs(r.width - (R - L)) > 2);
    const sec = el.closest('main > *');
    if (sec) { if (!bySection.has(sec)) bySection.set(sec, []); bySection.get(sec).push({ el, r, full, bleedR, bleedL, text, cen }); }
    if (full || window.lyRules.edgePicture(el)) continue;
    // a dealt scene's stage places and moves its own parts (a sheet tipping in from one edge): its parts are the scene's
    // geometry, never a block left running out to one side (r12 Ostra, sheets-tip-in-and-away)
    if ((bleedR || bleedL) && el.closest('[data-big-scene], [data-scene]:not([data-scene=practical])')) continue;
    if (bleedR) { add('bleed-one-side', name(el), `runs from x ${R1(r.left)} out to the right viewport edge; the left side stays at ${R1(L)}`); continue; }
    if (bleedL) { add('bleed-one-side', name(el), `runs from the left viewport edge to x ${R1(r.right)}; the right side stays at ${R1(vw - R)} from the edge`); continue; }
    if (r.left < L - tol || r.right > R + tol) {
      if (!(cen && el.closest('[data-bleed], .bleed-r, .bleed-l'))) add('spill', name(el), `x ${R1(r.left)} to ${R1(r.right)}, the page runs ${R1(L)} to ${R1(R)}`);
      continue;
    }
    if (cen && !(Math.abs(r.left - L) <= tol)) continue;      // centred on the axis: fine both sides
    if (!onStart(r.left)) add('edge-left', name(el), `starts at x ${R1(r.left)}; the lines are ${R1(L)} and the column starts` + (el.closest('.faq') ? '. Use .faq--columns with the page gutter.' : ''));
    if (!text && !onEnd(r.right)) add('edge-right', name(el), `The box ends at x ${R1(r.right)}px, so align its right edge within ${tol}px of the nearest column end at x ${R1(ends.reduce((a, b) => Math.abs(r.right-a) <= Math.abs(r.right-b) ? a : b))}px.`);
  }

  /* one-sided sections: visuals that stop short of the right line while text holds the left one */
  for (const [sec, list] of bySection) {
    const vis = list.filter(b => !b.text && !b.full && b.el.matches('figure, .frame, .panel, .card, .tile, .grid, .hero__media, .hero__art, .hero__stage, .ly-collage, .hero__window, .hero__facts, img, video, canvas, table'));
    if (!vis.length) continue;
    const uL = Math.min(...vis.map(b => b.r.left)), uR = Math.max(...vis.map(b => b.r.right));
    const all = list.filter(b => !b.full);
    const aL = Math.min(...all.map(b => b.r.left));
    const sym = Math.abs((uL - L) - (R - uR)) <= tol + 1;
    const mirror=vis.every(b=>window.lyRules.mirrored(b.el)) && Math.abs(uL-L)<=tol;
    // A working booking form can fill the right-hand column opposite a photograph, and so can a working set of tabs (a
    // fieldset of radio tabs, a tablist) whose column holds the right line (the kit's folder-tab prices: r16 Kalkwand)
    const rightForm = [...sec.querySelectorAll('form, fieldset, [role="tablist"]')].some(form => {
      const field = form.querySelector('input:not([type=hidden]), select, textarea, [role="tab"]');
      const right = Math.max(form.getBoundingClientRect().right, form.matches('form') ? 0 : form.parentElement.getBoundingClientRect().right);
      return field && shown(field) && Math.abs(right - R) <= tol;
    });
    if (!mirror && !rightForm && !sym && uR < R - tol && !vis.some(b => b.bleedR) && aL <= L + tol) add('one-sided', name(sec), `its visuals end at x ${R1(uR)}, short of the right line ${R1(R)}`);
  }

  /* left lines: every page heading and lead starts on L or on one split line (the same on every split) */
  const heads = [...document.querySelectorAll('main :is(h1, h2, .hero__lead, .section-head > p)')].filter(e => shown(e) && !e.closest(INSIDE.replace(', .btn-row', '')) || (e.matches('h1') && shown(e)));
  const lefts = [];
  for (const e of heads) {
    if (e.closest('section[data-own]')) continue;
    const r = e.getBoundingClientRect(), ta = getComputedStyle(e).textAlign;
    if (ta === 'center' || centred(r) && Math.abs(r.left - L) > tol) continue;
    if (e.closest('.hero__media, .hero__over') || inBox(e)) continue;   // words inside a picture (the film's frame) or a solid box are not a page line
    // the dealt hero's own foot (bleed-foot-left: the lead and button on columns 9 to 12, on the claim's last baseline) is
    // the template's composition, not a page line (clean-4 item 5, r22 Osteria: the dealt hero beside a dealt kit
    // section FAILed lines)
    if (e.closest('main > .hero .hero__foot')) continue;
    if (!lefts.some(x => Math.abs(x - r.left) <= 4)) lefts.push(r.left);
  }
  const extra = lefts.filter(x => Math.abs(x - L) > 4);
  if (extra.length > 1) add('lines', 'page', `headings and leads start on ${lefts.length} lines (x ${lefts.map(R1).join(', ')}); the page has ${R1(L)} and one split line`);

  /* nav and footer edges */
  const navEl = document.querySelector('header.nav, .nav');
  const logo = navEl && navEl.querySelector('.nav__logo');
  // nav-split puts the name on the page's centre line (sections-library.md); every other nav starts it on L
  const logoMid = logo && navEl.matches('.nav--split') && (r => Math.abs((r.left + r.right) / 2 - (L + R) / 2) <= tol + 0.5)(logo.getBoundingClientRect());
  if (logo && shown(logo) && !logoMid && Math.abs(logo.getBoundingClientRect().left - L) > tol) add('edge-left', 'nav logo', `at x ${R1(logo.getBoundingClientRect().left)}, the page's left line is ${R1(L)}${navEl.matches('.nav--split') ? ', or its centre on the centre line ' + R1((L + R) / 2) : ''}`);
  const acts = navEl && [...navEl.querySelectorAll('.nav__actions > *, .nav__toggle')].filter(shown);
  if (acts && acts.length) {
    const right = Math.max(...acts.map(a => a.getBoundingClientRect().right));
    if (Math.abs(right - R) > tol) add('edge-right', 'nav actions', `The navigation actions end at x ${R1(right)}px, so align their right edge within ${tol}px of the wrap edge at x ${R1(R)}px.`);
  }

  /* screens */
  const navPos = navEl ? getComputedStyle(navEl).position : 'static';
  const navH = navEl && (navPos === 'sticky' || navPos === 'fixed') ? navEl.getBoundingClientRect().height : 0;
  // one screen is the whole viewport: the header is fixed over the top of every section (system.css)
  const screen = navPos === 'fixed' ? vh : Math.min(vh - navH, 1200);
  const secs = [...document.querySelectorAll('main > section, main > div.section, main > [data-ar-track]:not(section):not(article) > section')].filter(shown);
  // a picture's own frame (role=img, a figure) is content too, so a framed visual counts at its full size
  const INK = 'h1, h2, h3, h4, p, li, dt, dd, blockquote, img, video, canvas, svg, .btn, .card, .frame, .panel, .tile, .hero__media, .hero__art, .hero__stage, .hero__window, .ly-piece, hr, .ly-rule, table, figure, [role="img"]';
  const doc = r => ({ top: r.top + sy, bottom: r.bottom + sy, left: r.left, right: r.right });
  // ink: every visual, and every element that holds text of its own (a <strong> or <span> in a stat counts)
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  // a piece cut by a frame (overflow hidden or clip) counts only where it shows
  const clipped = (e, stop) => {
    const r = e.getBoundingClientRect(); let t = r.top, b = r.bottom, l = r.left, rr = r.right;
    for (let p = e.parentElement; p && p !== stop.parentElement; p = p.parentElement) {
      const o = getComputedStyle(p); if (o.overflow === 'visible' && o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect(); t = Math.max(t, q.top); b = Math.min(b, q.bottom); l = Math.max(l, q.left); rr = Math.min(rr, q.right);
    }
    return { top: t, bottom: b, left: l, right: rr };
  };
  const inkOf = sec => [...sec.querySelectorAll('*')].filter(e => (e.matches(INK) || ownText(e)) && shown(e) && !e.closest('[data-edge-free], [data-crossing], [data-sticker]')).map(e => doc(clipped(e, sec))).filter(r => r.bottom - r.top > 1 && r.right > 0 && r.left < vw && r.right - r.left > 1);
  // a section that holds its stage at the height its own module sets (a scene, or a moment that pins while it plays),
  // and a section its own layer (a photograph or ground behind its words) fills
  const holds = window.lyRules.holdsStage;
  const layered = s => !!s.querySelector(':scope > :is(img, picture, video, canvas).layer') || getComputedStyle(s).backgroundImage !== 'none';
  const info = secs.map(s => {
    const r = doc(s.getBoundingClientRect());
    const ink = inkOf(s);
    const cTop = ink.length ? Math.min(...ink.map(i => i.top)) : r.top, cBot = ink.length ? Math.max(...ink.map(i => i.bottom)) : r.bottom;
    return { el: s, r, ink, cTop, cBot, free: s.matches('[data-screen="free"]'), held: holds(s), layer: layered(s) };
  });
  // a section is as tall as its content and its air (system.css pads it --padt and --padb): the empty band beyond its
  // padding (each side's padding counted as air up to 240px, 144 on a phone) or the largest empty strip between two
  // pieces of its content, a third of its height or more, is a section stretched past its content
  const cap = vw < 640 ? 144 : 240;
  info.forEach((s, i) => {
    const h = s.r.bottom - s.r.top;
    // the view a reviewer frames the section in (check.mjs --shots): its top at the top of the screen, the hero at 0;
    // with a header that is not fixed, its top under the nav
    const y0 = i === 0 ? 0 : (navPos === 'fixed' ? s.r.top : s.r.top - navH);
    s.frame = Math.max(0, Math.round(y0));
    if (s.el.matches('.hero') || s.free || s.held || s.layer) return;
    if (!s.ink.length) { add('section-height', name(s.el), `${Math.round(h)}px tall with no content in it`, 'give the section its content or take it out'); return; }
    const c = getComputedStyle(s.el), airT = Math.min(parseFloat(c.paddingTop) || 0, cap), airB = Math.min(parseFloat(c.paddingBottom) || 0, cap);
    const above = Math.max(0, s.cTop - s.r.top - airT), below = Math.max(0, s.r.bottom - airB - s.cBot);
    const iv = s.ink.map(k => [k.top, k.bottom]).sort((a, b) => a[0] - b[0]);
    let end = iv[0][1], hole = 0;
    for (const [a, z] of iv.slice(1)) { if (a - end > hole) hole = a - end; end = Math.max(end, z); }
    const {edge:band, longest:most, fails} = window.lyRules.emptyRun(above, below, hole, h);
    if (fails) add('section-height', name(s.el), hole > band
      ? `an empty strip of ${Math.round(hole)}px between two pieces of its content, ${Math.round(100 * most / h)}% of its ${Math.round(h)}px`
      : `stretched past its content: ${Math.round(band)}px of its ${Math.round(h)}px (${Math.round(100 * most / h)}%) empty beyond its ${Math.round(airT)}px and ${Math.round(airB)}px of air`,
    'let the section be as tall as its content and its air (no height, min-height or padding of its own) and close a hole between its parts; merge a short block into the section above, or give it the picture it lacks');
  });
  // Measure adjacent occupied edges, including the padding chosen for same-ground and thin sections.
  const {max} = window.lyRules.air();
  // the same way out as uneven-columns and half-empty give, so fixing one never trips another (r9 Tern)
  const EMPTY_BAND_FIX = 'close the strip where it starts: the section above ends on its content (a split column that ends short: stretch it or move content into it, as uneven-columns says) and both keep the kit padding (no padding, height or min-height of their own); never take a picture out to shorten it, which no-visual and half-empty then FAIL';
  for (let i = 0; i + 1 < info.length; i++) {
    const a = info[i], b = info[i + 1];
    if (a.free || b.free || a.held || b.held || !a.ink.length || !b.ink.length) continue;
    const gap = b.cTop - a.cBot;
    const touchesPicture = (s, side, extent) => {
      const pic = s.el.querySelector(':scope > .edge-photo');
      return pic && window.lyRules.edgePicture(pic) && Math.abs(doc(pic.getBoundingClientRect())[side] - extent) <= 2;
    };
    const joinedPhotos = touchesPicture(a, 'bottom', a.cBot) && touchesPicture(b, 'top', b.cTop);
    const minimum = window.lyRules.air(a.el,b.el).min;
    if (gap < minimum - .5 && !joinedPhotos && !(a.el.matches('.hero') && (a.layer || window.lyRules.fullPicture(a.el)))) add('section-air', name(a.el) + ' / ' + name(b.el), Math.round(gap) + 'px between sections, minimum ' + minimum + 'px');
    if (!b.el.matches(".section--pause") && gap > max + .5 && window.lyRules.colour(a.el) === window.lyRules.colour(b.el)) {
      const blank = window.lyRules.blankRun([a.el,b.el],a.cBot,b.cTop);
      if (blank>max+.5) add('empty-band', name(a.el) + ' / ' + name(b.el), Math.round(blank) + 'px of continuous empty ground, limit ' + max + 'px', EMPTY_BAND_FIX);
    }
  }
  if (info.length && (info[0].el.matches('.hero,.section--hero') || info[0].el.querySelector('h1'))) {
    const hero = info[0];
    const navBottom = navH + (navPos === 'static' && navEl ? navEl.getBoundingClientRect().height : 0);
    if (hero.r.top > navBottom + tol) add('hero-fold', name(hero.el), `The hero starts at y ${Math.round(hero.r.top)}px, so remove the gap above it to start by y ${navBottom + tol}px.`);
    if (hero.r.bottom < vh * .72 - tol) add('hero-fold', name(hero.el), `The hero ends at y ${Math.round(hero.r.bottom)}px on a ${vh}px screen, so increase its height to reach 72% of the screen within ${tol}px.`);
    // taller than one screen: a long h1 or lead pushed it past the fold (test heroes ran 1.2 to 1.38 screens)
    const frame = window.lyRules.peek(hero.el);
    if (window.lyRules.isPeek(hero.el) && !frame) {
      const r = window.lyRules.peekFrame(hero.el)?.getBoundingClientRect();
      const h = r?.height || 0, top = r ? r.top + sy : 0;
      const visible = Math.max(0, Math.min(vh, top + h) - Math.max(0, top)), min = window.lyRules.peekNeed(h);
      const detail = !h ? 'The peek hero has no visible window and needs one, so add a .hero__window with content.'
        : h > 761 ? `The window is ${Math.round(h)}px tall against a 760px maximum, so cap its height and let its contents scroll.`
        : top < 0 ? `The window starts at y ${R1(top)}px and must start at or below 0px, so remove its negative offset.`
        : `The first screen shows ${R1(visible)}px of the window and needs ${R1(min)}px (${vw < 640 ? '300px on a phone' : min < h ? '44% of the ' + vh + 'px screen, at least 300px' : 'all of it'}), so reduce the space above it.`;
      add('hero-fold', name(hero.el), detail);
    }
    const fold = vh + (window.lyRules.picks(hero.el)?.offsetHeight || 0);
    if (hero.r.bottom > fold + tol && !frame) add('hero-fold', name(hero.el), `The hero ends at y ${Math.round(hero.r.bottom)}px, so reduce its vertical padding to reach y ${fold}px within ${tol}px.`);
    const next = info[1];
    if (next) {
      const cut = [...next.el.querySelectorAll('h1,h2,h3,.btn')].find(el => { const r = el.getBoundingClientRect(); return shown(el) && r.top < vh-2 && r.bottom > vh+2; });
      if (cut) add('hero-fold', name(cut), 'The fold cuts the next heading or action. Keep that reading group whole.');
    }
  }
  /* the hero's numbers (heroes.json "at1440" / "at390"), measured, not read from the CSS */
  let hero = null;
  const hs = document.querySelector('main > section');
  if (hs) {
    const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top + sy), w: Math.round(r.width), h: Math.round(r.height) }; };
    const h1 = hs.querySelector('h1'), lead = hs.querySelector('.hero__lead');
    // the lines of text: every text node's boxes, less the live word's waiting words (stacked under the slot)
    const lineCount = e => {
      if (!e) return 0;
      const fs = parseFloat(getComputedStyle(e).fontSize), tops = [];
      const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        if (!n.textContent.trim() || n.parentElement.closest('.ly-word > .is-next, .ly-word > .is-out')) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) { if (q.width < 2) continue; if (!tops.some(t => Math.abs(t - q.top) < fs * 0.5)) tops.push(q.top); }
      }
      return tops.length;
    };
    if (vw === 1440 && document.documentElement.matches('[data-physical],[data-type="product"]') && hs.getBoundingClientRect().height < vh && h1 && box(h1).y - navH > 200) {
      add('hero-copy-top', name(h1), 'Start the physical product headline within 200px below the navigation.');
    }
    if (vw === 1440 && document.documentElement.hasAttribute('data-physical')) {
      const object = hs.querySelector('.hero__media,.hero__art,figure,picture,img');
      const r = object?.getBoundingClientRect();
      const minimum = (R - L + gut) * 5 / 12 - gut;
      if (!r || r.width + 1 < minimum || r.height + 1 < 420) {
        add('hero-object', name(hs), 'Give the product drawing or photograph at least five columns and 420px of height.');
      }
    }
    const btns = [...hs.querySelectorAll('.btn')].filter(shown);
    hero = {
      height: Math.round(hs.getBoundingClientRect().height),
      work: box(hs.querySelector('.hero__window > .ly-piece,.hero__art > .ly-piece--main,.hero__media > .app-frame') || hs.querySelector('.hero__window')),
      stage: box(hs.querySelector('.hero__window,.hero__art,.hero__media')),
      h1: h1 && { size: parseFloat(getComputedStyle(h1).fontSize), leading: R1(parseFloat(getComputedStyle(h1).lineHeight) / parseFloat(getComputedStyle(h1).fontSize) * 100) / 100, lines: lineCount(h1), ...box(h1) },
      lead: lead && { size: parseFloat(getComputedStyle(lead).fontSize), lineHeight: parseFloat(getComputedStyle(lead).lineHeight), lines: lineCount(lead), ...box(lead) },
      buttons: btns.length ? { n: btns.length, h: Math.round(btns[0].getBoundingClientRect().height), first: box(btns[0]) } : null,
      visual: box(hs.querySelector('.hero__media, .hero__art, .hero__stage, .ly-collage, .hero__window') || hs.querySelector('.hero__bg, .ly-pic')),
      // its composition (heroes.json sig; the gate's hero-match compares it at 1440x900 with the dealt hero's)
      sig: window.lyRules.heroSig(hs),
    };
    // hero-letter (FAIL since clean-10b item 4, at every width): a picture in front of the headline hides more than a
    // third of one of its letters' ink (clean-6c item 2; r23 Nordlicht "Norllicht"; r26 Nordlicht's post over the N at
    // 390 and the o at 1440, WARNed two rounds running)
    const cover = hero.sig && hero.sig.cover > 1 / 3 ? window.lyRules.heroLetters(hs) : null;
    if (cover) out.push({ rule: 'hero-letter', where: name(hs.querySelector('h1')),
      detail: `The picture in front of the headline covers ${Math.round(cover.share * 100)}% of the "${cover.ch}" in "${cover.word}" at ${vw}px, so move it to a gap between the letters or the word's end, or scale it down: it may cross a letter's edge, never more than a third of any letter.`,
      fix: 'giant-word-behind places its object itself (heroes-b.js, data-hb-place: keep that script and the object\'s own picture readable); another hero keeps its picture off the letters (references/layout-v4.md, The name stays readable)' });
  }
  // close-chip (WARN, from 1024 up): the close is words and the one action, or one picture in the grid; never a small
  // chip, card or window floating beside its headline (clean-6c item 3; r23 Tracewell: a trace chip, 500x85, beside
  // "Your slowest request is next"). A box of its own ground, border or shadow holding words, under 45% of the
  // container's width and 40% of the screen's height, level with the close's heading and clear of it to one side.
  const closeSec = [...document.querySelectorAll('main > section, main > div.section')].filter(shown).pop();
  const closeHead = closeSec && [...closeSec.querySelectorAll('h1, h2')].find(shown);
  if (closeHead && vw >= 1024 && !closeSec.matches('[data-scene="practical"]') && !closeSec.querySelector('form')) {
    const hr = closeHead.getBoundingClientRect(), W = R - L;
    const clear = bg => !bg || bg === 'transparent' || /rgba\([^)]*,\s*0(?:\.0+)?\)$/.test(bg) || /\/\s*0(?:\.0+)?\)$/.test(bg);
    const ownBox = el => { const c = getComputedStyle(el), p = el.parentElement ? getComputedStyle(el.parentElement).backgroundColor : '';
      return (!clear(c.backgroundColor) && c.backgroundColor !== p) || c.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].filter(s => parseFloat(c['border' + s + 'Width']) > 0 && c['border' + s + 'Style'] !== 'none').length >= 3; };
    const chip = [...closeSec.querySelectorAll('div, figure, aside, article, section, li, p, span')].find(el => {
      if (el.closest('form, nav, footer, .btn, button, .terms') || el.contains(closeHead) || closeHead.contains(el) || !shown(el) || !el.textContent.trim()) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 80 || r.height < 28 || r.width > W * .45 || r.height > vh * .4) return false;
      const beside = r.left >= hr.right - 8 || r.right <= hr.left + 8, level = r.top < hr.bottom + vh * .3 && r.bottom > hr.top - vh * .2;
      return beside && level && ownBox(el);
    });
    if (chip) out.push({ rule: 'close-chip', where: name(chip), sev: 'WARN',
      detail: `A ${Math.round(chip.getBoundingClientRect().width)}x${Math.round(chip.getBoundingClientRect().height)}px box floats beside the close's headline, so take it out: the close is its words and the one action, or one picture in the grid; the callback to the hero is said in the headline.`,
      fix: 'the plan\'s close back line (lib/close-callback.mjs): in the headline\'s words, or the close\'s one picture in the grid when the dealt close has a picture slot (references/sections-library.md, close-type)' });
  }
  return {
    vw, vh, L: R1(L), R: R1(R), nav: Math.round(navH), screen: Math.round(screen), hero,
    sections: info.map(s => ({ where: name(s.el), top: Math.round(s.r.top), height: Math.round(s.r.bottom - s.r.top), content: Math.round(s.cBot - s.cTop), contentTop: s.cTop, contentBottom: s.cBot, frame: s.frame })),
    findings: out,
  };
};

window.lyFinish = async function lyFinish(opts = {}) {
  const vw = document.documentElement.clientWidth, vh = innerHeight, sy0 = scrollY;
  const out = [], add = (rule, where, detail, fix, sev) => out.push(sev ? { rule, where, detail, fix, sev } : { rule, where, detail, fix });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = async (y, ms) => { scrollTo(0, Math.max(0, y)); await wait(ms); };
  const pct = x => Math.round(100 * x) + '%';
  const secs = [...document.querySelectorAll('main > section, main > div.section, main > [data-ar-track]:not(section):not(article) > section')].filter(s => { const c = getComputedStyle(s); return c.display !== 'none' && s.getBoundingClientRect().height > 40; });
  const secName = s => {
    if (!s) return 'page';
    if (s.id) return 'section#' + s.id;
    const cls = typeof s.className === 'string' && s.className.trim() ? '.' + s.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return `section${cls} (section ${secs.indexOf(s) + 1})`;
  };
  const secOf = el => el.closest('main > section, main > div.section, main > [data-ar-track]:not(section):not(article) > section');
  const opaque = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) if (parseFloat(getComputedStyle(e).opacity) < 0.05) return false; return true; };
  const ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const INK = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, blockquote, figcaption, img, video, canvas, svg, iframe, button, input, select, textarea, .btn, .card, .frame, .panel, .tile, table, hr, [role="img"]';
  const filled = c => c.backgroundImage !== 'none' || !/rgba\([^)]*,\s*0\)$|transparent/.test(c.backgroundColor);
  // the boxes that show in a section, clipped by every frame above them and by the section itself; seen: only what is
  // not faded out (opacity) at this moment, else what takes its place (a piece waiting for its reveal still counts)
  const inkOf = (sec, seen) => {
    const sr = sec.getBoundingClientRect(), sa = sr.width * sr.height, list = [];
    for (const e of sec.querySelectorAll('*')) {
      if (e.closest('script, style, template, noscript')) continue;   // data-edge-free frees edges, its content still counts
      const c = getComputedStyle(e);
      if (c.display === 'none' || c.visibility === 'hidden') continue;
      const r0 = e.getBoundingClientRect(); if (r0.width < 2 || r0.height < 2) continue;
      if (!(e.matches(INK) || ownText(e) || (filled(c) && r0.width * r0.height < 0.9 * sa))) continue;
      let t = r0.top, b = r0.bottom, l = r0.left, rr = r0.right;
      for (let p = e.parentElement; p && p !== sec.parentElement; p = p.parentElement) {
        const o = getComputedStyle(p); if (o.overflow === 'visible' && o.overflowX === 'visible' && o.overflowY === 'visible' && p !== sec) continue;
        const q = p.getBoundingClientRect(); t = Math.max(t, q.top); b = Math.min(b, q.bottom); l = Math.max(l, q.left); rr = Math.min(rr, q.right);
      }
      t = Math.max(t, sr.top); b = Math.min(b, sr.bottom);
      if (b - t < 2 || rr - l < 2 || rr <= 0 || l >= vw) continue;
      if (seen && !opaque(e)) continue;
      list.push({ e, top: t + scrollY, bottom: b + scrollY });
    }
    return list;
  };
  // a section that holds its screens on purpose: a scene, or a moment that pins (sticky) while it plays
  const pins = window.lyRules.holdsStage;
  const ground = s => getComputedStyle(s).backgroundImage !== 'none';

  /* empty-band and blank-screen, section by section */
  for (const s of secs) {
    const r = s.getBoundingClientRect(), top = r.top + scrollY, h = r.height, bot = top + h;
    if (ground(s)) continue;   // a photograph or a drawn ground fills the section
    const ink = inkOf(s, false), pinned = pins(s);
    // the hero is judged by its own fold and fill checks (hero-fill, hero-fold): its air is designed per form
    if (ink.length && !pinned && !s.matches('.hero')) {
      // the empty strips: above the first piece and under the lowest beyond the section's own padding (each side's
      // padding counted as air up to 240px, 144 on a phone: more is a stretched section), and between two pieces of it
      // (a split that space-between pulled apart: a 550px hole between the h2 and the cards on a phone)
      const sc = getComputedStyle(s), cap = vw < 640 ? 144 : 240;
      const airT = Math.min(parseFloat(sc.paddingTop) || 0, cap), airB = Math.min(parseFloat(sc.paddingBottom) || 0, cap);
      const iv = ink.map(i => [Math.max(top, i.top), Math.min(bot, i.bottom)]).sort((x, y) => x[0] - y[0]);
      let end = iv[0][1], gap = { px: 0 };
      for (const [a, z] of iv.slice(1)) { if (a - end > gap.px) gap = { px: a - end, from: end, to: a }; end = Math.max(end, z); }
      const above = Math.max(0, iv[0][0] - top - airT), below = Math.max(0, bot - airB - end);
      const {edge:band, longest:most, fails} = window.lyRules.emptyRun(above, below, gap.px, h);
      const f = most / h, inner = gap.px > band;
      if (fails) add('empty-band', secName(s), inner
        ? `a strip of ${Math.round(gap.px)}px (${pct(f)} of its ${Math.round(h)}px) between two pieces of its content is empty (y ${Math.round(gap.from - top)} to ${Math.round(gap.to - top)} in the section)`
        : `${Math.round(band)}px ${above >= below ? 'above its first content' : 'below its last content'} (${pct(f)} of its ${Math.round(h)}px) are empty beyond its ${Math.round(airT)}px and ${Math.round(airB)}px of air`,
      inner ? 'close the hole: keep the heading and what follows together (no justify-content: space-between, no height of its own)'
        : 'let the section be as tall as its content and air');
    }
    // uneven columns: in a split that still stands side by side, the shorter column's lowest content against the
    // taller's, relative to the section (empty-band measures the whole section, so a tall photograph hid a text
    // column that ended 200-400px earlier). A sticky column moves with the scroll and is left out.
    if (ink.length && !pinned && !s.matches('.hero')) {
      let worst = null;
      for (const g of s.querySelectorAll('.grid')) {
        if (g.closest('section[data-own], [data-moment], [data-big-scene], .card, .frame, .panel')) continue;
        const cols = [...g.children].filter(c => { const r0 = c.getBoundingClientRect(); return r0.width > 0.15 * r.width && r0.height > 40 && getComputedStyle(c).position !== 'sticky'; });
        if (cols.length < 2) continue;
        const rs = cols.map(c => c.getBoundingClientRect()), t0 = Math.min(...rs.map(q => q.top));
        const row = cols.filter((c, i) => rs[i].top - t0 < 48);   // the first row of the grid: the columns that start together
        if (row.length < 2) continue;
        if (row.length === 2 && row.some(c => c.matches('.section-head') && !window.lyRules.faqAnswers(c)) && row.some(c => window.lyRules.faqAnswers(c))) continue;
        const rr = row.map(c => c.getBoundingClientRect());
        if (rr.some((q, i) => rr.some((p, j) => j !== i && Math.min(q.right, p.right) - Math.max(q.left, p.left) > 4))) continue;   // stacked, not side by side
        const bots = row.map(c => Math.max(-Infinity, ...ink.filter(i => c.contains(i.e)).map(i => i.bottom))).filter(Number.isFinite);
        if (bots.length < 2) continue;
        const px = Math.max(...bots) - Math.min(...bots), f = px / h;
        if (!worst || f > worst.f) worst = { f, px, short: row[bots.indexOf(Math.min(...bots))] };
      }
      if (worst && worst.f > 0.2) {
        const c = worst.short, what = c.matches('figure, picture, img') || (c.querySelector('img') && !c.querySelector('h2, h3, p')) ? 'the picture column' : 'the text column';
        add('uneven-columns', secName(s), `${what} of a split ends ${Math.round(worst.px)}px (${pct(worst.f)} of the section's ${Math.round(h)}px) above the other column's lowest content: an empty area beside the taller column`,
          'stretch the shorter column (align-self: stretch, its picture or card grown to the foot with height: 100% and object-fit: cover) or move content into it (the hours, a fact list, the link row), or set the words and the picture in one centred .reading-column of at most 720px, its text on its left line (half-empty and container-edges accept it); never take the picture out, which no-visual and half-empty then FAIL', worst.f > 0.3 ? undefined : 'WARN');
      }
    }
    // its screens, one by one (a short last piece under 40% of a screen is padding). A pinned moment or a scene moves
    // its content with the scroll, so its screens are read only on screen
    const n = Math.max(1, Math.floor(h / vh + 0.6));
    for (let k = 0; k < n && k < 4; k++) {
      const a = top + k * vh, z = Math.min(bot, a + vh), need = Math.min(40, (z - a) * 0.08), nth = ['first', 'second', 'third', 'fourth'][k];
      // what shows in that screen: the pieces in it, when together they cover need px of its height (a short section of
      // text lines, each under 40px, is not blank)
      const over = list => { const iv = list.map(i => [Math.max(a, i.top), Math.min(z, i.bottom)]).filter(([p, q]) => q > p).sort((x, y) => x[0] - y[0]);
        let n = 0, e = -Infinity; for (const [p, q] of iv) { if (q > e) { n += q - Math.max(p, e); e = q; } }
        return n >= need ? list.filter(i => Math.min(i.bottom, z) > Math.max(i.top, a)) : []; };
      if (!pinned && !over(ink).length) { add('blank-screen', secName(s), `its ${nth} screen (y ${Math.round(a)} to ${Math.round(z)}) holds nothing at all`, 'put the section\'s content back in that screen (a moment on the wrong element can hide it: see moment-target), or take out the height that makes it'); continue; }
      if (!pinned && over(inkOf(s, true)).length) continue;
      await go(a, 900);   // what reveals there gets its time, then it is read again
      const seen = inkOf(s, true).filter(i => i.bottom > scrollY + 2 && i.top < scrollY + vh - 2);
      if (!(pinned ? seen : over(seen)).length) add('blank-screen', secName(s), `its ${nth} screen (y ${Math.round(a)} to ${Math.round(z)}) shows nothing after 0.9 s on screen`, 'make what is in that screen show: a reveal or a moment that never ends hides it, or a moment sits on the wrong element (moment-target)');
    }
  }

  /* placeholders */
  for (const e of document.querySelectorAll('[data-placeholder]')) if (!(e.matches('p,small,aside,span') && /\b(preview|draft|demo|not sent)\b/i.test(e.textContent) && !/\[[^\]]+\]|\bTODO\b/i.test(e.textContent))) add('placeholder', `${secName(secOf(e))} ${e.tagName.toLowerCase()}[data-placeholder]`, 'a stand-in marked data-placeholder is on the page; every visitor sees its dashed outline', 'replace it with the real thing (the brief\'s address, the photograph), or take the element out; never ship data-placeholder');
  {
    const EX = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.example\b|\b[\w-]+\.example(?:\.\w+)?\b|\bexample\.(?:com|org|net)\b/i;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const seen = new Set();
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      const m = t.textContent.match(EX), p = t.parentElement;
      if (!m || !p || p.closest('script, style, template, noscript, code, pre') || seen.has(m[0])) continue;
      const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || p.getBoundingClientRect().width < 2) continue;
      seen.add(m[0]);
      add('placeholder', `${secName(secOf(p)) === 'page' ? (p.closest('footer') ? 'footer' : 'page') : secName(secOf(p))} "${m[0]}"`, `a stand-in address is printed on the page ("${m[0]}"): no visitor can use it`, 'never print the address: a button that names the action ("Email an order") whose mailto: is on .example, which the report lists (copy.md)');
    }
  }

  /* the moments: what each needs on its root, and that each shows once it is on screen */
  const NEEDS = {
    'picture-develops': [el => !!el.querySelector(':scope > img') && el.querySelectorAll('img').length === 1, 'one <img> as its direct child, and no other picture', '<figure data-moment="picture-develops"><img src=... alt=...></figure> on the one photograph; three pictures want no moment, or each its own figure'],
    'window-parallax': [el => el.querySelectorAll('img').length === 1, 'exactly one <img>', '<figure data-moment="window-parallax"><img ...></figure> on one photograph'],
    'liquid-hover': [el => el.querySelectorAll('img').length === 1, 'exactly one <img>', '<figure data-moment="liquid-hover"><img ...></figure> on one photograph'],
    'photo-chapters': [el => !!el.querySelector('.mo-ph__list') && [...el.querySelectorAll('.mo-ph__ch')].length >= 2 && [...el.querySelectorAll('.mo-ph__ch')].every(c => c.querySelector('.mo-ph__pic')), '.mo-ph__list with two or more .mo-ph__ch, each holding a .mo-ph__pic', 'copy the markup of assets/moments/photo-chapters/demo.html'],
    'pinned-chapters': [el => !!el.querySelector('.mo-pc__visuals') && [...el.querySelectorAll('.mo-pc__step')].length >= 2 && [...el.querySelectorAll('.mo-pc__step')].every(st => st.querySelector('.mo-pc__visual')), '.mo-pc__visuals and two or more .mo-pc__step, each holding a .mo-pc__visual', 'copy the markup of assets/moments/pinned-chapters/demo.html'],
    'closing-lift': [el => ['.mo-cl__sheet', '.mo-cl__under', '.mo-cl__img', '.mo-cl__band'].every(q => el.querySelector(q)), '.mo-cl__sheet, .mo-cl__under, .mo-cl__img and .mo-cl__band', 'copy the markup of assets/moments/closing-lift/demo.html'],
    'counter-rolls': [el => el.matches('[data-count], .t-stat') || !!el.querySelector('[data-count], .t-stat'), 'a number marked data-count or .t-stat', 'mark each figure: <strong class="t-stat" data-count>48</strong>'],
    'marquee-row': [el => { const t = el.querySelector('.mo-mq__track') || el.firstElementChild; return !!t && t.children.length >= 2; }, 'a .mo-mq__track with two or more items', 'copy the markup of assets/moments/marquee-row/demo.html'],
    'word-highlight': [el => el.matches('p, h2, h3, blockquote') || !!el.querySelector('.mo-wh__text, p, h2, h3, blockquote'), 'a paragraph, h2, h3 or blockquote of words', 'use the heading or paragraph whose words it highlights'],
  };
  for (const m of opts.catalogue || []) {
    if (NEEDS[m.id] || !/\bh[12]\b/.test(m.text?.sel || '')) continue;
    NEEDS[m.id] = [el => el.matches('h1,h2') || !!el.querySelector(m.text.sel), 'the heading it moves', 'use the content or closing heading from its demo'];
  }
  const moms = [...document.querySelectorAll('[data-moment]')].filter(el => !el.parentElement?.closest('[data-moment]'));
  let srcDoc = null;
  try { srcDoc = new DOMParser().parseFromString(await (await fetch(location.href, { cache: 'force-cache' })).text(), 'text/html'); } catch { /* a dev server that will not serve it twice */ }
  const srcMoms = srcDoc ? [...srcDoc.querySelectorAll('[data-moment]')].filter(el => !el.parentElement?.closest('[data-moment]')) : [];
  const shape = el => { const c = el.cloneNode(true); for (const x of [c, ...c.querySelectorAll('*')]) { for (const a of ['data-moment-mounted', 'data-moment-still', 'data-moment-failed']) x.removeAttribute(a); } return c.outerHTML.replace(/\s+/g, ' '); };
  for (const [k, el] of moms.entries()) {
    const id = el.dataset.moment, where = `${secName(secOf(el) || el)} [data-moment="${id}"]`;
    // read as written (a mounted moment rebuilds its root: photo-chapters moves its list into a stage)
    const need = (!opts.catalogue || opts.catalogue.some(m=>m.id===id)) && NEEDS[id], as = srcMoms[k] && srcMoms[k].dataset.moment === id ? srcMoms[k] : el;
    if (need && !need[0](as)) { add('moment-target', where, `${id} needs ${need[1]}; this ${as.tagName.toLowerCase()} holds ${as.querySelectorAll('img').length} img in ${as.children.length} children`, need[2]); continue; }
    const r = el.getBoundingClientRect(), top = r.top + scrollY;
    await go(top - Math.max(0, (vh - Math.min(r.height, vh)) / 2), 1300);
    const vis = getComputedStyle(el).visibility !== 'hidden' && opaque(el) && r.width > 2 && r.height > 2;
    const now = inkOf(el, true).filter(i => i.bottom > scrollY && i.top < scrollY + vh);
    if (!vis || (!now.length && !el.matches(INK) && !ownText(el))) add('moment-hidden', where, `${id} shows nothing once it is on screen (1.3 s after it came in)`, `give it what assets/moments/${id}/demo.html gives it, or take data-moment off and deal another`);
    else if (vw >= 1024 && !el.dataset.momentStill && !el.dataset.momentFailed && srcMoms[k] && srcMoms[k].dataset.moment === id && shape(el) === shape(srcMoms[k]))
      add('moment-idle', where, `${id} left its root exactly as written once it was on screen: it found nothing to move`, `compare the markup with assets/moments/${id}/demo.html`, 'WARN');
  }

  /* repeats: one subject twice, one UI number in three sections, one heading twice */
  {
    const stem = u => String(u || '').split(/[?#]/)[0].split('/').pop().replace(/[-_@](\d{2,4}w?|\d+x\d+|\dx)(?=\.\w+$)/i, '').replace(/\.\w+$/, '');
    const by = new Map();
    for (const i of document.images) {
      // (a render, a built still or a drawing is no photograph: r23 Nordlicht's code-made lamp renders, one subject in
      // three states, were told as one subject photographed twice; clean-6b item 6)
      if (/^(built|drawn|render|illustration)/i.test(i.getAttribute('data-source') || '') || i.closest('[data-source^="render"]')) continue;
      const sub = (i.getAttribute('data-subject') || '').trim().toLowerCase(); if (!sub || /^(product|stand-in|detail|client|photo|picture|image|illustration|person|people)$/.test(sub)) continue;
      const r = i.getBoundingClientRect(); if (r.width < 120 || r.height < 80) continue;
      if (!by.has(sub)) by.set(sub, new Map());
      const m = by.get(sub), f = stem(i.currentSrc || i.getAttribute('src')); if (!m.has(f)) m.set(f, i);
    }
    // data-subject is often a broad word ("bar", "part"): two pictures of it may be two views, so this only WARNs
    for (const [sub, m] of by) if (m.size > 1 && new Set([...m.values()].map(secOf)).size > 1) add('subject-repeat', `data-subject "${sub}"`, `${m.size} different photographs show "${sub}" in ${new Set([...m.values()].map(secOf)).size} sections (${[...new Set([...m.values()].map(i => secName(secOf(i))))].join(', ')})`, 'one photograph per subject a page: when two show the same thing (the oven twice), give the second section a picture of what it says', 'WARN');
    const NUM = /(?:[$€£¥]\s?\d[\d.,]*|\b\d{1,3}(?:[,.]\d{3})+(?:[.,]\d+)?|\b\d+(?:[.,]\d+)?\s?(?:ms|µs|s|min|h|%|kb|mb|gb|tb|k|m|x|fps|rpm|kg|g|km|mm|cm)\b|\b\d{3,}\b)/gi;
    const nums = new Map();
    for (const s of secs) {
      const set = new Set();
      const actions = [...s.querySelectorAll('a.btn,button,input[type=submit],a.link')].map(a => a.getBoundingClientRect());
      const reader = document.createTreeWalker(s,NodeFilter.SHOW_TEXT);
      while (reader.nextNode()) {
        const el = reader.currentNode.parentElement, text = reader.currentNode.textContent;
        if (!text.trim() || el.closest('script,style,[hidden],[data-ui],[data-example],.app-frame,.device,.hero__window,.ui-win,[data-part="demo-loop"] .part-frame,.ts-device,.d-win,.dw') || !el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        const beside = actions.some(a => a.width && Math.max(a.left-r.right,r.left-a.right,0) <= 48 && Math.max(a.top-r.bottom,r.top-a.bottom,0) <= 72);
        for (const value of text.match(NUM) || []) {
          if (beside && (el.closest('.terms,[data-terms]') || /[$€£¥]|\b(?:per month|a month|up to|ships?|delivery|free)\b/i.test(text))) continue;
          set.add(value);
        }
      }
      for (const n of set) { const k = n.replace(/\s+/g, ' ').toLowerCase(); if (/^(19|20)\d\d$/.test(k)) continue; if (!nums.has(k)) nums.set(k, new Set()); nums.get(k).add(s); }
    }
    // one finding per set of sections: five figures of one mock shown three times are one repeat
    const groups = new Map();
    for (const [n, set] of nums) if (set.size >= 3) { const key = [...set].map(s => secs.indexOf(s)).join(','); if (!groups.has(key)) groups.set(key, { set, list: [] }); groups.get(key).list.push(n); }
    for (const { set, list } of groups.values()) add('number-repeat', list.slice(0, 3).map(n => `"${n}"`).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : ''), `${list.length > 1 ? 'these figures are' : 'this figure is'} printed in ${set.size} sections (${[...set].map(secName).slice(0, 4).join(', ')})`, 'each section shows its own state or view: change the figures in the repeats, or let one section carry them', 'WARN');
    const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    const hs = [...document.querySelectorAll('main :is(h1, h2, h3)')].filter(h => h.getBoundingClientRect().width > 2 && !h.closest('[aria-hidden="true"], .card, .tile, li')).map(h => ({ h, t: norm(h.innerText || h.textContent) })).filter(x => x.t.split(' ').length >= 2);
    for (let a = 0; a < hs.length; a++) for (let b = a + 1; b < hs.length; b++) {
      const A = hs[a].t, B = hs[b].t, short = A.length <= B.length ? A : B, long = short === A ? B : A;
      if (A === B || (short.split(' ').length >= 3 && (' ' + long + ' ').includes(' ' + short + ' '))) add('heading-repeat', `${secName(secOf(hs[b].h))} ${hs[b].h.tagName.toLowerCase()}`, `"${hs[b].t.slice(0, 50)}" repeats the ${hs[a].h.tagName.toLowerCase()} "${hs[a].t.slice(0, 50)}"`, 'say the next thing in the second heading, not the first one again (references/copy.md)', 'WARN');
    }
  }
  scrollTo(0, sy0);
  return out;
};
