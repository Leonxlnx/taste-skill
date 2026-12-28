export const meta={
  id:'brayer-track',title:'Brayer track',kind:'text',ratio:1.9,
  tags:['printmaking','roller','knockout'],
  use:'Roll a broad band of ink across a word, keeping the letters in bare paper.',
  interaction:'Pull the roller sideways or use the arrow keys to ink the paper. Tap or press Enter for a full pass.',
  defaults:{text:'BLOCK',paper:'#f4f4e3',ink:'#d92f24',accent:'#192329',font:'"Archivo","Arial Black",sans-serif',duration:1990}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.brayer{display:block;width:100%;height:100%;background:none;border:none;padding:0;cursor:grab;outline-offset:-4px;touch-action:pan-y;user-select:none}.brayer:active{cursor:grabbing}.brayer svg{width:100%;height:100%;display:block}.brayer text{font-size:165px;letter-spacing:-.06em;font-weight:900;font-stretch:85%}')
  const button=api.el('button',{class:'brayer',type:'button','aria-label':copy+' — roll printing ink'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button),defs=api.svg('defs',{},svg)
  const ink='var(--ink)',paper='var(--paper)',dark='var(--accent)'
  const path=(g,d,fill,props)=>api.svg('path',{d,fill,...props},g)
  const rect=(g,x,y,width,height,fill,rx=0)=>api.svg('rect',{x,y,width,height,fill,rx},g)
  const trace=(g,d,stroke,w=1,opacity=1)=>path(g,d,'none',{stroke,'stroke-width':w,opacity})
  // Style both impressions directly. An SVG use instance may lose its ancestor's text rules.
  const impression=(parent,style)=>api.svg('text',{'text-anchor':'middle','font-size':165,'font-weight':900,
    'letter-spacing':'-.06em','font-stretch':'85%',...style},parent,copy)
  const base=api.svg('g',{},svg)
  const outline=impression(base,{fill:'none',stroke:dark,'stroke-width':1.4,opacity:.59})
  const gate=api.svg('clipPath',{id:'brayer-front'},defs),front=path(gate,'M0 0','black')
  const rolled=api.svg('g',{'clip-path':'url(#brayer-front)'},svg)
  const block=path(rolled,'M0 0',ink)
  const ridges=trace(rolled,'M0 0',ink,2.1,.84)
  const fibres=trace(rolled,'M0 0',paper,1.3,.57)
  const type=impression(rolled,{fill:paper})
  const flecks=api.svg('pattern',{id:'brayer-pore',patternUnits:'userSpaceOnUse',width:149,height:83},defs)
  let seed=127543
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),f=x=>x.toFixed(2)
  for(const [w,n,o] of [[.42,341,.54],[.84,129,.48],[1.6,19,.52]]){
    let d=''
    for(let i=0;i<n;i++)d+='M'+f(rand()*149)+' '+f(rand()*83)+'l'+f(.5+rand()**3*6)+' '+f(rand()-.65)
    trace(flecks,d,paper,w,o)
  }
  const printGrain=path(rolled,'M0 0','url(#brayer-pore)')
  function grad(id,colors,vert=false){
    const g=api.svg('linearGradient',{id:'brayer-'+id,x1:0,x2:vert?0:1,y1:0,y2:vert?1:0},defs)
    for(const [offset,c,o=1] of colors)api.svg('stop',{offset,'stop-color':c,'stop-opacity':o},g)
    return 'url(#brayer-'+id+')'
  }
  const brass=grad('brass',[[0,'#705432'],[.11,'#aa8d64'],[.25,'#ede2b8'],[.48,'#d7c497'],[.76,'#987450'],[.97,'#472f23']])
  const wood=grad('wood',[[0,'#522318'],[.09,'#b45426'],[.33,'#f3a761'],[.59,'#cb6b33'],[.88,'#884423'],[1,'#481c17']],true)
  const rubber=grad('rubber',[[0,'#2b0d0e',.86],[.1,'#2a0a11',.5],[.25,'#481519',.12],[.47,'#ffffff',.12],[.57,'#fff4d8',.32],[.7,'#fff',.055],[.85,'#370b13',.33],[1,'#0c090b',.92]])
  const tool=api.svg('g',{},svg)
  const shade=rect(tool,-51,-117,128,252,'#2e1818',16)
  shade.setAttribute('opacity',.125)
  const handle=api.svg('g',{},tool)
  path(handle,'M69 -27L107 -27Q131 -14 161 -24C217 -40 260 -34 260 0C260 34 218 40 158 24Q128 14 107 27L69 27Z',wood,{stroke:'#522415','stroke-width':1.4})
  trace(handle,'M114 -14Q140 -8 181 -18T246 -11M108 -9Q135 -4 171 -9T240 -15M121 11Q148 7 172 14T246 15','#77341f',1.45,.78)
  trace(handle,'M109 -15Q138 -7 166 -17T228 -19','#ffe8cb',1.6,.72)
  rect(handle,70,-27,34,54,brass,2)
  for(const x of [74,79,99])rect(handle,x,-27,2,54,dark)
  path(tool,'M-9 -125H61Q81 -125 81 -105V105Q81 125 61 125H-9V115H59Q68 115 68 105V-103Q68 -115 57 -115H-9Z',dark)
  trace(tool,'M-3 -124H63Q79 -123 79 -107V102','#f2e7cb',2.45,.62)
  trace(tool,'M68 100Q70 115 57 115H-4','#6f6b5c',2)
  rect(tool,-8,-132,16,264,brass)
  for(const y of [-126,126]){
    rect(tool,-12,y-3,24,7,brass,2)
    rect(tool,-9,y>0?y+3:y-6,18,4,dark,1)
  }
  rect(tool,-34,-110,68,220,dark,6)
  rect(tool,-36,-107,72,214,ink,5)
  const limit=api.svg('clipPath',{id:'brayer-rubber'},defs)
  rect(limit,-35,-106,70,212,'black',3)
  const barrel=api.svg('g',{'clip-path':'url(#brayer-rubber)'},tool)
  const guide=api.svg('g',{},barrel)
  for(let i=0;i<3;i++){
    const grain=rect(guide,i*96-96,-110,96,220,'url(#brayer-pore)')
    grain.setAttribute('opacity',.54)
    trace(guide,'M'+(i*96-67)+' -100q1 65 -1 123m-.3 17l-2 64',dark,.9,.56)
  }
  rect(tool,-36,-107,72,214,rubber,5)
  trace(tool,'M-32 -101L-32 99M-29 -81L-29 91',dark,1.4,.61)
  trace(tool,'M7 -100L8 85M4 -75L4 48','#fff7db',1,.21)
  let phase=1,w=0,from=0,to=0
  const clamp=x=>Math.min(1,Math.max(0,x))
  function layout(){
    const ctx=api.el('canvas').getContext('2d')
    ctx.font='900 165px '+p.font
    const m=ctx.measureText(copy)
    const top=m.actualBoundingBoxAscent||113,bottom=m.actualBoundingBoxDescent||0
    const scale=Math.min(1,163/Math.max(1,top+bottom))
    for(const text of [outline,type]){
      text.setAttribute('y',(top-bottom)/2)
      text.setAttribute('transform','scale('+scale+')')
    }
    const box=type.getBBox()
    w=Math.max(90,scale*Math.max(Math.abs(box.x),Math.abs(box.x+box.width),(type.getComputedTextLength()||m.width)/2)+47)
    from=-w-3;to=w+53
    seed=593
    let d='M'+(-w)+' -98',grooves='',dry=''
    for(let i=1;i<=128;i++)d+='L'+f(-w+2*w*i/128)+' '+f(-100+rand()*3.6+Math.sin(i*.15))
    for(let j=1;j<=81;j++)d+='L'+f(w+rand()**3*11)+' '+f(-100+200*j/81)
    for(let i=127;i>=0;i--)d+='L'+f(-w+2*w*i/128)+' '+f(100-rand()*3.6+Math.cos(i*.12))
    for(let j=1;j<=84;j++)d+='L'+f(-w-rand()**3*14)+' '+f(100-200*j/84)
    block.setAttribute('d',d+'Z')
    printGrain.setAttribute('d',d+'Z')
    for(let i=0;i<160;i++){
      const sign=i%2?1:-1
      grooves+='M'+f(-w+rand()*(2*w-32))+' '+f(sign*(92+rand()**2*14))+'l'+f(rand()*47)+' '+f(rand()*1.5-1)
      dry+='M'+f(-w-12)+' '+f(rand()*200-100)+'l'+f(rand()**2*60)+' '+f(rand()-.48)
      dry+='M'+f(w+13)+' '+f(rand()*200-100)+'l-'+f(rand()**2*62)+' '+f(rand()-.48)
    }
    fibres.setAttribute('d',dry);ridges.setAttribute('d',grooves)
    svg.setAttribute('viewBox',[-w-76,-166,w*2+411,332].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    const u=t*t*(3-2*t),x=from+(to-from)*u,pressure=Math.sin(Math.PI*t)
    const angle=(Math.sin(u*7.7)*1.5+3*(1-pressure))
    const roll=(x-from)%96
    guide.setAttribute('transform','translate('+roll+' 0)')
    front.setAttribute('d','M'+(-w-38)+' -130H'+(x+6)+'L'+(x-5)+' 130H'+(-w-38)+'Z')
    tool.setAttribute('transform','translate('+x+' '+(Math.sin(5*Math.PI*u)*2.1*pressure)+') rotate('+angle+')')
    shade.setAttribute('opacity',.165-.094*pressure)
    base.setAttribute('opacity',1-clamp((t-.85)/.15))
  }
  function play(){api.tween(p.duration,seek)}
  let down=null,dragged=false
  api.on(button,'pointerdown',e=>{
    if(e.button!==0)return
    down=e.clientX;dragged=false
    button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(down===null||(!dragged&&Math.abs(e.clientX-down)<4))return
    const m=svg.getScreenCTM()
    if(!m)return
    api.stop();dragged=true
    const u=clamp(((e.clientX-m.e)/m.a-from)/(to-from))
    seek(.5-Math.sin(Math.asin(1-2*u)/3))
  })
  api.on(button,'lostpointercapture',()=>{down=null})
  api.on(button,'click',e=>{if(!e.detail||!dragged)play();dragged=false})
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.038:-.038)))
  })
  layout()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play}
}
