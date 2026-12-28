export const meta={
  id:'tangelo-supper-song',title:'Cleo ate my lunch',brand:'Tangelo',kind:'layout',role:'story',
  parts:['concertina-croc'],tags:['read aloud','sound words','fruit','paper engineering'],
  use:'Finish a lunch-time story by matching fruit to the sound a hungry crocodile makes.',
  interaction:'Tap a fruit or drag it to Cleo. Give her snout a tap or pull to take another bite. Read the word on the folds out loud.',
  ratio:1.6,
  defaults:{paper:'#056452',ink:'#fffae4',accent:'#fa5438',font:'Fraunces, Georgia, serif',
    lines:['Cleo bit into my apple.','Cleo munched my pear.','Cleo gulped my grapes.','Cleo slurped my melon.'],
    sounds:['CRUNCH','MUNCH','GULP','SLURP'],duration:1900}
}

export function mount(root,p,api){
  api.css(`
    .lunch{position:absolute;inset:0;isolation:isolate;--lemon:#fae354;--mint:#9edfc1;--key:#161929;--blue:#2442a3;--croc:min(65cqw,117cqh);--dish:min(32.4cqw,58cqh)}
    .words{margin:0;position:absolute;top:7.6%;left:7.6%;width:51%;font-size:min(7.4cqw,11.65cqh);font-weight:680;line-height:.98;letter-spacing:-.035em;word-spacing:.04em;max-width:13.2ch;overflow-wrap:anywhere;text-wrap:balance;transform:rotate(-3.2deg);pointer-events:none}
    .words.long{font-size:min(5.5cqw,9.3cqh);max-width:16ch}
    .croc{position:absolute;left:1.2%;top:63%;width:var(--croc);height:calc(var(--croc)*.515);transform:translateY(-50%)}
    .plate{position:absolute;right:2%;top:48.6%;width:var(--dish);height:var(--dish);transform:translateY(-50%) rotate(7deg);isolation:isolate}
    .china,.prompt,.greenery{position:absolute;pointer-events:none;display:block}
    .china{width:100%;height:100%;inset:0;overflow:visible}
    .prompt{width:100%;top:0;left:0;fill:var(--blue);overflow:visible;font:750 22px 'DM Sans',system-ui,sans-serif;letter-spacing:-.03em}
    .prompt.straight{display:none}
    .fruit{position:absolute;display:grid;place-items:center;isolation:isolate;border:0;background:transparent;padding:0;cursor:grab;width:31%;height:31%;touch-action:pan-y;color:var(--blue);-webkit-tap-highlight-color:transparent;border-radius:48%}
    .fruit:focus-visible{outline:2.5px dashed var(--blue);outline-offset:-2px}
    .fruit:active{cursor:grabbing}
    .fruit>svg{display:block;width:100%;overflow:visible;pointer-events:none;user-select:none;transition:rotate .35s cubic-bezier(.15,.83,.3,1),scale .35s cubic-bezier(.15,.83,.3,1)}
    .fruit.f0{top:22%;left:17%}.fruit.f1{top:22%;right:18%}
    .fruit.f2{top:52%;left:19%}.fruit.f3{top:51%;right:17%}
    .fruit[aria-pressed=false] .bite{display:none}
    @media (hover:hover){.fruit:hover>svg{rotate:-9deg;scale:1.13}}
    .fruit.in-flight{z-index:5;pointer-events:none}
    .fruit.in-flight svg{rotate:0deg;scale:1;transition:none}
    .fruit.in-flight .bite{display:none}
    .greenery{overflow:visible}
    .pool{width:32%;bottom:-1%;left:-1%}
    .banks{width:30%;bottom:-2%;right:-2%}
    .crown{width:22%;right:17.2%;top:-1%}
    .midge{width:7.3%;left:57.6%;top:13%;transform:rotate(-12deg)}
    @container (max-aspect-ratio: 13/10){
      .plate{right:1%;width:34cqw;height:34cqw;top:49%}
      .lunch{--croc:64cqw}
      .words{font-size:7.55cqw;top:12%;left:6.7%}
      .pool{width:44%}.banks{width:37%}
    }
    @container (max-aspect-ratio: 1/1){
      .words{top:6%;left:8.5%;width:81%;font-size:min(11.1cqw,7.15cqh);line-height:.98}
      .words.long{font-size:min(9cqw,5.3cqh)}
      .midge{left:76%;width:14%;top:12%}
      .croc{left:2%;top:47.4%;width:96%;height:47.6%}
      .plate{width:min(96cqw,61cqh);height:min(45cqw,23.4cqh);right:50%;top:84%;transform:translate(50%,-50%) rotate(-3deg)}
      .prompt.round{display:none}
      .prompt.straight{display:block;position:absolute;top:16.5%;width:100%;text-align:center;color:var(--blue);font:730 min(4.55cqw,2.52cqh)/1.1 'DM Sans',system-ui,sans-serif;letter-spacing:-.03em}
      .fruit{width:21%;height:auto;aspect-ratio:1}
      .fruit.f0,.fruit.f1,.fruit.f2,.fruit.f3{top:33%;right:auto}
      .fruit.f0{left:7%}.fruit.f1{left:28%}.fruit.f2{left:49%}.fruit.f3{left:70%}
      .pool{width:47%;bottom:-1.6%}.banks{width:56%}
      .crown{right:-2%;width:32%}
    }
    @container (max-aspect-ratio: 1/1) and (min-aspect-ratio: 3/5){
      .words{top:4.7%;font-size:7.65cqh;left:12%}
      .croc{width:90%;left:5%;top:47%;height:46%}
      .midge{width:10%;left:79%;top:15%}
      .pool,.banks{width:34%}
      .fruit{width:19%}
    }
  `)
  const stage=api.el('section',{class:'lunch','aria-label':'Cleo ate my lunch'},root)
  const pond=api.el('div',{class:'croc'},stage)
  const words=meta.defaults.sounds.map((fallback,i)=>String(p.sounds?.[i]||fallback).toUpperCase().slice(0,9))
  const croc=api.part('concertina-croc',pond,{paper:p.paper,ink:'#161929',accent:'#d7ef5d',tongue:'#ff806e',words,duration:p.duration})
  const story=api.el('h2',{class:'words','aria-live':'polite'},stage)
  const v=api.svg
  const svg=(host,viewBox,cls,attrs={})=>v('svg',{viewBox,class:cls,'aria-hidden':true,...attrs},host)
  const g=(host,transform)=>v('g',{transform},host)
  const path=(host,d,fill,attrs={})=>v('path',{d,fill,...attrs},host)
  const dot=(host,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},host)
  const black='var(--key)',blue='var(--blue)',cream='var(--ink)',red='var(--accent)',green='var(--paper)',mint='var(--mint)',yellow='var(--lemon)'
  const leaf=(host,transform,fill,vein)=>{
    const node=g(host,transform)
    path(node,'M0 0Q-42 -34 -13 -93Q23 -78 19 -38L13 -42L16 -29Q10 -9 0 0Z',fill)
    path(node,'M-3 -3L-10 -81L-5 -54L4 -65L-4 -46L0 -27L11 -45L0 -19L1 -3ZM-6 -30L-18 -62L-5 -38Z',vein)
  }
  const pool=svg(stage,'0 0 368 134','greenery pool')
  const right=svg(stage,'0 0 321 210','greenery banks')
  const top=svg(stage,'0 0 321 119','greenery crown')
  for(const [x,y,a,s] of [[45,167,-38,2.2],[32,156,15,1.67],[58,175,48,1.94],[89,155,72,1.7],[235,165,73,1.42]]){
    leaf(pool,'translate('+x+' '+y+') rotate('+a+') scale('+s+')',a===48||a===-38?mint:black,green)
  }
  for(const [x,y,a,s] of [[276,233,19,2.45],[260,237,-21,1.98],[272,237,-57,2.18],[253,237,-85,1.4],[126,239,-53,1.65]]){
    leaf(right,'translate('+x+' '+y+') rotate('+a+') scale('+s+')',a===-21||a===-85?black:mint,green)
  }
  path(right,'M89 213Q96 173 119 117Q110 159 99 213Z',black)
  path(right,'M110 139Q68 116 78 77L105 95L121 60L134 95L159 83Q148 139 110 139Z',red)
  path(right,'M113 138L108 103L118 123L142 99Z',yellow)
  path(top,'M14 -18Q145 55 317 -22L300 -30Q144 28 14 -25Z',black)
  for(const [x,y,a] of [[135,12,120],[149,11,190],[155,10,242],[200,5,131],[205,3,179]]){
    leaf(top,'translate('+x+' '+y+') rotate('+a+') scale(.91)',a===190||a===131?mint:black,green)
  }
  const bug=svg(stage,'0 0 115 93','greenery midge')
  path(bug,'M45 55Q17 -4 57 8Q78 16 53 53Q77 -3 101 14Q131 35 54 61Z',mint)
  path(bug,'M12 72Q33 41 61 48L95 45Q64 83 12 72Z',yellow)
  path(bug,'M13 68L1 64L13 63L9 51L22 59Q37 43 47 53Q39 72 22 75ZM59 49L54 68L44 70L50 49ZM73 47L70 61L63 65L67 47ZM85 46L81 55L76 59L79 46Z',black)
  dot(bug,29,60,3,cream)
  const plate=api.el('div',{class:'plate',role:'group','aria-label':'Pick Cleo’s next bite'},stage)
  const china=svg(plate,'0 0 400 400','china',{preserveAspectRatio:'none'})
  let scallops=''
  const point=(a,r)=>[200+Math.cos(a)*r,200+Math.sin(a)*r].join(' ')
  for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32
    scallops+=(i?'':'M'+point(0,191))+'Q'+point(a+Math.PI/32,207)+' '+point(a+Math.PI/16,191)
  }
  path(china,scallops+'Z',black,{transform:'translate(-4 7)',opacity:'.36'})
  path(china,scallops+'Z',cream)
  for(let i=0;i<32;i++){
    const mark=g(china,'rotate('+((i+.5)*360/32)+' 200 200)')
    path(mark,'M195 18L200 10L205 18L200 24Z',i%2?blue:red)
  }
  v('circle',{cx:200,cy:200,r:169,fill:'none',stroke:blue,'stroke-width':1.4},china)
  const prompt=svg(plate,'0 0 400 166','prompt round')
  path(prompt,'M54 200A146 146 0 0 1 346 200','none',{id:'cleo-rim'})
  const cue=v('text',{'text-anchor':'middle'},prompt)
  v('textPath',{href:'#cleo-rim',startOffset:'50%'},cue,'Pick Cleo’s next bite.')
  api.el('div',{class:'prompt straight','aria-hidden':'true'},plate,'Pick Cleo’s next bite.')
  const names=['apple','pear','grapes','melon']
  const fruits=names.map((name,i)=>{
    const control=api.el('button',{class:'fruit f'+i,type:'button','aria-label':'Feed Cleo the '+name},plate)
    const frame=svg(control,'0 0 160 160')
    const drawing=g(frame,['rotate(-11 80 80)','rotate(19 80 80)','rotate(15 80 80)','rotate(-12 80 80)'][i])
    if(i===0){
      path(drawing,'M22 84C18 40 56 33 79 46C114 29 155 55 139 106C129 145 108 150 82 140C60 154 27 134 22 84Z',red)
      path(drawing,'M78 52L63 13L75 14L84 52Z',black)
      leaf(drawing,'translate(79 40) rotate(68) scale(.57 .51)',green,mint)
      path(drawing,'M37 78Q36 53 57 53Q44 65 37 78ZM42 88L38 102L36 91Z',cream)
      path(drawing,'M92 123L115 108L102 123ZM107 125L126 110L120 119ZM60 134L68 131L77 136Z',black)
    }else if(i===1){
      path(drawing,'M81 37Q75 8 103 2L110 11Q88 16 86 41Z',black)
      leaf(drawing,'translate(81 26) rotate(-65) scale(.59)',green,mint)
      path(drawing,'M54 55C54 17 102 13 107 53C112 80 139 84 135 118C126 164 30 157 27 116C24 84 48 81 54 55Z',yellow)
      path(drawing,'M38 115Q32 95 59 80Q43 93 38 115ZM59 73L65 49L65 63Z',cream)
      for(const [x,y] of [[90,94],[111,102],[93,116],[115,124],[74,127],[108,89],[91,69],[104,113],[77,104]])dot(drawing,x,y,2.1,green)
      path(drawing,'M70 145L79 136L86 145Z',black)
    }else if(i===2){
      path(drawing,'M82 53L96 6L84 2L76 29Q35 6 46 28Q57 37 58 26Q57 32 49 26Q44 15 74 35L69 56Z',black)
      leaf(drawing,'translate(89 32) rotate(90) scale(.85 .55)',green,mint)
      for(const [x,y,r] of [[74,128,19],[91,106,22],[54,102,21],[114,75,22],[82,79,23],[42,72,24],[99,48,21],[61,49,21],[76,93,22]]){
        dot(drawing,x,y,r,blue)
        path(drawing,'M'+(x-12)+' '+y+'q-1 -13 11 -13l-6 7Z',mint)
        path(drawing,'M'+x+' '+(y+17)+'q10 -4 16 -14q-1 13 -16 14Z',black)
      }
    }else{
      path(drawing,'M9 96L93 12L152 112Q68 200 9 96Z',green)
      path(drawing,'M14 90L92 12L144 101Q70 175 14 90Z',mint)
      path(drawing,'M20 84L93 12L140 92Q77 155 20 84Z',red)
      for(const [x,y,a] of [[79,60,33],[107,91,-22],[86,100,8],[54,84,38],[71,88,21],[99,68,1]]){
        path(g(drawing,'translate('+x+' '+y+') rotate('+a+')'),'M0 -7Q9 7 0 7Q-8 7 0 -7Z',black)
      }
      path(drawing,'M50 133L66 142L62 136ZM95 139L110 132L108 137Z',black)
    }
    const bite=g(drawing,['translate(137 79)','translate(131 103)','translate(120 58)','translate(94 15) rotate(-90)'][i])
    bite.setAttribute('class','bite')
    path(bite,'M21 -31Q-6 -36 -11 -21Q-38 -19 -29 2Q-46 22 -21 27Q-20 45 13 42L30 19Z',cream)
    for(const [x,y] of [[15,-26],[4,-33],[16,-13]])dot(bite,x,y,2.4,i===2?blue:red)
    return control
  })

  let current=-1,sequence=[0,1,2,3],drag=null,flyer=null
  function choose(i,signal=false){
    if(i===current)return
    current=i
    const phrase=p.lines?.[i]||meta.defaults.lines[i]
    story.textContent=String(phrase).replace('my ','my\u00a0')
    story.classList.toggle('long',String(phrase).length>26)
    fruits.forEach((f,j)=>f.setAttribute('aria-pressed',String(i===j)))
    if(signal)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function clear(){
    if(!flyer)return
    flyer.style.removeProperty('transform')
    flyer.classList.remove('in-flight')
    flyer=null
  }
  function order(start,next){
    const s=[start,next,...[0,1,2,3].filter(i=>i!==start&&i!==next)]
    if(s.some((v,i)=>sequence[i]!==v)){
      sequence=s
      croc.update({words:s.map(index=>words[index])})
    }
  }
  function destination(item){
    const a=item.getBoundingClientRect(),b=pond.getBoundingClientRect()
    const slant=b.width<b.height*1.12
    const x=b.left+b.width*(slant?.78:.92)-a.left-a.width*.5
    const y=b.top+b.height*(slant?.23:.39)-a.top-a.height*.5
    const angle=(stage.clientWidth<=stage.clientHeight?-3:7)*Math.PI/180
    return [x*Math.cos(angle)+y*Math.sin(angle),y*Math.cos(angle)-x*Math.sin(angle)]
  }
  function present(i,a,b,q,notify=false,origin=[0,0]){
    const t=Math.min(1,q/.57)
    const f=t*t*(3-2*t)
    if(t<1){
      flyer=fruits[i]
      flyer.classList.add('in-flight')
      const x=origin[0]+(a-origin[0])*f,y=origin[1]+(b-origin[1])*f-Math.sin(t*Math.PI)*stage.clientHeight*.089
      flyer.style.transform='translate('+x+'px,'+y+'px) rotate('+(-96*f)+'deg) scale('+(1-f**3)+')'
    }else clear()
    const jaw=Math.max(0,(q-.2)/.8)
    croc.seek(jaw)
    choose(jaw<.43?sequence[0]:sequence[1],notify)
  }
  function feed(i,origin){
    api.stop();clear()
    order(current,i)
    const [a,b]=destination(fruits[i])
    api.tween(p.duration*.68,q=>present(i,a,b,q,true,origin))
  }
  fruits.forEach((f,i)=>{
    api.on(f,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();clear()
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,offset:null}
      f.setPointerCapture(e.pointerId)
    })
    api.on(f,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(Math.hypot(dx,dy)<6&&!drag.offset)return
      const angle=(stage.clientWidth<=stage.clientHeight?-3:7)*Math.PI/180
      drag.offset=[dx*Math.cos(angle)+dy*Math.sin(angle),dy*Math.cos(angle)-dx*Math.sin(angle)]
      flyer=f
      f.classList.add('in-flight')
      f.style.transform='translate('+drag.offset[0]+'px,'+drag.offset[1]+'px)'
    })
    api.on(f,'pointerup',e=>{
      if(drag?.id!==e.pointerId)return
      const b=pond.getBoundingClientRect(),offset=drag.offset
      drag=null
      if(!offset||(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom))feed(i,offset||[0,0])
      else clear()
    })
    api.on(f,'pointercancel',()=>{drag=null;clear()})
    api.on(f,'click',e=>{if(!e.detail)feed(i)})
  })
  api.on(pond,'pointerdown',()=>{api.stop();clear()},true)
  api.on(pond,'keydown',()=>{api.stop();clear()},true)
  api.on(pond,'select',e=>{
    e.stopPropagation()
    const index=sequence[e.detail.index]
    if(index!=null)choose(index,true)
  })
  choose(0)
  let target
  api.resize(()=>{target=null})
  function seek(t){
    if(flyer&&flyer!==fruits[1])clear()
    order(0,1)
    if(!target){clear();target=destination(fruits[1])}
    if(t===0){clear();choose(0);croc.seek(0)}
    else present(1,...target,t)
  }
  return{seek,play:()=>{clear();api.tween(p.duration,seek)}}
}
