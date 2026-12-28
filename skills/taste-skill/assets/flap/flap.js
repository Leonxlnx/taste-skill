// Load with defer. Update the text in <taste-flap>16:20</taste-flap>.
// Set display:inline-block, position:relative and an opaque background on it.
// Reserve width for the widest time. Keep units and padding outside.
(() => {
  if (customElements.get('taste-flap')) return;
  const enabled = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const span = (parent, css) => {
    const node = document.createElement('span');
    node.style.cssText = css;
    parent.append(node);
    return node;
  };
  class TasteFlap extends HTMLElement {
    #root;
    #dispose;
    connectedCallback() {
      if (!this.isConnected || this.#dispose || (!this.#root && this.shadowRoot)) return;
      if (!this.#root) {
        this.#root = this.attachShadow({mode:'open'});
        this.#root.append(document.createElement('slot'));
      }
      const root = this.#root;
      const read = () => this.childNodes.length === 1 && this.firstChild.nodeType === 3 ? this.textContent : '';
      let value = read(), job;
      const stop = () => {
        if (!job) return;
        const {cover, players} = job;
        job = null;
        cover.remove();
        for (const a of players) a.cancel();
      };
      const update = () => {
        const before = value;
        value = read();
        if (value === before) return;
        stop();
        if (!enabled.matches || !this.animate || this.isContentEditable ||
            value.length !== before.length || value.length > 8 ||
            !/^\d+(?:[.:, ]\d+)*$/.test(value) || value.replace(/\d/g,'0') !== before.replace(/\d/g,'0')) return;
        const style = getComputedStyle(this);
        if (!/^rgb\(/.test(style.backgroundColor) || style.position !== 'relative' ||
            !['inline-block','block'].includes(style.display) || style.direction !== 'ltr' ||
            style.writingMode !== 'horizontal-tb' || style.padding !== '0px' || style.textIndent !== '0px') return;
        const rect = this.getBoundingClientRect();
        if (!rect.width || rect.top >= innerHeight || rect.bottom <= 0 || rect.right <= 0 || rect.left >= innerWidth ||
            rect.height > 1.65 * parseFloat(style.fontSize)) return;
        const cover = span(root,'display:block;position:absolute;inset:0;pointer-events:none;overflow:clip;user-select:none;isolation:isolate');
        cover.setAttribute('aria-hidden','true');
        const panel = (parent, text, part) => {
          const s = span(parent,'display:block;position:absolute;inset:0;white-space:pre;line-height:inherit;backface-visibility:hidden');
          s.textContent = text;
          s.style.backgroundColor = style.backgroundColor;
          s.style.clipPath = 'inset('+part+')';
          return s;
        };
        // Measure with the same type as the real value. Keep common columns still.
        const old = panel(cover,before,'0'), fresh = panel(cover,value,'0');
        const width = cover.getBoundingClientRect().width;
        if (!width || old.scrollWidth > cover.clientWidth + 1 || fresh.scrollWidth > cover.clientWidth + 1) {
          cover.remove();
          return;
        }
        const range = document.createRange();
        const bounds = (el,i) => {
          range.setStart(el.firstChild,i);
          range.setEnd(el.firstChild,i+1);
          const glyph = range.getBoundingClientRect(), box = el.getBoundingClientRect();
          return [glyph.left - box.left, glyph.right - box.left];
        };
        const steps = [];
        for (let i = 0; i < value.length; i++) {
          const [a,b] = bounds(old,i), [c,d] = bounds(fresh,i);
          if (Math.max(Math.abs(a-c), Math.abs(b-d)) > .45 || Math.min(a,c)<-.5 || Math.max(b,d)>width+.5) {
            steps.splice(0,steps.length,[0,100]);
            break;
          }
          if (value[i] !== before[i]) steps.push([100*a/width,100*b/width]);
        }
        old.remove();
        fresh.remove();
        if (!steps.length) { cover.remove(); return; }
        const players = [];
        job = {cover,players};
        // Change all affected columns together. Stagger could momentarily show a different time.
        for (const [start,end] of steps) {
          const mask = span(cover,'display:block;position:absolute;inset:0;perspective:3em');
          mask.style.clipPath = 'inset(0 '+Math.max(0,100-end)+'% 0 '+Math.max(0,start)+'%)';
          mask.style.perspectiveOrigin = ((start+end)/2)+'% 50%';
          const up = '0 0 50%', down = '50% 0 0';
          panel(mask,before,down);
          panel(mask,value,up);
          const a = panel(mask,before,up), b = panel(mask,value,down);
          players.push(a.animate([{transform:'rotateX(0)',filter:'brightness(1)'},{transform:'rotateX(-92deg)',filter:'brightness(.52)'}],
            {duration:154,easing:'cubic-bezier(.49,.02,.72,.44)',fill:'both'}));
          players.push(b.animate([{transform:'rotateX(89deg)',filter:'brightness(.61)'},{transform:'rotateX(-5deg)',filter:'brightness(1)',offset:.75},{transform:'rotateX(0)',filter:'brightness(1)'}],
            {duration:175,delay:148,easing:'cubic-bezier(.22,.62,.33,.98)',fill:'both'}));
        }
        const done = () => { if (job?.cover === cover) stop(); };
        players.at(-1)?.addEventListener('finish',done,{once:true});
        players.at(-1)?.addEventListener('cancel',done,{once:true});
      };
      const observer = new MutationObserver(update);
      observer.observe(this,{childList:true,characterData:true,subtree:true});
      enabled.addEventListener('change',stop);
      this.#dispose = () => {
        observer.disconnect();
        enabled.removeEventListener('change',stop);
        stop();
        this.#dispose = null;
      };
    }
    disconnectedCallback() { this.#dispose?.(); }
  }
  customElements.define('taste-flap',TasteFlap);
})();
