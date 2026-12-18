// An optional local worker rebuilds the surface from a small alpha mask.
// Only a lookup and a pixel copy remain in the animation loop. The page
// starts with a complete image and keeps it whenever animation is unavailable.
import './help.mjs';

export function expose({w,h,nx,ny,nz,alpha},canvas,{w:size,b},light) {
  const count=w*h, lookup=new Uint32Array(count);
  const g=canvas.getContext('2d',{willReadFrequently:true});
  const image=g.createImageData(w,h);
  const pixels=new Uint32Array(image.data.buffer);
  const colors=new Uint32Array(b.buffer,b.byteOffset,b.byteLength/4);
  const keep=new Uint32Array(new Uint8Array([0,0,0,255]).buffer)[0];
  for(let i=0;i<count;i++) {
    if(!alpha[i])continue;
    // Equal-area projection. The small view offset keeps two identical
    // letters from catching exactly the same reflection.
    const m=1/(1.8*Math.sqrt(2*(nz[i]+1)));
    const x=.5+nx[i]*m-.028*(i%w/w-.5)-.00025*light;
    const y=.5+ny[i]*m-.03*((i/w|0)/h-.5)+.0001*light;
    lookup[i]=(Math.floor(y*size)*size)+Math.floor(x*size);
    image.data[i*4+3]=255*alpha[i];
  }
  return (x=0,y=0)=>{
    const add=Math.round(x*.043*size)+size*Math.round(y*.035*size);
    for(let i=0;i<count;i++) {
      const j=lookup[i];
      if(j)pixels[i]=(pixels[i]&keep)|(colors[j+add]&~keep);
    }
    g.putImageData(image,0,0);
  };
}

export function lamp(surface,expose) {
  let draw, x=0, y=0, tx=0, ty=0, before=0, busy=false, width;
  async function unpack(base64) {
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const picture=await createImageBitmap(new Blob([bytes],{type:'image/webp'}));
    const {width:w,height:h}=picture;
    const g=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});
    g.drawImage(picture,0,0);
    picture.close();
    return {w,h,b:g.getImageData(0,0,w,h).data};
  }
  function frame(t) {
    const step=1-Math.exp(-Math.min(50,Math.max(1,t-before))/62);
    before=t;
    x+=(tx-x)*step;
    y+=(ty-y)*step;
    busy=Math.max(Math.abs(x-tx),Math.abs(y-ty))>.006;
    if(!busy) { x=tx; y=ty; }
    draw(x,y);
    if(busy)requestAnimationFrame(frame);
  }
  self.onmessage=async({data})=>{
    if(typeof data==='number') { width=data; draw?.(x,y); return; }
    if(!data.canvas) {
      [tx,ty]=data;
      if(draw&&!busy) {
        busy=true;
        before=performance.now()-12;
        requestAnimationFrame(frame);
      }
      return;
    }
    try {
      if(typeof requestAnimationFrame!=='function')throw Error();
      const {mask,atlas,canvas,depth,px,light}=data;
      width=data.width;
      const [{w,h,b},chart]=await Promise.all([unpack(mask),unpack(atlas)]);
      const alpha=new Float32Array(w*h);
      for(let i=0;i<alpha.length;i++)alpha[i]=b[4*i+3]/255;
      // Downsample in the worker. A full-size canvas scaled only with CSS
      // loses fine highlights on smaller displays.
      const sheet=new OffscreenCanvas(w,h);
      const project=expose(surface().relief({w,h,alpha,depth,px}),sheet,chart,light);
      const g=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
      draw=(x,y)=>{
        project(x,y);
        if(canvas.width!==width) {
          canvas.width=width;
          canvas.height=Math.max(1,Math.round(h*width/w));
        }
        g.imageSmoothingQuality='high';
        g.globalCompositeOperation='copy';
        g.drawImage(sheet,0,0,canvas.width,canvas.height);
      };
      draw();
      postMessage('ready');
    } catch { postMessage('rest'); }
  };
}

export function mount(mark,script,payload) {
  if(!mark || typeof Worker==='undefined' || !HTMLCanvasElement.prototype.transferControlToOffscreen ||
    !window.IntersectionObserver || !window.ResizeObserver || navigator.connection?.saveData)return;
  const image=mark.querySelector('img');
  const width=()=>Math.min(payload.w,Math.max(1,Math.round(image.getBoundingClientRect().width*devicePixelRatio)));
  const media=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  let worker,canvas,inside=false;
  function steer(e) {
    const rect=mark.getBoundingClientRect();
    const relative=(v,size)=>Math.max(-1,Math.min(1,2*v/Math.max(1,size)-1));
    worker?.postMessage([relative(e.clientX-rect.left,rect.width),relative(e.clientY-rect.top,rect.height)]);
  }
  function leave() { worker?.postMessage([0,0]); }
  const sync=()=>worker?.postMessage(width());
  const resize=new ResizeObserver(sync);
  function stop() {
    resize.disconnect();
    worker?.terminate();
    worker=null;
    canvas?.remove();
    canvas=null;
    for(const ev of ['pointermove','pointerdown'])mark.removeEventListener(ev,steer);
    for(const ev of ['pointerleave','pointercancel','lostpointercapture'])mark.removeEventListener(ev,leave);
  }
  function change() {
    if(!mark.isConnected) { dispose(); return; }
    if(media.matches||document.hidden||!inside) { stop(); return; }
    if(worker)return;
    const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
    try {
      canvas=document.createElement('canvas');
      canvas.width=payload.w;
      canvas.height=payload.h;
      canvas.setAttribute('aria-hidden','true');
      canvas.hidden=true;
      mark.insertBefore(canvas,image);
      const back=canvas.transferControlToOffscreen();
      const thread=new Worker(url);
      worker=thread;
      thread.onmessage=({data})=>{
        if(thread!==worker)return;
        if(data!=='ready') { dispose(); return; }
        resize.observe(image);
        sync();
        canvas.hidden=false;
        for(const ev of ['pointermove','pointerdown'])mark.addEventListener(ev,steer,{passive:true});
        for(const ev of ['pointerleave','pointercancel','lostpointercapture'])mark.addEventListener(ev,leave);
      };
      thread.onerror=()=>{ if(thread===worker)dispose(); };
      thread.postMessage({...payload,width:width(),canvas:back},[back]);
    } catch { dispose(); }
    finally { URL.revokeObjectURL(url); }
  }
  function dispose() {
    stop();
    watch.disconnect();
    media.removeEventListener('change',change);
    document.removeEventListener('visibilitychange',change);
  }
  const watch=new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;change();});
  watch.observe(mark);
  media.addEventListener('change',change);
  document.addEventListener('visibilitychange',change);
  return dispose;
}

// The worker contains only the three fixed functions below. Its input
// travels separately as image data and numbers.
export function lightScript(id,assets,surface,expose,worker,main) {
  // The HTML editor normalizes CRLF. Normalize before encoding the worker too.
  const source=fn=>String(fn).replaceAll('\r\n','\n');
  const code='('+source(worker)+')('+source(surface)+','+source(expose)+');';
  return 'void ('+source(main)+')(document.querySelector(\'[data-cast="'+id+'"]\'),'+
    JSON.stringify(code)+','+JSON.stringify(assets)+');\n';
}
