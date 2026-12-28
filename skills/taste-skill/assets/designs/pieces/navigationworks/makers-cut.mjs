export const meta={
  id:'makers-cut',title:'Makers’ cut',kind:'component',
  tags:['studio','navigation','wordmark','workshops'],
  use:'Cut an image menu directly into a studio wordmark. Three workshops sit between the two halves.',
  interaction:'Press the wordmark to open it. Tap a workshop or use the arrows and Enter to enter it. Tap the photograph or use Escape to go back.',
  ratio:1.75,
  defaults:{
    paper:'#151714',ink:'#f3f5e7',accent:'#d0ed5c',font:'Archivo, Arial, sans-serif',
    wordmark:'Makers',names:['Clay','Glass','Print'],
    descriptions:['At the wheel','In the flame','Through the screen'],
    images:['@assembly/0','@assembly/9','@assembly/5','@assembly/8'],
    label:'Workshop menu',duration:1150
  }
}
export function mount(root,p,api){
  api.css(`
    .makers,.signature,.half,.half svg,.craft img,.half img,.wash{position:absolute;inset:0;width:100%;height:100%}
    .makers{isolation:isolate;overflow:hidden}
    .makers button{border:0;padding:0;cursor:pointer;background:var(--paper);touch-action:manipulation}
    .half,.craft{overflow:hidden}
    .half{pointer-events:none}
    .half img,.craft img{object-fit:cover;pointer-events:none;user-select:none}
    .half img{opacity:.83}
    .half svg{fill:var(--accent)}
    .half text{font-weight:900;letter-spacing:-.05em}
    .signature:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .craft{position:absolute;display:block;cursor:pointer}
    .wash{pointer-events:none;background:linear-gradient(180deg,#100d0b12 0%,#110f0b2b 40%,#0b0706ad 100%)}
    .craft span{position:absolute;display:block;left:4%;width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;line-height:1.22}
    .craft .name{letter-spacing:-.064em;font-weight:700;transform:translateY(-50%)}
    .craft .description{color:var(--accent);font:500 min(2.6cqw,4.2cqh)/1.4 'Manrope',Arial,sans-serif}
    .craft:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .craft:focus-visible .name{color:var(--accent)}
    @media(hover:hover){
      .craft:hover .name{color:var(--accent)}
      .signature:hover svg{fill:var(--ink)}
    }
    @container(aspect-ratio < 1){.craft .description{font-size:4.5cqw}}
  `)
  const stage=api.el('div',{class:'makers',role:'group','aria-label':p.label},root)
  const cover=api.el('button',{class:'signature',type:'button','aria-label':p.label},stage)
  const halves=[0,1].map(i=>{
    const half=api.el('div',{class:'half','aria-hidden':true},cover)
    api.el('img',{src:p.images[0],alt:'',draggable:false},half)
    const svg=api.svg('svg',{viewBox:'0 0 1200 650',preserveAspectRatio:'none'},half)
    api.svg('text',{x:-12,y:472,'font-size':425,textLength:1224,lengthAdjust:'spacingAndGlyphs'},svg,String(p.wordmark).toUpperCase())
    half.style.clipPath=i?'inset(50% 0 0)':'inset(0 0 50%)'
    return half
  })
  const craft=[0,1,2].map(i=>{
    const name=String(p.names[i]||meta.defaults.names[i])
    const b=api.el('button',{class:'craft',type:'button','aria-label':name},stage)
    const image=api.el('img',{src:p.images[(i+1)%p.images.length],alt:'',draggable:false},b)
    api.el('div',{class:'wash'},b)
    const title=api.el('span',{class:'name'},b,name)
    const caption=api.el('span',{class:'description'},b,p.descriptions[i])
    api.on(b,'click',()=>pick(i))
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&current<0&&expanded)move(true,-1,i)})
    api.on(b,'pointerleave',e=>{if(e.pointerType==='mouse'&&current<0&&expanded)move(true,-1,-1)})
    return {b,image,title,caption}
  })
  let w=1,h=1,current=-1,expanded=false,frame=[0,0,0,0,0,0,0]
  function paint(f){
    frame=f
    const reveal=f[0],opened=f[1]+f[2]+f[3]
    const tall=h>w
    const strip=.039+((tall?.714:.576)-.039)*reveal
    const band=strip+(1-strip)*opened
    halves.forEach((element,i)=>element.style.transform='translateY('+((i?1:-1)*band*50)+'%)')
    let cursor=0
    craft.forEach(({b,image,title,caption},i)=>{
      const own=f[1+i],emphasis=f[4+i]
      const space=(1-opened)/3+own
      const left=tall?0:cursor,top=(1-band)*.5+(tall?cursor*band:0)
      const width=tall?1:space,height=tall?space*band:band
      Object.assign(b.style,{
        left:left*100+'%',top:top*100+'%',width:100*width+'%',height:height*100+'%',
        pointerEvents:expanded?'auto':'none'
      })
      const size=Math.min(.46*height*h,.87*w*width/(title.textContent.length*.62),(.19+.074*own)*h)
      const revealWord=Math.min(1,Math.max(0,2.4*reveal-.66))*Math.min(1,space*5)
      Object.assign(title.style,{
        top:(57+11*(1-reveal)+13*own-6*emphasis)+'%',fontSize:size+'px',opacity:revealWord
      })
      image.style.transform='scale('+(1.14-.09*own-.11*emphasis)+')'
      caption.style.top=(89-3*own)+'%'
      caption.style.opacity=Math.max(0,4*own-3)
      cursor+=space
    })
  }
  function mark(open,index){
    expanded=open
    current=index
    cover.inert=index!==-1
    cover.setAttribute('aria-expanded',String(open))
    cover.setAttribute('aria-label',(open?'Close ':'Open ')+p.label)
    craft.forEach(({b,title,caption},i)=>{
      b.inert=!open||index>=0&&i!==index
      b.setAttribute('aria-expanded',String(index===i))
      b.setAttribute('aria-label',title.textContent+(index===i?', '+caption.textContent+'. Back to menu':''))
    })
  }
  function move(open,index,hover=-1){
    const from=frame
    const target=[Number(open),...craft.map((_,i)=>Number(i===index)),...craft.map((_,i)=>Number(i===hover))]
    const short=expanded===open&&index===current
    mark(open,index)
    api.tween((short?.27:.78)*p.duration,t=>{
      const s=t*t*t*(10+t*(-15+6*t))
      paint(target.map((end,j)=>from[j]+(end-from[j])*s))
    })
  }
  function pick(index){
    const next=index===current?-1:index
    move(true,next)
    if(next>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(cover,'click',e=>{
    move(!expanded,-1)
    if(expanded&&e.detail===0)craft[0].b.focus({preventScroll:true})
  })
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault()
      if(current>=0)move(true,-1)
      else{move(false,-1);cover.focus({preventScroll:true})}
      return
    }
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key]
    if(!step)return
    e.preventDefault()
    const n=craft.findIndex(o=>o.b===e.target)
    const next=n===-1?(step>0?0:2):(n+step+3)%3
    if(current>=0)pick(next)
    else move(true,-1,next)
    craft[next].b.focus({preventScroll:true})
  })
  function seek(t){
    const s=t*t*t*(10+t*(-15+6*t))
    mark(t>.4,-1)
    paint([s,0,0,0,0,0,0])
  }
  api.resize((width,height)=>{w=width;h=height;paint(frame)})
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
