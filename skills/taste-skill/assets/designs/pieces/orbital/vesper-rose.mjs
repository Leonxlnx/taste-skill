export const meta = {
  id:'vesper-rose',title:'Vesper rose',kind:'component',ratio:1.28,
  tags:['stained glass','symmetry','Helix Nebula','kaleidoscope'],
  use:'Cut an infrared photograph of the Helix Nebula into a rose window. Adjacent panes reflect opposite sides of the same field of light.',
  interaction:'Turn the tracery or swipe across its center. The arrows turn the glass and Home restores the photograph.',
  defaults:{paper:'#dfe5db',ink:'#0a2b30',accent:'#997732',images:['@cosmos/5'],petals:14,duration:3900}
}

export function mount(root,p,api){
  api.css(`
    .tracery{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden}
    .tracery:active{cursor:grabbing}
    .tracery:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .tracery svg{pointer-events:none;width:100%;height:100%;display:block}
  `)
  const scene=api.el('div',{class:'tracery',role:'slider',tabindex:'0','aria-label':'Rotation of the Helix Nebula glass','aria-valuemin':'0','aria-valuemax':'180'},root)
  api.el('img',{src:p.images[0],hidden:true,alt:''},scene)
  const windowpane=api.svg('svg',{viewBox:'-514 -514 1028 1028','aria-hidden':'true'},scene)
  const make=(tag,attrs,parent=windowpane)=>api.svg(tag,attrs,parent)
  const n=Math.max(9,Math.min(20,Math.round(Number(p.petals))||14))
  const defs=make('defs',{})
  make('image',{id:'vesper-light',href:p.images[0],x:-600,y:-500,width:1200,height:1000,preserveAspectRatio:'xMidYMid slice'},defs)
  const profile='M0 -162 C25 -186 70 -259 70 -319 C70 -377 29 -393 0 -426 C-29 -393 -70 -377 -70 -319 C-70 -259 -25 -186 0 -162Z'
  const stretch=Math.tan(Math.PI/n)/Math.tan(Math.PI/14)
  make('path',{d:profile,id:'vesper-lancet',transform:'scale('+stretch+' 1)'},defs)
  const clip=make('clipPath',{id:'vesper-leaf'},defs)
  make('use',{href:'#vesper-lancet'},clip)
  make('circle',{r:168},make('clipPath',{id:'vesper-eye'},defs))
  function rule(r,color,width,parent=windowpane){
    return make('circle',{r,stroke:color,'stroke-width':width,fill:'none'},parent)
  }
  const brass='var(--accent)',dark='var(--ink)'
  rule(456,brass,1.9);rule(447,dark,5);rule(435,brass,1.5)
  const rose=make('g',{})
  const leaves=[]
  const between=[]
  for(let i=0;i<n;i++){
    const slot=make('g',{transform:'rotate('+(360*i/n)+')'},rose)
    const pane=make('g',{'clip-path':'url(#vesper-leaf)'},slot)
    leaves.push(make('use',{href:'#vesper-light'},pane))
    make('use',{href:'#vesper-lancet',stroke:dark,'stroke-width':5,fill:'none'},slot)
    make('use',{href:'#vesper-lancet',stroke:brass,'stroke-width':1.8,fill:'none',transform:'translate(0 -8) scale(.93 .968)'},slot)
    const foil=make('g',{transform:'rotate('+(180/n)+')'},slot)
    make('path',{d:'M0 -173 Q-6 -300 -2 -342 Q0 -356 2 -342 Q6 -300 0 -173Z',fill:dark},foil)
    const sz=Math.min(39,32*stretch)
    make('circle',{r:sz+5,cy:-390,fill:'none',stroke:brass,'stroke-width':1.8},foil)
    const c=make('clipPath',{id:'vesper-bead-'+i},defs)
    make('circle',{r:sz,cy:-390},c)
    const stone=make('g',{'clip-path':'url(#vesper-bead-'+i+')'},foil)
    between.push(make('use',{href:'#vesper-light'},stone))
    make('circle',{r:sz,cy:-390,stroke:dark,'stroke-width':3,fill:'none'},foil)
    make('path',{d:'M0 -447 L7 -466 Q1 -475 0 -490 Q-1 -475 -7 -466 Z',fill:brass},slot)
  }
  make('circle',{r:174,fill:dark})
  const center=make('g',{'clip-path':'url(#vesper-eye)'})
  const eye=make('use',{href:'#vesper-light'},center)
  rule(165,brass,2.6);rule(177,brass,2.1)
  let angle=39,drag
  function turn(deg){
    angle=Math.max(0,Math.min(180,deg))
    const fold=Math.sin(angle*Math.PI/360)
    rose.setAttribute('transform','rotate('+(angle*.36)+')')
    eye.setAttribute('transform','rotate('+(-angle*.18)+') scale('+(1-.30*fold)+')')
    leaves.forEach((leaf,i)=>{
      const s=i%2?-1:1
      const a=-(1-fold)*i*360/n+s*angle*.83
      leaf.setAttribute('transform','translate(0 '+(-145*fold)+') rotate('+a+')')
      between[i].setAttribute('transform','translate(0 '+(-225*fold)+') rotate('+(-angle*.7+(i+.5)*(-360/n))+')')
    })
    scene.setAttribute('aria-valuenow',Math.round(angle))
    scene.setAttribute('aria-valuetext',Math.round(angle)+' degrees')
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    const b=scene.getBoundingClientRect()
    const cx=b.left+b.width*.5,cy=b.top+b.height*.5,r=Math.min(b.width,b.height)/2
    drag={id:e.pointerId,x:e.clientX,cx,cy,r,angle,near:Math.hypot(e.clientX-cx,e.clientY-cy)<r*.48,
      last:Math.atan2(e.clientY-cy,e.clientX-cx)}
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const a=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx)
    const d=a-drag.last
    turn(drag.near?drag.angle+115*(e.clientX-drag.x)/drag.r:angle+Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI)
    drag.last=a
  })
  api.on(scene,'lostpointercapture',()=>{drag=null})
  api.on(scene,'keydown',e=>{
    const v={ArrowRight:angle+6,ArrowLeft:angle-6,ArrowUp:angle+6,ArrowDown:angle-6,Home:0,End:180}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();turn(v)
  })
  turn(39)
  const seek=t=>turn(39+114*(.5-.5*Math.cos(t*Math.PI)))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
