// Run in the isolated page world. Keep the report independent of the
// visitor's text, link destinations and image URLs. Never gate on taste.
import './help.mjs';

export function checkFinish(kind){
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

  // A large, explicitly decorative picture next to the heading can push
  // a working example out of the opening. Leave product images alone.
  if(kind==='software'&&w>=960){
    const title=document.querySelector('h1'),hero=title?.closest(nest+',header,main');
    const code=hero?.querySelector('pre');
    if(code&&shown(title)&&shown(code)&&(!hero.matches('main')||!code.closest(nest+',header'))&&
        rect(code).top+scrollY>h*.55&&rect(code).top+scrollY<h*1.35&&rect(code).width>w*.25){
      const a=rect(title);
      for(const img of [...hero.querySelectorAll('img[alt=""]')].slice(0,40)){
        const r=rect(img);
        if(shown(img)&&r.top+scrollY<h*.5&&r.width>w*.22&&r.height>h*.22&&r.top<a.bottom&&r.bottom>a.top&&
          (r.right<=a.left+w*.01||r.left>=a.right-w*.01)&&!img.closest('button,a,pre')){
          note('sample-space',a.top,'Try the result in place of the decorative image. Can you see what changes before scrolling?');
          break;
        }
      }
    }
  }

  // A single short heading beside a column of closed questions can
  // leave the entire screen without an answer. Don't flag open examples.
  if(w>=960)for(const title of Array.from(document.querySelectorAll('h2')).slice(0,100)){
    if(!shown(title)||title.closest(skip+',footer,[role=contentinfo]'))continue;
    const s=title.closest(nest);
    if(!s||s.querySelector('h2')!==title||s.querySelector('h1,details[open],[aria-expanded=true],img,video,form,pre,table')||
      [...s.querySelectorAll('p')].some(shown))continue;
    const items=[...s.querySelectorAll('details > summary,button[aria-controls][aria-expanded=false]')].filter(shown);
    if(items.length<4||items.length>16||items.filter(e=>/[?？]/.test(e.innerText)).length<3)continue;
    const a=rect(title),b=rect(items[0]),end=rect(items.at(-1));
    if(a.top+scrollY>h*.55&&Math.abs(a.top-b.top)<h*.13&&b.width>=w*.28&&
      (a.right<=b.left+1||b.right<=a.left+1)&&Math.abs(b.left-end.left)<12&&end.bottom-b.top>h*.2){
      note('closed-answers',a.top,'Closed questions beside a lone title. Try a readable column or show an answer.');
      break;
    }
  }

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
      note('short-notes',run.top,'Three short notes read as one. Group the facts and show the next consequence.');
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
  note('flat-exit',f.top,'A strip of links ends the page. If the last scene is plain, put the action beside the work at reading size.');
  return notes;
}
