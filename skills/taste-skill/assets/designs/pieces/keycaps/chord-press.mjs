export const meta = {
  id:'chord-press',title:'Chord press',kind:'component',ratio:1.75,
  tags:['shortcut','keycaps','command','action'],
  use:'Give a primary keyboard shortcut a physical presence beside a product demo.',
  interaction:'Press anywhere on the chord or activate it with Space or Enter. The modifier leads the second stroke.',
  defaults:{paper:'#e83d33',ink:'#282828',accent:'#fffbed',font:'Manrope, sans-serif',modifier:'command',key:'return',duration:890}
}

export function mount(root,p,api) {
  api.css(`
    .chord{position:absolute;left:50%;top:50%;width:610px;height:340px;transform-origin:center;border:0;padding:0;background:transparent;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
    .chord svg{display:block;width:100%;height:100%;overflow:visible}
    .chord:focus-visible{outline:none}
    .chord:focus-visible .cue{stroke:var(--ink);stroke-width:3}
    .word{font:650 17px var(--font);letter-spacing:-.4px}
  `)
  const modifier=String(p.modifier||'command'),key=String(p.key||'return')
  const hit=api.el('button',{class:'chord',type:'button','aria-label':modifier+' + '+key},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 610 340','aria-hidden':'true'},hit)
  const defs=s('defs',{},svg)
  function linear(id,stops,vertical=false) {
    const g=s('linearGradient',{id:'chord-'+id,x2:vertical?'0%':'100%',y2:vertical?'100%':'0%'},defs)
    stops.forEach(([at,c,o])=>s('stop',{offset:at+'%','stop-color':c,'stop-opacity':o??1},g))
    return 'url(#chord-'+id+')'
  }
  const walls=linear('wall',[[0,'#000',.2],[1,'#fff',.25],[5,'#fff',.05],[8,'#000',.14],[61,'#000',.28],[91,'#000',.32],[96,'#000',.53],[100,'#000',.42]])
  const angle=linear('bevel',[[0,'#fff',.36],[7,'#fff',.14],[44,'#000',.12],[91,'#000',.19],[100,'#fff',.22]],true)
  const cup=linear('cup',[[0,'#000',.12],[18,'#000',.048],[67,'#fff',.035],[100,'#fff',.22]],true)
  const blur=s('filter',{id:'chord-shadow',x:'-50%',y:'-100%',width:'220%',height:'340%'},defs)
  s('feGaussianBlur',{stdDeviation:9},blur)
  const plane=s('g',{transform:'translate(37 150) rotate(-13) skewX(-5)'},svg)
  const box=(el,x,y,w,h,r,fill,extra={})=>s('rect',{x,y,width:w,height:h,rx:r,fill,...extra},el)
  box(plane,-16,-41,557,252,44,'none',{class:'cue'})
  const shadows=s('g',{filter:'url(#chord-shadow)'},plane)
  function sculpt(x,w,color,print,word,isMod) {
    const shade=box(shadows,x+20,50,w-1,151,27,'#310c0b')
    const frame=s('g',{transform:'translate('+x+' 0)'},plane)
    box(frame,3,33,w-6,146,24,'#181515')
    box(frame,9,38,w-18,144,26,'#000',{opacity:.6})
    const part=s('g',{},frame)
    const outer='M 6 18 Q 9 -5 33 -6 H '+(w-33)+' Q '+(w-9)+' -5 '+(w-6)+' 18 L '+w+' 147 Q '+w+' 173 '+(w-25)+' 174 H25 Q0 173 0 147 Z'
    s('path',{d:outer,fill:color},part)
    s('path',{d:outer,fill:walls,stroke:'#151010','stroke-opacity':.3,'stroke-width':1.4},part)
    box(part,6,-6,w-12,146,25,color)
    box(part,6,-6,w-12,146,25,angle)
    box(part,10,-3,w-20,137,22,color,{stroke:'#fff','stroke-opacity':.45,'stroke-width':1.4})
    box(part,10,-3,w-20,137,22,cup)
    const text=s('text',{class:'word',x:29,y:111,fill:print},part,word)
    if(word.length>11) {text.setAttribute('lengthAdjust','spacingAndGlyphs');text.setAttribute('textLength',Math.min(w-56,word.length*7))}
    if(isMod) {
      s('path',{d:'M84 33H126A10 10 0 1 0 116 23V65A10 10 0 1 0 126 55H84A10 10 0 1 0 94 65V23A10 10 0 1 0 84 33Z',transform:'translate(-9 6)',fill:'none',stroke:print,'stroke-width':4.8,'stroke-linejoin':'round'},part)
    } else {
      s('path',{d:'M271 29V53Q271 59 265 59H194 M215 39L194 59L215 79',fill:'none',stroke:print,'stroke-width':7,'stroke-linecap':'round','stroke-linejoin':'round'},part)
    }
    return v=>{
      part.setAttribute('transform','translate(0 '+(-19+21*v)+')')
      shade.setAttribute('y',49-v*14)
      shade.setAttribute('opacity',.52-.26*v)
    }
  }
  const first=sculpt(0,193,p.ink,p.accent,modifier,true)
  const second=sculpt(204,319,p.accent,p.ink,key,false)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  function stroke(t,down,up){
    const u=clamp((t-up)/.27)
    return ease((t-down)/.14)*(1-ease(u*1.9))-.12*Math.sin(Math.PI*clamp((u-.39)/.61))
  }
  function seek(t){first(stroke(t,.03,.69));second(stroke(t,.22,.52))}
  function play(){api.tween(p.duration,seek)}
  api.on(hit,'click',()=>{
    play()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:0},bubbles:true,composed:true}))
  })
  api.resize((w,h)=>hit.style.transform='translate(-50%,-50%) scale('+Math.min(w/610,h/340)+')')
  seek(0)
  return {seek,play}
}
