// Public pages. Geometry only. A single split can be intentional.
import './help.mjs';

export function checkBalance(){
  const notes=[],split=[],rows=[],W=innerWidth,H=innerHeight;
  const box=e=>e.getBoundingClientRect();
  const shown=e=>e.checkVisibility({visibilityProperty:true})&&box(e).width&&box(e).height;
  const note=(code,y,what)=>notes.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const skip='nav,footer,aside,dialog,[hidden],[aria-hidden=true],[role=navigation],[role=contentinfo],[role=dialog]';
  const scope='section,article,[role=region]';
  const list='form,table,dl,ol,ul,input,select,[role=grid],[role=list],[role=slider]';
  const level='h2,[role=heading][aria-level="2"]',levels='h1,'+level;
  const all=(selector,n=100)=>Array.from(document.querySelectorAll(selector)).slice(0,n).filter(shown);
  const art=W<1024?[]:all('img,video,canvas,svg,iframe,[role=img]',240).map(e=>[e,box(e)])
    .filter(([,r])=>r.width>=W*.22&&r.height>=H*.18&&r.left>=-W*.05&&r.right<=W*1.05);
  let lead;
  for(const area of all(scope)){
    if(area.closest(skip+',[data-taste-chapter]')||area.querySelector('h1'))continue;
    const frame=box(area),w=frame.width;
    if(w<W*.7||frame.bottom<H*.65)continue;
    const h=area.querySelector(level);
    if(!h||!shown(h)||h.closest(scope)!==area)continue;
    const title=box(h),p=area.querySelector('p');
    if(p&&shown(p)&&!p.closest('form,figure,li,blockquote,table,details')){
      const r=box(p);
      if(r.width>w*.18&&r.width<w*.55&&Math.min(title.bottom,r.bottom)>Math.max(title.top,r.top)&&
        (title.right<=r.left||r.right<=title.left)&&Math.abs(title.left-r.left)>.27*w){
        // A broad picture under two separate blocks of text.
        if(p.innerText.length>60&&
          art.some(([e,b])=>area.contains(e)&&b.width>w*.7&&b.top>=Math.max(r.bottom,title.bottom)&&b.top-r.bottom<.2*H))lead=title.top;
        split.push(title.top);
      }
    }
    if(notes.length||getComputedStyle(area).backgroundImage!=='none'||area.children.length>24)continue;
    const children=Array.from(area.children).filter(shown);
    if(children.some(e=>getComputedStyle(e).position==='sticky'))continue;
    for(const panel of children){
      const r=box(panel);
      if(panel.contains(h)||r.height<Math.max(260,H*.34)||r.width<w*.32||r.width>w*.7||
        !(panel.matches(list)||panel.querySelector(list)))continue;
      const right=r.left-frame.left>w*.28&&r.left-title.left>w*.24;
      const left=frame.right-r.right>w*.28&&title.right-r.right>w*.24;
      if(!left&&!right)continue;
      const filled=children.some(e=>{
        if(e===panel)return false;
        const b=box(e);
        return Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>r.height*.23&&(right?r.left-b.left:b.right-r.right)>.12*w;
      });
      if(!filled){
        note('offset-list',frame.top,'Align controls with the heading.');
        break;
      }
    }
  }
  if(split.length>1||lead!=null)note('split-intros',lead??split[0],'Try stacking heading and copy.');
  if(!art.length)return notes;
  // A full-size work or a new topic breaks a run of similar rows.
  for(const title of all(levels)){
    if(title.closest(skip))continue;
    const area=title.closest(scope),a=box(title);
    let b;
    if(area&&area.querySelector(levels)===title&&box(area).width>=W*.72&&a.width<=W*.62&&a.height>=19&&
       !title.closest('form,ul,ol,[role=list],[role=tabpanel],[role=form]')){
      const media=art.filter(([e])=>area.contains(e)).map(([,r])=>r);
      b=media.find(r=>r.width<=W*.68&&r.height<H*1.6&&r.top<=a.bottom+8&&r.bottom>a.top+a.height/2&&
        (a.right<=r.left+W*.015||a.left>=r.right-W*.015));
      if(b&&media.some(r=>r.width>W*.68||(r.right<b.left||r.left>b.right)&&r.top<b.bottom&&r.bottom>b.top))b=null;
    }
    if(!b){rows.length=0;continue;}
    const last=rows.at(-1);
    if(last&&b.top<last.top+150)continue;
    if(last&&art.some(([,r])=>r.width>W*.7&&r.top>=last.bottom-8&&r.bottom<=b.top+8))rows.length=0;
    rows.push({line:a.width,...b.toJSON()});
    if(rows.length<3)continue;
    const span=k=>{const a=rows.map(r=>r[k]);return Math.max(...a)-Math.min(...a)};
    if(span('top')<=H*3&&span('line')<=W*.12&&span('width')<=W*.2&&span('height')<=H*.54){
      note('repeated-split',rows[0].top,'Three split rows. Vary scale.');
      break;
    }
    rows.shift();
  }
  return notes;
}
