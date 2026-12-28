export const meta={
  id:'yard-roundhouse',title:'Roundhouse',kind:'layout',brand:'Yard Editions',role:'gallery',ratio:1.55,
  parts:['slackline-cinema','negative-carrier'],tags:['railways','archive','photography','film'],
  use:'Browse a hanging length of film and read a photographic essay about railway work in the American Midwest.',
  interaction:'Pull the film or use the arrow keys to advance a frame. Open the essay to read the full plates, then use the arrows or swipe to turn the page. Escape returns to the cover.',
  defaults:{paper:'#e84b3e',ink:'#161712',accent:'#fff2d6',font:'Anton, Impact, sans-serif',
    title:'Roundhouse',byline:'Jack Delano',years:'1942–43',source:'Library of Congress',duration:4100,
    images:[3,0,4,2,9,6,7,1,5,8].map(i=>'@people/'+i),
    plates:[
      {title:'The switch',date:'February 1943',note:'A switchman grips a lever in the Indiana Harbor Belt yard. Above him, a red signal stands out against the blue.'},
      {title:'James Lynch',date:'December 1942',note:'His goggles rest above his glasses. The same light catches the edge of each lens and the brim of his cap.'},
      {title:'Proviso',date:'December 1942',note:'Two men face the camera inside the roundhouse. Against all that black iron, a red neckerchief holds the light.'},
      {title:'A fire indoors',date:'December 1942',note:'Light cuts across a Chicago and North Western roundhouse in long green shafts. A small flame burns on the other side of the room.'},
      {title:'Under the engine',date:'December 1942',note:'At Chicago’s 40th Street shops, a young worker looks out through the bars of a locomotive. In his gloved hand, a spanner catches the flash.'},
      {title:'The shop windows',date:'December 1942',note:'A grid of light reaches across the shop floor. On the boiler at 40th Street, you can just make out the number 164.'},
      {title:'At the controls',date:'December 1942',note:'In Chicago, a signal operator stands with a pencil poised above his clipboard. The amber lamp behind him is on.'},
      {title:'Lunch in Clinton',date:'April 1943',note:'It’s five past twelve in the Iowa roundhouse. One woman drinks from a jar. A single orange sits among the lunch pails.'},
      {title:'On the boiler',date:'April 1943',note:'High against an open sky, workers lean into the curve of a Chicago and North Western locomotive to scrub it clean.'},
      {title:'Two watches',date:'March 1943',note:'A conductor and an engineer compare watches at Corwith yard in Chicago. Steam drifts over the snow at their feet.'}
    ]}
}

export function mount(root,p,api){
  const plates=p.images.map((_,i)=>p.plates?.[i]??meta.defaults.plates[i%meta.defaults.plates.length])
  api.css(`
    .binding,.cover,.reader,.rail,.heading,.credit,.photo{position:absolute;inset:0}
    .cover,.reader{width:100%;height:100%;overflow:hidden}
    .cover{background:var(--paper)}
    .heading{inset:3.3cqh 3.5cqw auto;width:93cqw;height:35cqh;overflow:visible}
    .heading text{font-family:var(--font);letter-spacing:-.021em;fill:var(--ink)}
    .rail{width:100%;height:89%;top:3%;z-index:1}
    .rail:focus-within{outline:2px solid var(--ink);outline-offset:-3px}
    .credit,.reader{font-family:Archivo, Arial, sans-serif}
    .credit{inset:auto 4.3cqw 3.9cqh;display:flex;align-items:center;justify-content:space-between;gap:4cqw;
      max-height:15cqh;overflow:auto;scrollbar-width:thin;z-index:2;letter-spacing:-.057em;font-weight:720;
      font-size:min(3.55cqw,5.55cqh);line-height:1;padding:.12em 0;overflow-wrap:anywhere}
    .credit div{display:flex;align-items:center;gap:.75em}
    .wheel{width:1.48em;height:1.1em;fill:currentColor;flex:none}
    button{display:flex;align-items:center;gap:.63em;cursor:pointer;background:transparent;
      border:0;padding:.28em .1em;letter-spacing:-.048em;font-weight:620;line-height:1.05;outline-offset:-2px}
    button svg{flex:none;width:1.9em;height:1.13em;fill:currentColor;transition:translate .24s}
    button:hover span{text-decoration:underline;text-decoration-thickness:.06em;text-underline-offset:.16em}
    .open{font-size:.77em;flex:none}
    .open:hover svg,.next:hover svg{translate:.23em}
    .reader{background:var(--ink);color:var(--accent)}
    .photo{inset:4cqh 13cqw 27cqh;width:74cqw;height:69cqh;display:block;object-fit:contain;touch-action:pan-y;
      max-width:none;user-select:none;transition:opacity .15s}
    .turn,.back{position:absolute;font-size:min(2.42cqw,4.4cqh)}
    .turn{top:38.5%;transform:translateY(-50%);padding:.5em;min-height:44px}
    .turn.prev{left:2.5cqw}
    .turn.next{right:2.5cqw}
    .prev svg,.back svg{transform:rotate(180deg)}
    .prev:hover svg,.back:hover svg{translate:-.23em}
    .back{top:4.7cqh;left:4cqw;font-size:min(1.7cqw,2.7cqh);gap:.45em}
    .back svg{width:1.3em}
    .legend{position:absolute;inset:76cqh 10cqw 2.8cqh;overflow:auto;scrollbar-width:thin;text-align:center;padding:1cqh 0}
    .title{display:flex;justify-content:center;align-items:baseline;gap:1em;font-size:min(3.3cqw,5.45cqh);line-height:1;
      font-weight:690;letter-spacing:-.055em;overflow-wrap:anywhere}
    .date{font-size:.56em;font-weight:450;letter-spacing:-.04em}
    p{margin:1.8cqh auto 0;max-width:62ch;font:420 min(1.94cqw,3.15cqh)/1.22 Newsreader,Georgia,serif;
      text-wrap:balance;letter-spacing:-.014em;overflow-wrap:anywhere}
    @container (aspect-ratio < 1){
      .heading{inset:4cqh 5cqw auto;width:90cqw;height:41cqh}
      .rail{width:154%;left:-27%;top:16%;height:70%}
      .credit{inset:auto 6cqw 4cqh;flex-direction:column;align-items:stretch;gap:1.2cqh;
        max-height:21cqh;font-size:min(7.5cqw,4.9cqh);padding:.35em 0 .1em}
      .credit div{justify-content:space-between;gap:.3em}
      .credit .open{justify-content:space-between;min-height:44px;font-size:.81em}
      .photo{inset:11% 4% auto;width:92%;height:49%}
      .legend{inset:62% 6% 13%;padding:0}
      .title{font-size:min(7.7cqw,4.34cqh);flex-direction:column;align-items:center;gap:.28em}
      p{font-size:min(4.85cqw,2.73cqh);margin-top:1.45cqh;line-height:1.18}
      .turn{top:auto;bottom:2.5cqh;transform:none;font-size:min(6.6cqw,4cqh)}
      .back{top:3cqh;left:5cqw;font-size:min(5.2cqw,3cqh);min-height:38px}
    }
  `)
  const binding=api.el('div',{class:'binding'},root)
  const byline=String(p.byline??'').trim(),years=String(p.years??'').trim()
  const source=String(p.source??meta.defaults.source).trim()
  const cover=api.el('section',{class:'cover','aria-label':[p.title,byline].filter(Boolean).join(' by ')})
  const description=[byline?'Photographs by '+byline:'Photographs',source].filter(Boolean).join(', ')
  const reader=api.el('section',{class:'reader','aria-label':description})
  const cut=api.transition('negative-carrier',binding,cover,reader,{paper:p.accent,ink:p.ink,accent:p.paper})
  const heading=api.svg('svg',{class:'heading',preserveAspectRatio:'none','aria-hidden':true},cover)
  const title=String(p.title).toUpperCase()
  api.resize((w,h)=>{
    const tall=w<h
    const row=tall&&title.length>5
    let at=Math.round(title.length/2)
    if(title.includes(' ')){
      const blanks=Array.from(title,(ch,i)=>ch===' '?i:-1).filter(i=>i>0)
      for(const i of blanks)if(Math.abs(i-title.length/2)<Math.abs(at-title.length/2)||at===Math.round(title.length/2))at=i
    }
    const rows=row?[title.slice(0,at).trim(),title.slice(at).trim()]:[title]
    heading.setAttribute('viewBox','0 0 1000 '+(row?404:203))
    heading.replaceChildren()
    rows.forEach((s,i)=>api.svg('text',{x:0,y:183+i*201,'font-size':207,textLength:1000,lengthAdjust:'spacingAndGlyphs'},heading,s))
  })
  const rail=api.el('div',{class:'rail'},cover)
  const film=api.part('slackline-cinema',rail,{paper:'transparent',ink:p.ink,accent:p.accent,
    images:p.images,duration:p.duration*.65})
  const credit=api.el('div',{class:'credit'},cover)
  const by=api.el('div',{},credit)
  const wheel=api.svg('svg',{class:'wheel',viewBox:'0 0 84 60','aria-hidden':true},by)
  api.svg('path',{'fill-rule':'evenodd',d:'M0 10H19C29 -3 55 -3 65 10H84L77 17H60A22 22 0 1 0 60 43H77L84 50H65C55 63 29 63 19 50H0L7 43H24A22 22 0 0 1 24 17H7ZM42 14A16 16 0 1 1 42 46A16 16 0 1 1 42 14M42 25A5 5 0 1 0 42 35A5 5 0 1 0 42 25'},wheel)
  if(byline)api.el('span',{},by,byline)
  if(years)api.el('span',{},by,years)
  function action(box,cls,name,label){
    const button=api.el('button',{class:cls,type:'button','aria-label':name},box)
    if(label&&cls!=='back')api.el('span',{},button,label)
    const arrow=api.svg('svg',{viewBox:'0 0 55 31','aria-hidden':true},button)
    api.svg('path',{d:'M0 13H43L33 3 37 0 54 15.5 37 31 33 28 43 18H0Z'},arrow)
    if(cls==='back')api.el('span',{},button,label)
    return button
  }
  const open=action(credit,'open','Read the photo essay','Read the photo essay')
  const photo=api.el('img',{class:'photo',draggable:false},reader)
  const back=action(reader,'back','Back to cover','Cover')
  const previous=action(reader,'turn prev','Previous photograph')
  const next=action(reader,'turn next','Next photograph')
  const legend=api.el('div',{class:'legend','aria-live':'polite','aria-atomic':'true'},reader)
  const line=api.el('div',{class:'title'},legend)
  const subject=api.el('span',{},line)
  const when=api.el('span',{class:'date'},line)
  const note=api.el('p',{},legend)
  let index=-1,value=0,swipe
  if(plates.length<2){previous.hidden=next.hidden=true;previous.style.display=next.style.display='none'}
  function show(n,announce=true){
    if(!plates.length)return
    const i=((n%plates.length)+plates.length)%plates.length
    if(i===index)return
    index=i
    const item=plates[i]
    photo.src=p.images[i];photo.alt=item.title
    subject.textContent=item.title
    when.textContent=item.date??''
    when.hidden=!when.textContent.trim()
    note.textContent=item.note??''
    legend.scrollTop=0
    if(announce)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function project(t){
    value=t
    cut.seek(t)
    cover.inert=t>=.54;reader.inert=t<.54
  }
  function go(to){
    const from=value
    api.tween(Math.abs(to-from)*p.duration*.35,t=>{
      project(from+(to-from)*t)
      if(t===1)(to?back:open).focus({preventScroll:true})
    })
  }
  api.on(open,'click',()=>go(1))
  api.on(back,'click',()=>go(0))
  api.on(previous,'click',()=>show(index-1))
  api.on(next,'click',()=>show(index+1))
  api.on(reader,'keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();go(0);return}
    const n={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:plates.length-1}[e.key]
    if(Number.isInteger(n)){e.preventDefault();show(n)}
  })
  api.on(photo,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    swipe={x:e.clientX,id:e.pointerId}
    photo.setPointerCapture(e.pointerId)
  })
  api.on(photo,'pointerup',e=>{
    if(swipe?.id!==e.pointerId)return
    const dx=e.clientX-swipe.x
    if(Math.abs(dx)>28)show(index-Math.sign(dx))
    swipe=null
  })
  api.on(photo,'lostpointercapture',()=>{swipe=null})
  for(const name of ['keydown','pointerdown'])api.on(rail,name,()=>{api.stop();project(0)},true)
  function seek(t){
    film.seek(Math.min(1,t/.65))
    show(0,false)
    project(Math.max(0,Math.min(1,(t-.65)/.35)))
  }
  show(0,false);project(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
