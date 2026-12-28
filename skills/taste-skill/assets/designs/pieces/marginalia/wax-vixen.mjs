export const meta={
  id:'wax-vixen',title:'Wax vixen',kind:'text',ratio:1.9,
  tags:['crayon','wax resist','wildlife'],
  use:'Letter a story title in wax resist, then crayon in a jumping fox around it.',
  interaction:'Click the fox or press Enter to colour it in. The arrow keys step through the strokes.',
  defaults:{text:'Vixen',paper:'#f8edc8',ink:'#282035',accent:'#e84127',font:'"Fraunces",Georgia,serif',duration:2620}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.wax{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;padding:0;cursor:pointer;outline-offset:-5px}.wax svg{display:block;width:100%;height:100%}.wax text{font-size:132px;font-weight:840;letter-spacing:-.06em}')
  const button=api.el('button',{class:'wax',type:'button','aria-label':copy+' — crayon in the fox'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button),defs=api.svg('defs',{},svg)
  const drawing=api.svg('g',{},svg)
  const ink='var(--ink)',red='var(--accent)',paper='var(--paper)'
  const fill=(g,d,c)=>api.svg('path',{d,fill:c},g)
  const line=(g,d,c,w,opacity=1)=>api.svg('path',{d,fill:'none',stroke:c,'stroke-width':w,opacity,'stroke-linecap':'round'},g)
  const chalk=api.svg('pattern',{id:'wax-tooth',patternUnits:'userSpaceOnUse',width:103,height:91,patternTransform:'rotate(26)'},defs)
  let seed=41239
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),f=x=>x.toFixed(2)
  // Gather wax along the ridges of the paper. Keep pale grooves between passes.
  for(const [w,n,o] of [[.7,422,.54],[1.6,104,.45],[2.5,26,.42],[.46,68,.71]]){
    let d=''
    for(let i=0;i<n;i++)d+='M'+f(rand()*103)+' '+f(rand()*91)+'l'+f(rand()*2-1)+' '+f(1+rand()**3*(w<.6?38:9))
    line(chalk,d,paper,w,o)
  }
  const furs=api.svg('g',{id:'wax-body'},defs)
  const strokes=[]
  function reveal(name,start,span,width,d){
    const mask=api.svg('mask',{id:'wax-'+name,maskUnits:'userSpaceOnUse',x:-420,y:-310,width:5400,height:620},defs)
    const trace=api.svg('path',{d,stroke:'#fff','stroke-width':width,'stroke-linecap':'round',fill:'none',pathLength:1,'stroke-dasharray':'1 1'},mask)
    const layer=api.svg('g',{mask:'url(#wax-'+name+')'},drawing)
    strokes.push({trace,start,span,layer,mask})
    return layer
  }
  const brush=reveal('brush',0,.315,136,'M-239 -97Q-192 -139 -175 -92T-123 -25Q-65 19 16 -11')
  const brushShape='M38 -52C-74 24 -90 -180 -237 -102Q-206 -95 -193 -77L-215 -78Q-174 -62 -174 -6L-179 -17C-147 97 -48 104 42 21Z'
  fill(brush,brushShape,red)
  fill(brush,'M-170 -119Q-198 -121 -237 -102L-209 -91 -181 -87 -198 -81 -166 -64 -174 -45 -134 -39 -140 -55 -117 -50 -134 -92 -117 -87Z',paper)
  fill(brush,'M-231 -103Q-180 -132 -136 -108L-154 -99 -135 -91 -163 -87 -147 -79 -177 -79 -165 -63 -198 -86 -191 -79Z',ink)
  line(brush,'M-166 -92Q-202 -105 -229 -102M-174 -76L-203 -83M-134 -93Q-124 -78 -121 -69M-140 -73L-125 -55',red,2.2)
  line(brush,'M-163 -29Q-139 46 -66 43M-151 0Q-130 40 -90 49M-124 -75Q-102 -41 -84 -37M-103 -65Q-78 -29 -51 -22',paper,2.1,.81)
  fill(brush,brushShape,'url(#wax-tooth)')
  const hind=reveal('hind',.18,.245,85,'M84 34L-106 149L20 26L-150 99')
  fill(hind,'M71 4Q2 74 -80 81L-143 92Q-174 119 -142 112L-132 107Q-40 108 31 76Z',ink)
  fill(hind,'M-11 -16Q12 74 -32 100L-84 135L-78 147Q-9 135 38 79L90 32Z',red)
  fill(hind,'M-36 101L-74 127Q-101 121 -111 145Q-114 155 -87 151L-31 125 -44 122 -27 111Z',ink)
  line(hind,'M-100 143Q-88 132 -72 133M-151 102L-138 98',paper,2.5)
  const body=reveal('sides',.19,.535,57,'M0 0')
  api.svg('use',{href:'#wax-body',fill:red},body)
  api.svg('use',{href:'#wax-body',fill:'url(#wax-tooth)'},body)
  const letters=api.svg('text',{fill:paper,'text-anchor':'middle'},body,copy)
  const legs=reveal('forelegs',.55,.266,82,'M-45 8L125 124L-34 25L158 72')
  fill(legs,'M-51 8Q-28 100 118 92L139 107Q164 116 159 99L137 72Q57 64 42 4Z',ink)
  fill(legs,'M-68 53Q-17 108 47 108L103 150L121 145L67 86Q-4 63 13 17Z',red)
  fill(legs,'M62 103L63 112L99 151Q129 159 133 146Q129 138 114 136L70 92 74 105 53 89Z',ink)
  line(legs,'M115 144L126 147M139 92L152 101M-12 77L32 93',paper,2.4)
  const head=reveal('head',.61,.305,115,'M-34 -73L-5 -161L49 -62L69 -151L114 -59L197 -65L35 13')
  const profile='M-38 -66L-71 -169Q-27 -163 15 -120L70 -177Q79 -142 74 -106Q111 -104 121 -76L185 -62Q160 -19 87 -19Q60 5 30 55L27 35L10 51L-10 -5Z'
  fill(head,profile,red)
  fill(head,'M-61 -161Q-24 -148 0 -115L-37 -92ZM63 -162L66 -112 -4 -97Z',ink)
  fill(head,'M-44 -139L-16 -119 -31 -111ZM58 -140L55 -119 23 -112Z',paper)
  fill(head,'M20 35Q33 5 33 -44L50 -31Q51 -48 45 -68Q93 -41 167 -55Q143 -27 87 -19Q59 6 30 55L27 35L10 51Z',paper)
  fill(head,'M163 -67Q184 -75 191 -64Q187 -49 176 -48Z',ink)
  fill(head,profile,'url(#wax-tooth)')
  const whiskers=reveal('face',.79,.21,51,'M35 -91L111 -78L157 -37L72 -33L121 -4L130 -59')
  line(whiskers,'M51 -90Q73 -98 86 -91M114 -45Q143 -29 169 -48M85 -42L59 -32M85 -38L64 -21M87 -33L75 -16M95 -35L91 -15',ink,2.25)
  const eye=fill(whiskers,'M61 -78Q82 -90 102 -75Q79 -63 61 -78Z',ink)
  api.svg('circle',{fill:paper,cx:83,cy:-78,r:3.3},whiskers)
  let phase=1,w=0
  const clamp=x=>Math.max(0,Math.min(1,x))
  function layout(){
    const ctx=api.el('canvas').getContext('2d')
    ctx.font='840 132px '+p.font
    const m=ctx.measureText(copy)
    w=Math.max(138,letters.getComputedTextLength()+28)
    letters.setAttribute('x',w/2)
    letters.setAttribute('y',((m.actualBoundingBoxAscent||89)-(m.actualBoundingBoxDescent||0))/2)
    const silhouette='M-24 19Q-54 -92 37 -88C'+w*.55+' -81 '+(w-33)+' -103 '+(w+35)+' -99L'+(w+44)+' 21Q'+(w-15)+' 105 '+(w*.68)+' 79Q'+(w*.37)+' 60 41 83L5 76Z'
    furs.replaceChildren()
    api.svg('path',{d:silhouette},furs)
    let zig='M-65 69'
    for(let i=0,x=-65;x<w+152;i++,x+=16)zig+='L'+(x+(i%2?0:50))+' '+(i%2?111:-122)
    strokes[2].trace.setAttribute('d',zig)
    strokes[2].mask.setAttribute('width',w+940)
    svg.setAttribute('viewBox',[-262,-205,w+480,395].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    for(const [i,s] of strokes.entries()){
      const u=clamp((t-s.start)/s.span)
      s.trace.setAttribute('stroke-dashoffset',1-u)
      s.layer.setAttribute('visibility',u===0?'hidden':'visible')
      if(i>=3)s.layer.setAttribute('transform','translate('+w+' 0)')
    }
    const leap=Math.sin(Math.PI*clamp((t-.44)/.56))
    drawing.setAttribute('transform','translate('+(leap*9)+' '+(-leap*12)+')')
    eye.setAttribute('transform','translate(0 -77) scale(1 '+(1-.8*Math.sin(Math.PI*clamp((t-.879)/.104)))+') translate(0 77)')
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.041:-.041)))
  })
  layout()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play}
}
