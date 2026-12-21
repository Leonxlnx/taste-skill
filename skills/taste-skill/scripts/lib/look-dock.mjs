// After the last assertion and size check in the isolated task tab, bring
// the active button back into view once. Never replay a tap or read its text.
import './help.mjs';

function checkDock(center){
  const w=innerWidth,h=innerHeight;
  const control='button:not([disabled]),a[href],input:not([type=hidden],[disabled]),select:not([disabled]),textarea:not([disabled]),summary,[role=button]';
  if(document.querySelector('dialog[open],[aria-modal=true]:not([hidden]),:fullscreen'))return;
  const focus=document.activeElement;
  if(center&&focus?.matches(control)&&!focus.closest('dialog,[inert],[hidden]')){
    const r=focus.getBoundingClientRect();
    if(r.bottom<1||r.top>=h)focus.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  }
  const seen=new Set();
  for(const k of [.9,.68,.1,.32])for(const x of [.46,.73,.23]){
    for(let n=document.elementFromPoint(w*x,h*k);n&&n!==document.body;n=n.parentElement){
      if(seen.has(n))break;
      seen.add(n);
      const css=getComputedStyle(n);
      if(!['sticky','fixed'].includes(css.position))continue;
      const r=n.getBoundingClientRect();
      const depth=Math.round(Math.min(h,r.bottom)-Math.max(0,r.top));
      if(Math.min(r.right,w)-Math.max(0,r.left)<.74*w||
         n.closest('dialog,nav,[role=navigation],[role=menu],[role=dialog],[popover]')||
         !n.querySelector(control)||css.visibility==='hidden'||+css.opacity<.65)continue;
      const edge=Math.abs(r.bottom+parseFloat(css.bottom)-h)<4?'bottom':
        Math.abs(r.top-parseFloat(css.top))<4?'top':'';
      if(!edge)continue;
      // Only report a real covered action. Avoid large menus and nested overlays.
      const buttons=depth<.39*h?[focus]:[focus,...Array.from(document.querySelectorAll(control)).slice(0,320)];
      for(const b of buttons){
        if(!b?.matches?.(control)||n.contains(b)||b.contains(n)||
          b.closest('dialog,[inert],[hidden],[aria-disabled=true],[aria-hidden=true]'))continue;
        const q=b.getBoundingClientRect();
        if(q.width<12||q.height<12||q.height>h*.86||q.right<4||q.left>=w-4)continue;
        const a=Math.max(0,q.left),u=Math.max(0,q.top),v=Math.min(q.bottom,h);
        if(v-u<12)continue;
        const cx=(a+Math.min(w,q.right))/2,cy=(u+v)/2;
        if(!n.contains(document.elementFromPoint(cx,cy)))continue;
        const through=document.elementsFromPoint(cx,cy).find(e=>!n.contains(e));
        if(!through||!b.contains(through))continue;
        return {edge,depth,screen:h,focus:b===focus};
      }
    }
  }
}

// Save only pixels from this check. A missing clip means the visible screen.
export async function capture(call,photos,index,step,standard,clip){
  const name=(index?'task-'+index+'-':'')+step+'-'+standard;
  const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:90,captureBeyondViewport:!!clip,clip});
  photos[name]=Buffer.from(data,'base64');
  return name+'.jpg';
}

export async function reviewDock(run,view,sample,photos,index,call){
  const hit=await run(checkDock,sample.standard===32);
  if(!hit)return;
  sample.dock={...hit,image:await capture(call,photos,index,'dock',sample.standard)};
  const {edge,depth,screen,focus}=hit;
  const target=focus?'the focused control':'a control';
  view.findings.push({level:'review',code:'covered-action',where:'step '+view.task.completed,
    what:'With '+sample.standard+'px default type, the '+edge+' bar takes '+depth+' of '+screen+'px and blocks the center of '+target+'. Let it scroll with the page when space runs out. Open '+sample.dock.image+'.'});
}
