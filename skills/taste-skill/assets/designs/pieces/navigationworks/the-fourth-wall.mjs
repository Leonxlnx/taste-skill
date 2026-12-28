export const meta={
  id:'the-fourth-wall',title:'The fourth wall',kind:'component',
  tags:['architecture','menu','perspective','portfolio'],
  use:'Set four sections of a practice on the walls of a single photographic room.',
  interaction:'Aim at a wall or press its corresponding arrow to see that section. Enter or a tap moves inside. Touch the photograph or press Escape to return.',
  ratio:1.55,
  defaults:{
    paper:'#e7e9e9',ink:'#1c2028',accent:'#193cc3',font:'Anton, Impact, sans-serif',
    names:['Work','Process','Index','Studio'],
    titles:['Built work','Material trials','Project archive','The practice'],
    images:['@city/5','@city/3','@city/6','@city/4'],label:'Architecture menu',duration:1150
  }
}
export function mount(root,p,api){
  api.css(`
    .void{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .wall,.vista{position:absolute;display:block;left:0;top:0;padding:0;border:0;cursor:pointer;background:var(--paper);touch-action:manipulation;overflow:hidden}
    .wall{transform-origin:0 0;backface-visibility:visible}
    .wall svg{display:block;width:100%;height:100%;pointer-events:none}
    .wall text{fill:currentColor;letter-spacing:-.025em}
    .wall:nth-of-type(1){background:color-mix(in srgb,var(--paper),var(--ink) 8%)}
    .wall:nth-of-type(2){background:color-mix(in srgb,var(--paper),var(--ink) 16%)}
    .wall:nth-of-type(4){background:color-mix(in srgb,var(--paper),var(--ink) 24%)}
    .wall[data-active],.wall:focus-visible{color:var(--accent)}
    .wall:focus-visible{outline:2px solid currentColor;outline-offset:-4px}
    .vista{z-index:2;background:var(--ink)}
    .vista:focus-visible{outline:3px solid var(--accent)}
    .vista img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .vista span{position:absolute;bottom:0;left:0;width:100%;z-index:10;padding:1.2em .5em .4em;background:linear-gradient(transparent,#0b0e19b8);color:white;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25;letter-spacing:-.025em;text-transform:uppercase;pointer-events:none}
    @media(hover:hover){.wall:hover{color:var(--accent)}}
  `)
  const room=api.el('div',{class:'void',role:'group','aria-label':p.label},root)
  const walls=[0,1,2,3].map(i=>{
    const name=String(p.names[i]||meta.defaults.names[i])
    const b=api.el('button',{class:'wall',type:'button','aria-label':name},room)
    const svg=api.svg('svg',{viewBox:'0 0 600 200',preserveAspectRatio:'none','aria-hidden':true},b)
    api.svg('text',{x:36,y:170,'font-size':163,textLength:528,lengthAdjust:'spacingAndGlyphs'},svg,name.toUpperCase())
    if(i===2)svg.style.transform='scaleY(-1)'
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&current<0)aim(i,false)})
    api.on(b,'focus',()=>{if(current<0)aim(i,false)})
    api.on(b,'click',()=>commit(i))
    return {b,name}
  })
  const vista=api.el('button',{class:'vista',type:'button'},room)
  const pictures=walls.map((_,i)=>api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},vista))
  const heading=api.el('span',{},vista)
  let W=1,H=1,preview=0,current=-1,frame=[1,0,0,0,0]
  function paint(f){
    frame=f
    const depth=f[4],scale=.495+.34*depth
    const cx=W*(.5+.072*(f[1]-f[3])*(1-depth))
    const cy=H*(.5+.048*(f[2]-f[0])*(1-depth))
    // Divide both projected coordinates by the same depth term. Adjacent walls
    // meet on a straight line from the outside corner to the vanishing point.
    const corners=[[0,0,1,0],[W,0,0,1],[0,H,1,0],[0,H,0,-1]]
    const length=[W,H,W,H]
    const baffle=[H,W,H,W]
    walls.forEach(({b},i)=>{
      const [x,y,ux,uy]=corners[i]
      const h=Math.max(1,baffle[i]*.32)
      const k=(1/scale-1)/h
      const matrix=[ux,uy,0,0,cx*k,cy*k,0,k,0,0,1,0,x,y,0,1]
      Object.assign(b.style,{width:length[i]+.5+'px',height:h+.5+'px',transform:'matrix3d('+matrix.join(',')+')'})
    })
    Object.assign(vista.style,{width:scale*W+'px',height:scale*H+'px',left:cx*(1-scale)+'px',top:cy*(1-scale)+'px'})
    pictures.forEach((img,i)=>{
      const n=f[i]
      img.style.zIndex=String(1+Math.round(7*n))
      img.style.opacity=Math.min(1,2*n)
      img.style.transform='scale('+(1.15-.15*depth+.17*(1-n))+')'
    })
    heading.style.opacity=Math.max(0,3*depth-2)
    heading.style.fontSize=Math.min(.127*H,.76*W/(.57*Math.max(1,heading.textContent.length)))+'px'
    heading.style.transform='translateY('+((1-depth)*24)+'%)'
  }
  function mark(i,inside){
    preview=i;current=inside?i:-1
    walls.forEach(({b},j)=>{
      b.toggleAttribute('data-active',i===j)
      b.setAttribute('aria-expanded',String(j===current))
    })
    heading.textContent=p.titles[i]||walls[i].name
    vista.setAttribute('aria-label',inside?'Return to '+p.label:'Open '+walls[i].name)
  }
  function aim(i,inside){
    const from=frame
    const to=[...walls.map((o,j)=>Number(j===i)),Number(inside)]
    mark(i,inside)
    api.tween((inside||from[4]>.1?.77:.38)*p.duration,t=>{
      const s=t*t*t*(10+t*(-15+6*t))
      paint(to.map((end,j)=>from[j]+(end-from[j])*s))
    })
  }
  function commit(index){
    const enter=current!==index
    aim(index,enter)
    if(enter)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(vista,'click',()=>commit(preview))
  api.on(room,'keydown',e=>{
    if(e.key==='Escape'){aim(preview,false);return}
    const i={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key]
    if(i==null)return
    e.preventDefault()
    if(current>=0&&i!==current)commit(i)
    walls[i].b.focus({preventScroll:true})
  })
  function seek(t){
    const a=Math.min(1,t/.42),b=Math.max(0,(t-.32)/.68)
    const s=a*a*(3-2*a)
    mark(a<.5?0:1,b>0)
    paint([1-s,s,0,0,b*b*(3-2*b)])
  }
  api.resize((w,h)=>{W=w;H=h;paint(frame)})
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
