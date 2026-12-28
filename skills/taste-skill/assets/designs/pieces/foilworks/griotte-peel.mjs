export const meta={
  id:'griotte-peel',title:'Griotte peel',kind:'component',ratio:1.32,
  tags:['sticker','fruit','illustration','peel'],
  use:'Peel a die-cut fruit sticker from a second drawing of the same cherries in blossom.',
  interaction:'Pull from the lower right toward the stem. Tap, press Space or use the arrow keys to change the sticker.',
  defaults:{paper:'#2547a4',ink:'#131c3a',accent:'#fa3f31',font:'Fraunces, Georgia, serif',names:['Griottes','Fleurs'],duration:1900}
}

export function mount(root,p,api){
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:transparent;
      cursor:grab;user-select:none;touch-action:pan-y}
    button:active{cursor:grabbing}
    button:focus-visible{outline:2px solid white;outline-offset:-6px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .stock{filter:drop-shadow(1px 2px 0 #08163884) drop-shadow(2px 6px 6px #0e11244a)}
    .lift{filter:drop-shadow(-2px -3px 4px #12182950)}
  `)
  const names=[p.names?.[0]||'Griottes',p.names?.[1]||'Fleurs']
  const btn=api.el('button',{type:'button','aria-label':names.join(' / ')+' — peel sticker','aria-pressed':false},root)
  const s=api.svg,svg=s('svg',{viewBox:'-340 -284 680 568','aria-hidden':true},btn),defs=s('defs',{},svg)
  const path=(g,d,fill,attrs={})=>s('path',{d,fill,...attrs},g)
  const navy='var(--ink)',red='var(--accent)',milk='#fff8e9',green='#4f9d4e',pink='#ffbcc3'
  const die='M-163 -156 Q-218 -167 -199 -191 Q-131 -277 -31 -213 C-20 -244 19 -249 26 -216 Q105 -239 148 -161 C164 -135 141 -129 102 -134 L123 -87 C271 -80 273 132 147 158 Q142 206 74 203 L-91 231 Q-144 238 -150 190 C-281 176 -275 -49 -135 -45 L-75 -141 Q-119 -144 -163 -156Z'
  const pair=s('g',{transform:'rotate(-7)','stroke-linejoin':'round','stroke-linecap':'round'},svg)
  const line=(parent,d,w,color=navy)=>path(parent,d,'none',{stroke:color,'stroke-width':w})
  const art=(parent,bloom)=>{
    path(parent,die,milk)
    line(parent,'M-140 15 Q-77 -151 2 -212 Q83 -151 117 -36',16)
    path(parent,'M0 -196 Q-111 -261 -181 -181 Q-91 -127 0 -196 M11 -202 Q94 -223 127 -151 Q59 -147 11 -202',green,{stroke:navy,'stroke-width':7})
    line(parent,'M-149 -185 Q-82 -194 -24 -195 M39 -197 L106 -159',4)
    line(parent,'M-92 -190 L-112 -208 M-67 -192 L-93 -173 M65 -182 L71 -197',3)
    const fruit=(x,y,r)=>{
      const g=s('g',{transform:'translate('+x+' '+y+') rotate('+r+')'},parent)
      if(!bloom){
        path(g,'M-6 -86 C30 -110 93 -76 99 -12 C111 110 0 145 -69 91 C-137 36 -104 -120 -6 -86',red,{stroke:navy,'stroke-width':8})
        path(g,'M-51 88 Q55 114 87 -25 C104 64 48 137 -51 88',navy)
        line(g,'M-77 -4 Q-65 -53 -34 -55',15,milk)
        s('ellipse',{cx:-69,cy:23,rx:6,ry:9,fill:milk},g)
        line(g,'M-27 -77 Q-7 -61 19 -80',6)
        line(g,'M-2 -71 L1 -103',11)
      }else{
        for(let i=0;i<5;i++){
          const petal=s('g',{transform:'rotate('+(72*i)+')'},g)
          path(petal,'M0 5 C-28 -13 -88 -87 -29 -106 Q-7 -110 0 -92 Q22 -122 46 -94 C70 -62 20 -11 0 5',pink,{stroke:navy,'stroke-width':6})
          line(petal,'M-9 -43 L0 -18 L8 -58',4,red)
        }
        s('circle',{r:30,fill:'#fbd65c',stroke:navy,'stroke-width':5},g)
        for(let i=0;i<10;i++)s('circle',{cx:39,cy:0,r:4.7,transform:'rotate('+(36*i)+')',fill:navy},g)
      }
    }
    fruit(114,24,-13);fruit(-122,61,15)
    const word=names[+bloom]
    s('text',{x:-8,y:186,'text-anchor':'middle',textLength:Math.min(338,word.length*47),lengthAdjust:'spacingAndGlyphs',transform:'skewX(-11)','font-size':Math.max(33,Math.min(96,1180/word.length)),'font-weight':900,'letter-spacing':'-4',stroke:milk,'stroke-width':19,'paint-order':'stroke',fill:navy},parent,word)
  }
  const base=s('g',{class:'stock'},pair)
  art(base,true)
  const cut=(id)=>s('path',{},s('clipPath',{id},defs))
  const frontCut=cut('griotte-front'),backCut=cut('griotte-back')
  const face=s('g',{'clip-path':'url(#griotte-front)'},pair)
  art(face,false)
  const lift=s('g',{class:'lift'},pair)
  const flap=s('g',{},lift),underside=s('g',{'clip-path':'url(#griotte-back)'},flap)
  const satin=s('linearGradient',{id:'griotte-satin',gradientUnits:'userSpaceOnUse'},defs)
  for(const [offset,c] of [[0,'#b4b1a7'],[.076,'#fefbee'],[.25,'#edece5'],[1,'#c7c1bc']])s('stop',{offset,'stop-color':c},satin)
  path(underside,die,'url(#griotte-satin)',{stroke:'#fffefa','stroke-width':1.5})
  const clamp=t=>Math.max(0,Math.min(1,t))
  let progress=0,index=0,start=null
  function pose(t){
    progress=clamp(t)
    // Project the cut and reflect the lifted paper about the same crease.
    const d=172-566*progress,n=.6,m=.8,k=1.84
    const at=(z,q)=>[n*z-m*q,m*z+n*q]
    const strip=(end)=>'M'+at(d,-650)+'L'+at(d,650)+'L'+at(end,650)+'L'+at(end,-650)+'Z'
    frontCut.setAttribute('d',strip(-650))
    backCut.setAttribute('d',strip(650))
    flap.setAttribute('transform','matrix('+[1-k*n*n,-k*n*m,-k*m*n,1-k*m*m,k*d*n,k*d*m].join(' ')+')')
    for(const [key,value] of Object.entries({x1:n*d,y1:m*d,x2:n*(d+158),y2:m*(d+158)}))satin.setAttribute(key,value)
    btn.setAttribute('aria-pressed',String(progress>=.5))
  }
  function finish(target,ms=p.duration*.55){
    const from=progress
    api.tween(ms,t=>{
      pose(from+(target-from)*(.5-.5*Math.cos(t*Math.PI)))
      if(t===1&&index!==target){
        index=target
        root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
      }
    })
  }
  api.on(btn,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();start={x:e.clientX,y:e.clientY,t:progress,id:e.pointerId}
    btn.setPointerCapture(e.pointerId)
  })
  api.on(btn,'pointermove',e=>{
    if(start?.id!==e.pointerId)return
    const span=Math.max(1,Math.min(btn.clientWidth/680,btn.clientHeight/568)*484)
    pose(start.t+((start.x-e.clientX)*.69+(start.y-e.clientY)*.72)/span)
  })
  api.on(btn,'pointerup',e=>{
    if(start?.id!==e.pointerId)return
    const tap=Math.hypot(start.x-e.clientX,start.y-e.clientY)<5
    start=null;finish(tap?+(progress<.5):+(progress>.5))
  })
  api.on(btn,'lostpointercapture',()=>{if(start){finish(+(start.t>.5));start=null}})
  api.on(btn,'click',e=>{if(!e.detail)finish(+(progress<.5))})
  api.on(btn,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    e.preventDefault();finish(+(['ArrowLeft','ArrowUp'].includes(e.key)))
  })
  function seek(t){pose(.5-.5*Math.cos(Math.PI*t));index=+(t>.5)}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
