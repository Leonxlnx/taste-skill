// Load with defer. One photograph holds the frames. A real range is usable
// without the optional wheel. Nothing plays until the visitor starts it.
(() => {
  if (customElements.get('taste-strip')) return;
  const pair = s => /^[1-9]\d{0,5} [1-9]\d{0,5}$/.test(s) && s.split(' ').map(Number);

  function measure(host, image) {
    // All coordinates refer to the declared image dimensions, even if a
    // responsive source is smaller. A different crop cannot share this map.
    const width = Number(image.getAttribute('width')) || image.naturalWidth;
    const height = Number(image.getAttribute('height')) || image.naturalHeight;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || Math.abs(image.naturalWidth / image.naturalHeight * height / width - 1) > .01) return;
    const { grid, size, points, count } = host.dataset;
    let w, h, starts;
    if (pair(grid) && !size && !points) {
      const [cols, rows] = pair(grid);
      const n = count == null ? cols*rows : Number(count);
      if (cols>width || rows>height || !Number.isInteger(n) || n < 2 || n > Math.min(120,cols*rows)) return;
      w = width/cols;
      h = height/rows;
      starts = Array.from({length:n}, (_,i) => [i%cols*w, Math.floor(i/cols)*h]);
    } else if (pair(size) && points && points.length < 2400 && !count && !grid) {
      [w,h] = pair(size);
      starts = points.split(',').map(p => p.trim().split(/\s+/).map(Number));
      if (starts.length < 2 || starts.length > 120 || starts.some(p => p.length!==2 ||
        !p.every(Number.isInteger) || p[0]<0 || p[1]<0 || p[0]+w>width || p[1]+h>height)) return;
    } else return;
    return {width,height,w,h,starts};
  }

  function crank(wheel, control, frame, signal) {
    let drag;
    const angle = e => {
      const r = wheel.getBoundingClientRect();
      return Math.atan2(e.clientY-r.top-r.height/2, e.clientX-r.left-r.width/2);
    };
    wheel.addEventListener('pointerdown', e => {
      if (drag || !e.isPrimary || e.button !== 0) return;
      const r = wheel.getBoundingClientRect();
      if (Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2) < r.width*.08) return;
      control.pause();
      wheel.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId, angle:angle(e), pos:frame()};
    }, {signal});
    wheel.addEventListener('pointermove', e => {
      if (e.pointerId !== drag?.id) return;
      const a = angle(e), d = a - drag.angle;
      drag.angle = a;
      drag.pos += Math.atan2(Math.sin(d),Math.cos(d)) * control.total / (2*Math.PI);
      if (!control.loop) drag.pos = Math.max(0, Math.min(control.total-1, drag.pos));
      control.pause();
      control.show(Math.round(drag.pos));
      control.turn(drag.pos);
    }, {signal});
    const release = () => { drag = null; control.turn(frame()); };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) {
      wheel.addEventListener(event, e => { if (drag?.id === e.pointerId) release(); }, {signal});
    }
  }

  class Strip extends HTMLElement {
    #stop;
    #current;
    get frame() { return this.#current?.number; }
    get playing() { return !!this.#current?.playing; }
    pause() { this.#current?.pause(); }
    play() { this.#current?.play(); }
    seek(n) {
      const player = this.#current;
      if (!player || !Number.isInteger(n) || n < 1 || n > player.total) return;
      player.pause();
      player.show(n-1);
    }
    connectedCallback() {
      if (this.#stop || !this.isConnected) return;
      const controller = new AbortController(), {signal} = controller;
      this.#stop = () => controller.abort();
      const image = this.querySelector('[data-gate] > img');
      const panel = this.querySelector('[data-controls]');
      const slider = panel?.querySelector('input[type="range"]');
      const button = panel?.querySelector('button[data-play]');
      if (!image || !slider || !button) return;
      let instance;
      const clear = () => {
        instance?.abort();
        this.#current = undefined;
        panel.hidden = true;
        this.removeAttribute('data-ready');
      };
      const mount = () => {
        const map = image.naturalWidth && measure(this,image);
        if (!map) return clear();
        // Responsive files share the same coordinates. Preserve the active frame.
        if (this.#current) return;
        instance = new AbortController();
        const {signal} = instance;
        const {w,h,width,height,starts} = map, total = starts.length;
        const note = this.querySelector('[data-current]');
        const wheel = this.querySelector('[data-crank]');
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        const loop = this.hasAttribute('data-repeat');
        let id = null, index = -1, visible = true, started, first, reduced;
        const turn = pos => { if (wheel) wheel.style.setProperty('--strip-turn',(360*pos/total)+'deg'); };
        const speed = Number(this.dataset.fps);
        const fps = speed >= 1 && speed <= 30 ? speed : 8;
        const announce = () => this.dispatchEvent(new CustomEvent('stripchange',{
          detail:{frame:index+1,total,playing:id!==null}
        }));
        const show = i => {
          const n = (i%total+total)%total;
          if (index === n) return;
          index = n;
          const [x,y] = starts[n];
          image.style.setProperty('--strip-x',(-100*x/width)+'%');
          image.style.setProperty('--strip-y',(-100*y/height)+'%');
          turn(n);
          slider.value = n+1;
          if (note) note.textContent = n+1;
          announce();
        };
        const pause = () => {
          if (id===null) return;
          cancelAnimationFrame(id);
          id = null;
          turn(index);
          if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed','false');
          this.removeAttribute('data-playing');
          announce();
        };
        const tick = now => {
          if (motion.matches!==reduced || document.hidden) return pause();
          const position = first + Math.max(0,now-started)*fps/1000;
          const n = Math.floor(position);
          if (!loop && n >= total-1) {
            show(total-1);
            pause();
            return;
          }
          id = requestAnimationFrame(tick);
          show(n);
          if (id!==null && !motion.matches) turn(position%total);
        };
        const play = () => {
          if (id!==null || !visible || document.hidden) return;
          first = !loop && index===total-1 ? 0 : index;
          started = performance.now();
          reduced = motion.matches;
          id = requestAnimationFrame(tick);
          if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed','true');
          this.setAttribute('data-playing','');
          if (first===index) announce();
          else show(first);
        };
        const player = this.#current = {play,pause,show,turn,total,loop,
          get number(){return index+1}, get playing(){return id!==null}};
        signal.addEventListener('abort',pause);
        const initial = slider.hasAttribute('value') ? slider.valueAsNumber : 1;
        slider.min = 1;
        slider.max = total;
        slider.step = 1;
        // Home on frame 1 produces no input event. A deliberate seek still pauses.
        slider.addEventListener('pointerdown',pause,{signal});
        slider.addEventListener('keydown', e => {
          if (/^(Home|End|PageUp|PageDown|Arrow(Left|Right|Up|Down))$/.test(e.key)) pause();
        }, {signal});
        slider.addEventListener('input', () => this.seek(slider.valueAsNumber), {signal});
        if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed','false');
        button.addEventListener('click', () => id!==null ? pause() : play(), {signal});
        if (wheel) crank(wheel,player,()=>index,signal);
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver(entries => {
            visible = entries.at(-1).isIntersecting;
            if (!visible) pause();
          });
          io.observe(image.parentElement);
          signal.addEventListener('abort',()=>io.disconnect());
        }
        document.addEventListener('visibilitychange',pause,{signal});
        window.addEventListener('pagehide',pause,{signal});
        window.addEventListener('beforeprint',pause,{signal});
        motion.addEventListener('change', () => { if (motion.matches!==reduced) pause(); },{signal});
        image.parentElement.style.setProperty('--strip-ratio',w+' / '+h);
        image.style.setProperty('--strip-width',(100*width/w)+'%');
        panel.hidden = false;
        this.setAttribute('data-ready','');
        show(Math.max(0,Math.min(total-1,Math.round(initial)-1)));
      };
      signal.addEventListener('abort',clear);
      image.addEventListener('load',mount,{signal});
      image.addEventListener('error',clear,{signal});
      if (image.complete) mount();
    }
    disconnectedCallback() {
      this.#stop?.();
      this.#stop = undefined;
    }
  }
  customElements.define('taste-strip', Strip);
})();
