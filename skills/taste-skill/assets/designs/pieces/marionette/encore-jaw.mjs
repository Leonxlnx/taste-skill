export const meta={
  id:'encore-jaw',title:'Encore jaw',kind:'component',ratio:1.52,
  tags:['feedback','character','comedy','rating'],
  use:'Collect a reaction after a comedy performance with a caricature that follows the audience’s response.',
  interaction:'Pull the critic’s jaw down or choose a reaction. Up and Down step between expressions.',
  defaults:{paper:'#ffcd39',ink:'#241813',accent:'#f54153',teeth:'#fff6dd',font:'Anton, Impact, sans-serif',responses:['Silence','Smile','Laughter','Encore'],duration:1320}
}
export function mount(root,p,api){
  api.css(`
  .critic{position:absolute;inset:0;display:grid;grid-template-columns:37% 63%;align-items:center;user-select:none;overflow:hidden}
  .critic svg{display:block;width:100%;height:100%;overflow:hidden;touch-action:pan-y;cursor:pointer}
  .critic .jaw{touch-action:none;cursor:ns-resize}
  .responses{position:relative;z-index:1;display:grid;justify-items:start;gap:min(1.7cqw,2.7cqh);margin-left:14%}
  .responses button{display:block;padding:0;border:0;background:none;color:var(--ink);font:inherit;font-size:min(7.7cqw,12cqh);text-transform:uppercase;line-height:1.08;letter-spacing:-.025em;cursor:pointer;transform:rotate(-5deg);white-space:nowrap;position:relative}
  .responses button::before{content:'';position:absolute;inset:-.03em -.18em -.08em -.14em;z-index:-1;background:var(--accent);clip-path:polygon(2% 5%,100% 0,97% 97%,0 100%);opacity:0}
  .responses button[aria-pressed=true]::before{opacity:1}
  @container(max-aspect-ratio:102/100){
    .critic{grid-template-columns:100%;grid-template-rows:73% 27%}
    .critic svg{grid-row:1;width:100%;height:95%;align-self:end}
    .responses{grid-row:2;display:grid;grid-template-columns:1fr 1fr;width:85%;margin:auto;justify-items:center;row-gap:2cqh}
    .responses button{font-size:min(8.9cqw,7.3cqh);transform:rotate(-3deg)}
  }
  `)
  const box=api.el('div',{class:'critic'},root)
  const list=api.el('div',{class:'responses',role:'group','aria-label':'Audience response'},box)
  const svg=api.svg('svg',{viewBox:'0 0 595 601','aria-hidden':'true'},box)
  const ink='var(--ink)',pink='var(--accent)',bg='var(--paper)',white=p.teeth
  const path=(n,d,fill=ink,stroke='none',w=1)=>api.svg('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},n)
  const circle=(n,cx,cy,r,fill)=>api.svg('circle',{cx,cy,r,fill},n)
  const tr=(n,v)=>n.setAttribute('transform',v)
  path(svg,'M61 684Q61 541 201 492L365 475Q545 504 599 655Z')
  path(svg,'M150 515L273 554L222 600L118 552Z M421 494L290 555L351 597L467 534Z',white)
  path(svg,'M250 425H345L330 507L261 517Z')
  const head=api.svg('g',{},svg)
  const contour=path(head,'',bg,ink,8)
  path(head,'M134 245Q67 207 63 259Q61 331 142 336M458 247Q530 199 536 259Q540 343 454 337',bg,ink,8)
  path(head,'M88 273Q110 250 122 304M509 273Q488 250 477 304','none',ink,6)
  const wig=api.svg('g',{},head)
  path(wig,'M117 256Q65 176 108 115Q70 155 79 209Q21 77 176 77Q118 37 210 37C269 39 320 89 362 42Q382 17 355 5Q436 13 425 79C516 74 568 171 486 258L440 204Q472 136 396 119C341 193 159 84 162 169L163 215Z')
  path(wig,'M127 125Q157 78 252 99T386 63 M159 68Q209 59 241 76 M452 104Q515 137 487 198','none',bg,6)
  const cheeks=[],lids=[],brows=[],lenses=[]
  for(let i=0;i<2;i++){
    const side=api.svg('g',{transform:i?'translate(600 0) scale(-1 1)':null},head)
    cheeks.push(circle(side,177,315,41,pink))
    const lens=api.svg('g',{},side)
    circle(lens,206,244,61,ink);circle(lens,206,244,52,bg)
    path(lens,'M146 241L119 224M263 244Q281 229 302 231','none',ink,9)
    lenses.push(lens)
    const eye=api.svg('g',{},side)
    path(eye,'M161 247Q200 207 239 240Q208 270 161 247Z',white)
    circle(eye,200,242,14,ink)
    path(eye,'M161 247Q200 207 239 240','none',ink,6)
    lids.push(eye)
    brows.push(path(side,'M140 183Q169 142 253 170L252 181Q178 172 140 199Z'))
  }
  path(head,'M296 236C284 262 258 285 261 301Q266 319 315 306','none',ink,8)
  const jaw=api.svg('g',{class:'jaw'},head)
  const mouth=path(jaw,'',ink,ink,8)
  const teeth=path(jaw,'',white),tongue=path(jaw,'',pink)
  path(jaw,'M156 308H454V478H156Z','transparent')
  const chin=path(head,'M268 421Q298 436 333 417','none',ink,6)
  const buttons=[0,1,2,3].map(i=>{
    const word=String(p.responses?.[i]||meta.defaults.responses[i])
    const b=api.el('button',{type:'button'},list,word)
    if(word.length>8)b.style.fontSize='min('+(59/word.length)+'cqw,'+(92/word.length)+'cqh)'
    api.on(b,'click',()=>choose(i))
    return b
  })
  let state=1,last=1,drag=null,ignore=false
  function pose(x,bounce=0){
    state=x
    const f=x/3,a=Math.max(0,(x-.7)/2.3),smile=66*f-15,w=73+58*f,y=366-31*f,d=15+a*121
    tr(head,'rotate('+(-6+11*f+3*bounce)+' 300 288) translate(0 '+(-12*f-11*bounce)+')')
    tr(wig,'translate(0 '+(-9*bounce)+')')
    const low=464+98*a
    contour.setAttribute('d','M123 199C145 47 446 51 480 200 Q477 '+low+' 300 '+low+' Q127 '+low+' 123 199Z')
    cheeks.forEach((v,i)=>{
      tr(v,'translate(0 '+(-9*f+5*bounce)+')')
      tr(lids[i],'translate(0 '+(243*(.89*f))+') scale(1 '+(1-.89*f)+')')
      tr(brows[i],'rotate('+(18*f-6)+' 200 171) translate(0 '+(-20*f-i*5-8*bounce)+')')
      tr(lenses[i],'translate(0 '+(-5*f-7*bounce)+')')
    })
    const l=300-w,r=300+w,top=y+smile,base=y+2*d+smile*.7
    mouth.setAttribute('d','M'+l+' '+y+' Q300 '+top+' '+r+' '+y+' Q300 '+base+' '+l+' '+y+'Z')
    teeth.setAttribute('d','M'+(l+9)+' '+(y+5)+' Q300 '+(top+3)+' '+(r-9)+' '+(y+5)+' Q300 '+(top+10+38*a)+' '+(l+9)+' '+(y+5)+'Z')
    teeth.setAttribute('opacity',Math.min(1,2*a))
    tongue.setAttribute('d','M'+(300-75*a)+' '+(y+d-10*a)+' Q290 '+(y+d-78*a)+' '+(300+75*a)+' '+(y+d-10*a)+' Q300 '+(y+d+31*a)+' '+(300-75*a)+' '+(y+d-10*a)+'Z')
    tr(chin,'translate(0 '+(95*a-10)+')')
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===Math.round(x)))
  }
  function choose(i){
    const from=state,changed=last!==i
    last=i
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    api.tween(p.duration*.51,t=>pose(from+(i-from)*(1-(1-t)**3),Math.sin(t*3*Math.PI)*(1-t)))
  }
  api.on(list,'keydown',e=>{
    const dir={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!dir)return
    e.preventDefault()
    const n=(buttons.indexOf(e.target)+4+dir)%4;buttons[n].focus();choose(n)
  })
  api.on(jaw,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={y:e.clientY,id:e.pointerId,x:state};ignore=false;jaw.setPointerCapture(e.pointerId)
  })
  api.on(jaw,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dy=e.clientY-drag.y
    if(Math.abs(dy)>4)ignore=true
    if(ignore)pose(Math.max(0,Math.min(3,drag.x+dy*11/Math.max(1,svg.getBoundingClientRect().height))))
  })
  api.on(jaw,'pointerup',()=>{if(ignore)choose(Math.round(state));drag=null})
  api.on(jaw,'pointercancel',()=>{ignore=false;drag=null;choose(last)})
  api.on(svg,'click',()=>{if(!ignore)choose((last+1)%4);ignore=false})
  function seek(t){last=Math.round(1+2*t);pose(1+2*t,Math.sin(t*4*Math.PI)*.44)}
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
