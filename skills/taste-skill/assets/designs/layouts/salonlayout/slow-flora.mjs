export const meta={
  id:'slow-flora',title:'Slow Flora on skin',kind:'layout',role:'feature',brand:'Slow Flora',
  parts:['crown-glass'],ratio:1.55,tags:['perfumery','accords','glass','botanical'],
  use:'Explore the three stages of a botanical perfume through the changing contents of its crystal flacon.',
  interaction:'Choose a time to see the dominant accord. Move over the bottle to roll the glass lens and tap to change its focus. Arrow keys work on the lens and the time choices.',
  defaults:{brandName:'Slow Flora',paper:'#e8edf0',ink:'#15201d',accent:'#fffdec',font:'"Instrument Serif", Georgia, serif',
    images:['@garden/7','@garden/0','@garden/2'],duration:6600,diameter:.67,
    notes:[['First spray','Fig leaf','A snap of green fig and crushed stems.','#e0eaa7'],
      ['Half an hour','Calla lily','Soft lily petals open in the warmth of skin.','#efb0a1'],
      ['After dusk','Fern moss','Cool fern settles into a bed of oakmoss.','#9fcdc3']]}
}
export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .still{position:absolute;inset:0;isolation:isolate;overflow:hidden;
      background:radial-gradient(ellipse at 38% 36%,var(--accent),transparent 82%),var(--paper)}
    .tint{position:absolute;inset:0;pointer-events:none;background:
      radial-gradient(ellipse at 60% 83%,#fff5 0,transparent 71%),
      linear-gradient(119deg,#fff1,transparent 37%,#1722171e 115%),var(--hue);
      mix-blend-mode:multiply}
    .name{display:contents}
    .name span{position:absolute;top:44%;font-size:min(18cqw,26cqh);line-height:1;letter-spacing:-.061em;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none}
    .name span:first-child{left:18%}.name span:last-child{left:82%}
    .flacon{position:absolute;left:50%;top:4.8%;height:min(71cqh,77cqw);aspect-ratio:500/680;transform:translateX(-50%)}
    .name.solo+.flacon{left:71%}
    .drop-shadow{position:absolute;left:6%;top:96.6%;width:112%;height:5.7%;border-radius:50%;background:#2914057d;filter:blur(.93cqmin);transform:skewX(41deg)}
    .drop-shadow:after{content:'';position:absolute;left:6%;width:140%;top:-105%;height:200%;background:
      radial-gradient(ellipse,#fff9,transparent 35%),radial-gradient(ellipse,#2c361f85,transparent 72%);filter:blur(.86cqmin)}
    .vessel{position:absolute;width:100%;height:100%;left:0;top:0;pointer-events:none;overflow:visible}
    .fluid{position:absolute;inset:26.3% 3.2% 2.2%;
      border-radius:46% 46% 27% 27% / 46% 46% 28% 28%;overflow:hidden;isolation:isolate;background:var(--ink)}
    .bloom{position:absolute;inset:0}
    .fluid:after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;
      box-shadow:inset 0 2.4cqmin 3.8cqmin #f9fcff5e,inset 0 -3cqmin 2.1cqmin #001300a6,inset .55cqmin 0 .4cqmin #fff7,inset -1.2cqmin 0 .9cqmin #0209107d;
      background:linear-gradient(90deg,#26331179,#ffffff50 6%,transparent 13% 88%,#dbfffa55 94%,#0007),linear-gradient(5deg,#0007,transparent 25%)}
    .copy{position:absolute;top:78.5%;left:5%;width:90%;font:400 clamp(18px,min(2.6cqw,3.8cqh),60px)/1.1 var(--font);text-align:center;letter-spacing:-.022em;text-wrap:balance;
      display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .notes{position:absolute;bottom:2.4%;left:15%;right:15%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
    .notes button{min-height:44px;background:transparent;border:0;cursor:pointer;padding:1.1cqh .4cqw 1.5cqh;display:grid;justify-items:center;gap:.45cqh;position:relative}
    .notes b,.notes small{display:block;max-width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
    .notes b{font:400 clamp(22px,min(3.55cqw,5.25cqh),75px)/1.04 var(--font);letter-spacing:-.04em}
    .notes small{font:530 clamp(12px,min(1.2cqw,1.78cqh),32px)/1.2 Manrope,Arial,sans-serif;letter-spacing:.01em}
    .notes button:after{content:'';position:absolute;bottom:0;left:50%;width:42%;height:2px;transform:translateX(-50%) scaleX(0);background:var(--ink);transition:transform .35s ease}
    .notes button[aria-pressed=true]:after{transform:translateX(-50%) scaleX(1)}
    .notes button[aria-pressed=false]:hover:after{transform:translateX(-50%) scaleX(.55)}
    @container (max-aspect-ratio:7/5){
      .flacon{height:65cqw;max-height:70cqh;top:40%;transform:translate(-50%,-50%)}
      .name span{font-size:14.5cqw;top:43%}.name span:first-child{left:13%}.name span:last-child{left:87%}
      .notes{left:8%;right:8%}
    }
    @container (max-aspect-ratio:1/1){
      .name{display:flex;position:absolute;left:0;right:0;top:2%;justify-content:center;gap:.26em;font-size:min(19cqw,11.4cqh)}
      .name span{position:static;transform:none;font-size:inherit;line-height:1}
      .flacon{top:44%;height:min(111cqw,56cqh);max-height:none}
      .name.solo+.flacon{left:50%}
      .copy{top:75%;font-size:clamp(17px,min(5.8cqw,3.5cqh),32px);width:84%;left:8%}
      .notes{left:2%;right:2%;bottom:3.1%}
      .notes b{font-size:clamp(20px,min(7.7cqw,5cqh),45px)}
      .notes small{font-size:clamp(11px,min(3.2cqw,2.1cqh),17px)}
    }
    @container (max-height:490px) and (min-aspect-ratio:1/1){
      .flacon{height:62cqh;top:34%;transform:translate(-50%,-50%)}
      .name span{top:33%;font-size:14cqw}.copy{top:69%}.notes{bottom:1%}
    }
  `)
  const e=api.el,s=api.svg
  const scene=e('div',{class:'still'},root)
  const notes=meta.defaults.notes.map((row,k)=>row.map((v,j)=>String(p.notes?.[k]?.[j]||v)))
  const tints=notes.map(row=>{
    const tint=e('div',{class:'tint'},scene)
    tint.style.setProperty('--hue',row[3])
    return tint
  })
  const brand=e('div',{class:'name',role:'heading','aria-level':2,'aria-label':brandName},scene)
  // Set a two-part name around the bottle, keeping a single word intact beside it.
  const breaks=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
  const middle=brandName.length/2
  const split=breaks.sort((a,b)=>Math.abs(a-middle)-Math.abs(b-middle))[0]
  const parts=split?[brandName.slice(0,split),brandName.slice(split).trim()]:[brandName]
  if(parts.length===1)brand.classList.add('solo')
  const words=parts.map(word=>e('span',{'aria-hidden':true},brand,word))
  const bottle=e('div',{class:'flacon'},scene)
  e('div',{class:'drop-shadow'},bottle)
  const fluid=e('div',{class:'fluid'},bottle)
  const views=notes.map((v,i)=>{
    const plane=e('div',{class:'bloom','aria-label':v[1],role:'group'},fluid)
    const part=api.part('crown-glass',plane,{images:p.images?.length?[p.images[i%p.images.length]]:[],
      paper:v[3],ink:p.ink,accent:p.accent,diameter:p.diameter})
    return {plane,part,angle:null}
  })
  const glass=s('svg',{class:'vessel',viewBox:'0 0 500 680','aria-hidden':true},bottle)
  const defs=s('defs',{},glass)
  const grad=(id,stops,vertical=false)=>{
    const g=s('linearGradient',{id,x1:'0%',x2:vertical?'0%':'100%',y1:'0%',y2:vertical?'100%':'0%'},defs)
    for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g)
  }
  grad('metal',[[0,'#2e271a'],[.047,'#ad8245'],[.12,'#fcf5dd'],[.21,'#ad8747'],[.36,'#fee9ae'],[.49,'#edcc83'],[.54,'#543411'],[.67,'#52401f'],[.79,'#29170a'],[.93,'#c6a567'],[.98,'#ffefcc'],[1,'#482b0c']])
  grad('cut',[[0,'#131d18',.94],[.018,'#91a492',.46],[.034,'#fbfff4',.96],[.09,'#f8ffed',.26],[.22,'#fff',.71],[.356,'#fff',.1],[.52,'#284232',.27],[.85,'#e1f4dd',.84],[.93,'#495146',.5],[.98,'#fff',.94],[1,'#2b3627',.96]])
  grad('polish',[[0,'#fafff8',.8],[.45,'#fafff8',.035],[.89,'#e5fff7',.3],[1,'#fff',.08]],true)
  grad('stopper',[[0,'#050804'],[.14,'#32332b'],[.21,'#0e110a'],[.41,'#292822'],[.58,'#050705'],[.86,'#13130d'],[.95,'#45443c'],[1,'#080906']])
  const path=(d,fill,attrs={})=>s('path',{d,fill,...attrs},glass)
  const layer=(x,y,w,h,r,fill)=>s('rect',{x,y,width:w,height:h,rx:r,fill},glass)
  // The heel of the flacon is a counterform. The live lens stays accessible through the opening.
  const inside='M250 179 C371 179 484 250 484 406 V527 C484 621 442 665 358 665 H142 C58 665 16 621 16 527 V406 C16 250 129 179 250 179Z'
  const outside='M185 117H315 C318 155 323 161 361 174 C464 209 497 283 497 404 V522 Q497 678 363 678 H137 Q3 678 3 522 V404 C3 283 36 209 139 174 C177 161 182 155 185 117Z'
  path(outside+inside,'url(#cut)',{'fill-rule':'evenodd',stroke:'#273528', 'stroke-width':1.4,'stroke-opacity':.52})
  path('M17 392 C19 286 66 222 140 199 Q96 221 66 302 Q41 374 44 513 Q42 588 81 639 Q13 610 17 510Z','url(#polish)')
  path('M30 347C39 273 87 213 157 192Q47 251 30 347Z','white',{opacity:.84})
  path('M468 365Q467 291 431 253Q482 290 476 430Q468 414 468 365Z','white',{opacity:.59})
  path('M37 592C98 696 411 677 465 599C435 678 382 670 229 671Q63 678 37 592Z','url(#cut)')
  path('M92 648Q140 671 340 657Q127 664 92 648Z','white')
  layer(183,104,134,59,12,'url(#metal)')
  layer(181,145,138,9,2,'url(#metal)')
  layer(187,157,126,3,1,'#3b2b18')
  layer(159,100,182,18,8,'url(#metal)')
  const cap=layer(113,6,274,101,30,'url(#stopper)')
  cap.setAttribute('stroke','#080908')
  for(let i=0;i<53;i++){
    const x=118+5.06*i
    const edge=Math.max(Math.abs(x-250)-109,0)
    const y=10+edge*edge*.026
    path('M'+x+' '+y+'V'+(108-y),'none',{stroke:'#050604','stroke-width':2.8})
    path('M'+(x+1.6)+' '+(y+1)+'V'+(108-y),'none',{stroke:'#ffffee','stroke-opacity':.14+.24*Math.exp(-((x-169)**2)/1500),'stroke-width':1.3})
  }
  path('M122 22Q128 6 150 7H351Q366 7 375 16Q364 11 345 11H157Q132 12 122 22Z','#fff',{opacity:.39})
  layer(135,104,230,4,2,'url(#metal)')
  const print=s('g',{fill:'var(--accent)','text-anchor':'middle'},glass)
  const label=s('text',{x:250,y:589,'font-family':'var(--font)','font-size':49,'letter-spacing':-1.6},print,brandName)
  if(brandName!==meta.brand){
    function fitName(){
      const w=root.clientWidth,h=root.clientHeight
      if(!w||!h)return
      const scale=Math.min(1,352/Math.max(1,label.getComputedTextLength()))
      label.setAttribute('transform','translate(250 589) scale('+scale+') translate(-250 -589)')
      if(w<=h){
        words.forEach(word=>{word.style.transform='';word.style.left=''})
        const last=words[words.length-1]
        const width=last.offsetLeft+last.offsetWidth-words[0].offsetLeft
        brand.style.transform='scale('+Math.min(1,w*.92/Math.max(1,width))+')'
      }else{
        brand.style.transform=''
        const side=parts.length===1?w*.48:(w-bottle.offsetWidth)/2
        const size=Math.min(1,(side-w*.04)/Math.max(1,...words.map(word=>word.offsetWidth)))
        words.forEach((word,i)=>{
          word.style.left=(i?w-side/2:side/2)+'px'
          word.style.transform='translate(-50%,-50%) scale('+size+')'
        })
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  s('text',{x:250,y:618,'font-family':'Manrope, sans-serif','font-size':12,'letter-spacing':2.5},print,'EAU DE PARFUM   75 ml')
  const description=e('div',{class:'copy','aria-live':'polite'},scene)
  const nav=e('div',{class:'notes',role:'group','aria-label':'Explore the fragrance over time'},scene)
  let current=0,active=-1
  const controls=notes.map(([time,name],i)=>{
    const btn=e('button',{type:'button'},nav)
    e('small',{},btn,time)
    e('b',{},btn,name)
    api.on(btn,'click',()=>choose(i))
    api.on(btn,'keydown',ev=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return
      ev.preventDefault()
      const index=ev.key==='Home'?0:ev.key==='End'?2:(i+(ev.key==='ArrowLeft'?2:1))%3
      controls[index].focus({preventScroll:true})
      choose(index)
    })
    return btn
  })
  function set(v,orbit){
    current=Math.max(0,Math.min(2,v))
    const to=Math.round(current)
    views.forEach(({plane,part},i)=>{
      const x=Math.max(0,Math.min(1,current-i+1))
      const mix=x*x*(3-2*x)
      plane.style.opacity=i===0?'1':String(mix)
      tints[i].style.opacity=String(1-Math.min(1,Math.abs(current-i)))
      if(orbit!=null){
        const angle=Math.abs(current-i)<=1?orbit:0
        if(views[i].angle!==angle)part.seek(angle)
        views[i].angle=angle
      }
      if(active!==to){
        plane.inert=to!==i
        plane.style.pointerEvents=to===i?'auto':'none'
        controls[i].setAttribute('aria-pressed',String(to===i))
      }
    })
    if(to!==active){description.textContent=notes[to][2];active=to}
  }
  function choose(i){
    const from=current
    api.tween(Math.min(+p.duration*.14,920),t=>set(from+(i-from)*t*t*(3-2*t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  const catchLens=()=>{api.stop();if(current!==active)set(active);views[active].angle=null}
  for(const type of ['pointerdown','keydown','pointermove'])api.on(fluid,type,catchLens,{capture:true})
  const seek=t=>set(2*t,t)
  set(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
