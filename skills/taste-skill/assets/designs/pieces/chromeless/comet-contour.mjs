export const meta={
  id:'comet-contour',title:'Comet contour',kind:'component',
  tags:['sticker design','die line','offset path','lettering'],
  use:'Build a sticker border around a wordmark and its satellite. Pull the pieces close together to join their white backing.',
  interaction:'Move the star or pull the diamond under the lettering to set the margin. Tab between them and use the arrows to refine. Space toggles the cutting guide. Escape resets the sticker.',
  ratio:1.55,
  defaults:{paper:'#166451',ink:'#131f28',accent:'#f2bb2c',stock:'#fffef7',guide:'#48bce4',font:'Unbounded, Impact, sans-serif',text:'Cometa',duration:1990}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;background:linear-gradient(135deg,#fff1,transparent 58%,#0001)}.sticker{filter:drop-shadow(2px 6px 5px #0e162840)}.pin{touch-action:none;cursor:grab;outline:none}.offset{cursor:ns-resize}.pin:active{cursor:grabbing}.pin:focus-visible .cue,.pin:hover .cue{stroke-width:5}.clean .knife,.clean .cue{opacity:0}.clean .pin:focus-visible .cue,.clean .pin:hover .cue{opacity:1}')
  const {ink,accent,stock,guide}=p
  const s=api.svg('svg',{viewBox:'0 0 900 580',role:'group','aria-label':'Shape the sticker margin'},root)
  const defs=api.svg('defs',{},s)
  const path=(g,d,extra)=>api.svg('path',{d,...extra},g)
  const use=(g,id,props={})=>api.svg('use',{href:'#comet-'+id,...props},g)
  const group=(parent,a={})=>api.svg('g',a,parent)
  const logo=group(defs,{id:'comet-name',transform:'skewX(-11)'})
  const chars=Array.from(String(p.text||'Cometa').trim()).slice(0,32)
  if(!chars.length)chars.push('C')
  const cut=Math.ceil(chars.length/2)
  const rows=chars.length>11?[chars.slice(0,cut),chars.slice(cut)]:[chars]
  rows.forEach((row,i)=>{
    const one=rows.length===1
    api.svg('text',{x:0,y:one?52:-25+i*77,'font-size':one?178:86,'font-weight':900,'text-anchor':'middle','letter-spacing':one?-10:-4,textLength:one?Math.min(554,row.length*142):552*row.length/cut,lengthAdjust:'spacingAndGlyphs'},logo,row.join(''))
  })
  const streaks='M-303 68Q30 49 297 64L246 94Q-93 90 -303 68Z M-334 -37L-257 -36L-269 -24L-325 -25Z M-338 -12L-274 -12L-281 -3L-322 -2Z M-313 11L-278 11L-282 20L-301 20Z'
  path(defs,streaks,{id:'comet-flash'})
  const star=group(defs,{id:'comet-satellite'})
  path(star,'M0 -63L13 -23L48 -48L26 -13L64 0L26 13L46 47L13 24L0 63L-13 25L-48 48L-25 13L-64 0L-25 -13L-45 -48L-13 -23Z')
  const print=group(s,{class:'sticker'})
  const base='translate(435 300) rotate(-12)'
  const silhouettes=[]
  const stars=[]
  // Paint every border beneath both designs. Approaching islands therefore
  // share an unbroken rim, including at the narrow tips of the star.
  for(const [color,y,extra,cls] of [['#092d28',3,2,''],[guide,0,3.8,'knife'],[stock,0,0,'']]){
    const coat=group(print,{class:cls,transform:'translate(0 '+y+')',fill:color,stroke:color,'stroke-linejoin':'round','stroke-linecap':'round'})
    const body=group(coat,{transform:base})
    use(body,'name');use(body,'flash')
    const mark=group(coat)
    use(mark,'satellite')
    silhouettes.push({coat,extra})
    stars.push(mark)
  }
  const face=group(print,{transform:base})
  use(face,'name',{fill:ink})
  use(face,'flash',{fill:accent})
  const stamp=group(print)
  use(stamp,'satellite',{fill:accent})
  api.svg('circle',{r:20,fill:ink},stamp)
  path(stamp,'M-12 -1L-2 -2L2 -14L4 -3L13 0L3 3L-2 14L-4 3Z',{fill:stock})
  stars.push(stamp)
  const starGrip=group(s,{class:'pin',role:'button',tabindex:0,'aria-label':'Move the star with the arrows'})
  api.svg('circle',{class:'cue',r:27,fill:'none',stroke:guide,'stroke-width':2,'stroke-dasharray':'4 4'},starGrip)
  api.svg('circle',{r:65,fill:'transparent'},starGrip)
  stars.push(starGrip)
  const grip=group(s,{transform:base})
  const gapGrip=group(grip,{class:'pin offset',role:'slider',tabindex:0,'aria-label':'White border width','aria-orientation':'vertical','aria-valuemin':7,'aria-valuemax':39})
  const line=path(gapGrip,'',{class:'cue',fill:'none',stroke:ink,'stroke-width':1.5})
  path(gapGrip,'M0 -11L11 0L0 11L-11 0Z',{class:'cue',fill:guide,stroke:stock,'stroke-width':2})
  api.svg('circle',{r:42,fill:'transparent'},gapGrip)
  let pose,drag,clean=false
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  function draw(x,y,d){
    x=clamp(x,108,792);y=clamp(y,110,470);d=clamp(d,7,39)
    pose=[x,y,d]
    const spin=12+(y-143)*.2+(x-697)*.058
    for(const g of stars)g.setAttribute('transform','translate('+x+' '+y+') rotate('+spin+')')
    for(const {coat,extra} of silhouettes)coat.setAttribute('stroke-width',2*d+extra)
    gapGrip.setAttribute('transform','translate(5 '+(87+d)+')')
    gapGrip.setAttribute('aria-valuenow',Math.round(d))
    line.setAttribute('d','M0 '+(-d-6)+'V-9M0 10V24M-4 19L0 24L4 19')
  }
  function guides(visible){
    clean=!visible
    s.classList.toggle('clean',clean)
  }
  function move(i,[x,y,d],dx,dy){
    if(i===0)draw(x+dx,y+dy,d)
    else draw(x,y,d+.208*dx+.978*dy)
  }
  ;[starGrip,gapGrip].forEach((g,i)=>{
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();guides(true)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pose}
      g.setPointerCapture(e.pointerId)
    })
    api.on(g,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const k=s.getScreenCTM().a
      move(i,drag.a,(e.clientX-drag.x)/k,(e.clientY-drag.y)/k)
    })
    api.on(g,'lostpointercapture',()=>drag=null)
    api.on(g,'keydown',e=>{
      if(e.key==='Escape'){api.stop();guides(true);seek(0);return}
      if(e.key===' '||e.key==='Enter'){e.preventDefault();guides(clean);return}
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!dir)return
      e.preventDefault();api.stop();guides(true)
      const n=e.shiftKey?16:6
      if(i)draw(pose[0],pose[1],pose[2]+(dir[0]-dir[1])*(e.shiftKey?5:1))
      else move(0,pose,dir[0]*n,dir[1]*n)
    })
  })
  function seek(t){
    const u=t*t*(3-2*t),v=Math.sin(u*Math.PI)
    draw(697+91*v-72*u,143+298*u,22+16*v-7*u)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
