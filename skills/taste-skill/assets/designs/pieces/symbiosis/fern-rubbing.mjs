export const meta={
  id:'fern-rubbing',title:'Fern rubbing',kind:'component',ratio:1.21,
  tags:['botany','engraving','comparison','tracing'],
  use:'Compare a fern on a forest trail with a line study of its branching structure.',
  interaction:'Pull the edge of the blue sheet across the photograph, tap a point or use the arrow keys.',
  defaults:{paper:'#133f86',ink:'#dce5ce',accent:'#fff180',font:'Newsreader, Georgia, serif',
    images:['@garden/2'],labels:['pinna','rachis'],duration:3300}
}

export function mount(root,p,api){
  api.css(`
    .print{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;overflow:hidden}
    .print:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .photo,.study,.drawing,.needle{position:absolute;pointer-events:none}
    .photo{object-fit:cover}
    .study{inset:0;background:var(--paper)}
    .drawing{fill:none;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round;overflow:visible}
    .drawing text{stroke:none;fill:var(--accent);font-style:italic;letter-spacing:.01em}
    .needle{width:min(14cqw,14cqh);top:81%;transform:translate(-50%,-50%);color:var(--accent);filter:drop-shadow(0 1px 2px #0014)}
  `)
  const plate=api.el('div',{class:'print',role:'slider',tabindex:0,'aria-label':'Photograph under the fern drawing','aria-valuemin':0,'aria-valuemax':100},root)
  const photo=api.el('img',{src:p.images[0],class:'photo',alt:''},plate)
  const sheet=api.el('div',{class:'study'},plate)
  const art=api.svg('svg',{viewBox:'0 0 530 795',class:'drawing','aria-hidden':true},sheet)
  const path=(d,width,attrs={})=>api.svg('path',{d,'stroke-width':width,...attrs},art)
  const axis='M241 109 Q308 185 276 357 Q264 508 188 588'
  path(axis,2.1)
  path('M241 109 Q311 185 279 357 Q268 507 188 588',.52)
  // Measured midribs in the source image, ordered from the base to the tip.
  const ribs=[
    [257,133,109,91,35,240,15],[269,160,397,54,480,239,16],
    [274,181,140,159,92,287,17],[278,201,400,153,444,311,16],
    [284,214,178,209,127,345,15],[286,235,395,192,437,364,15],
    [286,261,206,244,159,376,15],[284,295,390,304,408,397,14],
    [281,321,199,341,169,412,13],[277,367,349,367,389,445,13],
    [271,405,201,403,151,438,12],[266,429,328,456,340,524,12],
    [256,458,189,429,163,440,10],[252,474,312,498,315,547,11],
    [246,495,197,467,164,497,10],[241,507,275,518,282,557,9],
    [236,519,197,504,175,521,8],[230,532,254,542,257,566,7],
    [219,546,189,535,179,544,6],[213,557,230,564,234,580,5],
    [207,564,189,558,182,566,5],[196,577,192,575,180,579,3]
  ]
  function etch([x,y,u,v,X,Y,r],i){
    const count=Math.max(4,Math.round(Math.hypot(X-x,Y-y)/9))
    const pt=t=>[(1-t)**2*x+2*t*(1-t)*u+t*t*X,(1-t)**2*y+2*t*(1-t)*v+t*t*Y]
    let edge='',veins=''
    path('M'+x+' '+y+' Q'+u+' '+v+' '+X+' '+Y,1)
    for(const dir of [-1,1]) for(let j=0;j<count;j++){
      const t=(j+.06+(dir===1?.26:0))/count
      const [px,py]=pt(t),[qx,qy]=pt(t+.01)
      const l=Math.hypot(qx-px,qy-py)||1,dx=(qx-px)/l,dy=(qy-py)/l
      const len=r*(.89+.12*Math.sin(i+j*3.1))*(1-t**3.8)*1.3
      const f=4.5*(1-t*.58)
      function point(a,b){return (px+dx*a*f-dy*b*dir*len).toFixed(2)+' '+(py+dy*a*f+dx*b*dir*len).toFixed(2)}
      edge+='M'+point(-.48,0)+' Q'+point(-.48,.57)+' '+point(.48,.84)+' L'+point(.9,.85)+' '+point(1.15,.96)+' Q'+point(2.12,1.04)+' '+point(2.43,.94)+' L'+point(2.24,.82)+' '+point(2.48,.78)+' Q'+point(1.16,.52)+' '+point(1.04,.01)+'Z'
      veins+='M'+point(.41,0)+' Q'+point(.32,.54)+' '+point(1.88,.89)
      for(let k=1;k<5;k++)veins+='M'+point(.41+.049*k*k,.16*k)+'l'+(dx*2.35-dy*dir*1.6).toFixed(1)+' '+(dy*2.35+dx*dir*1.6).toFixed(1)
    }
    path(edge,.64,{fill:'var(--ink)','fill-opacity':.14})
    path(veins,.43)
  }
  ribs.forEach(etch)
  const notes=[['M377 344Q409 297 451 303',450,298],['M263 437Q331 560 389 563',392,567]]
  const annotations=notes.map(([d,x,y],i)=>{
    const g=api.svg('g',{},art)
    api.svg('path',{d,stroke:'var(--accent)','stroke-width':.62},g)
    const word=String(p.labels[i]??'')
    api.svg('text',{x,y,'font-size':Math.min(14,79/Math.max(1,word.length)*1.8)},g,word)
    return g
  })
  const needle=api.svg('svg',{class:'needle',viewBox:'0 0 90 40','aria-hidden':true},plate)
  api.svg('path',{d:'M3 20H87M16 13L3 20L16 27M74 13L87 20L74 27',fill:'none',stroke:'currentColor','stroke-width':1.5},needle)
  api.svg('path',{d:'M45 3Q35 16 45 37Q55 16 45 3Z',fill:'currentColor'},needle)
  let fraction=.49,w=1,h=1,s=1
  function reveal(v){
    fraction=Math.min(1,Math.max(0,v))
    const edge=(.055+.89*fraction)*w
    sheet.style.clipPath='inset(0 0 0 '+edge+'px)'
    needle.style.left=edge+'px'
    annotations.forEach((g,i)=>g.style.opacity=Math.max(0,Math.min(1,((i?263:377)-265+(w/2-edge)/s)/32)))
    plate.setAttribute('aria-valuenow',Math.round(fraction*100))
  }
  api.resize((W,H)=>{
    w=W;h=H
    s=Math.max(.001,w/530,h/554)
    for(const layer of [photo,art]){
      Object.assign(layer.style,{width:530*s+'px',height:795*s+'px',left:w/2-265*s+'px',top:h/2-353*s+'px'})
    }
    reveal(fraction)
  })
  const move=e=>{
    const box=plate.getBoundingClientRect()
    reveal(((e.clientX-box.left)/box.width-.055)/.89)
  }
  api.on(plate,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();plate.setPointerCapture(e.pointerId);move(e)
  })
  api.on(plate,'pointermove',e=>{if(plate.hasPointerCapture(e.pointerId))move(e)})
  api.on(plate,'keydown',e=>{
    const target={ArrowRight:fraction+.05,ArrowLeft:fraction-.05,ArrowUp:fraction+.05,ArrowDown:fraction-.05,Home:0,End:1}[e.key]
    if(target==null)return
    e.preventDefault();api.stop();reveal(target)
  })
  function seek(t){reveal(.49+.33*Math.sin(t*Math.PI*1.5))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
