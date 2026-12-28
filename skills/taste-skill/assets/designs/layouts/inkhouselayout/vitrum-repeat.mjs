export const meta={
  id:'vitrum-repeat',title:'From lamp to repeat',brand:'Vitrum',kind:'layout',role:'chooser',
  tags:['decorative arts','stained glass','pattern design','SVG'],parts:['trellis-dissection'],ratio:1.55,
  use:'Isolate a piece of a Tiffany lampshade, then unfold a new ornamental repeat based on its shape. Take home one seamless vector tile.',
  interaction:'Choose leaf, grapes or trellis. Open the patterned border, change the repeat size and save the tile. Escape returns to the shade.',
  defaults:{brandName:'Vitrum',paper:'#0d1d1b',ink:'#ffefc9',accent:'#deb875',font:'"Instrument Serif",Georgia,serif',
    images:['@studio/6'],title:'Grape Trellis',credit:'Tiffany Studios, c. 1905–10',duration:3400}
}

// One four-way joint at the corners and one rosette at the centre.
function tile(api,field,p,motif){
  const element=(parent,tag,attrs)=>api.svg(tag,attrs,parent)
  const path=(parent,d,fill,stroke=p.paper,thick=2)=>element(parent,'path',{d,fill,stroke,'stroke-width':thick,'stroke-linejoin':'round','stroke-linecap':'round'})
  const dot=(parent,cx,cy,r,fill,stroke=p.paper)=>element(parent,'circle',{cx,cy,r,fill,stroke,'stroke-width':1.9})
  const base=element(field,'g',{})
  element(base,'rect',{x:0,y:0,width:200,height:200,fill:p.paper})
  const tones=[['#356957','#799841','#ccd061','#e6df87'],['#773c43','#b96041','#ed995b','#ffe19d'],['#26433e','#568782','#d3ac74','#ffe0a2']][motif]
  for(let i=0;i<4;i++){
    const g=element(base,'g',{transform:'rotate('+i*90+' 100 100)'})
    // Quarter flowers share a common stem across both edges.
    path(g,'M0 0H69Q57 35 28 28Q35 57 0 69Z','#25493c')
    path(g,'M0 0H28Q22 21 0 28Z',tones[1])
    path(g,'M0 0H15A15 15 0 0 1 0 15Z',tones[3])
    path(g,'M8 8C33 18 43 2 72 6C68 29 30 55 8 8Z','#336453')
    path(g,'M8 8C18 33 2 43 6 72C29 68 55 30 8 8Z','#547564')
    path(g,'M9 10Q41 38 63 9M9 10Q38 41 9 63','none',p.accent,.95)
    path(g,'M28 28Q59 18 71 50Q74 73 97 91Q78 77 50 71Q18 59 28 28Z',tones[0])
    path(g,'M30 30C53 30 48 52 72 72C52 48 30 53 30 30Z',p.accent)
    dot(g,42,42,3.8,tones[3])
    if(motif===0){
      path(g,'M100 7C88 23 62 12 70 41C60 41 54 53 70 67Q72 81 100 97Q128 81 130 67C146 53 140 41 130 41C138 12 112 23 100 7Z',tones[1])
      path(g,'M100 8Q104 28 130 41Q111 37 100 58Q88 37 70 41Q98 25 100 8Z',tones[2])
      path(g,'M70 42Q65 62 100 75Q135 62 130 42Q105 57 100 78Q95 57 70 42Z',tones[3])
      path(g,'M100 10V96M100 61Q103 43 123 31M100 61Q97 43 77 31M100 83Q115 65 134 57M100 83Q85 65 66 57','none',p.paper,1.3)
      path(g,'M100 10Q106 0 121 0H79Q93 0 100 10Z',p.accent)
    }else if(motif===1){
      path(g,'M100 0C91 24 60 3 62 39Q79 28 100 43Q121 28 138 39C140 3 100 24 100 0Z','#7d9457')
      path(g,'M96 94Q99 35 100 22Q84 16 70 32M100 22Q116 16 130 32','none',p.accent,1.7)
      for(let row=0;row<4;row++)for(let col=0;col<4-row;col++){
        const x=100+(col-(3-row)/2)*17,y=37+row*14.5+Math.abs(x-100)*.095
        dot(g,x,y,9.3,tones[(row*2+col)%3])
        dot(g,x-2.8,y-2.9,2.1,tones[3],'none')
      }
    }else{
      path(g,'M55 0H72L141 64L132 75Z',tones[2])
      path(g,'M145 0H128L59 64L68 75Z',tones[1])
      path(g,'M87 0H113L100 13Z',tones[3])
      path(g,'M62 0L96 32M138 0L64 68M106 42L136 70','none',p.ink,.9)
      path(g,'M100 46L124 69L100 97L76 69Z',tones[0])
      path(g,'M100 55L114 69L100 84L86 69Z',tones[2])
      path(g,'M100 56L100 83L87 69Z',tones[3])
    }
  }
  path(base,'M100 85L115 100L100 115L85 100Z',p.accent)
  dot(base,100,100,7.6,tones[0])
  dot(base,100,100,3.6,tones[3])
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .room{position:absolute;inset:0;--selvage:min(18cqw,26cqh);--label:min(1.6cqw,2.7cqh)}
    .lamp{position:absolute;inset:0 var(--selvage) 0 0}
    .wall{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    button{border:0;background:none;cursor:pointer;padding:0;touch-action:manipulation}
    .unroll{position:absolute;inset:0 0 0 auto;width:var(--selvage);display:grid;place-items:center}
    .unroll:focus-visible{outline-offset:-5px}
    .seal{position:relative;width:min(91%,20cqh);aspect-ratio:1;display:grid;place-items:center;isolation:isolate;transition:transform .32s ease}
    .seal svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    .seal span{display:block;font-size:min(2.7cqw,4.35cqh);line-height:.95;letter-spacing:-.02em}
    .unroll:hover .seal,.unroll:focus-visible .seal{transform:scale(1.07)}
    .tools{position:absolute;inset:auto 0 0;min-height:14%;padding:2.6cqh 4cqw;background:var(--paper);display:flex;align-items:center;gap:3.3cqw;font-size:var(--label)}
    .tools strong{flex:1;font-size:min(4.2cqw,6.9cqh);font-weight:400;line-height:1.05;letter-spacing:-.03em}
    .tools button{font:500 1em/1.2 Manrope,Arial,sans-serif;letter-spacing:-.018em;padding:.57em 0;min-height:min(45px,9cqh);text-underline-offset:.25em}
    .tools button:hover,.tools button:focus-visible{color:var(--accent);text-decoration:underline}
    .tools button:last-child{color:var(--accent)}
    [hidden]{display:none}
    @container(max-aspect-ratio: 11/10){
      .room{--selvage:min(21cqh,39cqw);--label:min(3.9cqw,2.35cqh)}
      .lamp{inset:0 0 var(--selvage)}
      .unroll{inset:auto 0 0;width:100%;height:var(--selvage)}
      .seal{width:min(19.8cqh,36cqw)}
      .seal span{font-size:min(6.6cqw,3.65cqh)}
      .tools{display:grid;grid-template-columns:repeat(3,1fr);gap:1cqh 2cqw;padding:2.5cqh 3cqw}
      .tools strong{font-size:min(9cqw,6cqh);text-align:center;grid-column:1/-1;grid-row:1}
    }
  `)
  const room=api.el('section',{class:'room','aria-label':brandName+' stained glass studies'},root)
  const host=api.el('div',{class:'lamp'},room)
  const lamp=api.part('trellis-dissection',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,title:p.title,credit:p.credit,duration:p.duration*.76})
  const wall=api.svg('svg',{class:'wall','aria-hidden':'true'},room)
  const pattern=api.svg('pattern',{id:'vitrum-ornament',patternUnits:'userSpaceOnUse',viewBox:'0 0 200 200'},api.svg('defs',{},wall))
  api.svg('rect',{width:'100%',height:'100%',fill:'url(#vitrum-ornament)'},wall)
  const unroll=api.el('button',{class:'unroll',type:'button','aria-expanded':false},room)
  const seal=api.el('span',{class:'seal'},unroll)
  const face=api.svg('svg',{viewBox:'0 0 160 160','aria-hidden':'true'},seal)
  for(const s of [1,.93])api.svg('path',{d:'M80 1Q99 19 121 19Q126 37 141 39Q141 61 159 80Q141 99 141 121Q126 123 121 141Q99 141 80 159Q61 141 39 141Q34 123 19 121Q19 99 1 80Q19 61 19 39Q34 37 39 19Q61 19 80 1Z',transform:'translate(80 80) scale('+s+') translate(-80 -80)',fill:'var(--paper)',stroke:'var(--accent)','stroke-width':s===1?1.5:.65},face)
  const words=api.el('span',{},seal,'Open')
  api.el('br',{},words)
  api.el('span',{},words,'repeat')
  const tools=api.el('div',{class:'tools',hidden:''},room)
  const back=api.el('button',{type:'button'},tools,'← Shade')
  const caption=api.el('strong',{},tools)
  const scale=api.el('button',{type:'button'},tools,'Smaller')
  const save=api.el('button',{type:'button'},tools,'Save SVG ↓')
  let current=-1,w=1,h=1,open=false,small=false,extent=0,url
  function select(index){
    if(current===index||![0,1,2].includes(index))return
    current=index
    pattern.replaceChildren()
    tile(api,pattern,p,current)
    const name=['Leaf','Grape','Trellis'][index]
    caption.textContent=name+' repeat'
    unroll.setAttribute('aria-label','Open the '+name.toLowerCase()+' repeat')
  }
  function paint(value){
    extent=value
    const vertical=w>1.1*h
    const edge=vertical?Math.min(.18*w,.26*h):Math.min(.21*h,.39*w)
    const across=vertical?w:h
    const side=Math.max(1,Math.round(edge*(1+extent*(small?-.3:.47))))
    const start=(across-edge)*(1-extent)
    wall.style.clipPath=vertical?'inset(0 0 0 '+start+'px)':'inset('+start+'px 0 0)'
    pattern.setAttribute('width',side);pattern.setAttribute('height',side)
    pattern.setAttribute('x',Math.round((w-side+(vertical?start:0))*.5))
    pattern.setAttribute('y',Math.round((h-side+(vertical?0:start))*.5))
  }
  function unfold(next){
    const from=extent
    open=next
    host.inert=open
    unroll.hidden=open
    unroll.setAttribute('aria-expanded',String(open))
    tools.hidden=!open
    ;(open?back:unroll).focus({preventScroll:true})
    api.tween(Math.min(680,p.duration*.24),t=>paint(from+(Number(next)-from)*t*t*(3-2*t)))
  }
  api.on(unroll,'click',()=>unfold(true))
  api.on(back,'click',()=>unfold(false))
  api.on(scale,'click',()=>{
    small=!small
    scale.textContent=small?'Larger':'Smaller'
    paint(extent)
  })
  api.on(room,'keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();unfold(false)}})
  api.on(host,'select',e=>{api.stop();paint(0);select(e.detail?.index)})
  for(const event of ['pointerdown','keydown'])api.on(host,event,()=>{api.stop();paint(0)},true)
  api.on(save,'click',()=>{
    const svg=api.svg('svg',{width:400,height:400,viewBox:'0 0 200 200'})
    api.svg('title',{},svg,caption.textContent)
    tile(api,svg,p,current)
    const file=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'})
    if(url)URL.revokeObjectURL(url)
    url=URL.createObjectURL(file)
    const imprint=brandName.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,48).replace(/^-+|-+$/g,'')||'repeat'
    const anchor=api.el('a',{href:url,download:imprint+'-'+['leaf','grapes','trellis'][current]+'.svg',hidden:''},room)
    anchor.click();anchor.remove()
  })
  select(0)
  api.resize((width,height)=>{w=width;h=height;paint(extent)})
  function seek(t){
    if(open){open=false;host.inert=false;tools.hidden=true;unroll.hidden=false;unroll.setAttribute('aria-expanded','false')}
    if(extent!==0)paint(0)
    lamp.seek(t)
    select(t<=.21?0:t<=.745?1:2)
  }
  return {seek,play:()=>api.tween(p.duration,seek),destroy(){if(url)URL.revokeObjectURL(url)}}
}
