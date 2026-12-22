// Run in the isolated page world. Keep the report independent of the
// visitor's text, link destinations and image URLs. Never gate on taste.
import './help.mjs';

export function checkFinish(){
  const notes=[],w=innerWidth,h=innerHeight;
  const rect=e=>e.getBoundingClientRect();
  const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    rect(e).width&&rect(e).height&&rect(e).left<w&&rect(e).right>0;
  const note=(code,y,what)=>notes.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const skip='nav,dialog,aside,form,figure,li,details,[hidden],[role=navigation],[role=dialog]';
  const picture='img,video,svg,canvas,[role=img]';
  const nest='section,[role=region]';
  const control='input,select,button,a[href],audio,pre,dl,table,ul,ol,output,[aria-live]';
  const painted=e=>[null,'::before','::after'].some(p=>{
    const css=getComputedStyle(e,p);
    return css.backgroundImage!=='none'&&Number(css.opacity)>.14&&(!p||css.content!=='none');
  });

  // Three subdivisions of one short paragraph can easily pass a count
  // of sections. Keep comparisons and editorial side notes together.
  const groups=new Map();
  for(const s of Array.from(document.querySelectorAll(nest)).slice(0,120)){
    if(s.closest(skip+',footer,[role=contentinfo],[aria-hidden=true]')||
      s.querySelector(nest+','+picture+','+control+',h1')||!s.querySelector('h2,h3,[role=heading]')||!shown(s))continue;
    const r=rect(s);
    if(r.top+scrollY<h*.55||r.width<w*.25||r.height>180||painted(s)||s.innerText.trim().length>175)continue;
    const parent=s.parentElement,items=groups.get(parent)||[];
    items.push(r);
    groups.set(parent,items);
  }
  for(const group of groups.values()){
    const sorted=group.sort((a,b)=>a.top-b.top);
    const run=sorted.find((a,i)=>{
      const b=sorted[i+1],c=sorted[i+2];
      return c&&c.bottom-a.top<h*.8&&a.bottom<=b.top+1&&b.bottom<=c.top+1&&
        Math.max(Math.abs(a.left-b.left),Math.abs(a.left-c.left))<20;
    });
    if(run){
      note('short-notes',run.top,'Three small notes read as one stop. Count them together. Keep the useful facts with the decision. For more depth show the next real consequence.');
      break;
    }
  }

  // A compact utility footer is often right after a strong closing image.
  // Inspect the rest of that last screen before asking for a second look.
  const foot=Array.from(document.querySelectorAll('footer,[role=contentinfo]')).slice(-30).reverse()
    .find(e=>!e.closest(skip+',section,article,[aria-hidden=true]')&&shown(e));
  if(!foot)return notes;
  const f=rect(foot);
  if(f.width<w*.68||f.height>h*.43||f.top+scrollY<h*2||document.documentElement.scrollHeight-f.bottom-scrollY>100||
    !['static','relative'].includes(getComputedStyle(foot).position))return notes;
  const nodes=[foot,...foot.querySelectorAll('*')];
  if(nodes.length>240)return notes;
  const visible=nodes.filter(shown);
  if(visible.filter(e=>e.matches('a[href],button')).length<3||
    visible.some(e=>e.matches('form,output,video,canvas,[aria-live]')||
      (parseFloat(getComputedStyle(e).fontSize)>=40&&e.innerText?.trim())||
      (rect(e).width>=w*.21&&rect(e).height>=100&&painted(e))))return notes;
  const art=Array.from(document.querySelectorAll(picture)).slice(-120).filter(e=>{
    const a=rect(e);
    return a.bottom>f.top-h*.26&&a.top<f.bottom&&a.width>w*.08&&a.height>h*.12&&shown(e);
  });
  if(art.some(e=>rect(e).width>w*.25||foot.contains(e)&&rect(e).width>w*.15)||
    art.reduce((sum,e)=>sum+rect(e).width,0)>w*.265)return notes;
  note('flat-exit',f.top,'This looks like a strip of links. Check the last screen. If the preceding scene is plain, put the action beside the work at reading size. A small logo or graph will not carry it.');
  return notes;
}
