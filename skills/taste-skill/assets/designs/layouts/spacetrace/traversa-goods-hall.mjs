export const meta={
  id:'traversa-goods-hall',title:'Goods Hall',kind:'layout',brand:'Traversa',role:'opening',ratio:1.55,
  parts:['winged-concourse'],tags:['architecture','reuse','archive','concert hall'],
  use:'Open an architectural proposal for a former freight yard, introduced with two historical photographs of railway workshops.',
  interaction:'Read the proposal to pass under the station ribs. Return to the cover with the back link or Escape.',
  defaults:{brandName:'Traversa',paper:'#edf1ad',ink:'#18211b',accent:'#903a24',font:'Newsreader, Georgia, serif',
    title:'Goods Hall',line:'A music room for the old freight yard.',heading:'After the trains',
    images:['@people/6','@people/2'],
    alts:['A locomotive beneath tall workshop windows.','Light and smoke in a locomotive roundhouse.'],
    credit:'Railway photographs by Jack Delano, December 1942. Library of Congress.',
    paragraphs:[
      'At the 40th Street shops in Chicago, Jack Delano caught a ladder of light falling across the floor. Look for the man beside the engine. He gives the windows their scale.',
      'Our proposal for the Goods Hall borrows that sense of scale. A curved bank of seats faces a low timber stage. Next door, in the old parcel room, five brick arches shelter a place to rehearse.'
    ],duration:2300}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .binding{position:absolute;inset:0}
    .page{position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;background:var(--paper);color:var(--ink)}
    .vault,.vault::after{position:absolute;inset:0;pointer-events:none}
    .vault{clip-path:ellipse(75% 124% at 100% 100%);background:var(--ink);color:var(--paper)}
    .vault::after{content:'';background:linear-gradient(180deg,transparent 46%,#0b130d24 58%,#070f0994 100%);z-index:1}
    .vault img{position:absolute;top:-8%;left:13%;width:96%;height:116%;object-fit:cover;object-position:53% 54%}
    .headline{position:absolute;display:block;left:4.15%;bottom:1.6%;width:92%;height:31.5%;overflow:visible;pointer-events:none;fill:currentColor}
    .vault .headline{z-index:2}
    .headline text{font:480 200px var(--font);letter-spacing:-.071em}
    .studio{position:absolute;left:4.7%;top:6.4%;margin:0;width:38%;font:690 min(3.43cqw,5.25cqh)/.98 'DM Sans',Arial,sans-serif;letter-spacing:-.078em;overflow-wrap:anywhere;text-wrap:balance}
    .lead{position:absolute;left:4.7%;width:24.6%;top:17%;height:47%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:2.6cqh}
    .lead p{margin:0;font:400 min(4.05cqw,6.42cqh)/1.01 var(--font);letter-spacing:-.047em;text-wrap:balance;overflow-wrap:anywhere}
    .lead .long{font-size:min(3.1cqw,4.4cqh);overflow:auto;max-height:34cqh;scrollbar-width:thin}
    button{display:inline-flex;align-items:center;gap:.7em;border:0;background:none;color:var(--accent);font:550 min(1.37cqw,2.38cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.03em;padding:.5em 0;min-height:40px;cursor:pointer}
    button span{border-bottom:1px solid currentColor;padding-bottom:.11em}
    button:hover span,button:focus-visible span{box-shadow:0 1px currentColor}
    button svg{width:2.16em;height:auto;flex:none}
    .inside{background:color-mix(in srgb,var(--paper) 17%,#ffffff)}
    .archive{margin:0;position:absolute;inset:6.5% 53.8% 6.5% 5.4%;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1.5cqh}
    .archive img{display:block;width:100%;min-height:0;max-height:92%;object-fit:contain;object-position:left center}
    figcaption{font:450 min(1.17cqw,1.98cqh)/1.26 'DM Sans',Arial,sans-serif;max-width:39ch;letter-spacing:-.014em;text-wrap:pretty;overflow-wrap:anywhere}
    .proposal{position:absolute;left:52.4%;width:40.6%;top:50%;transform:translateY(-50%);max-height:89%;overflow:auto;scrollbar-width:thin;padding:.72em .3em .4em 0}
    .proposal h2{margin:0 0 .45em;font:420 min(6.6cqw,10cqh)/.95 var(--font);letter-spacing:-.063em;text-wrap:balance;overflow-wrap:anywhere}
    .proposal p{margin:0;font:400 min(1.94cqw,3.2cqh)/1.33 var(--font);letter-spacing:-.015em;overflow-wrap:anywhere;text-wrap:pretty}
    .proposal p+p{text-indent:1.65em}
    .proposal button{margin-top:3.4cqh}
    @container(max-aspect-ratio:1.24){
      .studio{font-size:4.1cqw}.lead p{font-size:4.75cqw}
      button{font-size:1.61cqw}.headline{bottom:4%}
      .archive{inset:5% 53.8% 5% 4.5%}.proposal{left:50%;width:45%}
      .proposal p{font-size:2.37cqw}figcaption{font-size:1.44cqw}
    }
    @container(max-aspect-ratio:1/1){
      .vault{clip-path:ellipse(97% 69% at 100% 100%)}
      .vault img{top:22%;left:-9%;width:118%;height:86%}
      .vault::after{background:linear-gradient(180deg,transparent 42%,#0b110d48 60%,#040e0875)}
      .headline{width:89%;height:49%;left:5.7%;bottom:2.6%}
      .studio{top:5.2%;width:88%;left:6.2%;font-size:min(7.7cqw,4.7cqh)}
      .lead{left:6.2%;width:74%;height:22%;top:11.2%;gap:1.2cqh}
      .lead p{font-size:min(9.4cqw,5.7cqh)}
      .lead .long{font-size:min(5.92cqw,3.8cqh);max-height:15cqh}
      button{font-size:min(4.27cqw,2.58cqh)}
      .archive{inset:0 0 auto;height:41%;gap:1.25cqh;justify-content:flex-start}
      .archive img{height:81%;object-fit:cover;object-position:center 55%;width:100%}
      figcaption{font-size:min(3.43cqw,2cqh);margin-left:6.1%;width:87%;max-width:55ch}
      .proposal{top:43%;transform:none;left:6.1%;width:88%;max-height:54%;padding-top:.25em}
      .proposal h2{font-size:min(11.9cqw,6.8cqh)}
      .proposal p{font-size:min(4.8cqw,2.65cqh);line-height:1.27}
      .proposal button{margin-top:1.6cqh}
    }
    @container(min-aspect-ratio:2/1){
      .headline{height:35%}
    }
  `)
  const binding=api.el('div',{class:'binding'},root)
  const jacket=api.el('section',{class:'page','aria-label':p.title+' · '+brandName})
  const inside=api.el('section',{class:'page inside','aria-label':p.heading})
  const photo=(place,i)=>{
    const list=p.images
    if(list?.length)api.el('img',{src:list[i%list.length],alt:p.alts?.[i]||'',draggable:false},place)
  }
  // The same type is printed in two inks. The photographic vault cuts through both lines.
  const title=place=>api.svg('svg',{class:'headline','aria-hidden':true,preserveAspectRatio:'xMinYMax meet'},place)
  const lower=title(jacket)
  const vault=api.el('div',{class:'vault'},jacket)
  photo(vault,0)
  const upper=title(vault)
  const wording=String(p.title??'').trim()||meta.defaults.title
  const gap=[...wording.matchAll(/\s+/g)].sort((a,b)=>Math.abs(a.index-wording.length*.5)-Math.abs(b.index-wording.length*.5))[0]?.index
  let split
  function letter(w,h){
    const stack=!!gap&&(w<=h||wording.length>17)
    if(stack!==split){
      const rows=stack?[wording.slice(0,gap),wording.slice(gap).trim()]:[wording]
      for(const field of [lower,upper]){
        field.replaceChildren()
        rows.forEach((s,i)=>api.svg('text',{x:0,y:i*176},field,s))
      }
      split=stack
    }
    const width=lower.getBBox?.().width||Math.max(...wording.split(split?/\s+/:/$/).map(x=>x.length))*91
    const box=[-5,-160,width+12,(stack?176:0)+(/[^ ]*[gjpqy]/.test(wording)?218:185)].join(' ')
    upper.setAttribute('viewBox',box);lower.setAttribute('viewBox',box)
  }
  const studio=api.el('h1',{class:'studio'},jacket,brandName)
  if(brandName.length>13)studio.style.letterSpacing='-.057em'
  const lead=api.el('div',{class:'lead'},jacket)
  const phrase=api.el('p',{},lead,p.line)
  if(String(p.line).length>42)phrase.setAttribute('class','long')
  function link(parent,copy,back){
    const button=api.el('button',{type:'button'},parent)
    const line=api.svg('svg',{viewBox:'0 0 42 17',fill:'none','aria-hidden':true},button)
    api.svg('path',{d:back?'M41 8.5H1M10 1L1 8.5 10 16':'M1 8.5H41M32 1L41 8.5 32 16',stroke:'currentColor','stroke-width':1.65},line)
    const span=api.el('span',{},button,copy)
    if(!back)span.style.order='-1'
    return button
  }
  const open=link(lead,'Read the proposal',false)
  const archive=api.el('figure',{class:'archive'},inside)
  photo(archive,1)
  api.el('figcaption',{},archive,p.credit)
  const proposal=api.el('article',{class:'proposal'},inside)
  api.el('h2',{},proposal,p.heading)
  for(const copy of Array.isArray(p.paragraphs)?p.paragraphs:[p.paragraphs])api.el('p',{},proposal,copy)
  const close=link(proposal,'Return to the cover',true)
  const roof=api.transition('winged-concourse',binding,jacket,inside,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,sweep:26,duration:p.duration})
  api.resize(letter)
  root.ownerDocument?.fonts?.ready?.then(()=>{if(!api.signal.aborted)letter(root.clientWidth,root.clientHeight)})
  let position=0
  function seek(t){position=t;roof.seek(t)}
  function show(goal,focus=true){
    const from=position
    if(goal)proposal.scrollTop=0
    api.tween((+p.duration||0)*Math.abs(goal-from),t=>{
      seek(from+(goal-from)*t)
      if(t===1&&focus)(goal?close:open).focus({preventScroll:true})
    })
  }
  api.on(open,'click',()=>show(1))
  api.on(close,'click',()=>show(0))
  api.on(binding,'keydown',e=>{if(e.key==='Escape'&&position>0){e.preventDefault();show(0)}})
  seek(0)
  return {seek,play(){seek(0);show(1,false)}}
}
