export const meta={
  id:'two-horizons',title:'Two horizons',kind:'component',ratio:1.75,
  tags:['collage','seascape','mountains','couplets','photography'],
  use:'Pair an upland photograph with a sea photograph to compose a new line of writing. Give each half its own captions and vertical focal points, listed in image order.',
  interaction:'Swipe either photograph independently, tap it or use Left and Right. Move the paper seam with a vertical drag or the Up and Down keys.',
  defaults:{font:'Newsreader, Georgia, serif',paper:'#f4f4fa',ink:'#232940',accent:'#b73f36',
    images:['@alpine/9','@alpine/5','@alpine/0','@coast/0','@coast/7','@coast/9'],
    above:['At last light','Beyond the pass','On the long way down'],
    below:['the swell stands up.','the gulls turn inland.','the rocks go under.'],
    focalPoints:[.65,.46,.58,.52,.49,.61],split:.52,duration:2800}
}
export function mount(root,p,api){
  api.css(`
    .pair{display:grid;grid-template-columns:minmax(0,1fr);position:absolute;inset:0;grid-template-rows:var(--upper) var(--gutter) minmax(0,1fr);isolation:isolate;--gutter:min(16cqh,12cqw);--upper:44%}
    button{display:block;position:relative;min-width:0;min-height:0;overflow:hidden;padding:0;border:0;background:transparent;color:inherit;cursor:pointer}
    .land,.water{touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .land:active,.water:active{cursor:grabbing}
    .land:focus-visible,.water:focus-visible{outline-offset:-6px;outline-color:var(--paper)}
    .land{grid-row:1}.water{grid-row:3}
    .strip{position:absolute;inset:0;overflow:hidden;will-change:transform;pointer-events:none}
    .strip img{width:100%;height:100%;object-fit:cover;display:block;will-change:transform}
    .seam{grid-row:2;display:flex;align-items:center;justify-content:center;min-height:0;position:relative;z-index:2;gap:0}
    .line{display:flex;align-items:center;width:45%;height:84%;font-size:min(4.6cqw,7.4cqh);line-height:1.25;letter-spacing:-.04em;touch-action:pan-y}
    .line span{display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:.06em .1em;will-change:transform}
    .line:hover{color:var(--accent)}
    .line:first-child{justify-content:flex-end}
    .line:focus-visible{outline-offset:-2px}
    .pin{display:grid;place-items:center;width:9%;height:100%;flex:none;cursor:ns-resize;touch-action:pan-x;color:var(--accent)}
    .pin svg{width:56%;max-height:76%}
    .pin:focus-visible{outline-offset:-3px}
    .seam>.rim{position:absolute;left:0;width:100%;height:1.6cqmin;fill:var(--paper);pointer-events:none}
    .rim:first-of-type{bottom:99%}
    .rim:last-of-type{top:99%;transform:rotate(180deg)}
    @container(aspect-ratio < 11/10){
      .pair{--gutter:min(20cqh,25cqw)}
      .seam{display:grid;grid-template-columns:1fr 13%;grid-template-rows:50% 50%;padding-inline:5%}
      .line{grid-column:1;justify-content:start!important;font-size:min(7.7cqw,7cqh);width:100%;height:100%}
      .line:first-child{align-items:flex-end}
      .line:last-of-type{align-items:flex-start}
      .pin{grid-column:2;grid-row:1/3;width:100%}
      .pin svg{width:88%}
    }
  `)
  const list=a=>Array.isArray(a)&&a.length?a.map(String):['']
  const words=[list(p.above),list(p.below)]
  const photos=Array.isArray(p.images)&&p.images.length?p.images:[null]
  const pair=api.el('div',{class:'pair'},root)
  const bands=[0,1].map(i=>api.el('button',{type:'button',class:i?'water':'land'},pair))
  const seam=api.el('div',{class:'seam'},pair)
  const lines=[],handles=[],groups=[]
  let slider
  const wrap=(v,n)=>((v%n)+n)%n
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0))
  const positions=[0,0],active=[-1,-1]
  const opening=clamp(p.split,.28,.72)
  let split=opening,drag=null,adjust=null
  for(let i=0;i<2;i++){
    const line=api.el('button',{type:'button',class:'line'},seam)
    handles.push(line)
    lines.push(api.el('span',{},line))
    if(i===0){
      slider=api.el('div',{class:'pin',tabindex:0,role:'slider','aria-label':'Height of the paper seam','aria-valuemin':28,'aria-valuemax':72,'aria-orientation':'vertical'},seam)
      const mark=api.svg('svg',{viewBox:'0 0 42 46','aria-hidden':true},slider)
      api.svg('path',{d:'M5 18L21 5L37 18L21 12ZM5 28L21 41L37 28L21 34Z',fill:'currentColor'},mark)
      api.svg('path',{d:'M1 23H41',stroke:'currentColor','stroke-width':1.8},mark)
    }
    groups.push(Array.from({length:3},()=>{
      const slot=api.el('div',{class:'strip','aria-hidden':true},bands[i])
      const img=api.el('img',{alt:'',draggable:false},slot)
      return{slot,img,key:-1}
    }))
  }
  for(let n=0;n<2;n++){
    const rim=api.svg('svg',{class:'rim',viewBox:'0 0 1000 12',preserveAspectRatio:'none','aria-hidden':true},seam)
    let d='M0 12'
    for(let i=0;i<=200;i++)d+='L'+(5*i)+' '+(4.6+Math.sin(i*.22+n)*1.6+Math.sin(i*1.41)*1.5+Math.cos(i*.93+n)*1.1).toFixed(2)
    api.svg('path',{d:d+'L1000 12Z'},rim)
  }
  function balance(value){
    split=clamp(value,.28,.72)
    pair.style.setProperty('--upper','calc('+split*100+'% - var(--gutter) * .5)')
    slider.setAttribute('aria-valuenow',Math.round(split*100))
    slider.setAttribute('aria-valuetext',Math.round(split*100)+' percent from the top')
  }
  function show(i,value){
    positions[i]=value
    const n=words[i].length,base=Math.round(value),center=wrap(base,n)
    for(let side=-1;side<=1;side++){
      const index=wrap(base+side,n)+(i?words[0].length:0)
      const frame=groups[i][wrap(base+side,3)],u=base+side-value
      if(frame.key!==index){
        frame.key=index
        const src=photos[index%photos.length]
        if(src)frame.img.src=src
        const point=clamp(p.focalPoints?.[index]??.5,0,1)
        frame.img.style.objectPosition='50% '+(100*point)+'%'
      }
      frame.slot.style.transform='translateX('+(u*100)+'%)'
      frame.img.style.transform='translateX('+(-u*21)+'%) scale(1.02)'
    }
    if(center!==active[i]){
      active[i]=center
      const phrase=words[i][center]
      lines[i].textContent=phrase
      handles[i].title=phrase
      const label=phrase+'. Change '+(i?'sea':'mountain')+' photograph'
      for(const b of [bands[i],handles[i]])b.setAttribute('aria-label',label)
    }
    const turn=value-base
    lines[i].style.transform='translateY('+(-turn*92)+'%)'
    lines[i].style.opacity=1-Math.pow(Math.abs(turn*2),3)
  }
  function step(i,to){
    const from=positions[i]
    const other=1-i
    show(other,Math.round(positions[other]))
    api.tween(p.duration*.31,t=>show(i,from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
    const index=wrap(to,words[i].length)+(i?words[0].length:0)
    root.dispatchEvent(new CustomEvent('select',{detail:{index,band:i},bubbles:true,composed:true}))
  }
  bands.forEach((band,i)=>{
    api.on(band,'pointerdown',e=>{
      if(e.button||drag||adjust!=null)return
      api.stop();drag={i,id:e.pointerId,x:e.clientX,from:positions[i]}
      band.setPointerCapture(e.pointerId)
    })
    api.on(band,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const move=(drag.x-e.clientX)/(band.clientWidth||1)
      show(i,drag.from+clamp(move,-1,1))
    })
    api.on(band,'pointerup',e=>{
      if(e.pointerId!==drag?.id)return
      const move=drag.x-e.clientX
      const target=Math.round(drag.from)+(Math.abs(move)<5?1:Math.abs(move)>band.clientWidth*.11?Math.sign(move):0)
      drag=null;step(i,target)
    })
    api.on(band,'lostpointercapture',()=>{if(drag){drag=null;show(i,Math.round(positions[i]))}})
    for(const node of [band,handles[i]]){
      api.on(node,'click',e=>{if(node!==band||!e.detail)step(i,Math.round(positions[i])+1)})
      api.on(node,'keydown',e=>{
        if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
        e.preventDefault();step(i,Math.round(positions[i])+(e.key==='ArrowRight'?1:-1))
      })
    }
  })
  function place(e){
    const r=pair.getBoundingClientRect()
    balance((e.clientY-r.top)/(r.height||1))
  }
  api.on(slider,'pointerdown',e=>{
    if(e.button||adjust!=null||drag)return
    api.stop();slider.setPointerCapture(adjust=e.pointerId)
  })
  api.on(slider,'pointermove',e=>{if(adjust===e.pointerId)place(e)})
  api.on(slider,'lostpointercapture',()=>{adjust=null})
  api.on(slider,'keydown',e=>{
    const v={ArrowUp:split-.025,ArrowDown:split+.025,Home:.28,End:.72}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();balance(v)
  })
  const ease=t=>.5-.5*Math.cos(Math.PI*clamp(t,0,1))
  function seek(t){
    balance(opening-.09*Math.sin(Math.PI*2*t))
    show(0,ease(t*2.35));show(1,-ease((t-.52)*2.1))
  }
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
