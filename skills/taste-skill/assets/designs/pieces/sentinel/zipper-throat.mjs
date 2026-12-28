export const meta={
  id:'zipper-throat', title:'Zipper throat',kind:'component',ratio:1.88,
  tags:['fasteners','fashion','macro','industrial design'],
  use:'Follow two staggered rows of metal teeth into the Y-shaped throat of a sliding fastener.',
  interaction:'Pull the metal tab, tap a position along the chain, or use the arrow keys to open and close.',
  defaults:{paper:'#be2540',ink:'#211a25',accent:'#f2cf95',closure:.54,duration:2800}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize;user-select:none}svg:focus-visible{outline-offset:-4px}.shuttle{cursor:grab;touch-action:none}.shuttle:active{cursor:grabbing}')
  const svg=api.svg('svg',{tabindex:0,role:'slider','aria-label':'Zipper closure','aria-valuemin':0,'aria-valuemax':100},root)
  const s=(el,a,g=svg)=>api.svg(el,a,g)
  const defs=s('defs',{})
  const path=(g,d,fill,stroke,width=1,opacity=1)=>s('path',{d,fill,stroke,'stroke-width':width,opacity,'stroke-linejoin':'round','stroke-linecap':'round'},g)
  function sheen(id,colors,angle){
    const l=s('linearGradient',{id,gradientTransform:'rotate('+angle+' .5 .5)'},defs)
    colors.forEach((v,i)=>s('stop',{offset:i/(colors.length-1),'stop-color':v},l))
    return 'url(#'+id+')'
  }
  const gold=sheen('zipper-gold',[p.accent,'#fff5cd','#c19361',p.accent,'#7c542e','#c99859',p.accent],81)
  const top=sheen('zipper-tab',[p.accent,'#8e653e',p.accent,'#fff5dc','#c49355',p.accent,'#805329'],39)
  const grain=s('pattern',{id:'zipper-grain',width:8,height:8,patternUnits:'userSpaceOnUse'},defs)
  path(grain,'M0 0L8 8 M-4 4L4 12 M4 -4L12 4','none',p.ink,1.4,.28)
  path(grain,'M0 5L3 8 M5 0L8 3 M1 2L5 6','none','#fff',1.2,.18)
  const tooth=s('g',{id:'zipper-tooth'},defs)
  const profile='M-10 -52H10L12 -48V-22L8 -18L7 -7Q13 -6 12 1V5Q12 11 7 11H-7Q-12 11 -12 5V1Q-13 -6 -7 -7L-8 -18L-12 -22V-48Z'
  path(tooth,profile,gold,p.ink,2.4)
  path(tooth,'M-8 -48H8V-22H-8Z',top,'#fff2bd',1.1)
  path(tooth,'M-8 -16L-6 -6M-9 5Q-10 -3 -5 -3H6','none','#fffde8',2.4)
  path(tooth,'M9 -44V-21M7 -13L5 -6M9 2V7H-6','none','#6d492e',2.5)
  path(tooth,'M-4 -46V-25M0 -46V-25M4 -46V-25','none',p.ink,1,.6)
  const world=s('g',{})
  s('rect',{x:-2200,y:-1300,width:4400,height:2600,fill:p.ink},world)
  const rail=[-1,1].map((sign,row)=>{
    const g=s('g',{transform:'scale(1 '+sign+')'},world)
    const cloth=path(g,'',p.paper)
    const texture=path(g,'','url(#zipper-grain)')
    const lines=[[25,p.ink,13,.83],[41,p.paper,32,1],[43,p.ink,15,.36],[57,p.ink,4,.7],[61,p.accent,2,.8],[82,p.ink,7,.35],[81,p.accent,3,.77],[102,p.ink,1.8,.72],[111,p.ink,2,.55],[119,p.ink,2,.51],[127,p.ink,1,.41],[144,p.ink,14,.32],[144,p.paper,5,1],[154,p.accent,2,.52]].map(([delta,color,w,op])=>{
      const line=path(g,'','none',color,w,op)
      if(delta===81||delta===61)line.setAttribute('stroke-dasharray','16 9')
      return {delta,line}
    })
    const links=Array.from({length:42},(_,i)=>({x:i*42-264+row*21,node:s('use',{href:'#zipper-tooth'},g)}))
    return {cloth,texture,lines,links}
  })
  const shuttle=s('g',{class:'shuttle'},world)
  const body='M-80 -43C-22 -44 30 -49 69 -77Q94 -90 108 -66L115 -47Q118 -32 103 -23L73 0L103 23Q118 32 115 47L108 66Q94 90 69 77C30 49 -22 44 -80 43Q-92 43 -92 31V-31Q-92 -43 -80 -43Z'
  path(shuttle,body,p.ink,p.ink,12,.54).setAttribute('transform','translate(5 9)')
  path(shuttle,body,top,p.ink,4)
  path(shuttle,body,gold,'#fff4cd',2).setAttribute('transform','scale(.91 .86)')
  path(shuttle,'M-76 -28C-25 -26 45 -33 81 -60L97 -44L50 0L97 44L81 60C45 33 -25 26 -76 28Z',top,p.ink,1.8)
  path(shuttle,'M-65 -17H32L63 0L32 17H-65Z',gold,p.accent,2.4)
  const tab=s('g',{},shuttle)
  const handle='M-12 -25H-107L-215 -41Q-231 -42 -231 -27V27Q-231 42 -215 41L-107 25H-12Q13 24 13 0Q13 -24 -12 -25Z M-102 -8H-27Q-12 -8 -12 0Q-12 8 -27 8H-102L-150 13V-13Z'
  path(tab,handle,p.ink,p.ink,11,.48).setAttribute('transform','translate(4 9)')
  path(tab,handle,top,p.ink,4).setAttribute('fill-rule','evenodd')
  path(tab,handle,'none','#fffbe1',1.56).setAttribute('transform','scale(.987 .91)')
  for(let i=0;i<6;i++)path(tab,'M'+(-219+i*8)+' -25V25','none',p.ink,2.6,.72)
  path(shuttle,'M-38 -19Q-38 -31 -27 -31H18Q38 -31 38 -14V14Q38 31 18 31H-27Q-38 31 -38 19Z',gold,p.ink,3.8)
  path(shuttle,'M-28 -21H14Q24 -21 24 -13V13Q24 21 14 21H-28Z',top,'#fffadc',2)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const slope=.57,length=150
  const spread=u=>u<=0?0:u<length?slope*u*u/(2*length):slope*(u-length*.5)
  const gradient=u=>slope*clamp(u/length)
  const arc=[0]
  for(let i=1;i<=length;i++)arc.push(arc[i-1]+Math.hypot(1,gradient(i-.5)))
  function arcToX(d){
    if(d<=0)return d
    if(d>arc[length])return length+(d-arc[length])/Math.hypot(1,slope)
    let i=0
    while(arc[i+1]<d)i++
    return i+(d-arc[i])/(arc[i+1]-arc[i])
  }
  let horizontal=true,L=1100,value=clamp(Number(p.closure)||0),tilt=-8
  function pose(a,b=-8){
    value=clamp(a);tilt=b
    const x=155+(L-310)*value
    shuttle.setAttribute('transform','translate('+x+' 0)')
    tab.setAttribute('transform','rotate('+tilt+')')
    function center(offset){
      return 'M-2200 '+(-offset)+'H'+x+'Q'+(x+75)+' '+(-offset)+' '+(x+150)+' '+(-offset-spread(150))+'L2200 '+(-offset-spread(2200-x))
    }
    for(const {cloth,texture,lines,links} of rail){
      const shape=center(21)+'V-1400H-2200Z'
      cloth.setAttribute('d',shape);texture.setAttribute('d',shape)
      for(const {line,delta} of lines)line.setAttribute('d',center(delta))
      for(const t of links){
        const u=arcToX(t.x-x)
        t.node.setAttribute('transform','translate('+(x+u)+' '+(-3-spread(u))+') rotate('+(-Math.atan(gradient(u))*180/Math.PI)+') scale(.83 1)')
      }
    }
    svg.setAttribute('aria-valuenow',Math.round(value*100))
  }
  api.resize((w,h)=>{
    horizontal=w>=h
    L=Math.max(760,Math.min(1260,550*Math.max(w,h)/Math.max(1,Math.min(w,h))))
    const B=L*Math.min(w,h)/Math.max(1,Math.max(w,h))
    svg.setAttribute('viewBox',horizontal?'0 '+(-B/2)+' '+L+' '+B:(-B/2)+' 0 '+B+' '+L)
    svg.setAttribute('aria-orientation',horizontal?'horizontal':'vertical')
    world.setAttribute('transform',horizontal?'rotate(0)':'rotate(90)')
    svg.style.cursor=horizontal?'ew-resize':'ns-resize'
    pose(value,tilt)
  })
  let drag
  function where(e){
    const m=svg.getScreenCTM()
    return horizontal?(e.clientX-m.e)/m.a:(e.clientY-m.f)/m.d
  }
  function slide(to){
    const v=value,t0=tilt
    api.tween(.42*p.duration,t=>pose(v+(to-v)*t*t*(3-2*t),t0+(-8-t0)*t+15*Math.sin(t*Math.PI)*(to-v)))
  }
  api.on(svg,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:where(e),v:value,moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const d=where(e)-drag.x
    if(Math.abs(d)<4&&!drag.moved)return
    drag.moved=true
    pose(drag.v+d/(L-310),-6+Math.tanh(d*.03)*14)
  })
  api.on(svg,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved)slide(clamp((where(e)-155)/(L-310)))
    else{const start=tilt;api.tween(285,t=>pose(value,-8+(start+8)*(1-t)**3))}
  })
  api.on(svg,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const v={ArrowRight:value+.07,ArrowLeft:value-.07,ArrowDown:value+.07,ArrowUp:value-.07,Home:0,End:1,' ':value>.5?0:1}[e.key]
    if(v!=null){e.preventDefault();api.stop();slide(clamp(v))}
  })
  const seek=t=>pose(.06+.88*(.5-.5*Math.cos(t*Math.PI)),-8+15*Math.sin(t*Math.PI))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
