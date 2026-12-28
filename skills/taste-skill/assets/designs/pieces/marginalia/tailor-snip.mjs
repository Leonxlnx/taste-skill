export const meta={
  id:'tailor-snip',title:'Tailor’s snip',kind:'text',ratio:1.75,
  tags:['scissors','cutout','paper'],
  use:'Cut one irregular seam through a heavy title and let the offcut slip out of alignment.',
  interaction:'Click or press Enter to cut the title. Left and right move the blades in either direction.',
  defaults:{text:'SNIPPET',font:'Anton,Impact,sans-serif',paper:'#f4b4c6',ink:'#251539',accent:'#c73531',duration:2130}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.snip{position:absolute;inset:0;background:none;padding:0;border:none;width:100%;height:100%;cursor:pointer;outline-offset:-4px}.snip svg{display:block;width:100%;height:100%}')
  const button=api.el('button',{class:'snip',type:'button','aria-label':copy+' — cut the title'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button),defs=api.svg('defs',{},svg)
  const type=api.svg('text',{id:'tailor-word','font-size':185,'letter-spacing':-4,'text-anchor':'middle'},api.svg('g',{opacity:0},svg),copy)
  const upper=api.svg('clipPath',{id:'tailor-top'},defs),lower=api.svg('clipPath',{id:'tailor-bottom'},defs)
  const fixed=api.svg('path',{},upper),loose=api.svg('path',{},lower)
  const top=api.svg('g',{'clip-path':'url(#tailor-top)'},svg)
  const edge=api.svg('g',{},svg)
  const bottom=api.svg('g',{'clip-path':'url(#tailor-bottom)'},edge)
  const layer=(group,fill,dy,opacity=1)=>api.svg('use',{href:'#tailor-word',y:dy,fill,opacity},group)
  layer(top,'var(--ink)',0)
  layer(bottom,'var(--ink)',4,.16)
  layer(bottom,'#ffe9e0',1.8)
  layer(bottom,'var(--ink)',0)
  const chalk=api.svg('path',{fill:'none',stroke:'#ffefdc','stroke-width':2.5,'stroke-linecap':'round','stroke-dasharray':'7 8'},svg)
  const tool=api.svg('g',{'stroke-linejoin':'round'},svg)
  const path=(g,d,fill,extra)=>api.svg('path',{d,fill,...extra},g)
  const metal=api.svg('linearGradient',{id:'tailor-steel',x1:0,y1:0,x2:0,y2:1},defs)
  for(const [offset,c] of [[0,'#36364b'],[.16,'#7c8499'],[.53,'#d7e6ea'],[.6,'#eff7f3'],[1,'#858a96']])api.svg('stop',{offset,'stop-color':c},metal)
  const shears=[0,1].map(i=>{
    const g=api.svg('g',{},tool)
    path(g,'M-49 -20Q-21 -12 -3 -12Q28 -10 78 1Q80 3 75 4L-6 7Q-24 0 -49 -8Z','url(#tailor-steel)',{stroke:'#241e31','stroke-width':1.4})
    path(g,'M-8 2L76 2L-5 6Z','#f4f4e3')
    path(g,'M-37 -16Q-15 -13 -1 -11L45 -4 -6 -7Z','#353746',{opacity:.8})
    const bow=i?'M-23 -5Q-48 -6 -54 -4C-117 32 -135 -42 -84 -43C-60 -44 -62 -22 -23 -17ZM-69 -20C-75 -43 -109 -32 -103 -14C-100 -2 -66 -9 -69 -20Z':'M-20 -5L-47 -4C-75 7 -113 0 -112 -29C-110 -58 -69 -49 -56 -34Q-46 -23 -22 -18ZM-65 -21C-78 -41 -106 -42 -101 -24C-96 -5 -57 -10 -65 -21Z'
    path(g,bow,'var(--accent)',{'fill-rule':'evenodd',stroke:'#241e31','stroke-width':1.75})
    path(g,i?'M-110 -19C-109 -34 -86 -48 -75 -37M-61 -18L-29 -14':'M-109 -27C-107 -49 -85 -48 -62 -32Q-50 -21 -34 -18','none',{stroke:'#fff6dc',opacity:.68,'stroke-width':1.9,'stroke-linecap':'round'})
    return g
  })
  api.svg('circle',{r:9,fill:'#424252',stroke:'#282136'},tool)
  api.svg('circle',{r:6.7,fill:'#e5d499',stroke:'#fff8e4'},tool)
  path(tool,'M-4 -3L5 2','none',{stroke:'#544550','stroke-width':2})
  const ctx=api.el('canvas').getContext('2d')
  let phase=1,w=0,h=0,steps=6
  const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const seam=a=>-4+12*Math.sin(a*4.74-1.6)+4*Math.cos(a*11.3)
  function fit(){
    ctx.font='185px '+p.font
    const m=ctx.measureText(copy)
    const asc=m.actualBoundingBoxAscent||150,des=m.actualBoundingBoxDescent||0
    h=(asc+des)/2
    w=Math.max((type.getComputedTextLength()||m.width)/2+5,73)
    type.setAttribute('y',(asc-des)*.5)
    steps=Math.min(17,Math.max(4,Math.round(w/35)))
    const points=Array.from({length:121},(_,i)=>(2*w*(i/120-.5)).toFixed(2)+' '+seam(i/120).toFixed(2))
    const path='M'+points.join('L')
    fixed.setAttribute('d',path+'V-228H'+(-w)+'Z')
    loose.setAttribute('d',path+'V228H'+(-w)+'Z')
    const left=Math.max(150,w+75),high=Math.max(188,h+88)
    svg.setAttribute('viewBox',[-left,-high+25,left*2,high*2].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    const travel=clamp((t-.05)/.775)
    const passes=steps*travel
    const cut=(passes-Math.sin(passes*2*Math.PI)*.11)/steps
    const x=(2*w+38)*cut-w-25,a=clamp((x+w)/(2*w))
    const drop=smooth((t-.745)/.229),swing=Math.sin(Math.PI*drop)
    // The remaining uncut paper acts as a hinge at the blade crossing.
    const tip=x+10
    const angle=Math.atan((7*cut+10*drop+15*swing)/w)*-180/Math.PI
    edge.setAttribute('transform','translate('+(-10*drop)+' '+(3.5*drop+5*swing)+') rotate('+angle+' '+tip+' '+seam(a)+')')
    let marks='M'+x+' '+seam(a)
    for(let k=1;k<=64;k++){const v=a+(1-a)*k/64;marks+='L'+(2*w*v-w)+' '+seam(v)}
    chalk.setAttribute('d',marks)
    chalk.setAttribute('opacity',1-smooth((cut-.91)/.07))
    const closure=(1-Math.cos(passes*Math.PI*2))*.5
    const tilt=Math.atan((seam(a+.01)-seam(a-.01))/(.04*w))*180/Math.PI
    const px=x-31-8*drop,py=seam(a)*(1-drop)+drop*(h+49)
    tool.setAttribute('transform','translate('+px+' '+py+') rotate('+(tilt*(1-drop)-drop*15)+') scale('+(.93-.22*drop)+')')
    shears.forEach((g,i)=>g.setAttribute('transform','rotate('+((i?-1:1)*(2.2+closure*15+drop*7))+') scale(1 '+(i?-1:1)+')'))

  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.775:-.775)/steps))
  })
  fit()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}
