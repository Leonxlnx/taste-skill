// Browser review of finished public pages. Return just geometry and fixed
// messages. Whitespace can be intentional, so these are never failures.
import './help.mjs';

export function checkBalance(){
  const notes=[],split=[];
  const box=e=>e.getBoundingClientRect();
  const shown=e=>e.checkVisibility({visibilityProperty:true})&&box(e).width>0&&box(e).height>0;
  const note=(code,y,what)=>notes.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const skip='nav,footer,aside,dialog,[hidden],[aria-hidden=true],[role=navigation],[role=contentinfo],[role=dialog]';
  const scope='section,article,[role=region]';
  const list='form,table,dl,ol,ul,input,select,[role=grid],[role=list],[role=slider]';
  for(const area of Array.from(document.querySelectorAll(scope)).slice(0,100)){
    if(area.closest(skip+',[data-taste-chapter]')||area.querySelector('h1')||!shown(area))continue;
    const frame=box(area),w=frame.width;
    if(w<innerWidth*.7||frame.bottom<innerHeight*.65)continue;
    const h=area.querySelector('h2,[role=heading][aria-level="2"]');
    if(!h||!shown(h)||h.closest(scope)!==area)continue;
    const title=box(h);
    const p=area.querySelector('p');
    if(p&&shown(p)&&!p.closest('form,figure,li,blockquote,table')){
      const r=box(p);
      if(r.width>w*.18&&r.width<w*.55&&Math.min(title.bottom,r.bottom)>Math.max(title.top,r.top)&&
        Math.max(r.left-title.right,title.left-r.right)>=0&&Math.abs(title.left-r.left)>.38*w)split.push(frame.top);
    }
    if(notes.length||getComputedStyle(area).backgroundImage!=='none'||area.children.length>24)continue;
    const children=Array.from(area.children).filter(shown);
    if(children.some(e=>getComputedStyle(e).position==='sticky'))continue;
    for(const panel of children){
      const r=box(panel);
      if(panel.contains(h)||r.height<Math.max(260,innerHeight*.34)||r.width<w*.32||r.width>w*.7||
        !(panel.matches(list)||panel.querySelector(list)))continue;
      // Look for a substantial, unsupported edge below a short introduction.
      const right=r.left-frame.left>w*.28&&r.left-title.left>w*.24;
      const left=frame.right-r.right>w*.28&&title.right-r.right>w*.24;
      if(!left&&!right)continue;
      const filled=children.some(e=>{
        if(e===panel)return false;
        const b=box(e);
        const overlap=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
        return overlap>r.height*.23&&(right?r.left-b.left:b.right-r.right)>.12*w;
      });
      if(!filled){
        note('offset-list',frame.top,'Empty column beside controls? Align the list with its heading. Let options span the width.');
        break;
      }
    }
  }
  if(split.length>=2)note('split-intros',split[0],split.length+' split introductions. Keep the heading and paragraph together.');
  // Read consecutive rows, including alternating ones. A full-size work or
  // a change of topic breaks the sequence. A detail thumbnail usually doesn't.
  const w=innerWidth,h=innerHeight,rows=[];
  if(w<1024)return notes;
  const levels='h1,h2,[role=heading][aria-level="2"]';
  const art=Array.from(document.querySelectorAll('img,video,canvas,svg,iframe,[role=img]')).slice(0,240)
    .filter(shown).map(e=>[e,box(e)]).filter(([,r])=>r.width>=w*.22&&r.height>=h*.18&&r.left>=-w*.05&&r.right<=w*1.05);
  for(const title of Array.from(document.querySelectorAll(levels)).slice(0,100)){
    if(!shown(title)||title.closest(skip))continue;
    const area=title.closest(scope),a=box(title);
    let b;
    if(area&&area.querySelector(levels)===title&&box(area).width>=w*.72&&a.width<=w*.62&&a.height>=19&&
       !title.closest('form,ul,ol,[role=list],[role=tabpanel],[role=form]')){
      const media=art.filter(([e])=>area.contains(e)).map(([,r])=>r);
      b=media.find(r=>r.width<=w*.68&&r.height<h*1.6&&r.top<=a.bottom+8&&r.bottom>a.top+a.height/2&&
        (a.right<=r.left+w*.015||a.left>=r.right-w*.015));
      if(b&&media.some(r=>r.width>w*.68||(r.right<b.left||r.left>b.right)&&r.top<b.bottom&&r.bottom>b.top))b=null;
    }
    if(!b){rows.length=0;continue;}
    const last=rows.at(-1);
    if(last&&b.top<last.top+150)continue;
    if(last&&art.some(([,r])=>r.width>w*.7&&r.top>=last.bottom-8&&r.bottom<=b.top+8))rows.length=0;
    rows.push({line:a.width,top:b.top,bottom:b.bottom,w:b.width,size:b.height});
    if(rows.length<3)continue;
    const span=k=>Math.max(...rows.map(r=>r[k]))-Math.min(...rows.map(r=>r[k]));
    if(span('top')<=h*3&&span('line')<=w*.12&&span('w')<=w*.2&&span('size')<=h*.54){
      note('repeated-split',rows[0].top,'Three split rows. Change scale or connect the middle views.');
      break;
    }
    rows.shift();
  }
  return notes;
}
