export const meta={
  id:'windbound-tern',title:'Windbound tern',kind:'component',ratio:1.64,
  tags:['wind','flight','vector','illustration'],
  use:'Keep an illustrated tern on a due-north course. The heading cancels the sideways velocity of the air at a constant flight speed in km/h.',
  interaction:'Pull left or right to turn the bird into the wind. Arrows change wind speed. Space brings calm air.',
  defaults:{paper:'#a3ced8',ink:'#112b46',accent:'#bc321e',wing:'#fffdf0',shadow:'#718fa4',font:'Barlow Condensed, Impact, sans-serif',airspeed:45,crosswind:19,duration:5500}
}
export function mount(root,p,api) {
  api.css('.air{width:100%;height:100%;display:block;touch-action:pan-y;cursor:ew-resize;outline-offset:-4px}.air text{font-family:var(--font);font-weight:600;font-variant-numeric:tabular-nums;user-select:none}')
  const svg=api.svg('svg',{class:'air',role:'slider',tabindex:0,'aria-label':'Crosswind, west to east in kilometres per hour'},root)
  const speed=Math.max(2,Math.min(400,Number(p.airspeed)||45)),limit=Math.floor(speed*.87)
  svg.setAttribute('aria-valuemin',-limit);svg.setAttribute('aria-valuemax',limit)
  const group=(parent,attrs={})=>api.svg('g',attrs,parent)
  const path=(parent,d,attrs={})=>api.svg('path',{d,...attrs},parent)
  const streams=group(svg,{fill:'none',stroke:p.ink,'stroke-linecap':'round'})
  const trails=Array.from({length:17},(_,i)=>path(streams,'',{'stroke-opacity':.14+(i%3)*.07}))
  const dial=group(svg),guide=group(dial,{stroke:p.ink,fill:'none'})
  path(guide,'M0 -253V241',{'stroke-width':1.4,'stroke-dasharray':'8 5'})
  path(guide,'M-8 -240L0 -258L8 -240L0 -244Z',{fill:p.ink,stroke:'none'})
  for(let i=-65;i<=65;i+=5)path(guide,'M0 -217v'+(i%15?7:16),{transform:'rotate('+i+')','stroke-width':i%15?1:2.5})
  path(guide,'M-196.67 -91.71 A217 217 0 0 1 196.67 -91.71',{'stroke-opacity':.55})
  const sweep=path(dial,'',{fill:'none',stroke:p.accent,'stroke-width':6})
  const bird=group(dial)
  path(bird,'M0 -221V-44',{'stroke-dasharray':'3 6',stroke:p.accent,'stroke-width':2,fill:'none'})
  path(bird,'M-7 -225L0 -210L7 -225Z',{fill:p.accent})
  // Swept primaries and the two long, separated outer tail feathers.
  path(bird,'M-15 41Q-21 100 -61 175Q-32 157 0 98Q27 151 61 175Q24 108 15 41Z',{fill:p.wing})
  for(const sign of [-1,1]){
    const half=group(bird,{transform:'scale('+sign+',1)'})
    path(half,'M3 -28Q54 -44 116 -51L150 -53Q204 -37 277 42Q226 61 156 50Q101 38 7 52Z',{fill:p.shadow})
    path(half,'M6 -33Q75 -52 127 -54Q196 -45 284 48Q194 20 119 -8Q64 9 5 38Z',{fill:p.wing})
    for(let i=0;i<8;i++){
      const a=i/7,base=114-88*a,tip=163-120*a,y=37+13*a
      path(half,'M'+base+' -14Q'+(base+27)+' 12 '+(tip+7)+' '+y+'Q'+(tip-4)+' '+(y+6)+' '+(tip-20)+' '+(y-2)+'L'+(base-14)+' -10Z',{fill:i%3===0?'#dce8e7':p.wing})
    }
    for(let i=0;i<8;i++){
      const a=i/7,top=125-14*a,tip=286-98*a,dy=47+15*Math.sin(2.6*a)
      path(half,'M'+top+' '+(-45+32*a)+'Q'+(tip-55)+' '+(-30+48*a)+' '+tip+' '+dy+'Q'+(tip-21)+' '+(dy-2)+' '+(tip-34)+' '+(dy-10)+'L'+(top-5)+' '+(-35+32*a)+'Z',{fill:i<2?p.ink:i<5?p.shadow:p.wing})
      path(half,'M'+(top+8)+' '+(-41+33*a)+'Q'+(tip-57)+' '+(-21+a*49)+' '+(tip-8)+' '+(dy-4),{fill:'none',stroke:p.wing,'stroke-width':1.2,opacity:.63})
    }
    path(half,'M5 -31Q54 -50 127 -54Q149 -53 184 -32Q171 -30 162 -34Q189 -18 196 -3Q166 -20 137 -21Q140 -15 146 -12Q93 -21 19 23Z',{fill:p.wing})
    path(half,'M8 37Q14 71 42 140Q24 123 0 85Z',{fill:p.shadow,opacity:.53})
    for(let i=0;i<5;i++)path(half,'M'+(28+i*17)+' -27l17 20q-11 -5 -17 -20Z',{fill:p.shadow,opacity:.36})
  }
  path(bird,'M0 -131L9 -77H-9Z',{fill:p.accent})
  path(bird,'M0 -90C24 -88 18 -59 17 -49C33 10 24 61 0 100C-24 61 -33 10 -17 -49C-18 -59 -24 -88 0 -90Z',{fill:p.wing})
  path(bird,'M0 -90C18 -90 21 -71 15 -47L0 -28L-15 -47C-20 -71 -17 -90 0 -90Z',{fill:p.ink})
  path(bird,'M-13 18Q0 41 13 18Q10 51 0 65Q-10 51 -13 18Z',{fill:p.shadow,opacity:.34})
  for(const x of [-12,12])api.svg('circle',{cx:x,cy:-71,r:2.1,fill:p.wing},bird)
  const type=group(svg,{fill:p.ink,'text-anchor':'middle'})
  const course=api.svg('text',{},type),name=api.svg('text',{},type,'HEADING')
  const wind=api.svg('text',{fill:p.accent},type)
  const vector=path(type,'',{stroke:p.accent,'stroke-width':2.8,fill:'none'})
  let w=1,h=1,v=0,phase=0,grab=null
  function draw(n,drift=0){
    v=Math.max(-limit,Math.min(limit,Math.round(n)))
    phase=drift
    const a=-Math.asin(v/speed),deg=a*180/Math.PI
    bird.setAttribute('transform','rotate('+deg+')')
    sweep.setAttribute('d','M0 -217A217 217 0 0 '+(deg>0?1:0)+' '+(217*Math.sin(a))+' '+(-217*Math.cos(a)))
    const wide=w/h>1.22,size=Math.min(w*(wide?.66:.93),h*(wide?.98:.72)),cx=w*(wide?.635:.5),cy=h*(wide?.5:.414)
    dial.setAttribute('transform','translate('+cx+' '+cy+') scale('+size/590+')')
    const s=Math.min(w,h)
    trails.forEach((line,i)=>{
      const y=(i+.28)*h/trails.length
      const len=s*(.25+.23*Math.abs(v)/limit),gap=s*(.063+.047*(i%4))
      line.setAttribute('d','M'+(wide?w*.29:0)+' '+y+'H'+w)
      line.setAttribute('stroke-dasharray',len+' '+gap+' '+(.2*len)+' '+gap)
      line.setAttribute('stroke-width',s*(i%4===0?.0032:.00125))
      line.setAttribute('stroke-dashoffset',s*(i*1.173+v/limit*.5-drift*(1+.11*(i%3))))
    })
    const width=wide?Math.min(.25*w,.52*h):Math.min(.4*w,.27*h)
    const tx=wide?.175*w:.265*w,ty=wide?.49*h:.898*h
    function label(node,x,y,size,copy){
      node.setAttribute('x',x);node.setAttribute('y',y);node.setAttribute('font-size',size)
      if(copy!=null)node.textContent=copy
    }
    label(course,tx,ty,.54*width,String((Math.round(deg)+360)%360).padStart(3,'0')+'°')
    const caption=Math.min(.16*width,Math.max(14,.089*width))
    label(name,tx,ty+Math.max(.142*width,1.14*caption),caption)
    name.setAttribute('letter-spacing',.022*width)
    const ux=wide?tx:w*.734,uy=wide?ty+.512*width:ty+.05*width
    label(wind,ux,uy,.168*width,Math.abs(v)+' km/h')
    const end=width*.44*v/limit,head=Math.sign(v)*width*.054
    vector.setAttribute('transform','translate('+ux+' '+(uy-.215*width)+')')
    vector.setAttribute('stroke-width',.014*width)
    vector.setAttribute('d',v?'M'+(-end)+' 0H'+end+'l'+(-head)+' '+(-.03*width)+'M'+end+' 0l'+(-head)+' '+.03*width:'M-3 0H3')
    svg.setAttribute('aria-valuenow',v)
    svg.setAttribute('aria-valuetext',Math.abs(v)+' kilometres per hour '+(v<0?'westward':v>0?'eastward':'')+', heading '+course.textContent)
  }
  v=Number(p.crosswind)||0
  api.resize((a,b)=>{w=Math.max(1,a);h=Math.max(1,b);svg.setAttribute('viewBox','0 0 '+w+' '+h);draw(v,phase)})
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();svg.setPointerCapture(e.pointerId)
    grab={x:e.clientX,initial:v,id:e.pointerId}
  })
  api.on(svg,'pointermove',e=>{if(e.pointerId===grab?.id)draw(grab.initial+(e.clientX-grab.x)*2*limit/w)})
  api.on(svg,'lostpointercapture',()=>{grab=null})
  api.on(svg,'keydown',e=>{
    const change={ArrowUp:v+1,ArrowRight:v+1,ArrowDown:v-1,ArrowLeft:v-1,' ':0,Home:-limit,End:limit}
    if(change[e.key]==null)return
    api.stop();e.preventDefault();draw(change[e.key])
  })
  function seek(t){draw(-.79*limit*Math.cos(t*Math.PI),-.63*Math.sin(t*Math.PI))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
