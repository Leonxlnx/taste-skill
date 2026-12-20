// Optional companions to a route in transition.html. The author supplies the
// subject around 0,0 looking right and a transform for the unanimated view.
import './help.mjs';

export function ride(scene) {
  const svg=scene.querySelector('.ts-trail');
  const route=svg?.querySelector(':scope > path');
  if(!route||!svg.querySelector(':scope > g[data-ride]'))return;
  let length;
  try { length=route.getTotalLength() } catch { return }
  if(!(length>0))return;
  const cars=[...svg.querySelectorAll(':scope > g[data-ride]')].map(el=>({
    el,gap:Number(el.dataset.ride),rest:el.getAttribute('transform')
  })).filter(c=>c.gap>=0&&c.gap<length);
  if(!cars.length)return;
  // Reserve the tail at the start. All distances are in the path's own units.
  const tail=Math.max(...cars.map(c=>c.gap));
  // Many browsers walk every curve for every getPointAtLength call. Sample
  // position and tangent together on empty, invisible motion paths where
  // available. Keep all geometry reads ahead of the visible writes.
  const path=getComputedStyle(route).d;
  const probes=path?.startsWith('path(')&&CSS.supports('offset-path',path)?cars.map(()=>{
    const g=document.createElementNS(svg.namespaceURI,'g');
    g.style.cssText='offset-anchor:0 0;offset-position:0 0;transform-origin:0 0';
    g.style.offsetPath=path;
    svg.append(g);
    return g;
  }):null;
  let base,track,projection,scale,last;
  function onTrack(n){
    return route.getPointAtLength(Math.min(length,Math.max(0,n))).matrixTransform(track);
  }
  function paint(d) {
    if(!base||d===undefined)return;
    probes?.forEach((g,i)=>g.style.offsetDistance=((d-cars[i].gap)/length*100)+'%');
    const transforms=cars.map(({gap},i)=>{
      const s=d-gap;
      const point=probes?.[i].getCTM();
      let transform;
      if(point){
        const m=projection.multiply(point);
        transform=base.translate(m.e,m.f).rotateFromVector(m.a,m.b);
      }else{
        const p=onTrack(s),a=onTrack(s-1),b=onTrack(s+1);
        transform=base.translate(p.x,p.y).rotateFromVector(b.x-a.x,b.y-a.y);
      }
      return transform.scale(scale).toString();
    });
    cars.forEach(({el},i)=>el.setAttribute('transform',transforms[i]));
  }
  function measure(){
    const m=svg.getCTM();
    track=route.getCTM();
    // Undo non-uniform stretching of the viewBox for the subject only.
    scale=m&&Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d));
    base=track&&scale>0&&m.a*m.d!==m.b*m.c?DOMMatrix.fromMatrix(m).inverse():null;
    if(base)projection=DOMMatrix.fromMatrix(track).multiply(base);
    paint(last);
  }
  measure();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
  observer?.observe(svg);
  function update(t){
    last=tail+(length-tail)*t;
    paint(last);
    return last/length;
  }
  update.dispose=()=>{
    observer?.disconnect();
    probes?.forEach(g=>g.remove());
    for(const {el,rest} of cars)
      if(rest===null)el.removeAttribute('transform');
      else el.setAttribute('transform',rest);
  };
  return update;
}
