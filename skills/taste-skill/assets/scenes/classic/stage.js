// tasteskill / scenes / classic / stage.js - the shared stage the restored classic scenes run on (references/scenes.md).
//
// A page never loads this file itself: assets/scenes/classic/classic.js loads it once, after GSAP and
// ScrollTrigger (and SplitText, Lenis when a scene asks), when the loader mounts a classic scene. It is
// the 2.4 stage, kept as it was, with four changes for the 2.5 loader: the held height is written as
// --sc-hold too (scenes.css sizes .sc.is-live from it), Stage.init() is not used (the loader mounts each
// [data-big-scene] itself), nothing here looks for [data-scene], which the print objects own, and
// ScrollTrigger's idle requestAnimationFrame loop is parked while no scene is within two screens.
//
//   Stage.smooth()                         weighted wheel scrolling (Lenis), off for touch and reduced motion
//   Stage.scene(root, { hold, scrub, build, phone, rest })
//   Stage.split(el, 'lines' | 'words' | 'chars')   masked split text, SplitText when loaded
//   Stage.ready()                          resolves when fonts and the scenes' pictures are ready
//   Stage.navInset(root)                   px the page's fixed or sticky header covers at the top of the screen
//                                          (its real height now, read again on every plan): a held stage sits
//                                          under it, so no word may fly, land or rest above this line
(() => {
  const html = document.documentElement;
  const mq = (q) => window.matchMedia(q).matches;
  const live = !!(window.gsap && window.ScrollTrigger);
  if (live) gsap.registerPlugin(ScrollTrigger);
  if (live && window.SplitText) gsap.registerPlugin(SplitText);

  // ScrollTrigger keeps an empty requestAnimationFrame loop alive for as long as it is enabled (_rafBugFix, a repaint
  // aid for Firefox): 60 callbacks a second on a page at rest, forever (motion-audit-2 R8, S7). The loop is parked while
  // no scene is within two screens and picked up again when one comes near; the scroll updates run as before.
  if (live && 'IntersectionObserver' in window && !window.__scRafPark) {
    window.__scRafPark = 1;
    const raf = window.requestAnimationFrame.bind(window);
    let near = false, parked = null;
    window.requestAnimationFrame = function (cb) {
      if (!near && typeof cb === 'function' && cb.name === '_rafBugFix') { parked = cb; return 0; }
      return raf(cb);
    };
    const seen = new Map();
    const io = new IntersectionObserver((es) => {
      for (const e of es) seen.set(e.target, e.isIntersecting);
      near = [...seen.values()].some(Boolean);
      if (near && parked) { const cb = parked; parked = null; raf(cb); }
    }, { rootMargin: '200% 0px' });
    document.querySelectorAll('[data-big-scene], .sc.scene').forEach((el) => io.observe(el));
  }

  const Stage = {
    live,
    get reduced() { return mq('(prefers-reduced-motion: reduce)'); },
    get phone() { return mq('(max-width: 767px)'); },
    get touch() { return mq('(pointer: coarse)'); },
    lenis: null,
    scenes: [],
  };

  // The fixed (or stuck) header over the top of the screen: a bar at least half the screen wide whose top is at
  // the screen's top; its bottom edge, at most 200px (seen on test pages: words under the nav at 1440 and 390)
  Stage.navInset = (root) => {
    let h = 0;
    for (const el of document.querySelectorAll('header, nav, .nav, [data-nav]')) {
      if (root && root.contains(el)) continue;
      const cs = getComputedStyle(el);
      if ((cs.position !== 'fixed' && cs.position !== 'sticky') || cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.top <= 1 && r.bottom > 0 && r.width >= innerWidth * 0.5) h = Math.max(h, r.bottom);
    }
    return Math.min(200, Math.ceil(h));
  };

  // Weighted wheel scrolling. lerp 0.1-0.14 feels heavy without lagging behind the hand; touch keeps the
  // phone's own scrolling, and reduced motion keeps the browser's.
  Stage.smooth = ({ lerp = 0.12 } = {}) => {
    if (!live || !window.Lenis || Stage.reduced || Stage.touch || Stage.lenis) return Stage.lenis;
    const lenis = new Lenis({ lerp, smoothWheel: true, anchors: true, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    html.classList.add('is-smooth');
    Stage.lenis = lenis;
    return lenis;
  };

  // One scroll scene.
  //   root   <section class="scene"> holding one <div class="scene-stage">
  //   hold   screens of scroll the stage is held for (1-4); the section is (hold + 1) screens tall
  //   scrub  true = locked to the scrollbar; a number = seconds of catch-up (0.3-0.8 reads as weight)
  //   build(tl, ctx)  add the tweens to tl; the timeline runs 0 → 1 over the hold. ctx: { root, stage, phone, q }
  //                   Return Stage.REST when this screen gets the finished composition instead (a tablet
  //                   the scene does not fit); the scene builds again when the screen crosses the phone
  //                   width or reduced motion changes, and a scene that decides by its own size starts
  //                   again on resize itself.
  //   phone  'same' (default) | 'rest' (the phone gets the finished composition) | { hold, build }
  //   rest(ctx)  optional: anything extra the finished composition needs (most scenes need nothing).
  //              Called whenever the scene shows its finished composition: reduced motion at any width,
  //              a phone set to 'rest', a build that returns Stage.REST, and no GSAP.
  // Sets --p (0-1) and data-beat on root, so CSS and captions can follow the scene too.
  Stage.REST = Object.freeze({ rest: true });
  Stage.scene = (root, opts = {}) => {
    if (!root) return null;
    const { hold = 2, scrub = true, build, phone = 'same', rest, beats = 0 } = opts;
    const stage = root.querySelector(':scope > .scene-stage') || root.firstElementChild;
    const q = (sel) => [...root.querySelectorAll(sel)];
    const toRest = (ctx) => { root.classList.remove('is-live'); root.classList.add('is-rest'); root.style.removeProperty('--hold'); root.style.removeProperty('--sc-hold'); if (rest) rest(ctx); };
    if (!live) { toRest({ root, stage, phone: Stage.phone, q }); return null; }
    const mm = gsap.matchMedia();
    // gsap.matchMedia runs the callback only while one of its conditions matches: `reduce` is there so
    // a wide screen with reduced motion (which matches neither of the others) still gets its rest().
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)', phone: '(max-width: 767px)' }, (c) => {
      const isPhone = c.conditions.phone;
      const ctx = { root, stage, phone: isPhone, q };
      const plan = isPhone ? (phone === 'rest' ? null : phone === 'same' ? { hold, build } : { hold: phone.hold ?? hold, build: phone.build ?? build }) : { hold, build };
      if (!c.conditions.motion || !plan || !plan.build) { toRest(ctx); return () => root.classList.remove('is-rest'); }
      root.classList.remove('is-rest');
      root.classList.add('is-live');
      root.style.setProperty('--hold', plan.hold);
      root.style.setProperty('--sc-hold', plan.hold);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root, start: 'top top', end: 'bottom bottom', scrub, invalidateOnRefresh: true,
          onUpdate: (self) => {
            root.style.setProperty('--p', self.progress.toFixed(4));
            if (beats) root.dataset.beat = String(Math.min(beats - 1, Math.floor(self.progress * beats)));
          },
        },
      });
      if (plan.build(tl, ctx) === Stage.REST) {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
        root.style.removeProperty('--p');
        toRest(ctx);
        return () => root.classList.remove('is-rest');
      }
      // pad the timeline to exactly 1 so positions in build() read as fractions of the hold
      if (tl.duration() < 1) tl.to({}, { duration: 1 - tl.duration() }, tl.duration());
      return () => { root.classList.remove('is-live'); root.style.removeProperty('--hold'); root.style.removeProperty('--sc-hold'); root.style.removeProperty('--p'); };
    });
    Stage.scenes.push(mm);
    return mm;
  };

  // Masked split text. Lines rise out of their own mask; words and characters are for short headings.
  // An element whose role takes a name from its author (heading, link, button, landmark, img…) keeps the whole
  // line in aria-label. A generic or paragraph host cannot (ARIA prohibits it, axe aria-prohibited-attr, #250),
  // so its split words stay readable as ordinary text: no aria-label, and the words are not aria-hidden.
  const NAMABLE_TAG = /^(?:A|AREA|BUTTON|H[1-6]|SECTION|ARTICLE|ASIDE|MAIN|NAV|HEADER|FOOTER|FIGURE|IMG|INPUT|SELECT|TEXTAREA|FORM|TABLE|UL|OL|DL|FIELDSET|LEGEND|SUMMARY|DETAILS|DIALOG|IFRAME|MATH|SVG)$/i;
  const NAMELESS_ROLE = /^(?:paragraph|generic|presentation|none|caption|code|deletion|emphasis|insertion|mark|strong|subscript|superscript|time|term|definition)$/i;
  // ARIA 1.2 role tokens; a role attribute is a fallback list and the first recognised token is the effective role
  const VALID_ROLE = /^(?:alert|alertdialog|application|article|banner|blockquote|button|caption|cell|checkbox|code|columnheader|combobox|complementary|contentinfo|definition|deletion|dialog|directory|document|emphasis|feed|figure|form|generic|grid|gridcell|group|heading|img|insertion|landmark|link|list|listbox|listitem|log|main|mark|marquee|math|menu|menubar|menuitem|menuitemcheckbox|menuitemradio|meter|navigation|none|note|option|paragraph|presentation|progressbar|radio|radiogroup|region|row|rowgroup|rowheader|scrollbar|search|searchbox|separator|slider|spinbutton|status|strong|subscript|suggestion|superscript|switch|tab|table|tablist|tabpanel|term|textbox|time|timer|toolbar|tooltip|tree|treegrid|treeitem|command|composite|input|range|roletype|section|sectionhead|select|structure|widget|window|doc-[a-z-]+)$/;
  const canName = (el) => {
    const role = el.getAttribute && el.getAttribute('role');
    if (role) {
      const effective = String(role).trim().toLowerCase().split(/\s+/).find((t) => VALID_ROLE.test(t));
      if (effective) return !NAMELESS_ROLE.test(effective);
    }
    const tag = el.tagName;
    if (/^(?:A|AREA)$/i.test(tag)) return !!(el.hasAttribute && el.hasAttribute('href'));   // a link without href has no link role
    if (/^(?:HEADER|FOOTER)$/i.test(tag)) {   // scoped inside these, HTML maps them to generic, not banner/contentinfo
      for (let p = el.parentElement; p; p = p.parentElement) if (/^(?:ARTICLE|ASIDE|MAIN|NAV|SECTION)$/i.test(p.tagName)) return false;
      return true;
    }
    return NAMABLE_TAG.test(tag);
  };
  Stage.canName = canName;
  Stage.split = (el, type = 'lines') => {
    if (!el) return [];
    const named = canName(el);
    if (window.SplitText && live) {
      const s = SplitText.create(el, { type: type === 'lines' ? 'lines' : type === 'words' ? 'lines,words' : 'lines,words,chars', mask: 'lines', aria: named ? 'auto' : 'none', autoSplit: false });
      return type === 'lines' ? s.lines : type === 'words' ? s.words : s.chars;
    }
    // fallback: words in inline-block spans; a host that can take a name keeps the full text in aria-label and hides
    // its words from AT, any other host leaves the words themselves readable
    if (!el.dataset.split) {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      if (named) el.setAttribute('aria-label', text);
      const words = text.split(/\s+/).map((w) => { const span = document.createElement('span'); if (named) span.setAttribute('aria-hidden', 'true'); span.style.display = 'inline-block'; span.textContent = w; return span; });
      el.replaceChildren(...words.flatMap((span, i) => (i ? [' ', span] : [span])));
      el.dataset.split = 'words';
    }
    return [...el.children];
  };

  // Fonts and the scenes' pictures decide every height a trigger measures; refresh once they are in.
  Stage.ready = () => {
    const imgs = [...document.querySelectorAll('.sc.scene img')].map((i) => (i.complete ? null : i.decode().catch(() => {}))).filter(Boolean);
    return Promise.all([document.fonts ? document.fonts.ready : null, ...imgs]).then(() => { if (live) ScrollTrigger.refresh(); });
  };

  // A page written for 2.4 may still call Stage.init(): the loader mounts every scene, so it does nothing.
  Stage.init = () => {};

  // Each classic scene file (assets/scenes/<id>/classic.js) registers Scenes['<id>'] = (root, opts) => …
  window.Scenes = window.Scenes || {};
  window.Stage = Stage;
})();
