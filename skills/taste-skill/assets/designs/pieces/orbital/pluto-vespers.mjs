export const meta = {
  id:'pluto-vespers',title:'Vespers on Pluto',kind:'component',ratio:1.75,
  tags:['poetry','Pluto','chapter navigation','horizon'],
  use:'Arrange related passages inside the thin blue rim of Pluto’s atmosphere. Each title travels with the rim to meet its passage.',
  interaction:'Pull the names around the arc, tap a neighboring title, or turn the page with the arrow keys.',
  defaults:{paper:'#030407',ink:'#f3f4fd',accent:'#bfdbff',font:'Newsreader, Georgia, serif',
    images:['@cosmos/4'],entries:[
      {name:'Departure',text:'When we left, the sea\nwas still in our ears.'},
      {name:'Distance',text:'How little light it takes\nto draw a world.'},
      {name:'Return',text:'We kept a window open\nall the way home.'},
      {name:'Nightfall',text:'The sky folded itself\ninto a single line.'}
    ],duration:2800}
}

export function mount(root,p,api){
  api.css(`
    .vespers{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden}
    .vespers:active{cursor:grabbing}
    .vespers:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .arm,.arm img,.arm svg,.read{position:absolute;pointer-events:none}
    .arm{top:0;left:50%;transform:translateX(-50%);aspect-ratio:700/394}
    .arm img{width:100%;height:100%;inset:0;object-fit:cover;mix-blend-mode:screen;mask-image:linear-gradient(black 88%,transparent)}
    .arm svg{inset:0;width:100%;height:100%;overflow:visible}
    .arm text{font:500 13px Manrope,Arial,sans-serif;letter-spacing:2.2px;text-transform:uppercase;fill:var(--accent)}
    .read{left:50%;text-align:center;line-height:1.03;letter-spacing:-.036em;font-weight:400;white-space:pre-line;overflow-wrap:anywhere}
  `)
  const entries=p.entries.length?p.entries:meta.defaults.entries,n=entries.length
  const scene=api.el('div',{class:'vespers',role:'slider',tabindex:'0','aria-valuemin':'1','aria-valuemax':n,'aria-label':'Vespers, selected poem'},root)
  const arm=api.el('div',{class:'arm','aria-hidden':'true'},scene)
  api.el('img',{src:p.images[0],alt:'',draggable:false},arm)
  const svg=api.svg('svg',{viewBox:'0 0 700 394'},arm)
  const defs=api.svg('defs',{},svg)
  api.svg('path',{d:'M122 337 A228 228 0 0 1 578 337',id:'vespers-arc'},defs)
  api.svg('path',{d:'M350 70V86 M350 122V147',stroke:'var(--accent)','stroke-width':.85},svg)
  const tabs=entries.map(item=>{
    const word=api.svg('text',{'text-anchor':'middle'},svg)
    const path=api.svg('textPath',{href:'#vespers-arc'},word,item.name)
    if(item.name.length>11){path.setAttribute('textLength',119);path.setAttribute('lengthAdjust','spacingAndGlyphs')}
    return {word,path}
  })
  const poems=entries.map(item=>api.el('div',{class:'read','aria-hidden':'true'},scene,item.text))
  const mod=t=>((t%n)+n)%n
  const first=n===1?0:1
  const gap=.742
  let value=first,current=first,drag,width=1,side=1,top=0
  function move(t){
    value=t
    for(let i=0;i<n;i++){
      const delta=mod(i-t+n/2)-n/2
      const a=Math.abs(delta)
      const opacity=Math.max(0,1-a*.47)*Math.min(1,Math.max(0,n*.5-a)*4)
      tabs[i].path.setAttribute('startOffset',(50+delta*gap*100/Math.PI)+'%')
      tabs[i].word.style.opacity=String(opacity)
      poems[i].style.opacity=String(Math.max(0,1-(a/.53)**3)**1.1)
      poems[i].style.transform='translate(-50%,-50%) translate('+(delta*side*.088)+'px,'+(a*side*.026)+'px)'
    }
    const idx=mod(Math.round(t))
    scene.setAttribute('aria-valuenow',idx+1)
    scene.setAttribute('aria-valuetext',entries[idx].name+'. '+entries[idx].text)
  }
  function choose(step,notify){
    const idx=mod(step)
    if(current!==idx&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:idx},bubbles:true,composed:true}))
    current=idx
  }
  api.resize((w,h)=>{
    width=w;side=Math.min(w*1.54,h*2.12)
    top=Math.max(-h*.065,h*.224-side*.128)
    arm.style.width=side+'px';arm.style.top=top+'px'
    const center=Math.min(h*.688,top+side*.342)
    poems.forEach((poem,i)=>{
      const lines=entries[i].text.split('\n')
      const box=Math.min(side*.535,w*.79)
      poem.style.width=box+'px'
      poem.style.fontSize=Math.min(side*.061,box*2.02/Math.max(1,...lines.map(x=>x.length)),h*.274/lines.length)+'px'
      poem.style.top=center+'px'
    })
    move(value)
  })
  function go(step){
    const start=value
    choose(step,true)
    api.tween(740,t=>move(start+(step-start)*(1-(1-t)**4)))
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,value}
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id===e.pointerId)move(drag.value-(e.clientX-drag.x)/(side*gap*.327))
  })
  api.on(scene,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,b=scene.getBoundingClientRect()
    const offset=(e.clientX-b.left)/b.width-.5
    const target=Math.abs(dx)<4?Math.round(value)+(offset<-.06?-1:1):
      Math.abs(dx)>.045*width&&Math.abs(value-drag.value)<.52?Math.round(drag.value)-Math.sign(dx):Math.round(value)
    drag=null;go(target)
  })
  api.on(scene,'lostpointercapture',()=>{if(drag){drag=null;go(Math.round(value))}})
  api.on(scene,'keydown',e=>{
    const next={ArrowRight:Math.round(value)+1,ArrowLeft:Math.round(value)-1,ArrowUp:Math.round(value)+1,ArrowDown:Math.round(value)-1,Home:0,End:n-1}[e.key]
    if(next==null)return
    e.preventDefault();go(next)
  })
  function seek(t){
    const f=first+(n>1?1:.22)*(.5-.5*Math.cos(t*t*(3-2*t)*Math.PI))
    move(f);choose(Math.round(f),false)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
