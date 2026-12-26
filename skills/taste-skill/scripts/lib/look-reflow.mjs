// A 320px tab with larger browser fonts. Leave CSS, tab size and
// page controls alone. Keep the report free of copy, data and selectors.
import './help.mjs';
import {reviewDock,capture} from './look-dock.mjs';
import {setTimeout as wait} from 'node:timers/promises';

function largeType(){
  const page=document.scrollingElement||document.documentElement;
  const width=page.clientWidth, extra=Math.max(0,page.scrollWidth-width);
  const rtl=getComputedStyle(page).direction==='rtl';
  const root=Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize)*100)/100;
  const figures=document.createRange(),text=document.createRange();
  const walk=document.createTreeWalker(document.body||document.documentElement,NodeFilter.SHOW_TEXT);
  const sections=[...document.querySelectorAll('section')];
  let budget=2300,numbers=500;
  let split,across,clipped,word,label,below;
  function location(el,r){
    const tag=el.localName;
    const name=/^(h[1-6]|a|button|label|summary|td|th|dt|dd|output|p|div|span|li|strong)$/.test(tag)?tag:'text';
    const group=sections.indexOf(el.closest('section'));
    const y=Math.max(0,Math.round(r.top+scrollY));
    return {where:(group<0?'':'section '+(group+1)+', ')+name+' near '+y+'px',y};
  }
  for(let n;budget-->0&&(n=walk.nextNode());){
    const el=n.parentElement;
    if(!el||el.closest('script,style,noscript,svg,option,pre,textarea,[hidden],[inert],[aria-hidden=true]')||!n.data.trim())continue;
    text.selectNodeContents(n);
    const box=text.getBoundingClientRect();
    if(box.width<2||box.height<8||box.bottom+scrollY<0)continue;
    const numeric=!split&&numbers>0&&/\d.*\d/u.test(n.data.slice(0,1000));
    const action=el.closest('button,a,summary,label,[role=button],[role=link],[role=tab],[role=option]');
    const control=action||el.closest('td,th,output')||el;
    const side=action?.getBoundingClientRect()||box;
    const left=Math.min(box.left,side.left)+scrollX,right=Math.max(box.right,side.right)+scrollX;
    const out=rtl?left<-3:right>width+3;
    const lost=action&&left<width&&right>0&&(rtl?right>width+3:left<-3);
    const local=!clipped&&control.scrollWidth>control.clientWidth+3&&control.clientWidth>8;
    const heading=el.closest('h1,h2,h3');
    const lines=(heading?!word:!label&&action)&&text.getClientRects().length>1;
    const edge=action&&box.left<width&&box.right>0&&box.bottom>0&&box.top<innerHeight&&(box.left<-3||box.right>width+3);
    if(!numeric&&!out&&!local&&!lines&&!edge&&!lost)continue;
    // Chromium can return text rectangles inside a closed disclosure.
    if(el.checkVisibility?.()===false&&getComputedStyle(el).display!=='contents')continue;
    let skip=false,masked=false,fixed=false;
    for(let p=el;p&&p!==document.body;p=p.parentElement){
      const s=getComputedStyle(p);
      if(s.position==='fixed')fixed=true;
      if((out||lost)&&/hidden|clip/.test(s.overflowX)){
        const bounds=p.getBoundingClientRect();
        if((!out||(rtl?bounds.left+scrollX>=-3:bounds.right+scrollX<=width+3))&&
          (!lost||(rtl?bounds.right+scrollX<=width+3:bounds.left+scrollX>=-3)))masked=true;
      }
      if(s.visibility==='hidden'||s.clip!=='auto'||s.clipPath!=='none'||+s.opacity<.65||
         s.textOverflow==='ellipsis'||(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)){
        skip=true;break;
      }
    }
    if(skip)continue;
    if(extra>2&&out&&!masked){
      const hit=location(control,box);
      if(!across)across=hit;
      else if(!below&&hit.y>across.y+240)below=hit;
    }
    // A fixed action can run off the viewport without expanding the document.
    if(edge&&fixed&&!clipped)clipped={where:'fixed control',y:location(el,box).y};
    if(lost&&!fixed&&!masked&&!clipped)clipped=location(control,box);
    if(local&&/hidden|clip/.test(getComputedStyle(control).overflowX)){
      const rect=control.getBoundingClientRect();
      if(box.left<rect.left-3||box.right>rect.right+3)clipped=location(control,box);
    }
    // A word can break even with hyphens:auto if the language dictionary
    // is missing. Skip separate hyphen boxes, soft hyphens and explicit breaks.
    if(lines&&getComputedStyle(el).writingMode==='horizontal-tb'){
      for(const m of n.data.slice(0,400).matchAll(/[\p{Script=Latin}\p{M}]{4,}/gu)){
        figures.setStart(n,m.index);
        figures.setEnd(n,m.index+m[0].length);
        const parts=[...figures.getClientRects()];
        if(parts.length>1&&parts.every((r,i)=>r.width>1&&(!i||r.top>parts[i-1].top+.6*parts[i-1].height))){
          if(heading)word=location(heading,parts[0]);
          else label=location(action,parts[0]);
          break;
        }
      }
    }
    if(numeric)for(const m of n.data.slice(0,1000).matchAll(/\d(?:[\d.,’'\u202f\u00a0]*\d)?/gu)){
      if(m[0].length<4||!/^\d+(?:[.,’'\u202f\u00a0]\d+)*$/u.test(m[0]))continue;
      if(--numbers<0)break;
      figures.setStart(n,m.index);
      figures.setEnd(n,m.index+m[0].length);
      const pieces=figures.getClientRects();
      if([...pieces].some(r=>r.height>0&&r.top>pieces[0].top+pieces[0].height*.6)){
        split=location(el,pieces[0]);break;
      }
    }
    if(across&&clipped&&split&&word&&label)break;
  }
  return {root,extra,across,clipped,split,word,label,below};
}

export async function reflow(call,run,view,photos,index){
  const checks=[];
  const set=standard=>call('Page.setFontSizes',{fontSizes:{standard,fixed:Math.round(13*standard/16)}});
  let changed=false,first;
  try{
    for(const standard of [16,20,32]){
      if(standard!==16){
        try{
          await set(standard);
        }catch(error){
          if(!/wasn't found|not found|unsupported|not implemented/i.test(error.message))throw error;
          break;
        }
        changed=true;
        await wait(85);
      }
      const sample={standard,...await run(largeType)};
      checks.push(sample);
      const overflow=standard!==16&&sample.extra>Math.max(2,checks[0].extra+2);
      const spot=(overflow?sample.across||sample.clipped:sample.clipped||sample.split||sample.word||sample.label);
      if(spot||overflow){
        const rank=overflow?4:sample.clipped?3:sample.split?2:1;
        if(!first||rank>first.rank)first={issue:sample,spot,wide:overflow,rank};
        const move=y=>{const old=scrollY;scrollTo({top:y,behavior:'instant'});return old};
        const old=await run(move,(spot?.y||0)-210);
        try{
          await wait(95);
          sample.image=await capture(call,photos,index,'reflow',standard);
        }finally{await run(move,old)}
      }
      if(view.task&&!checks.some(c=>c.dock))await reviewDock(run,view,sample,photos,index,call);
    }
  }finally{
    if(changed)await set(16);
  }
  // A pass with user input has its own tab and captures. Resize only
  // after its last assertion, never while a gesture or a film is running.
  (view.task||view).reflow=checks;
  if(!first)return;
  const {issue,spot,wide}=first;
  const why=wide?'page extends by '+issue.extra+'px':issue.clipped?'text or control may be clipped':
    issue.split?'a number wraps inside the digits':(issue.word?'a heading':'a control')+' breaks inside a word';
  const hint=/\bh[1-3] near/.test(spot?.where)?'Give words room. Fit display type with rem + vw or add a soft hyphen.':'Wrap the group before shrinking text.';
  const next=issue.below||(issue.label!==spot&&issue.label);
  const second=next?' Also check '+next.where+'.':'';
  view.counts.reflow=checks.filter(c=>c.image).length;
  const where=(view.task?'step '+view.task.completed+' ':'')+(spot?.where||'page');
  view.findings.push({level:'review',code:'reflow',where,
    what:'With '+issue.standard+'px default type, '+why+'. Open '+issue.image+'. '+hint+second});
}
