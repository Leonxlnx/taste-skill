// Load with defer. All spans share one clock. Playback takes 4.8 s end to end.
(() => {
  if (customElements.get('taste-intervals')) return;
  const segments = [119,36,93,109,46,107,123,37,127,111];
  class Intervals extends HTMLElement {
    #dispose;
    connectedCallback() {
      if (!this.isConnected || this.#dispose) return;
      const find = name => this.querySelector('.tsi-'+name);
      const slider = this.querySelector('input[type="range"]');
      const play = find('play'), first = find('rewind'), clock = find('digit');
      const digits = find('digits')?.children;
      const rows = [...this.querySelectorAll('.tsi-rows li')].map(li=>({
        a:+li.dataset.start, b:+li.dataset.end, name:li.firstElementChild.textContent
      }));
      if (!slider || !play || !first || !clock || !rows.length) return;
      const max = +slider.max, words = play.dataset.words.split('|');
      const boundaries = [...new Set([0,max,...rows.flatMap(r=>[r.a,r.b])])].sort((a,b)=>a-b);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const control = new AbortController();
      const on = (el,type,fn) => el.addEventListener(type,fn,{signal:control.signal});
      let time, position, raf = 0, running = false, start, offset;
      const draw = value => {
        position = Math.min(max,Math.max(0,value));
        this.style.setProperty('--tsi-cut',position*100/max+'%');
        const next = Math.floor(position);
        if (time === next) return;
        time = next;
        const s = String(time);
        clock.textContent = s;
        if (digits) for (let i=0;i<digits.length;i++) {
          const code = segments[s[i+s.length-digits.length]] || 0;
          const d = digits[i];
          if (+d.dataset.bits===code) continue;
          d.dataset.bits = code;
          for (let j=0;j<7;j++) d.children[j].classList.toggle('tsi-on',!!(code & (1<<j)));
        }
        slider.value = s;
        const labels = rows.filter(r=>time>=r.a && time<r.b).map(r=>r.name);
        slider.setAttribute('aria-valuetext',[s+' '+this.dataset.unit,...labels].join(', '));
      };
      const mode = () => {
        this.toggleAttribute('data-playing',running);
        const n = reduced.matches ? (time===max?4:3) : running?1:time===max?0:2;
        play.querySelector('span').textContent = words[n];
      };
      const pause = () => {
        cancelAnimationFrame(raf);
        running = false;
        mode();
      };
      const tick = stamp => {
        if (!running || document.hidden) { pause(); return; }
        start ??= stamp;
        draw(offset+max*(stamp-start)/4800);
        if (time===max) pause();
        else raf = requestAnimationFrame(tick);
      };
      const jump = value => { draw(value); pause(); };
      on(play,'click',()=>{
        if (running) pause();
        else if (reduced.matches) jump(boundaries.find(n=>n>time) ?? 0);
        else {
          if (time===max) draw(0);
          running = true;
          mode();
          start = null;
          offset = position;
          raf = requestAnimationFrame(tick);
        }
      });
      on(first,'click',()=>jump(0));
      // A native range can jump on touchstart before the browser decides to pan.
      let touch;
      const accept = e => {
        if (touch?.id!==e.pointerId) return;
        const t = touch.value;
        touch = null;
        if (t!=null) jump(t);
      };
      on(slider,'pointerdown',e=>{
        if (!e.isPrimary) return;
        if (e.pointerType==='touch') touch = {id:e.pointerId,x:e.clientX,y:e.clientY};
        else pause();
      });
      on(slider,'pointermove',e=>{
        if (touch && Math.abs(e.clientX-touch.x)>Math.max(7,Math.abs(e.clientY-touch.y))) accept(e);
      });
      on(slider,'pointerup',accept);
      on(slider,'pointercancel',e=>{
        if (touch?.id!==e.pointerId) return;
        touch = null;
        slider.value = time;
      });
      on(slider,'input',()=>{
        if (touch) touch.value = slider.valueAsNumber;
        else jump(slider.valueAsNumber);
      });
      on(slider,'focus',pause);
      on(document,'visibilitychange',()=>{ if (document.hidden) pause(); });
      on(reduced,'change',pause);
      const observer = new IntersectionObserver(entries=>{
        if (!entries.at(-1).isIntersecting && running) pause();
      });
      observer.observe(this);
      this.#dispose = () => {
        control.abort();
        observer.disconnect();
        jump(max);
        play.disabled = first.disabled = slider.disabled = true;
        this.removeAttribute('data-ready');
        this.#dispose = null;
      };
      jump(max);
      this.setAttribute('data-ready','');
      play.disabled = first.disabled = slider.disabled = false;
    }
    disconnectedCallback() { this.#dispose?.(); }
  }
  customElements.define('taste-intervals',Intervals);
})();
