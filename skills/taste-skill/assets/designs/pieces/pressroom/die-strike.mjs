export const meta = {
  id:'die-strike',title:'Die strike',kind:'text',
  tags:['stationery','relief','letterpress'],
  use:'Press a wordmark into tinted cotton stock and examine its raised and recessed edges.',
  interaction:'Press and hold to sink the type. Release to lift it, or use Enter to cycle the press.',
  ratio:1.88,
  defaults:{text:'Maison',paper:'#96b7ac',ink:'#143c39',accent:'#f2fff1',font:'Newsreader, Georgia, serif',duration:1800}
}

export function mount(root,p,api){
  api.css('.stock{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:var(--paper);touch-action:pan-y;cursor:pointer;user-select:none;isolation:isolate}'+
    '.stock:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}'+
    '.stock::before,.stock::after{content:"";position:absolute;inset:0;pointer-events:none}'+
    '.stock::before{background:linear-gradient(126deg,var(--accent),transparent 42%,var(--ink));opacity:.23}'+
    '.stock::after{background:repeating-linear-gradient(11deg,transparent 0 1px,var(--paper) 1.5px 2px,transparent 2.5px 4px),repeating-linear-gradient(103deg,var(--ink) 0 .45px,transparent .65px 2.2px);opacity:.052;mix-blend-mode:multiply}'+
    '.die,.face{position:absolute;white-space:pre;line-height:1;font-family:var(--font);font-weight:600;letter-spacing:-.042em;font-kerning:normal}'+
    '.face{color:transparent;background-clip:text;-webkit-background-clip:text}')
  const stock=api.el('div',{class:'stock',tabindex:0,role:'button','aria-label':p.text+'. Operate the letterpress.'},root)
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const die=api.el('span',{class:'die','aria-hidden':true},stock,word)
  const face=api.el('span',{class:'face','aria-hidden':true},stock,word)
  let width=0,height=0,unit=1,depth=1,light=.26,pressed=false
  const shade=(ink,amount)=>'color-mix(in srgb,'+ink+' '+amount+'%,transparent)'
  function draw(d,l){
    depth=d; light=l
    const amount=Math.abs(d)
    const edge=unit*d, spread=unit*amount
    const cast=(dx,dy,blur,color)=>[dx+'px',dy+'px',blur+'px',color].join(' ')
    const glint=shade('var(--accent)',90*amount)
    const umbra=shade('var(--ink)',66*amount)
    die.style.textShadow=[
      cast(-.66*edge,-.8*edge,.21*spread,glint),
      cast(.66*edge,.88*edge,.22*spread,umbra),
      cast(1.05*edge,1.15*edge,.81*spread,umbra),
      cast(2.4*edge,2.7*edge,2.65*spread,shade('var(--ink)',d>0?42*d:0)),
      cast(-1.6*edge,-1.7*edge,2.3*spread,shade('var(--accent)',41*amount))
    ].join(',')
    const base=22-d*12
    const pigment=n=>'color-mix(in srgb,var(--ink) '+n+'%,var(--paper))'
    const sheen='color-mix(in srgb,var(--accent) '+(14+9*d)+'%,'+pigment(base)+')'
    face.style.backgroundImage='linear-gradient(120deg,'+pigment(base+8)+','+pigment(base+3)+' '+(100*l-36)+'%,'+sheen+' '+(100*l)+'%,'+pigment(base+6)+' '+(100*l+31)+'%,'+pigment(base+14)+')'
    // The cutting edge faces the light only while the metal die is below the sheet.
    face.style.filter='drop-shadow('+cast(.39*edge,.48*edge,.29*spread,umbra)+')'
    const compression='translateY('+((1-d)*unit*.5)+'px) scale('+(1-.008*(1-d))+')'
    face.style.transform=die.style.transform=compression
  }
  function fit(){
    if(!width||!height)return
    die.style.fontSize='200px'
    const sample=Math.max(1,die.offsetWidth)
    const size=Math.min(200*width*.8/sample,height*.56)
    die.style.fontSize=face.style.fontSize=size+'px'
    unit=Math.max(.56,size*.012)
    draw(depth,light)
  }
  function seek(t){
    const u=q=>{const x=Math.max(0,Math.min(1,q));return x*x*(3-2*x)}
    const press=u((t-.05)/.225), rise=u((t-.535)/.42)
    draw(1-2*press+2*rise,.26+.61*u(t/.74)-.61*u((t-.77)/.23))
  }
  function play(){pressed=false;api.tween(p.duration,seek)}
  function setPressure(value){
    const d=depth,l=light
    pressed=value
    api.tween(p.duration*(value?.17:.32),t=>{
      const a=1-(1-t)**3
      draw(d+((value?-1:1)-d)*a,l+((value?.74:.26)-l)*a)
    })
  }
  api.resize((w,h)=>{width=w;height=h;fit()})
  document.fonts.load('600 200px '+p.font,word).then(()=>{if(!api.signal.aborted)fit()}).catch(()=>{})
  api.on(stock,'pointerdown',e=>{if(e.button===0){stock.setPointerCapture(e.pointerId);setPressure(true)}})
  for(const name of ['pointerup','lostpointercapture','pointercancel','blur']){
    api.on(stock,name,()=>{if(pressed)setPressure(false)})
  }
  api.on(stock,'keydown',e=>{
    if(e.key===' '){e.preventDefault();if(!e.repeat)setPressure(true)}
    if(e.key==='Enter'){e.preventDefault();play()}
  })
  api.on(stock,'keyup',e=>{if(e.key===' '&&pressed)setPressure(false)})
  return {seek,play}
}
