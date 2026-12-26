// Treat real columns (or rows) as hinged panels. A span across a seam
// keeps its neighbours in the same plane. It must not split an image,
// an interactive card or a word. Inputs are measured in flat CSS pixels.
const shapes = ['pleat','arc','wave','roll'];
const clamp = (n,low=0,high=1) => Math.min(high,Math.max(low,n));

export function hinges(spans,{shape='arc',angle=58,axis='x',anchor=.5}={}) {
  if(!shapes.includes(shape) || !['x','y'].includes(axis) ||
    !Number.isFinite(angle) || angle<0 || angle>85 ||
    !Number.isFinite(anchor) || anchor<0 || anchor>1)
    throw Error('Use arc, roll, wave or pleat. Axis x or y, angle 0 to 85, anchor 0 to 1.');
  const order=spans.map(([start,size],index)=>{
    if(!Number.isFinite(start)||!Number.isFinite(size)||!Number.isFinite(start+size)||size<=0)
      throw Error('Use a positive size for each visible panel.');
    return {start,end:start+size,index,center:start+size/2};
  }).sort((a,b)=>a.start-b.start);
  const groups=[];
  for(const item of order) {
    const last=groups.at(-1);
    // Allow browser rounding between two edges on adjacent tracks.
    if(last && item.start<last.end-.02) {
      last.end=Math.max(last.end,item.end);
      last.items.push(item);
    } else groups.push({start:item.start,end:item.end,items:[item]});
  }
  const first=groups[0]?.start??0;
  const length=(groups.at(-1)?.end??0)-first;
  let left=first;
  for(const [i,g] of groups.entries()){
    g.left=left;
    const next=groups[i+1];
    const right=next ? (g.end+next.start)/2 : g.end;
    g.unit=((left+right)/2-first)/length;
    g.width=right-left;
    left=right;
  }

  // Positive depth would bring the sheet closer than its flat bounds.
  // Place the front edge at z=0. Keep the others behind the page.
  function frame(amount,focus=.5){
    if(!Number.isFinite(amount)||!Number.isFinite(focus))
      throw Error('Use finite numbers for amount and focus.');
    const a=clamp(amount,-1,1)*angle*Math.PI/180;
    let x=0,z=0,nearest=0;
    for(const [i,g] of groups.entries()) {
      const t=clamp(focus)-g.unit;
      const factor=shape==='pleat' ? (i%2 ? -1 : 1) :
        shape==='wave' ? Math.cos(t*Math.PI*2) :
        shape==='roll' ? clamp(t*3) : clamp(2*t,-1,1);
      const turn=a*factor;
      g.x=x;g.z=z;g.turn=turn;
      g.c=Math.cos(turn);g.s=Math.sin(turn);
      x+=g.width*g.c;
      z+=g.width*g.s;
      nearest=Math.max(nearest,z);
    }
    const edge=first+(length-x)*anchor;
    const result=[];
    for(const g of groups) {
      for(const {index,center} of g.items){
        const along=center-g.left;
        const shift=edge+g.x+along*g.c-center;
        const depth=g.z+along*g.s-nearest;
        const turn=g.turn;
        const light=1+.22*g.s+.16*(g.c-1);
        result[index]={
          shift,depth,turn,light,
          transform:axis==='x'?
            'translate3d('+shift+'px,0,'+depth+'px) rotateY('+(-turn)+'rad)':
            'translate3d(0,'+shift+'px,'+depth+'px) rotateX('+turn+'rad)'
        };
      }
    }
    return result;
  }
  return {count:groups.length,frame};
}

// Keep the direct children flat for measurement and keyboard focus.
// Apply the variables to one child inside each, where the art lives.
export function bend(host,options={}) {
  if(!host?.ownerDocument||!host.children)throw TypeError('Give bend a container.');
  const win=host.ownerDocument.defaultView;
  if(!win?.matchMedia || !win.matchMedia('print').addEventListener){
    return {count:0,seek(){},refresh(){},destroy(){}};
  }
  options={...options};
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const media=['--ts-bend','--ts-light'];
  const original=new Map();
  let grid=hinges([],options);
  let live=true,printing=false,amount=0,focus=.5,nodes=[];
  function restore(el){
    const saved=original.get(el);
    if(!saved)return;
    for(let i=0;i<media.length;i++){
      const [value,priority]=saved[i];
      if(value)el.style.setProperty(media[i],value,priority);
      else el.style.removeProperty(media[i]);
    }
    original.delete(el);
  }
  function show(){
    if(!live)return;
    if(!amount||printing||reduced.matches){
      for(const el of original.keys())restore(el);
      return;
    }
    const data=grid.frame(amount,focus);
    nodes.forEach((el,i)=>{
      const css=el.style;
      if(!original.has(el))original.set(el,media.map(name=>[css.getPropertyValue(name),css.getPropertyPriority(name)]));
      css.setProperty('--ts-bend',data[i].transform);
      css.setProperty('--ts-light',String(data[i].light));
    });
  }
  const observer=win.ResizeObserver?new win.ResizeObserver(refresh):null;
  const changes=win.MutationObserver?new win.MutationObserver(refresh):null;
  const watched=new Set();
  function refresh(){
    if(!live)return;
    const spans=[],visible=[],children=new Set(host.children);
    for(const el of children){
      if(!watched.has(el)){observer?.observe(el);watched.add(el)}
      const r=el.getBoundingClientRect();
      if(!(r.width>0 && r.height>0)||el.hasAttribute('data-bend-skip'))continue;
      spans.push(options.axis==='y'?[r.top,r.height]:[r.left,r.width]);
      visible.push(el);
    }
    for(const el of watched)if(!children.has(el)){
      observer?.unobserve(el);watched.delete(el);
    }
    const next=new Set(visible);
    for(const el of original.keys())if(!next.has(el))restore(el);
    nodes=visible;
    grid=hinges(spans,options);
    show();
  }
  function seek(value,at=.5){
    if(!live)return;
    if(!Number.isFinite(value)||!Number.isFinite(at))throw Error('Use finite numbers for amount and focus.');
    amount=clamp(value,-1,1);focus=clamp(at);
    show();
  }
  function before(){printing=true;show()}
  function after(){printing=false;show()}
  function destroy(){
    if(!live)return;
    live=false;
    observer?.disconnect();changes?.disconnect();watched.clear();
    win.removeEventListener('resize',refresh);
    reduced.removeEventListener('change',show);
    win.removeEventListener('beforeprint',before);
    win.removeEventListener('afterprint',after);
    for(const el of original.keys())restore(el);
    nodes=[];
  }
  refresh();
  observer?.observe(host);
  changes?.observe(host,{childList:true});
  win.addEventListener('resize',refresh);
  reduced.addEventListener('change',show);
  win.addEventListener('beforeprint',before);
  win.addEventListener('afterprint',after);
  return {seek,refresh,destroy,get count(){return grid.count}};
}
