export const meta={
  id:'bindery-pairs',title:'Bindery pairs',kind:'component',tags:['imposition','book design','pagination','print production'],
  use:'Trace any page of an eight-page saddle-stitched booklet onto its sheet, side and printer’s spread.',
  interaction:'Choose page order or print order. Click a page or focus it and press Enter to trace it to the other view. The arrows explore pages and Escape returns to reading order.',
  ratio:1.55,
  defaults:{paper:'#dededa',ink:'#171818',accent:'#c5f352',font:'Archivo, system-ui, sans-serif',
    images:['@city/1','@city/3','@city/7','@city/0','@city/4'],title:'FORM',duration:2300}
}
export function mount(root,p,api){
  api.css(`
    .table{position:absolute;inset:0;user-select:none;--note:min(1.65cqw,2.85cqh);font-variant-numeric:tabular-nums}
    button{cursor:pointer;background:none;padding:0;border:0}
    nav{position:absolute;inset:2% 0 auto;height:10%;display:flex;justify-content:center;align-items:center;gap:2.1em;font-size:calc(var(--note) * 1.12)}
    nav button{display:inline-flex;gap:.55em;align-items:center;opacity:.6;font-weight:550;letter-spacing:-.03em;padding:.6em 0;white-space:nowrap}
    nav svg{width:1.45em}
    nav button:hover,nav button[aria-pressed=true]{opacity:1}
    nav button[aria-pressed=true]{box-shadow:0 2px var(--ink)}
    .leaf{position:absolute;left:0;top:0;width:var(--w);height:var(--h);text-align:left;overflow:visible;transform-origin:center}
    .leaf:focus-visible{outline-color:var(--ink);outline-offset:3px}
    .surface{position:absolute;inset:0;overflow:hidden;background:#fdfdf6;box-shadow:0 .2cqh .55cqh #1413131a,0 .6cqh 1.4cqh #1413130d}
    .leaf:hover .surface,.leaf.current .surface{outline:2px solid var(--ink);outline-offset:2px}
    .surface svg{position:absolute;inset:0;width:100%;height:100%;display:block}
    .surface img{position:absolute;display:block;object-fit:cover;pointer-events:none;filter:grayscale(100%) contrast(1.09)}
    .folio,.signature{position:absolute;text-align:center;white-space:nowrap;font-size:var(--note);line-height:1.1;letter-spacing:-.02em}
    .folio{top:105%;left:0;right:0;font-weight:560}
    .signature{transform:translateX(-50%);pointer-events:none;font-size:calc(var(--note) * .85);white-space:nowrap}
    .fold{position:absolute;z-index:11;width:1px;background:#14131336;pointer-events:none}
    .fold:before,.fold:after{content:'';position:absolute;left:0;width:1px;height:2%;bottom:101.75%;background:var(--ink)}
    .fold:after{bottom:auto;top:101%}
    @container(max-aspect-ratio:1.15){.table{--note:min(3.2cqw,3.05cqh)}nav{gap:1.5em}}
  `)
  const table=api.el('div',{class:'table'},root), nav=api.el('nav',{'aria-label':'Booklet order'},table)
  const controls=['Page order','Print order'].map((name,i)=>{
    const button=api.el('button',{type:'button'},nav)
    const icon=api.svg('svg',{viewBox:'0 0 28 20',stroke:'currentColor',fill:'none','stroke-width':1.6,'aria-hidden':true},button)
    api.svg('path',{d:i?'M2 2h24v16H2ZM14 0v20M3 9h10M15 9h10':'M2 2h10v16H2ZM16 2h10v16H16Z'},icon)
    api.el('span',{},button,name)
    return button
  })
  const imposed=[7,0,1,6,5,2,3,4], side=['Outer front','Outer back','Inner front','Inner back']
  const photos=p.images?.length?p.images:meta.defaults.images
  const ink='var(--ink)',acid='var(--accent)',white='#fdfdf6'
  const pages=Array.from({length:8},(_,i)=>{
    const button=api.el('button',{class:'leaf',type:'button'},table)
    const surface=api.el('div',{class:'surface','aria-hidden':true},button)
    const folio=api.el('span',{class:'folio'},button,i+1)
    const plate=(n,x=0,y=0,w=160,h=204)=>{
      const img=api.el('img',{src:photos[n%photos.length],alt:'',draggable:'false'},surface)
      Object.assign(img.style,{left:x/1.6+'%',top:y/2.04+'%',width:w/1.6+'%',height:h/2.04+'%'})
    }
    const svg=api.svg('svg',{viewBox:'0 0 160 204',preserveAspectRatio:'none',fill:ink},surface)
    const type=(x,y,size,copy,color=ink,width,weight=550)=>api.svg('text',{x,y,fill:color,'font-size':size,'letter-spacing':-size*.055,'font-weight':weight,textLength:width,lengthAdjust:width?'spacingAndGlyphs':null},svg,copy)
    const shape=(d,fill=ink)=>api.svg('path',{d,fill},svg)
    if(i===0){
      surface.style.background=acid
      type(6,43,47,p.title,ink,146,800)
      type(8,57,8,'Studies in concrete')
      for(let k=0;k<11;k++)api.svg('ellipse',{cx:85,cy:144,rx:38+k*4,ry:81-k*6,transform:'rotate(-26 85 144)',fill:'none',stroke:ink,'stroke-width':2.8},svg)
    }else if(i===1){
      plate(0,0,23,147,168)
      type(8,15,9,'Corner windows, Paris')
      type(8,200,6,'One slab above another')
    }else if(i===2){
      type(8,32,31,'The edge',ink,128,680)
      type(8,60,31,'of a city',ink,111,680)
      const lines=['At the corner a band of','windows follows the street.','The floor above takes the','same turn. From the other','side, all that weight looks','as thin as a line.']
      lines.forEach((s,j)=>type(31,108+j*12,9.3,s,ink,null,480))
      shape('M8 80h144v1H8Z')
      type(8,195,7,'I.     Paris')
    }else if(i===3){
      plate(1)
      type(5,190,77,'(  )',acid,148,540)
    }else if(i===4){
      surface.style.background=ink
      plate(2,22,10,116,129)
      type(9,173,29,'A stair',white,92,630)
      type(9,190,10,'Cologne, from below',white)
    }else if(i===5){
      surface.style.background=acid
      plate(3,0,0,160,131)
      type(7,161,29,'Open',ink,76,670)
      type(7,190,29,'to the sky',ink,136,670)
    }else if(i===6){
      plate(4)
      shape('M0 10h98v18H0Z',white)
      type(6,22,9,'La Coste, France')
    }else{
      surface.style.background=ink
      for(let j=0;j<7;j++)shape('M'+(15+j*16)+' 47h12l-64 110h-12Z',acid)
      type(9,191,13,p.title,acid,38,800);type(112,191,11,'Vol. 1',acid)
    }
    surface.appendChild(svg)
    return {button,folio,surface}
  })
  const folds=side.map((text)=>({stem:api.el('div',{class:'fold'},table),title:api.el('div',{class:'signature'},table,text)}))
  let progress=0,w=0,h=0,selected=-1,goal=0
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(1-Math.cos(Math.PI*clamp(x)))*.5
  function pose(t){
    progress=t
    const width=Math.min(w*.204,h*.29), height=Math.min(width*1.52,h*.335)
    const gap=Math.min(w*.024,h*.037)
    const dy=Math.min(height*1.27,h*.42)
    const page=(i,print)=>{
      const k=print?imposed.indexOf(i):i
      const x=k%4,s=x<2?-1:1
      return [w/2+(x-2)*width+(print?s*gap*1.35:(x-1.5)*gap),h*.522-height/2+(k<4?-.5:.5)*dy]
    }
    table.style.setProperty('--w',width+'px');table.style.setProperty('--h',height+'px')
    const reveal=ease((t-.8)/.2)
    controls.forEach((el,i)=>el.setAttribute('aria-pressed',String((t>=.5?1:0)===i)))
    pages.forEach(({button,folio},i)=>{
      const [x0,y0]=page(i,false),[x1,y1]=page(i,true)
      const u=ease((t-(i%4)*.042)/.874),arc=Math.sin(Math.PI*u),dir=(i%2?1:-1)
      const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u
      button.style.transform='translate3d('+x+'px,'+(y-dir*height*arc*.17)+'px,0) rotate('+(dir*arc*5)+'deg) scale('+(1-.16*arc)+')'
      button.style.zIndex=String(i===selected?10:1+Math.round(arc*6)+i%3)
      button.classList.toggle('current',selected===i)
      const target=imposed.indexOf(i)
      button.setAttribute('aria-label','Page '+(i+1)+', '+side[Math.floor(target/2)]+', '+(target%2?'right':'left')+'. Trace to '+(t>.5?'page':'print')+' order.')
      folio.style.transform='translateX('+((target%2?1:-1)*36*reveal)+'%)'
      folio.style.opacity=String(1-arc*.9)
    })
    folds.forEach(({stem,title},i)=>{
      const [x,y]=page(imposed[2*i],true)
      stem.style.opacity=title.style.opacity=String(reveal)
      stem.style.height=height+'px'
      stem.style.left=title.style.left=x+width+'px'
      stem.style.top=y+'px'
      title.style.top=y+height*1.055+'px'
    })
  }
  function change(to,index=-1){
    const from=progress
    selected=index;goal=to
    api.tween(860*Math.abs(to-from),t=>{
      pose(from+(to-from)*t)
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:selected<0?to:selected,imposed:!!to,page:selected<0?null:selected+1},bubbles:true,composed:true}))
    })
  }
  controls.forEach((button,i)=>api.on(button,'click',()=>change(i)))
  pages.forEach(({button},i)=>{
    api.on(button,'click',()=>change(1-goal,i))
    api.on(button,'keydown',e=>{
      const dir={ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4}[e.key]
      if(e.key==='Escape'){e.preventDefault();change(0);return}
      if(!dir)return
      e.preventDefault()
      const index=(goal?imposed.indexOf(i):i)+dir
      if(index<0||index>=8)return
      pages[goal?imposed[index]:index].button.focus({preventScroll:true})
    })
  })
  api.resize((width,height)=>{w=width;h=height;pose(progress)})
  function seek(t){selected=-1;goal=t>=.5?1:0;pose(clamp((t-.06)/.83))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
