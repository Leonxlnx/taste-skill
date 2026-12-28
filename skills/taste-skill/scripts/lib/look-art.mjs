// Optional review for public-facing pages in the full kit. The same code
// runs in an isolated browser world. Return fixed questions and positions,
// never text, CSS, URLs, element IDs or the visitor's work.
import './help.mjs';

export function checkArtwork(kind){
  if(kind==='dashboard')return [];
  const w=innerWidth,h=innerHeight;
  const reports=new Map(),lines=[],prints=[];
  const note=(code,y,what)=>{
    if(!reports.has(code))reports.set(code,{level:'review',code,where:'scroll '+Math.max(0,Math.round(y+scrollY))+'px',what});
  };
  const omit='[hidden],dialog,table,svg,form,pre,code,[role=slider],[role=grid],[role=application],[role=meter],[role=progressbar],[role=scrollbar],[contenteditable=true]';
  const skip=el=>el.closest(omit)||!el.checkVisibility({opacityProperty:true,visibilityProperty:true});
  const clear=value=>value==='transparent'||value==='rgba(0, 0, 0, 0)';
  const rect=el=>el.getBoundingClientRect();
  const upright='sideways-copy';
  const latin=/\p{Script=Latin}{3}/u;
  const label=el=>{
    if(!latin.test(el.textContent.slice(0,120)))return false;
    for(let i=0;i<5&&el&&el!==document.body;i++,el=el.parentElement){
      const s=getComputedStyle(el);
      if(/^(?:vertical|sideways)/.test(s.writingMode))return true;
      if(s.transform!=='none'){
        const m=new DOMMatrixReadOnly(s.transform);
        if(Math.abs(m.b)>.1&&Math.abs(m.a)<Math.abs(m.b)*.22)return true;
      }
      if(s.rotate!=='none'&&/^-?(90|270)deg$/.test(s.rotate))return true;
      if(el.matches('section,header,footer,main'))break;
    }
    return false;
  };
  // A full-size sibling that only shows up as a tall fragment is easy to
  // miss in the source. Compare the *painted* width with the lead in that
  // same mask. Exclude browsable strips, zoom controls and one-off bleeds.
  const masks=new Map();
  const clipped=(el,r)=>{
    if(r.width<w*.28||el.closest('[role=slider],[role=tabpanel],[aria-roledescription="carousel" i]'))return;
    if(el.tagName==='IMG'&&(!el.naturalWidth||!el.naturalHeight))return;
    const sx=getComputedStyle(el);
    if(sx.objectFit==='contain'||sx.objectFit==='scale-down'||+sx.opacity<.12)return;
    let left=0,right=w,group=null;
    for(let n=el.parentElement,i=0;n&&n!==document.body&&i<8;i++,n=n.parentElement){
      const s=getComputedStyle(n);
      if(s.overflowX==='auto'||s.overflowX==='scroll'||s.scrollSnapType!=='none'||n.scrollLeft)return;
      if(s.overflowX!=='clip'&&s.overflowX!=='hidden')continue;
      const frame=rect(n);
      if(!group&&frame.width>=w*.64&&frame.height>=r.height*.64)group=n;
      left=Math.max(left,frame.left);
      right=Math.min(right,frame.right);
    }
    const start=Math.max(left,r.left),end=Math.min(right,r.right);
    if(!group||end-start<7)return;
    const visible=end-start;
    const lead=visible>=w*.51&&visible>=r.width*.62;
    if(!lead&&(visible>Math.min(w*.16,r.width*.21,r.height*.23)))return;
    const batch=masks.get(group)||[];
    batch.push({r,start,end,lead});
    masks.set(group,batch);
  };
  // Do not mistake thin controls, drawing details, framed photos, or an
  // individual tall portrait for ornament. A hairline needs a companion.
  // A single repeated background can draw a whole grid. Only consider
  // hard vertical strokes, well apart, on a surface large enough to
  // divide the page. A pattern inside an illustration can be the work.
  const vertical=(el,r,s)=>{
    if(reports.has('vertical-rules')||r.width<w*.57||r.height<h*.38||
       !el.matches('html,body,header,main,footer,section,div,article')||
       el.closest('[role=img],[role=figure],figure,canvas,button,[role=tablist]'))return;
    if(!/^(repeating-)?linear-gradient\((?:to (?:right|left)|(?:90|270)deg), /.test(s.backgroundImage))return;
    const bg=s.backgroundImage.replace(/rgba?\([^)]*\)/g,c=>clear(c)?'_':'#');
    const m=bg.match(/, # ([\d.]+)px, _ ([\d.]+)px(?:, _ ([\d.]+)(px|%))?\)$/);
    if(!m||+m[1]<=0||+m[1]>3||+m[2]>+m[1]+.1)return;
    const repeat=bg.startsWith('repeating-');
    if(repeat?!m[3]:/^(?:no-repeat|repeat-y)/.test(s.backgroundRepeat))return;
    const fit=repeat?m[3]+m[4]:s.backgroundSize.split(' ')[0];
    const pitch=fit.endsWith('%')?parseFloat(fit)*r.width/100:fit.endsWith('px')?parseFloat(fit):NaN;
    if(pitch>=Math.max(28,w*.05)&&pitch<=r.width*.48)
      note('vertical-rules',r.top,'Check the background guides. Try aligning the content without drawing the grid.');
  };
  // Centering an absolute label does not change how much line width
  // was available before translateX(). Verify the actual line fragments.
  const centeredWord=(el,r)=>{
    const text=el.firstChild;
    if(!text||text.nextSibling||text.nodeType!==3||text.length>32||
       !/^\p{Script=Latin}[\p{Script=Latin}\p{M}]{3,19}$/u.test(text.data.trim()))return;
    const s=getComputedStyle(el),em=parseFloat(s.fontSize);
    if(s.position!=='absolute'||em<Math.max(64,.08*w)||s.writingMode!=='horizontal-tb'||
       s.direction!=='ltr'||s.hyphens==='auto'||s.wordBreak!=='normal'||s.rotate!=='none'||
       !/^(?:anywhere|break-word)$/.test(s.overflowWrap)||
       el.closest('a,button,nav,footer,[role=img],[role=navigation],.logo,.brand,.wordmark'))return;
    const frame=el.offsetParent,style=el.computedStyleMap?.();
    if(!frame||Math.abs(el.offsetLeft-frame.clientWidth/2)>2||Math.abs(el.offsetWidth-frame.clientWidth/2)>2||
       style&&(String(style.get('width'))!=='auto'||String(style.get('right'))!=='auto'))return;
    const f=rect(frame);
    if(f.width<.55*w||r.left< -1||r.right>w+1||Math.abs(r.left+r.right-f.left-f.right)>4||
       Math.min(r.bottom,f.bottom)-Math.max(r.top,f.top)<.5*r.height)return;
    const run=document.createRange();
    run.setStart(text,text.data.search(/\S/));
    run.setEnd(text,text.data.trimEnd().length);
    const rows=[...run.getClientRects()].filter(b=>b.width>1);
    if(rows.length===2&&rows[1].top-rows[0].top>=.6*em&&rows[0].width+rows[1].width<=.98*f.width)
      note('split-word',r.top,'A centered word wraps inside half its frame. Give the label the full width and check the fit.');
  };
  // Symmetric overscan was requested. A global media reset capped
  // the width but left the negative offset in place.
  const gapWidth=document.documentElement.clientWidth;
  if(gapWidth<=600){
    const layers=document.querySelectorAll('[aria-hidden="true"] > :is(svg,img,video,canvas):only-child');
    for(let i=0;i<Math.min(layers.length,80);i++){
      const el=layers[i],frame=el.parentElement,f=rect(frame);
      if(Math.abs(f.left)>1||Math.abs(f.right-gapWidth)>1||Math.abs(f.top+scrollY)>2||
         f.height<.7*h||el.offsetParent&&el.offsetParent!==frame||skip(frame))continue;
      const r=rect(el),gap=f.right-r.right;
      if(gap<=35||Math.abs(r.width-f.width)>1||r.height<.9*f.height||r.top>f.top+.1*f.height||
         r.bottom<f.bottom-2||!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
      const s=getComputedStyle(el),p=getComputedStyle(frame);
      if(s.position!=='absolute'||s.maxWidth!=='100%'||!/^(hidden|clip)$/.test(p.overflowX)||
         p.backgroundImage!=='none'||[s,p].some(c=>c.borderRadius!=='0px'||
           c.transform!=='none'||c.clipPath!=='none'||c.maskImage!=='none'))continue;
      const width=el.computedStyleMap?.().get('width');
      if(width?.unit!=='percent'||Math.abs(f.width*(width.value/100-1)-2*gap)>2)continue;
      note('backdrop-gap',f.top,'The backdrop stops '+Math.round(gap)+'px before the right edge. Check its width cap and negative offset.');
      break;
    }
  }
  const nodes=document.querySelectorAll('body *:not(svg *)');
  for(let i=0;i<Math.min(nodes.length,3300);i++){
    const el=nodes[i];
    if(!(el instanceof HTMLElement))continue;
    const r=rect(el);
    if(!r.height||!r.width||r.right<2||r.left>w-2||
       r.height<Math.min(62,h*.25)||skip(el))continue;
    if(!reports.has('split-word')&&!el.childElementCount)centeredWord(el,r);
    if(!reports.has(upright)&&r.width*2.15<r.height&&r.width<155&&r.height>=62&&
       el.childElementCount<6&&label(el)){
      note(upright,r.top,'Read this label at a glance. Set it horizontally beside the subject.');
    }
    if(r.height<Math.max(115,h*.31))continue;
    const s=getComputedStyle(el);
    vertical(el,r,s);
    if(el.matches('img,video'))clipped(el,r);
    if(el.matches('img,video')&&r.width/r.height<.47&&s.objectFit==='cover'&&
       !el.closest('[role=slider]')&&
       (el.tagName==='IMG'?el.naturalWidth/Math.max(1,el.naturalHeight):el.videoWidth/Math.max(1,el.videoHeight))>r.width/r.height*1.7)
      prints.push(r);
    if(el.closest('button,a,input,figure,[role=button],[role=img],[role=separator][aria-valuenow],[role=separator][tabindex]'))continue;
    const add=(x,top=r.top,bottom=r.bottom)=>{
      if(x<=4||x>=w-4||bottom-top<Math.max(115,h*.31)||lines.length>90)return;
      if(!lines.some(b=>Math.abs(x-b.x)<3&&Math.abs(top-b.top)<5))lines.push({x,top,bottom});
    };
    if(r.width<=4&&(!clear(s.backgroundColor)||s.backgroundImage!=='none'))add(r.x);
    const edge=k=>parseFloat(s['border'+k+'Width'])>0&&parseFloat(s['border'+k+'Width'])<=3&&!clear(s['border'+k+'Color']);
    // A selector with a neighbouring detail view is a product boundary.
    // Preserve free-standing rules and continue looking at pseudo-elements.
    const tool=kind==='software'&&(edge('Left')||edge('Right'))&&el.querySelector('button,[role="tree"],[role="listbox"]')&&el.parentElement?.querySelector(
      'button[aria-pressed],button[aria-selected],[role="group"][aria-label] button,[role="tab"],[role="tree"]'
    );
    if(!edge('Top')&&!edge('Bottom')&&!tool){
      if(edge('Left'))add(r.x);
      if(edge('Right'))add(r.right);
    }
    if(i>1600||!el.matches('div,section,header,main,article,aside,li,span'))continue;
    for(const side of ['::before','::after']){
      const p=getComputedStyle(el,side);
      if(p.content==='none'||p.display==='none'||p.visibility==='hidden'||Number(p.opacity)<.1||
        p.transform!=='none'||!['absolute','fixed'].includes(p.position))continue;
      const width=parseFloat(p.width),height=parseFloat(p.height),offset=parseFloat(p.left);
      if(width>0&&height>0)vertical(el,{width,height,top:r.top},p);
      if(width>0&&width<=3&&height>0&&Number.isFinite(offset)&&!clear(p.backgroundColor)){
        const top=r.y+(parseFloat(p.top)||0);
        add(r.x+offset,top,top+height);
      }
    }
  }
  for(const a of prints)if(prints.some(b=>b!==a&&Math.abs(a.x-b.x)>Math.min(a.width,b.width)*.8&&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>=.67*Math.min(a.height,b.height))){
    note('photo-slits',a.y,'Several photos show only a sliver. Keep the lead broad and group the others at their own proportions.');
    break;
  }
  for(const batch of masks.values()){
    const lead=batch.find(x=>x.lead);
    if(!lead||reports.has('photo-slits'))continue;
    const edge=batch.find(x=>!x.lead&&(x.end<=lead.start+2||x.start>=lead.end-2)&&
      Math.min(x.r.bottom,lead.r.bottom)-Math.max(x.r.top,lead.r.top)>.72*Math.min(x.r.height,lead.r.height));
    if(edge)note('photo-edge',lead.r.top,'The next picture leaves a narrow strip at the edge. Show its subject or take it fully out of view. Check the controls at both sizes.');
  }
  for(const a of lines)if(lines.some(b=>b!==a&&Math.abs(a.x-b.x)>w*.065&&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>Math.max(100,h*.28))){
    note('vertical-rules',a.top,'Try this view without the vertical rules. Align the edges and control the gap.');
    break;
  }
  // A second useful snippet is common. Three different parts of a
  // marketing page each giving roughly the same space to a code window
  // often mean that the product's result never gets its own view.
  if(kind==='software'&&!document.querySelector('[role=document],[role=doc-toc],article nav a[href^="#"],main article [itemtype$="/TechArticle"]')){
    const areas=new Map();
    const seen=new Set();
    for(const pre of Array.from(document.querySelectorAll('pre')).slice(0,64)){
      const owner=pre.closest('section,article,[role=region],header,main');
      if(!owner||areas.has(owner)||pre.closest('details,[hidden],[role=dialog],form,footer,aside')||
         !pre.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
      const r=rect(pre);
      if(r.width<Math.min(290,w*.32)||r.height<h*.14||r.left>=w||r.right<=0)continue;
      // Several examples inside a single reading article or a single
      // interactive playground make one composition.
      const article=pre.closest('article,[role=tabpanel],[role=application]')||owner;
      if(seen.has(article))continue;
      seen.add(article);
      areas.set(owner,r.top);
    }
    const y=[...areas.values()].sort((a,b)=>a-b);
    if(y.length>=3&&y.at(-1)-y[0]>h*1.15)
      note('repeat-code',y[1],'Code leads three parts of this page. Keep setup clear and show a result in use at full size.');
  }
  // A large lead photograph can give way to a long stack of explanations.
  // Suggest another view only if imagery already matters to the page.
  if(['site','place','product','portfolio'].includes(kind)&&
    !document.querySelector('[role=document],[role=doc-toc],article nav a[href^="#"],[itemtype$="/Article"]')){
    const photo=Array.from(document.querySelectorAll('img,video')).slice(0,40).find(el=>{
      const r=rect(el);
      return r.top<h*.8&&r.bottom>h*.25&&r.width>w*.35&&r.height>h*.24&&
        r.width*r.height>w*h*.16&&r.right>w*.1&&r.left<w*.9&&!skip(el)&&
        !el.closest('footer,dialog,aside,nav')&&getComputedStyle(el).position!=='fixed';
    });
    if(photo){
      const start=rect(photo).bottom;
      let first,last,count=0;
      for(const row of Array.from(document.querySelectorAll('section,[role=region]')).slice(0,64)){
        const r=rect(row);
        if(skip(row)||r.top<start-32||r.right<2||r.left>w-2)continue;
        if(!last||last.parentElement!==row.parentElement||r.top<rect(last).bottom-12||r.top-rect(last).bottom>h*.3)count=0;
        // Pricing, support, dates, forms and demonstrations can be useful
        // without pictures. A headline can be the art in its own right.
        const title=row.querySelector('h2,h3');
        if(!title||r.width<w*.52||r.height<h*.29||row.closest('footer,nav,aside,article')||
           row.querySelector('table,details,form,input,select,textarea,time,pre,button,[contenteditable=true],[aria-controls],iframe,[role=application],[role=tablist],section,dialog')||
           parseFloat(getComputedStyle(title).fontSize)>Math.max(76,w*.087)||
           !row.querySelector('p')||row.textContent.trim().length<56){count=0;continue}
        const parts=row.querySelectorAll('*:not(svg *)');
        let art=parts.length>140;
        for(let i=-1;!art&&i<parts.length;i++){
          const el=i<0?row:parts[i];
          const b=rect(el);
          if(b.width<Math.min(135,w*.32)||b.height<h*.13||b.right<0||b.left>w||el.closest('[hidden]'))continue;
          art=el.matches('img,video,picture,svg,canvas,figure,[role=img]')||
            parseFloat(getComputedStyle(el).fontSize)>Math.max(76,w*.087)||
            [null,'::before','::after'].some(p=>getComputedStyle(el,p).backgroundImage.includes('url('));
        }
        if(art){count=0;continue}
        if(!count)first=r;
        last=row;
        if(++count>=3&&r.bottom-first.top>h*1.26){
          note('lost-subject',first.top,'Three explanations follow the opening photograph. Try showing a close view, the work in use, or a result in place of one paragraph.');
          break;
        }
      }
    }
  }
  return [...reports.values()];
}
