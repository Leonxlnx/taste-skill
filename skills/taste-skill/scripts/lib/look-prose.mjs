// Advisory. Compare short passages inside the page. Return coordinates
// and fixed prompts only. Working controls, data and credits stay outside.
import './help.mjs';

export function checkProse(){
  const notes=[],groups=new Map();
  const skip='header,nav,footer,dialog,form,aside,figure,li,dl,table,details,a[href],time,legend,button,label,pre,code,output,blockquote,svg,script,style,template,'+
    '[role=navigation],[role=dialog],[role=list],[role=grid],[role=table],[role=tablist],[role=status],[aria-hidden=true],[hidden],[contenteditable]';
  const unit='section,article,[role=region],main > div';
  const rect=e=>e.getBoundingClientRect();
  const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    rect(e).width>2&&rect(e).height>6&&rect(e).right>0&&rect(e).left<innerWidth;
  const note=(code,y,what)=>{
    if(!notes.some(n=>n.code===code))notes.push({level:'review',code,where:'scroll '+Math.round(y)+'px',what});
  };
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const range=new Range();
  for(let i=0;i<4000;i++){
    const n=walk.nextNode();
    if(!n)break;
    const el=n.parentElement;
    if(!el||!n.data.trim()||el.closest(skip))continue;
    const s=el.closest(unit);
    if(!s||!visible(el))continue;
    const group=groups.get(s)||new Map();
    if(group.size>=64)continue;
    let key=el.closest('p,h1,h2,h3,h4,[role=heading]')||el;
    // Keep an inline run in one group even when words are styled separately.
    while(key!==s&&key.parentElement&&getComputedStyle(key).display==='inline')key=key.parentElement;
    if(!group.has(key)){
      range.selectNodeContents(n);
      const r=range.getBoundingClientRect();
      if(!r.width||!r.height||r.right<0||r.left>=innerWidth)continue;
      group.set(key,{text:'',tag:key.tagName,x:r.left,y:r.top,size:parseFloat(getComputedStyle(el).fontSize)});
    }
    const a=group.get(key);
    if(a.text.length<320)a.text+=n.data.slice(0,320);
    groups.set(s,group);
    if(groups.size>=120)break;
  }
  // Compare only the start of longer words. Prefer missing a paraphrase
  // over treating short UI words, prices or numbers as repeated prose.
  const terms=s=>[...new Set((s.toLowerCase().match(/\p{L}{5,}/gu)||[]).map(w=>w.slice(0,6)))];
  const prior=[];
  let chain=0;
  for(const [s,group] of groups){
    if(!visible(s))continue;
    const {width,height,top}=rect(s),y=top+scrollY;
    const bits=[...group.values()],head=bits.find(a=>a.tag==='H2'),body=bits.filter(a=>a.tag==='P');
    if(head){
      chain=/^(?:pick|choose|start|see|open|make|try|set|save|move|build|find|keep|take|get|let|use|check|add|give|place|shape|wähle|starte|finde|probiere|entdecke|sieh|öffne|erstelle|mach)\s/iu.test(head.text.trim())?chain+1:0;
      if(chain===4)note('command-headings',y,'Four headings give instructions. Outside a walkthrough, name the choices or results. Keep actions on buttons.');
    }
    const words=new Set(terms(bits.filter(a=>/^(H[1-3]|P)$/.test(a.tag)).map(a=>a.text).join(' ')));
    if(y>=innerHeight*.6&&width>innerWidth*.32&&!s.closest('[aria-live]')&&!s.querySelector('h1')){
      const small=bits.filter(a=>!/^H/.test(a.tag)&&a.text.trim().length<72&&a.size<19&&/\p{L}{3}/u.test(a.text));
      const span=k=>Math.max(...small.map(a=>a[k]))-Math.min(...small.map(a=>a[k]));
      if(small.length>=6&&!s.querySelector('pre,code,table,dl,output,input,select,textarea,[aria-live]')&&
        span('x')>innerWidth*.3&&span('y')>innerHeight*.13&&height<innerHeight*1.35)
        note('loose-lines',y,'Short lines compete across this section. Can one paragraph, comparison or illustration replace the scattered text? Keep labels by their controls.');
      if(head&&body.length===1&&body[0].text.length<205&&height<innerHeight*1.1&&!s.querySelector('section,article,form,table,button,select,input,textarea,pre,output,ul,ol,dl,video,audio,[aria-live]')){
        const lead=body[0].text.split(/[.!?]/)[0];
        const first=terms(lead);
        const earlier=prior.slice(-16).filter(p=>p.bottom<=y+1);
        const overlap=earlier.some(p=>first.length>=3&&first.filter(t=>p.words.has(t)).length>=Math.max(3,first.length*.75));
        const repeat=terms(head.text).some(t=>first.includes(t)&&t.length>=6&&earlier.filter(p=>p.words.has(t)).length>=3);
        if((overlap||repeat)&&!/\d/.test(lead))
          note('repeated-point',y,'This short section opens on familiar wording. Keep the fact at the choice. Use the space for a new view or consequence. Keep necessary reminders.');
      }
    }
    if(words.size)prior.push({bottom:y+height,words});
  }
  return notes;
}
