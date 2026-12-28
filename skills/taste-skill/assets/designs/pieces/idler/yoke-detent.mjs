export const meta={
  id:'yoke-detent',title:'Yoke detent',kind:'component',ratio:1.26,
  tags:['headphones','hinge','fold','product'],
  use:'Compare the wearing and packed silhouettes of a folding monitor headset. Each swivel can also park on its own.',
  interaction:'Press either cup to fold or unfold it, or press the band for both. Tab to a hinge and use Space or Enter. The arrow keys open and close the pair.',
  defaults:{paper:'#c6cfcc',ink:'#171920',accent:'#772f40',font:'"Archivo",sans-serif',markings:['L','R'],folded:false,duration:1850}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;touch-action:manipulation;cursor:pointer}g[role=button]:focus-visible{outline:none}g[role=button]:focus-visible .wheel{stroke:var(--accent);stroke-width:11}')
  const art=api.svg('svg',{viewBox:'0 0 1110 880',role:'group','aria-label':'Folding monitor headphones'},root)

  const {svg:S}=api, defs=S('defs',{},art), ink=p.ink, accent=p.accent
  const group=(parent,transform,props)=>S('g',{transform,...props},parent)
  const rect=(parent,x,y,width,height,rx,fill,props)=>S('rect',{x,y,width,height,rx,fill,...props},parent)
  const disc=(parent,cx,cy,r,fill,props)=>S('circle',{cx,cy,r,fill,...props},parent)
  const path=(parent,d,fill='none',stroke,width,props)=>S('path',{d,fill,stroke,'stroke-width':width,...props},parent)
  const type=(parent,x,y,size,fill,text,anchor='middle',props)=>S('text',{x,y,fill,'font-size':size,'text-anchor':anchor,...props},parent,text)
  function metal(id,stops,x2=0,y2=1) {
    const grad=S('linearGradient',{id,x2,y2},defs)
    stops.forEach((v,i)=>S('stop',{offset:i/(stops.length-1),'stop-color':v},grad))
    return 'url(#'+id+')'
  }
  const clamp=v=>Math.min(1,Math.max(0,v))

  const nickel=metal('yd-nickel',['#333334','#7b8080','#e2e4e0','#acb0ac','#535758','#f4f3ea','#999d9e','#51555a'],1,.16)
  const machined=metal('yd-gimbal',['#323536','#858a89','#e6e8df','#afb6b4','#434649','#646968','#e4e5e0'],.78,1)
  const pad=metal('yd-pad',['#171b1f','#34383a','#404245','#24262a','#111315','#292c2f'],1,.06)
  const plum=metal('yd-plum',['#1d1017',accent,accent,'#291620'],1,.13)
  const strap=metal('yd-strap',['#101113','#313338','#141517','#292c2d','#111315'],.14,1)
  const grille=S('pattern',{id:'yd-grid',width:10,height:12,patternUnits:'userSpaceOnUse'},defs)
  for(const [x,y] of [[2.5,3],[7.5,9]]){
    disc(grille,x,y+1,2.4,'#53575a')
    disc(grille,x,y,2.4,'#080a0d')
  }
  const shade=S('filter',{id:'yd-ambient',x:'-50%',y:'-50%',width:'220%',height:'200%'},defs)
  S('feGaussianBlur',{stdDeviation:16},shade)
  const assembly=group(art)
  const arch=group(assembly,null,{'aria-hidden':'true'})
  const rim='M201 417C183 145 387 58 555 58C723 58 927 145 909 417'
  const inner='M232 333C254 195 382 115 555 115C728 115 856 195 878 333'
  const rounded={'stroke-linecap':'round'}
  path(arch,rim,'none','#0f1215',47,rounded)
  path(arch,rim,'none',nickel,40,rounded)
  path(arch,rim,'none','#44474a',24,rounded)
  path(arch,rim,'none',ink,18,rounded)
  path(arch,inner,'none',ink,67,rounded)
  path(arch,inner,'none',accent,58,rounded)
  path(arch,inner,'none','#0b080b',36,{opacity:.22,...rounded})
  path(arch,inner,'none','#d4a399',2.4,{'stroke-dasharray':'7 6',opacity:.8,transform:'translate(0 16)'})
  const crown='M230 259C292 100 429 61 555 61C681 61 818 100 880 259'
  path(arch,crown,'none','#08090b',80,rounded)
  path(arch,crown,'none',strap,75,rounded)
  path(arch,crown,'none','#79797a',1.8,{transform:'translate(0 -20)',opacity:.43,'stroke-dasharray':'6 5'})
  path(arch,crown,'none','#999b9b',2.8,{transform:'translate(0 -28)',opacity:.48})
  path(arch,crown,'none',ink,27,{transform:'translate(0 15)',opacity:.34,...rounded})
  const cups=[]
  const cable=path(assembly,'','none',ink,17,rounded)
  const glint=path(assembly,'','none','#82858a',3,{opacity:.63,transform:'translate(-4 0)'})
  for(const i of [0,1]){
    const x=i?909:201,sign=i?-1:1
    const base=group(assembly,'translate('+x+' 417) scale('+sign+' 1)')
    const slider=group(base,'rotate(12)')
    rect(slider,-38,-225,77,145,22,strap,{stroke:ink,'stroke-width':3})
    rect(slider,-33,-105,66,21,5,nickel)
    rect(slider,-21,-87,42,99,4,nickel)
    for(let n=0;n<6;n++)rect(slider,-18,-80+n*9,n%3?16:31,2,0,'#44474a')
    const cup=group(base,null,{role:'button',tabindex:0,'aria-label':'Fold '+(i?'right':'left')+' earcup'})
    const wheel=group(cup)
    const ambient=S('ellipse',{cx:6,cy:217,rx:124,ry:133,fill:'#030509',opacity:.37,filter:'url(#yd-ambient)'},wheel)
    const ear=group(wheel,'translate(0 179)')
    // The seams around each pad wrap onto the face of the cushion.
    rect(ear,2,-150,131,305,56,'#080a0d')
    rect(ear,5,-147,125,298,54,pad)
    path(ear,'M65 -143Q119 -143 119 -84V87Q119 141 67 145','none','#66676a',2.5,{'stroke-dasharray':'5 5'})
    for(let j=0;j<39;j++){
      const y=-111+j*5.7
      const x=125-Math.max(0,Math.abs(y)-92)*.55
      path(ear,'M'+(x-22-12*Math.sin(j*1.72))+' '+(y+3*Math.sin(j*.72))+'Q'+(x-13)+' '+(y-2)+' '+x+' '+y,'none','#06090c',1.1+j%4*.55,{opacity:.34})
    }
    rect(ear,-22,-148,56,296,25,nickel)
    rect(ear,-25,-130,52,263,18,ink)
    path(ear,'M13 -139H-58Q-116 -139 -133 -76Q-151 0 -133 78Q-116 139 -58 139H13Z',plum,ink,3)
    const grill=group(ear,'translate(-70 0) scale(.63 1)')
    disc(grill,0,0,111,ink)
    disc(grill,0,0,108,machined)
    disc(grill,0,0,102,'#1b1e20')
    disc(grill,0,0,99,'url(#yd-grid)')
    disc(grill,0,0,81,'none',{stroke:'#0b0c0d','stroke-width':4})
    disc(grill,0,0,76,'none',{stroke:'#666a68','stroke-width':1.4})
    // Fork, detent and pivot bolt sit in front of the metal grille.
    path(wheel,'M-23 5L-85 100Q-108 133 -104 198L-92 227H-55L-51 167Q-46 128 -3 103L32 46Z',nickel,ink,3)
    path(wheel,'M-8 39L-68 123Q-80 142 -78 172','none','#313436',9,rounded)
    disc(wheel,-76,198,33,ink)
    disc(wheel,-76,198,26,machined)
    disc(wheel,-76,198,17,accent)
    disc(wheel,-76,198,9,nickel)
    rect(wheel,-82,196,12,4,0,ink)
    if(!i){
      rect(wheel,-78,304,37,48,7,nickel)
      rect(wheel,-73,334,27,42,5,ink)
      for(let m=0;m<4;m++)rect(wheel,-74,337+m*8,29,3,1,'#58595a')
    }
    disc(cup,0,0,53,ink,{class:'wheel'})
    disc(cup,0,0,48,machined)
    disc(cup,0,0,40,ink)
    disc(cup,0,0,35,strap)
    const label=String(p.markings?.[i]||['L','R'][i]).slice(0,5)
    type(cup,0,12,Math.min(35,72/label.length),'#eeeae1',label,'middle',{'font-weight':700,transform:'scale('+sign+' 1)'})
    cups.push({cup,wheel,ambient})
  }
  const angles=[0,0],target=[0,0]
  function pose(a,b){
    angles[0]=clamp(a);angles[1]=clamp(b)
    const center=angles[0]*angles[1]*81
    assembly.setAttribute('transform','translate(0 '+center+')')
    for(let i=0;i<2;i++){
      const u=angles[i]
      cups[i].wheel.setAttribute('transform','rotate('+(5-88*u)+')')
      cups[i].cup.setAttribute('aria-pressed',u>.5)
      cups[i].ambient.setAttribute('opacity',.28+.12*u)
    }
    const theta=(5-88*angles[0])*Math.PI/180
    const x=201-60*Math.cos(theta)-369*Math.sin(theta)
    const y=417-60*Math.sin(theta)+369*Math.cos(theta)
    const line='M'+x+' '+y+'C'+(x-96*Math.sin(theta))+' '+(y+96*Math.cos(theta))+' '+(78+555*a)+' '+(880-246*a)+' '+(293+535*a)+' '+(952-center)+'l'+(860-80*a)+' '+(288-4*center+984*a)
    cable.setAttribute('d',line);glint.setAttribute('d',line)
  }
  const step=t=>{const x=clamp(t);return x*x*(3-2*x)}
  function seek(t){
    const l=step(t*1.7),r=step(t*1.7-.7)
    target[0]=+(l>.5);target[1]=+(r>.5)
    pose(l,r)
  }
  function fold(a,b,notify=false){
    target[0]=a;target[1]=b
    const [l,r]=angles,dual=a!==l&&b!==r
    api.tween(p.duration*(dual?1:.6),t=>{
      const u=dual?t*1.67:t
      pose(l+(a-l)*step(u-(dual&&!a?.67:0)),r+(b-r)*step(u-(dual&&b?.67:0)))
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:a+2*b},bubbles:true,composed:true}))
    })
  }
  function both(notify){const v=target.every(Boolean)?0:1;fold(v,v,notify)}
  api.on(arch,'click',()=>both(true))
  for(let i=0;i<2;i++){
    const flip=()=>fold(i?target[0]:1-target[0],i?1-target[1]:target[1],true)
    api.on(cups[i].cup,'click',flip)
    api.on(cups[i].cup,'keydown',e=>{
      if(![' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
      e.preventDefault();if(e.repeat)return
      if(e.key===' '||e.key==='Enter')flip()
      else if(e.key==='ArrowRight'||e.key==='ArrowUp')fold(1,1,true)
      else fold(0,0,true)
    })
  }
  seek(p.folded?1:0)
  return {seek,play:()=>both(false)}
}
