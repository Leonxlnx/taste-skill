export const meta={
  id:'eventail-soie',title:'Éventail de soie',kind:'component',ratio:1.55,
  tags:['accessory','portrait','fold','pleats'],
  use:'Print a portrait across the pleats of a folding hand fan.',
  interaction:'Spread the sticks by moving away from the pin. Tap or use the arrow keys to fold the fan.',
  defaults:{paper:'#ca3824',ink:'#221a1a',accent:'#e5b97a',font:'Bodoni Moda, Georgia, serif',images:['@fashion/4'],text:'MÉRIDIENNE',alt:'Monochrome portrait in round mirrored glasses',duration:2450}
}
export function mount(root,p,api) {
  api.css(`
    .fan{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;
      background:linear-gradient(123deg,#fff1,transparent 41%,#3e000019),var(--paper)}
    .fan:active{cursor:grabbing}.fan:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .fan svg{width:100%;height:100%;pointer-events:none;display:block}
    .blades{filter:drop-shadow(.3cqmin 1.1cqmin .63cqmin #18060836) drop-shadow(1.1cqmin 3.8cqmin 1cqmin #2b03032c)}
    .inlay{font:600 19px var(--font);letter-spacing:5px}
  `)
  const fan=api.el('div',{class:'fan',role:'slider','aria-label':'Fan spread, '+p.alt,'aria-valuemin':'0','aria-valuemax':'100',tabindex:0},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':'true'},fan),defs=s('defs',{},svg)
  function gradient(id,colors) {
    const g=s('linearGradient',{id},defs)
    colors.forEach(([offset,color,opacity=1])=>s('stop',{offset,'stop-color':color,'stop-opacity':opacity},g))
  }
  gradient('lacquer',[[0,'#060404'],[.16,'var(--ink)'],[.25,'#776256'],[.4,'var(--ink)'],[1,'#0f0b0b']])
  gradient('pin',[[0,'#735234'],[.2,'var(--accent)'],[.41,'#fff2ca'],[.79,'var(--accent)'],[1,'#a17849']])
  gradient('tassel',[[0,'#111'],[.35,'#594239'],[.56,'var(--ink)'],[1,'#070405']])
  const base=s('g',{class:'blades'},svg)
  const cord=s('g',{},base)
  s('path',{d:'M-8 20 Q-25 55 0 121 Q27 61 8 20',stroke:'var(--ink)','stroke-width':6,fill:'none'},cord)
  s('path',{d:'M-6 28 Q-22 60 0 121 Q23 61 8 23',stroke:'var(--accent)','stroke-dasharray':'1 5','stroke-width':2,fill:'none'},cord)
  s('path',{d:'M-12 148 Q-28 225 -32 312 Q-3 329 32 312 Q21 196 12 148Z',fill:'url(#tassel)'},cord)
  for(let i=-13;i<=13;i++)s('path',{d:'M'+i+' 151 Q'+(i*1.1)+' 185 '+(i*2.7)+' '+(316+Math.sin(7*i)*6),fill:'none',stroke:i%3===0?'#ead3b0':'#060403','stroke-opacity':i%3===0?.37:1,'stroke-width':1.2},cord)
  s('ellipse',{cx:0,cy:134,rx:22,ry:27,fill:'url(#tassel)'},cord)
  for(const [y,width,h] of [[108,19,12],[144,33,13],[160,32,4]])s('rect',{x:-width/2,y,width,height:h,fill:'url(#pin)',rx:2},cord)
  const fold=s('g',{},base),sticks=s('g',{},fold),silk=s('g',{},fold)
  const print=s('g',{id:'panel-print'},defs)
  s('rect',{x:-1010,y:-1010,width:2020,height:1010,fill:'var(--ink)'},print)
  s('image',{x:-1000,y:-1638,width:2000,height:3000,preserveAspectRatio:'xMidYMid slice',href:p.images?.[0]},print)
  const R=1000,blades=36,max=1.345
  function ray(angle,r) {return [Math.sin(angle)*r,-Math.cos(angle)*r]}
  function wedge(a,b,r,s) {return 'M'+ray(a,r)+'L'+ray(b,r)+'L'+ray(b,s)+'L'+ray(a,s)+'Z'}
  const leaves=Array.from({length:blades},(_,i)=>{
    const a=(i*2/blades-1)*max,b=((i+1)*2/blades-1)*max
    const clip=s('clipPath',{id:'gore'+i},defs)
    s('path',{d:wedge(a-.0006,b+.0006,377,R)},clip)
    const panel=s('g',{},silk)
    s('use',{href:'#panel-print','clip-path':'url(#gore'+i+')'},panel)
    const shade=s('path',{d:wedge(a,b,377,R),fill:i%2?'#060104':'#fff9ef'},panel)
    s('path',{d:'M'+ray(a,377)+'L'+ray(a,R),stroke:i%2?'#fff':'#000','stroke-width':1.75,opacity:.32},panel)
    for(const [r,h] of [[377,13],[402,2],[977,2],[992,8]])s('path',{d:wedge(a-.0004,b+.0004,r,r+h),fill:'var(--accent)',opacity:i%2?.72:1},panel)
    return {a,b,panel,shade}
  })
  const ribs=Array.from({length:blades/2+1},()=>{
    const stick=s('g',{},sticks)
    s('path',{d:'M-9 24 Q-4 -87 -14 -424 H14 Q4 -87 9 24 Z',fill:'url(#lacquer)',stroke:'#110f0d'},stick)
    s('path',{d:'M0 -325V-223 M0 -194V-178 M-5 -207L0 -218L5 -207L0 -197Z',stroke:'var(--accent)','stroke-width':2,fill:'var(--accent)'},stick)
    return stick
  })
  const guards=[0,1].map((_,i)=>{
    const g=s('g',{},fold)
    s('rect',{x:-19,y:-1008,width:38,height:1055,rx:16,fill:'url(#lacquer)',stroke:'#160d0a','stroke-width':3},g)
    s('rect',{x:-12.5,y:-1000,width:25,height:1037,rx:11,fill:'none',stroke:'var(--accent)','stroke-width':1.3},g)
    for(const y of [-968,-948,-188,-166])s('path',{d:'M-18 '+y+'h36',stroke:'url(#pin)','stroke-width':7},g)
    if(i===1)s('text',{class:'inlay',transform:'translate(6 -530) rotate(-90)','text-anchor':'middle',textLength:Math.min(556,Math.max(90,18*String(p.text).length)),lengthAdjust:'spacingAndGlyphs',fill:'var(--accent)'},g,p.text)
    return g
  })
  for(const [r,fill] of [[30,'#171313'],[25,'url(#pin)'],[17,'#483022'],[14,'url(#pin)'],[5,'#fffadd']])s('circle',{r,fill},fold)
  let amount=.91,contact=null,w=1,h=1,r=1,ox=0,oy=0
  const clamp=x=>Math.min(1,Math.max(0,x)),degrees=180/Math.PI
  function draw(value,swing=0) {
    amount=clamp(value)
    const spread=.41+(max-.41)*amount
    const turn=(1-amount)*-.43
    fold.setAttribute('transform','rotate('+(turn*degrees)+')')
    cord.setAttribute('transform','rotate('+(13+Math.sin(amount*3)*7+swing)+')')
    guards.forEach((g,i)=>g.setAttribute('transform','rotate('+((i?1:-1)*spread*degrees)+')'))
    ribs.forEach((g,i)=>g.setAttribute('transform','rotate('+((i*4/blades-1)*spread*degrees)+')'))
    // Each pleat is a linear map between the pair of paper edges hinged at the pin.
    leaves.forEach(({a,b,panel,shade},i)=>{
      const [x,y]=ray(a,R),[z,j]=ray(b,R)
      const depth=10*(1.55-amount)
      const [X,Y]=ray(a*spread/max,R-(i%2?depth:0)),[Z,J]=ray(b*spread/max,R-(i%2?0:depth))
      const q=x*j-z*y
      panel.setAttribute('transform','matrix('+[(X*j-Z*y)/q,(Y*j-J*y)/q,(Z*x-X*z)/q,(J*x-Y*z)/q,0,0].join(' ')+')')
      shade.setAttribute('opacity',(i%2?.32:.126)*(1.36-amount*.57)+.06*Math.sin((a+turn)*2.1))
    })
    fan.setAttribute('aria-valuenow',Math.round(amount*100))
  }
  api.resize((W,H)=>{
    w=W||1;h=H||1
    r=Math.min(w*.498,h*.715)
    ox=w*.5;oy=h*.5+.34*r
    base.setAttribute('transform','translate('+[ox,oy]+') scale('+r/1000+')')
    draw(amount)
  })
  function go(to) {
    const start=amount,delta=clamp(to)-start
    api.tween(315+Math.abs(delta)*470,t=>draw(start+delta*(1-(1-t)**3),Math.sin(t*7)*19*delta*(1-t)))
  }
  api.on(fan,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop()
    const b=fan.getBoundingClientRect()
    contact={x:e.clientX,y:e.clientY,direction:e.clientX-b.left<ox?-1:1,amount}
    fan.setPointerCapture(e.pointerId)
  })
  api.on(fan,'pointermove',e=>{
    if(!contact||!fan.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-contact.x
    if(Math.abs(dx)>3)contact.moved=true
    if(contact.moved)draw(contact.amount+dx*contact.direction/(r*.76))
  })
  api.on(fan,'pointerup',()=>{if(contact&&!contact.moved)go(amount>.58?.04:1);contact=null})
  api.on(fan,'lostpointercapture',()=>contact=null)
  api.on(fan,'keydown',e=>{
    const v={Home:0,End:1,ArrowRight:amount+.1,ArrowUp:amount+.1,ArrowLeft:amount-.1,ArrowDown:amount-.1,' ':amount>.58?.04:1,Enter:amount>.58?.04:1}
    if(Object.hasOwn(v,e.key)){e.preventDefault();go(v[e.key])}
  })
  function seek(t) {
    const x=t<.37? .91-.87*Math.sin(t/.37*Math.PI*.5)**2 : .04+.96*Math.sin((t-.37)/.63*Math.PI*.5)**2
    draw(x,Math.sin(t*4*Math.PI)*Math.sin(t*Math.PI)*17)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
