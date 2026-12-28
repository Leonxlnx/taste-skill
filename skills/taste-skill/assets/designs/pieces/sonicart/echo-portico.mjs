export const meta={
  id:'echo-portico',title:'Echo portico',kind:'component',
  tags:['architecture','reflection','acoustics'],
  use:'Compare the direct sound and one wall reflection in an eighteen by fourteen metre hall.',
  interaction:'Place the yellow source on the floor or move it with the arrow keys. The wall shows the additional travel time to the microphone.',
  ratio:1.55,
  defaults:{paper:'#0c2731',ink:'#d9efe8',accent:'#ffcf32',font:'Archivo, Arial, sans-serif',
    source:[4.5,8],microphone:[14,8.5],duration:4650}
}
export function mount(root,p,api){
  api.css(`
    .hall{position:absolute;inset:0;width:100%;height:100%;outline-offset:-5px;user-select:none;touch-action:pan-y}
    .hall .floor-hit{cursor:crosshair;touch-action:pan-y}
    .hall .source-hit{cursor:grab;touch-action:none}
    .hall .source-hit:active{cursor:grabbing}
    .hall text{font-family:var(--font);font-weight:680;letter-spacing:-.072em;font-variant-numeric:tabular-nums}
    .hall:focus-visible .focus{stroke:var(--ink)}
    .slab{fill:color-mix(in srgb,var(--paper),var(--ink) 12%)}
    .part{fill:color-mix(in srgb,var(--paper),var(--ink) 46%)}
    .lit{fill:color-mix(in srgb,var(--paper),var(--ink) 24%)}
  `)
  const {ink,paper,accent}=p
  const hall=api.svg('svg',{class:'hall',preserveAspectRatio:'none',tabindex:'0',role:'slider',
    'aria-label':'Source position. Left and right change width. Up and down change depth.',
    'aria-valuemin':'1','aria-valuemax':'17'},root)
  const group=(parent,attrs={})=>api.svg('g',attrs,parent)
  const path=(parent,d,attrs={})=>api.svg('path',{d,...attrs},parent)
  const rect=(parent,x,y,width,height,attrs={})=>api.svg('rect',{x,y,width,height,...attrs},parent)
  const dot=(parent,r,fill,attrs={})=>api.svg('circle',{r,fill,...attrs},parent)
  const geom=(el,s)=>el.setAttribute('transform',s)
  const move=(el,[x,y])=>geom(el,'translate('+x+' '+y+')')
  const solid=group(hall,{'pointer-events':'none'})
  const rim=group(solid)
  path(rim,'M70 449L610 647L1030 409V425L610 663L70 465Z',{fill:ink})
  path(rim,'M610 647V663L1030 425V409Z',{class:'part'})
  const floor=group(solid)
  rect(floor,0,0,18,14,{class:'slab'})
  for(let i=0;i<5;i++){
    const a=2.8*i+.28
    path(floor,'M0 '+a+'h7.8q2.1 1.12 0 2.24H0Z',{class:'lit'})
  }
  let joints=''
  for(let j=0;j<=56;j++){
    joints+='M0 '+j/4+'h18'
    if(j%2===0)for(let k=0;k<4;k++)joints+='M'+(k*4.5+(j%4?1:3.25))+' '+j/4+'v.5'
  }
  path(floor,joints,{fill:'none',stroke:ink,'stroke-width':.019,opacity:.32})
  const wall=group(solid)
  rect(wall,0,0,540,180,{fill:paper,stroke:ink,'stroke-width':1.4})
  path(wall,'M0 0l11 -7H551L540 0Z',{fill:ink})
  path(wall,'M540 0l11 -7V173l-11 7Z',{class:'part'})
  for(let j=0;j<7;j++){
    const x=8+j*8
    rect(wall,x,4,3.8,171,{fill:ink})
    rect(wall,540-x-3.8,4,3.8,171,{fill:ink})
  }
  const time=api.svg('text',{x:258,y:126,'font-size':116,fill:ink,'text-anchor':'middle'},wall)
  const delay=api.svg('tspan',{},time)
  api.svg('tspan',{'font-size':46,dx:13,'letter-spacing':'-.055em'},time,'ms')
  const arcade=group(solid)
  path(arcade,'M-11 -7H409L420 0H0Z',{fill:ink})
  path(arcade,'M420 0V180L431 174V-6L409 -7Z',{class:'part'})
  rect(arcade,0,0,420,180,{fill:ink})
  for(let j=0;j<5;j++){
    const x=j*84+9
    path(arcade,'M'+x+' 181V70a33 43 0 0 1 66 0V181Z',{fill:paper})
    path(arcade,'M'+x+' 180V70q0 -32 23 -41q-13 12 -13 41V174Z',{class:'part'})
    for(let k=0;k<4;k++){
      const n=k*1.95
      path(arcade,'M'+(x-n)+' 179V70a'+(33+n)+' '+(43+n)+' 0 0 1 '+(66+2*n)+' 0V179',
        {fill:'none',stroke:paper,'stroke-width':.7,opacity:.8})
    }
  }
  const wires=group(solid)
  const direct=path(wires,'',{fill:'none',stroke:ink,'stroke-width':3,'stroke-dasharray':'7 7'})
  const echo=path(wires,'',{fill:'none',stroke:accent,'stroke-width':4.5,'stroke-linejoin':'round'})
  const bounce=path(wires,'M-8 0L0 -8L8 0L0 8Z',{fill:accent})
  const send=group(solid)
  const fan=group(send)
  for(const r of [20,32,44])dot(fan,r,'none',{stroke:accent,'stroke-width':1.9})
  dot(send,12,accent,{stroke:paper,'stroke-width':3})
  dot(send,3.5,paper)
  const receive=group(solid)
  api.svg('ellipse',{rx:20,ry:9,fill:paper},receive)
  path(receive,'M-18 -1H18L10 -6H-10Z',{fill:ink})
  rect(receive,-3,-56,6,53,{fill:ink})
  path(receive,'M-16 -57Q-16 -37 0 -37T16 -57',{fill:'none',stroke:ink,'stroke-width':4})
  rect(receive,-9,-78,18,34,{rx:9,fill:ink,stroke:paper,'stroke-width':1.5})
  for(let i=0;i<5;i++)rect(receive,-8,-72+i*3.8,11,1.3,{fill:paper})
  const dry=dot(solid,6,ink,{stroke:paper,'stroke-width':2})
  const wet=dot(solid,9,accent,{stroke:paper,'stroke-width':2})
  const touch=rect(hall,0,0,18,14,{class:'floor-hit',fill:'transparent'})
  const handle=dot(hall,45,'transparent',{class:'source-hit focus','stroke-width':2})
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
  const valid=(arr,f)=>f.map((v,i)=>clamp(Number.isFinite(arr?.[i])?arr[i]:v,1,i?13:17))
  const start=valid(p.source,meta.defaults.source),end=valid(p.microphone,meta.defaults.microphone)
  let A=211,U=11,V=17,pos=start,beat=.36,drag=null
  const point=([x,y])=>[490+30*x-30*y,A+U*x+V*y]
  const line=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  function draw(from,t){
    pos=from;beat=t
    // Intersect the ray to the mirror image of the receiver with y = 0.
    const ratio=from[1]/(from[1]+end[1])
    const reflection=[from[0]+(end[0]-from[0])*ratio,0]
    const short=distance(from,end),long=distance(from,reflection)+distance(reflection,end)
    const ms=(1000*(long-short)/343).toFixed(1)
    delay.textContent='+'+ms
    const a=point(from),b=point(end),c=point(reflection)
    move(send,a);move(receive,b);move(bounce,c);move(handle,a)
    direct.setAttribute('d','M'+a+'L'+b)
    echo.setAttribute('d','M'+a+'L'+c+'L'+b)
    move(dry,line(a,b,Math.min(1,t*long/Math.max(.001,short))))
    move(wet,t<ratio?line(a,c,t/ratio):line(c,b,(t-ratio)/(1-ratio)))
    dry.setAttribute('opacity',t*long<short?1:0)
    wet.setAttribute('opacity',t>=1?0:1)
    geom(fan,'scale('+(1+.21*Math.sin(t*2*Math.PI))+' '+(.58+.12*Math.sin(t*2*Math.PI))+')')
    hall.setAttribute('aria-valuenow',from[0].toFixed(1))
    hall.setAttribute('aria-valuetext',from.map(v=>v.toFixed(1)).join(' by ')+' metres. Reflection arrives '+ms+' milliseconds later.')
  }
  api.resize((w,h)=>{
    const H=clamp(1100*h/Math.max(1,w),555,1480),Y=H/700
    hall.setAttribute('viewBox','0 0 1100 '+H)
    A=211*Y;U=11*Y;V=17*Y
    geom(rim,'scale(1 '+Y+')')
    for(const node of [floor,touch])geom(node,'matrix(30 '+U+' -30 '+V+' 490 '+A+')')
    geom(wall,'matrix(1 '+U/30+' 0 '+Y+' 490 '+(A-180*Y)+')')
    geom(arcade,'matrix(-1 '+V/30+' 0 '+Y+' 490 '+(A-180*Y)+')')
    draw(pos,beat)
  })
  function place(e){
    const c=hall.createSVGPoint()
    c.x=e.clientX;c.y=e.clientY
    const local=c.matrixTransform(touch.getScreenCTM().inverse())
    draw([clamp(local.x,1,17),clamp(local.y,1,13)],0)
  }
  function test(){
    const a=pos
    api.tween(1220,t=>draw(a,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(a[0])-1,position:a.slice()},bubbles:true,composed:true}))
  }
  api.on(hall,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||(e.target!==touch&&e.target!==handle))return
    api.stop()
    drag=e.pointerId
    hall.setPointerCapture(drag)
    place(e)
  })
  api.on(hall,'pointermove',e=>{if(drag===e.pointerId)place(e)})
  api.on(hall,'lostpointercapture',e=>{if(drag===e.pointerId){drag=null;test()}})
  api.on(hall,'keydown',e=>{
    const d=e.shiftKey ? .25 : 1
    const [x,y]=pos
    const a={ArrowLeft:[x-d,y],ArrowRight:[x+d,y],ArrowUp:[x,y-d],ArrowDown:[x,y+d],Home:start,End:[17,13],' ':pos,Enter:pos}[e.key]
    if(!Array.isArray(a))return
    e.preventDefault();pos=valid(a,start);test()
  })
  function seek(t){
    const a=line(start,[12,3],.5-.5*Math.cos(t*Math.PI))
    draw(a,t===1?1:t*3%1)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
