// Browser review of finished public pages. Return just geometry and fixed
// messages. Whitespace can be intentional, so these are never failures.
import './help.mjs';

export function checkBalance(){
  const notes=[],split=[];
  const box=e=>e.getBoundingClientRect();
  const shown=e=>e.checkVisibility({visibilityProperty:true})&&box(e).width>0&&box(e).height>0;
  const note=(code,y,what)=>notes.push({level:'review',code,where:'scroll '+Math.round(y+scrollY)+'px',what});
  const skip='nav,footer,aside,dialog,[hidden],[aria-hidden=true],[data-taste-chapter]';
  const list='form,table,dl,ol,ul,input,select,[role=grid],[role=list],[role=slider]';
  for(const area of Array.from(document.querySelectorAll('section,article,[role=region]')).slice(0,100)){
    if(area.closest(skip)||area.querySelector('h1')||!shown(area))continue;
    const frame=box(area),w=frame.width;
    if(w<innerWidth*.7||frame.bottom<innerHeight*.65)continue;
    const h=area.querySelector('h2,[role=heading][aria-level="2"]');
    if(!h||!shown(h)||h.closest('section,article,[role=region]')!==area)continue;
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
        note('offset-list',frame.top,'Check the open column by the list or controls. Try aligning their edge with the heading and using the width to compare options.');
        break;
      }
    }
  }
  if(split.length>=2)note('split-intros',split[0],split.length+' introductions separate the heading and paragraph across the page. Try one passage beside its evidence.');
  return notes;
}
