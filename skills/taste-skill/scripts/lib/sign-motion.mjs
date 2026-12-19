// An optional local change of width. Work in each line's drawing units.
// The same horizontal map moves outlines, dots and the ends of shared posts.
// Anchors stay put at both ends. The original paths always come back.
import './help.mjs';

export function signMotion(root) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const controller=new AbortController();
  const on=(node,event,handler)=>node.addEventListener(event,handler,{signal:controller.signal});
  let svg,rows,frame=0,last=0,target=0,cursor=0,pressure=0,inside=false;
  function line(group){
    const paths=[];
    for(const node of group.querySelectorAll('path')){
      const raw=node.getAttribute('d');
      let offset=0;
      for(let up=node;up!==group;up=up.parentNode){
        const list=up.transform.baseVal;
        if(list.numberOfItems)offset+=list.getItem(0).matrix.e;
      }
      const parts=[],points=[];
      let i=0,x=false;
      for(const token of raw.matchAll(/[MLCQHVZ]|-?[\d.]+/g)){
        const key=token[0];
        if(Number.isNaN(Number(key))){x=key!=='V';continue}
        if(x){
          parts.push(raw.slice(i,token.index));
          points.push(Number(key)+offset);
          i=token.index+key.length;
        }
        x=!x;
      }
      parts.push(raw.slice(i));
      paths.push({node,raw,parts,points,offset});
    }
    const {x,width}=group.getBBox();
    const weight=Number(group.parentElement.getAttribute('stroke-width'));
    return {paths,x,width,gain:weight>12 ? .32 : .51};
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=pressure=last=0;
    inside=false;
    for(const row of rows||[])for(const {node,raw}of row.paths)node.setAttribute('d',raw);
    rows=svg=null;
  }
  function animate(now){
    frame=0;
    if(!svg.isConnected||!svg.clientWidth||document.hidden||reduced.matches)return stop();
    const dt=Math.max(0,Math.min(.08,(now-last)/1000));
    last=now;
    pressure+=(Number(inside)-pressure)*(1-Math.exp(-dt*15));
    cursor+=(target-cursor)*(1-Math.exp(-dt*23));
    if(!inside&&pressure<.002)return stop();
    for(const {paths,x,width,gain}of rows){
      if(width<100)continue;
      const radius=Math.min(92,width*.22),center=x+width*cursor;
      const bend=u=>Math.tanh((u-center)/radius);
      const left=bend(x),slope=(bend(x+width)-left)/width;
      const project=u=>u+gain*pressure*radius*(bend(u)-left-slope*(u-x));
      for(const {node,parts,points,offset}of paths){
        let d=parts[0];
        for(let i=0;i<points.length;i++)d+=Math.round((project(points[i])-offset)*100)/100+parts[i+1];
        node.setAttribute('d',d);
      }
    }
    if(!inside||pressure<.999||Math.abs(cursor-target)>.0005)frame=requestAnimationFrame(animate);
  }
  function wake(){
    if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}
  }
  for(const node of root.querySelectorAll('svg')){
    function move(e){
      if(e.pointerType==='touch'||reduced.matches||e.buttons)return;
      const matrix=node.getScreenCTM();
      if(!matrix?.a||!node.clientWidth)return;
      if(svg!==node){stop();svg=node;rows=[...svg.firstElementChild.children].map(line)}
      target=Math.min(1,Math.max(0,(e.clientX-matrix.e)/(matrix.a*node.viewBox.baseVal.width)));
      if(!pressure)cursor=target;
      inside=true;wake();
    }
    on(node,'pointermove',move);
    on(node,'pointerenter',move);
    on(node,'pointerleave',()=>{if(svg===node){inside=false;wake()}});
    on(node,'pointercancel',stop);
  }
  on(window,'blur',stop);
  on(window,'resize',stop);
  on(reduced,'change',stop);
  on(document,'visibilitychange',stop);
  return ()=>{stop();controller.abort()};
}
