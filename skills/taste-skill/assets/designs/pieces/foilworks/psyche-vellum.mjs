export const meta={
  id:'psyche-vellum',title:'Psyché vellum',kind:'component',ratio:1.43,
  tags:['artist imprint','butterfly','overprint','moiré'],
  use:'Rotate two translucent wing impressions to compose a butterfly for an artist’s imprint.',
  interaction:'Pull either wing toward the centre or tap to change the spread. Use Left and Right for the upper wings, Up and Down for the lower wings.',
  defaults:{paper:'#f4f3e7',ink:'#1745bb',accent:'#f3422e',font:'Instrument Serif, Georgia, serif',text:'Psyché',duration:2840}
}

export function mount(root,p,api){
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;cursor:grab;
      background:repeating-linear-gradient(5deg,transparent 0 2px,#5a502507 2px 3px),repeating-linear-gradient(92deg,transparent 0 5px,#3c280607 5px 6px);
      touch-action:pan-y;user-select:none}
    button:active{cursor:grabbing}
    button:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .film{mix-blend-mode:multiply}
  `)
  const pad=api.el('button',{type:'button','aria-label':p.text+' — move butterfly wings with arrow keys'},root)
  const s=api.svg,svg=s('svg',{viewBox:'-417 -266 834 592','aria-hidden':true},pad)
  const defs=s('defs',{},svg)
  const path=(g,d,attrs={})=>s('path',{d,...attrs},g)
  const upper='M8 0 Q103 -140 272 -177 C323 -190 335 -143 309 -114 Q323 -88 295 -62 Q306 -41 277 -25 Q284 -5 246 10 C208 62 57 42 8 0Z'
  const lower='M9 5 C50 -72 254 -100 251 -11 Q274 30 242 50 Q244 89 205 89 Q193 112 172 114 C163 128 181 183 166 186 C147 190 139 133 119 130 Q82 146 66 122 C31 130 17 58 9 5Z'
  const colors=['var(--accent)','var(--ink)']
  const films=colors.map((color,i)=>{
    const silhouette=i?lower:upper
    const stencil=s('g',{id:'psy-wing-'+i},defs)
    const clip='psy-mask-'+i
    path(s('clipPath',{id:clip},defs),silhouette)
    const wing=s('g',{'clip-path':'url(#'+clip+')',fill:color},stencil)
    path(wing,silhouette,{opacity:.43})
    // Two radial screens share a hinge but differ slightly in pitch.
    let fan=''
    for(let j=0;j<(i?64:58);j++){
      const a=i?j*.027-.43:j*.021-.95
      const x=Math.cos(a)*400,y=Math.sin(a)*400
      fan+='M4 4 Q'+(x*.5)+' '+(y*.44-16)+' '+x+' '+y
    }
    path(wing,fan,{fill:'none',stroke:color,'stroke-width':i?2.45:2.6})
    path(wing,silhouette,{fill:'none',stroke:color,'stroke-width':i?22:30})
    const veins=i?
      'M9 0 C73 4 131 55 152 165 M13 5 Q110 57 239 49 M16 6 Q112 -12 255 -15 M82 18 L93 130 M125 32 Q164 48 199 97':
      'M3 0 Q189 -55 320 -140 M5 1 Q152 -26 312 -65 M36 -8 Q125 21 263 -3 M93 -30 Q163 -102 252 -174 M138 -43 Q211 -59 272 -151 M160 -14 L226 31'
    path(wing,veins,{stroke:color,'stroke-width':5,fill:'none'})
    if(i){
      for(const [x,y,r] of [[169,55,26],[88,86,19],[213,7,18],[51,50,12]]){
        s('ellipse',{cx:x,cy:y,rx:r*1.1,ry:r*.75,transform:'rotate(24 '+x+' '+y+')',fill:'none',stroke:color,'stroke-width':8},wing)
        s('circle',{cx:x,cy:y,r:r*.43},wing)
      }
    }else{
      for(let j=0;j<7;j++){
        const x=210+13*j,y=-25-16*j
        s('ellipse',{cx:x,cy:y,rx:14-j*.58,ry:5.8,transform:'rotate(-29 '+x+' '+y+')'},wing)
      }
      path(wing,'M12 2 Q40 -70 147 -97 Q72 -18 12 2')
    }
    return [-1,1].map(side=>{
      const g=s('g',{class:'film',transform:'scale('+side+' 1)'},svg)
      return s('use',{href:'#psy-wing-'+i},g)
    })
  })
  const body=s('g',{class:'film',fill:'var(--ink)'},svg)
  for(const side of [-1,1]){
    const g=s('g',{transform:'scale('+side+' 1)'},body)
    path(g,'M4 -16 Q13 -73 64 -89',{fill:'none',stroke:'var(--ink)','stroke-width':2.3})
    s('ellipse',{cx:66,cy:-90,rx:9,ry:2.9,transform:'rotate(-20 66 -90)'},g)
  }
  path(body,'M0 -35 Q18 -32 10 -16 Q23 6 9 22 Q12 76 0 96 Q-12 76 -9 22 Q-23 6 -10 -16 Q-18 -32 0 -35')
  s('circle',{r:5,fill:'var(--paper)'},body)
  const n=Array.from(p.text).length
  s('text',{x:0,y:272,'text-anchor':'middle',fill:'var(--ink)','font-size':Math.max(34,Math.min(104,1320/Math.max(1,n))),textLength:Math.min(575,n*43),lengthAdjust:'spacingAndGlyphs'},svg,p.text)
  let a=.38,b=.26,drag
  const clamp=x=>Math.max(0,Math.min(1,x))
  function pose(x,y){
    a=clamp(x);b=clamp(y)
    films[0].forEach(wing=>wing.setAttribute('transform','rotate('+(18-28*a)+') scale('+(1-.28*a)+' 1)'))
    films[1].forEach(wing=>wing.setAttribute('transform','rotate('+(-16+19*b)+') scale('+(1-.21*b)+' 1)'))
    pad.setAttribute('aria-pressed',String((a+b)>1))
  }
  function toggle(){
    const x=a,y=b,target=a+b>1?0:1
    api.tween(p.duration*.42,t=>{
      const u=.5-.5*Math.cos(t*Math.PI)
      pose(x+(target-x)*u,y+(target-y)*u*u)
    })
  }
  api.on(pad,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const r=pad.getBoundingClientRect()
    drag={x:e.clientX,y:e.clientY,a,b,id:e.pointerId,sign:e.clientX>r.left+r.width/2?-1:1,upper:e.clientY<r.top+r.height*.46}
    pad.setPointerCapture(e.pointerId)
  })
  api.on(pad,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const f=(e.clientX-drag.x)*drag.sign/Math.max(1,pad.clientWidth*.29)
    pose(drag.a+f*(drag.upper?1:.3),drag.b+f*(drag.upper?.3:1))
  })
  api.on(pad,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)toggle()
    drag=null
  })
  api.on(pad,'lostpointercapture',()=>{drag=null})
  api.on(pad,'click',e=>{if(!e.detail)toggle()})
  api.on(pad,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    pose(a+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.12,b+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.12)
  })
  function seek(t){pose(.5-.48*Math.cos(2*Math.PI*t+1.32),.5-.44*Math.cos(2*Math.PI*t+.98))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
