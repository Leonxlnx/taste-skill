export const meta={
  id:'first-string',title:'First string',kind:'component',ratio:1.52,
  tags:['tennis','impact','material','slow motion'],
  use:'Explore how an impact travels across the face of a racket in an illustrated tennis feature.',
  interaction:'Press anywhere on the strings, drag the ball or move with the arrow keys. Space replays contact.',
  defaults:{paper:'#177475',ink:'#14252d',accent:'#e5fa47',font:'Barlow Condensed, sans-serif',text:'FEN',duration:1420}
}
export function mount(root,p,api){
  api.css(`.court{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;user-select:none;background:linear-gradient(133deg,#fff1,transparent 30%,#06182530)}
  .court:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}
  svg{display:block;width:100%;height:100%;pointer-events:none}`)
  const hit=api.el('div',{class:'court',tabindex:0,role:'button','aria-label':'Place the tennis ball with the arrow keys. Space to bounce.'},root)
  const s=api.svg, pic=s('svg',{'aria-hidden':true,viewBox:'-465 -305 930 610',preserveAspectRatio:'xMidYMid slice'},hit)
  const defs=s('defs',{},pic)
  const grad=s('radialGradient',{id:'first-nap',cx:'.33',cy:'.25',r:'.78'},defs)
  for(const [offset,color,alpha] of [[0,'#ffffea',.63],[.45,p.accent,0],[.75,'#648308',.21],[.94,p.ink,.58],[1,'#a7ac36',.4]])
    s('stop',{offset,'stop-color':color,'stop-opacity':alpha},grad)
  const pile=s('pattern',{id:'first-pile',width:12,height:10,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M0 5l3 -4m0 9 2 -3m3 -3 2 4m-2 -7 4 2',stroke:'#fff8','stroke-width':1.25},pile)
  s('path',{d:'M4 3l2 2m4 3 3 -2M1 7l1 3',stroke:'#23361755','stroke-width':1},pile)
  s('path',{d:'M-900 -310L940 205M-285 -590L-633 624',fill:'none',stroke:'#f9f8df','stroke-width':34,opacity:.93},pic)
  const frame=s('g',{transform:'rotate(-28)'},pic)
  const rim=(target,stroke,width,attrs={})=>s('ellipse',{rx:367,ry:245,fill:'none',stroke,'stroke-width':width,...attrs},target)
  const neck='M-223 -194Q-354 -115 -557 -15L-1050 -15M-223 194Q-354 115 -557 15L-1050 15'
  const cast=s('g',{opacity:.36,transform:'translate(-8 49)',stroke:p.ink},frame)
  s('path',{d:neck,fill:'none','stroke-width':34},cast)
  rim(cast,p.ink,33)
  s('path',{d:neck,stroke:p.ink,'stroke-width':40,fill:'none'},frame)
  s('path',{d:neck,stroke:'#e6efd9','stroke-width':25,fill:'none'},frame)
  const net=s('g',{fill:'none'},frame)
  const wires=[]
  for(const axis of [0,1]){
    const a=axis?367:245, b=axis?245:367
    const n=axis?12:8
    for(let i=1-n;i<n;i++){
      const anchor=i*a/n, span=b*Math.sqrt(1-(i/n)**2)
      const shadow=s('path',{transform:'translate(-8 49)',opacity:.27,'stroke-width':2.8},cast)
      const thread=s('path',{stroke:axis?'#f7f6df':'#ced7c8','stroke-width':axis?2.75:3.1},net)
      wires.push({axis,anchor,span,thread,shadow})
    }
  }
  rim(frame,p.ink,42)
  rim(frame,'#deebd8',29)
  rim(frame,p.ink,27,{'stroke-dasharray':'500 112 44 14 14 18 204 100','stroke-dashoffset':-80})
  rim(frame,p.accent,12,{'stroke-dasharray':'128 370 315 143 7 11 7 145'})
  rim(frame,'white',2.5,{rx:381,ry:259,opacity:.7})
  for(const {axis,anchor,span} of wires){
    for(const dir of [-1,1]){
      const x=axis?anchor:span*dir,y=axis?span*dir:anchor
      s('circle',{cx:x*.97,cy:y*.95,r:3.5,fill:p.ink,stroke:'#9ba89f','stroke-width':1.2},frame)
    }
  }
  const shade=s('ellipse',{fill:p.ink,rx:95,ry:91,opacity:.38},frame)
  const ball=s('g',{},frame)
  s('circle',{r:92,fill:p.accent,stroke:p.accent,'stroke-width':3,'stroke-dasharray':'1 2'},ball)
  const lettering=s('g',{},ball)
  const seam='M-70 -60C-21 -31 -21 29 -70 60M70 -60C21 -31 21 29 70 60'
  s('path',{d:seam,fill:'none',stroke:p.ink,opacity:.24,'stroke-width':11},lettering)
  s('path',{d:seam,fill:'none',stroke:'white','stroke-width':8},lettering)
  s('text',{x:0,y:14,'text-anchor':'middle',textLength:63,lengthAdjust:'spacingAndGlyphs',fill:p.ink,'font-size':42,'font-weight':900},lettering,String(p.text).slice(0,12))
  s('circle',{r:92,fill:'url(#first-pile)',opacity:.55},ball)
  s('circle',{r:92,fill:'url(#first-nap)'},ball)
  let bx=35,by=12,holding=null
  function draw(x,y,push,air,angle){
    bx=x;by=y
    for(const {axis,anchor,span,thread,shadow} of wires){
      let d=''
      for(let j=0;j<=16;j++){
        const a=span*(j/8-1)
        const px=axis?anchor:a, py=axis?a:anchor
        const dist=Math.hypot(px-x,py-y)
        const field=Math.exp(-dist*dist/20700)*Math.sin(j*Math.PI/16)*push
        const sx=px+(px-x)*.3*field,sy=py+(22+(py-y)*.31)*field
        d+=(j?'L':'M')+sx.toFixed(1)+' '+sy.toFixed(1)
      }
      thread.setAttribute('d',d);shadow.setAttribute('d',d)
    }
    const scale=1+air*.29
    ball.setAttribute('transform',`translate(${x} ${y-24*air+push*10}) scale(${scale+push*.054} ${scale-push*.097})`)
    lettering.setAttribute('transform',`rotate(${angle})`)
    shade.setAttribute('transform',`translate(${x+7+air*43} ${y+19+air*65}) scale(${1+.1*air})`)
    shade.setAttribute('opacity',.51-.32*air)
  }
  function bounce(t,x,y){
    const z=2*t-1
    draw(x+z*48,y+z*24,Math.exp(-z*z*36),Math.abs(z)**1.35,25+z*61)
  }
  const seek=t=>bounce(t,23,10)
  function point(e){
    const origin=pic.createSVGPoint()
    origin.x=e.clientX;origin.y=e.clientY
    const m=frame.getScreenCTM()
    if(!m)return
    const {x,y}=origin.matrixTransform(m.inverse())
    const r=Math.max(1,Math.hypot(x/251,y/155))
    draw(x/r,y/r,1,0,24+x*.2)
  }
  api.on(hit,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();holding=e.pointerId;hit.setPointerCapture(holding);point(e)
  })
  api.on(hit,'pointermove',e=>{if(holding===e.pointerId)point(e)})
  api.on(hit,'lostpointercapture',()=>{
    if(holding===null)return
    holding=null
    const x=bx,y=by
    api.tween(p.duration*.38,t=>draw(x,y,(1-t)**3,.64*Math.sin(t*Math.PI),24+(x*.2)+35*t))
  })
  api.on(hit,'keydown',e=>{
    if([' ','Enter'].includes(e.key)){
      e.preventDefault()
      const x=bx,y=by
      api.tween(p.duration,t=>draw(x,y,Math.sin(t*Math.PI)**6,Math.abs(2*t-1)*.68,25+130*t))
    } else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      api.stop();e.preventDefault()
      const x=bx+({ArrowLeft:-30,ArrowRight:30}[e.key]||0),y=by+({ArrowUp:-26,ArrowDown:26}[e.key]||0)
      const r=Math.max(1,Math.hypot(x/251,y/155))
      draw(x/r,y/r,.78,0,24+x*.2)
    }
  })
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    frame.setAttribute('transform',`rotate(${ratio<.87?-62:ratio>1.8?-10:-28})`)
    pic.setAttribute('viewBox',ratio<.87?'-285 -435 570 870':'-465 -305 930 610')
  })
  draw(29,12,.69,.08,16)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
