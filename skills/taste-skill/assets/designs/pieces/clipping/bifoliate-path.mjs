export const meta={
  id:'bifoliate-path',title:'Bifoliate path',kind:'component',ratio:1.48,
  tags:['vector','symmetry','illustration','butterfly'],
  use:'Shape a moth emblem in reflection mode. The opposite wing follows every move of its master.',
  interaction:'Pull either upper wing or use the arrow keys to change its span and height. Home restores the drawing.',
  defaults:{paper:'#0c3231',ink:'#ffdd97',accent:'#ff7566',guide:'#79e2ff',span:184,height:122,duration:3500}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;outline:none}.half{cursor:move;touch-action:none}.half:active~.pointer{display:none}svg:focus-visible .selected{stroke-width:5}')
  const svg=api.svg('svg',{viewBox:'0 0 606 410',tabindex:0,role:'group','aria-label':'Reflected moth wings. Arrow keys adjust the top pair.'},root)
  const stage=api.svg('g',{transform:'translate(303 210)'},svg)
  const paper='var(--paper)',ink='var(--ink)',rose='var(--accent)',guide=p.guide
  const path=(g,d,fill,stroke='none',weight=1)=>api.svg('path',{d,fill,stroke,'stroke-width':weight,'stroke-linecap':'round','stroke-linejoin':'round'},g)
  const circle=(g,x,y,r,fill)=>api.svg('circle',{cx:x,cy:y,r,fill},g)
  path(stage,'M0 -187V179','none',guide,1.3).setAttribute('stroke-dasharray','7 6')
  const wing='M9 -21C59 -80 112 -111 182 -124C231 -133 217 -58 198 -41C217 -18 180 3 154 1C155 29 66 40 11 11Z'
  const upper=[]
  for(const direction of [-1,1]){
    const side=api.svg('g',{transform:'scale('+direction+' 1)'},stage)
    path(side,'M7 -29C26 -60 24 -103 59 -121C73 -129 82 -114 70 -109C64 -107 60 -109 59 -115','none',ink,2.1)
    circle(side,65,-116,4,ink)
    path(side,'M6 4C36 -15 135 -29 150 35C160 79 120 90 106 88C86 146 40 111 42 94Q20 118 16 153C-1 135 3 82 6 4Z',ink,paper,4)
    path(side,'M15 22Q95 9 124 39C95 35 85 60 88 74Q64 68 55 87Q42 73 38 61Q26 88 22 107Q16 70 15 22Z',rose)
    path(side,'M17 25Q49 22 69 37Q64 60 50 62Q20 38 17 25Z',paper)
    path(side,'M17 22Q45 18 102 23M21 25Q51 31 88 74M17 24Q22 52 38 61','none',paper,3)
    circle(side,111,58,18,paper);circle(side,111,58,11,rose);circle(side,115,54,5,ink)
    for(const [x,y,r] of [[58,93,4],[73,98,5],[89,91,3],[133,37,4],[23,113,3]])circle(side,x,y,r,paper)
    const top=api.svg('g',{class:'half'},side)
    path(top,wing,rose,paper,5)
    path(top,'M22 -12C55 -50 129 -99 175 -104C170 -87 154 -56 129 -43Q78 -28 22 -12Z',ink)
    path(top,'M22 -11Q99 -78 148 -87Q129 -55 115 -49Z',paper)
    path(top,'M21 -4Q117 -44 178 -48Q174 -17 138 -9C102 10 54 12 21 -4Z',paper)
    path(top,'M50 -7Q102 -24 142 -31Q101 -4 50 -7Z',ink)
    path(top,'M20 5Q83 14 134 -1Q103 33 20 5Z',ink)
    path(top,'M146 -50Q182 -71 184 -109C219 -102 199 -56 177 -49Z',paper)
    path(top,'M160 -56Q187 -81 188 -97Q199 -78 188 -66Z',ink)
    path(top,'M28 -9L159 -56M94 -33L88 -65M129 -46L143 -100','none',paper,2.4)
    for(const [x,y,r] of [[147,-17,4],[164,-26,5],[179,-36,3],[190,-77,4],[149,-107,2.5],[136,-103,2],[117,-95,2]])circle(top,x,y,r,ink)
    const drawn=path(top,wing,'none',guide,direction===1?1.7:1.2)
    if(direction<0)drawn.setAttribute('stroke-dasharray','4 5')
    circle(top,182,-124,18,'transparent')
    upper.push({top,direction})
  }
  path(stage,'M0 -46C-20 -43 -12 -15 -10 -9Q-14 40 0 81Q14 40 10 -9C12 -15 20 -43 0 -46Z',paper,ink,3)
  for(let i=0;i<6;i++)path(stage,'M'+(i-8)+' '+(9*i+3)+'Q0 '+(9*i+10)+' '+(8-i)+' '+(9*i+3),'none',ink,2.1)
  circle(stage,0,-34,5,rose)
  const guides=api.svg('g',{'pointer-events':'none'},stage)
  const handle=path(guides,'','none',guide,1.5)
  const buttons=[0,1].map(()=>circle(guides,0,0,4.2,guide))
  const node=[-1,1].map(dir=>api.svg('rect',{x:-5,y:-5,width:10,height:10,class:dir>0?'selected':'',stroke:guide,'stroke-width':2.2,fill:dir>0?guide:paper},guides))
  const pointer=api.svg('g',{class:'pointer','pointer-events':'none'},stage)
  path(pointer,'M0 0 2 28 9 21 15 32 21 29 15 18 25 18Z','#fff','#12282e',2.2)
  path(pointer,'M32 17L38 23 32 29 26 23Z',guide,paper,1.4)
  const initial=[Number(p.span)||184,Number(p.height)||122]
  let span,height
  function reshape(x,h){
    span=Math.max(121,Math.min(222,x));height=Math.max(72,Math.min(159,h))
    const sx=span/182,sy=height/124
    upper.forEach(({top})=>top.setAttribute('transform','scale('+sx+' '+sy+')'))
    const marks=[[112*sx,-111*sy],[231*sx,-133*sy]]
    handle.setAttribute('d','M'+marks.join('L'))
    marks.forEach(([u,v],i)=>{
      buttons[i].setAttribute('cx',u);buttons[i].setAttribute('cy',v)
      node[i].setAttribute('transform','translate('+(i?span:-span)+' '+(-height)+')')
    })
    pointer.setAttribute('transform','translate('+(span+3)+' '+(4-height)+')')
  }
  let drag=null
  function local(e){
    const c=svg.createSVGPoint()
    c.x=e.clientX;c.y=e.clientY
    return c.matrixTransform(stage.getScreenCTM().inverse())
  }
  for(const {top,direction} of upper){
    api.on(top,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,x:span,y:height,point:local(e)};top.setPointerCapture(e.pointerId)
    })
    api.on(top,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const pt=local(e)
      reshape(drag.x+direction*(pt.x-drag.point.x),drag.y+drag.point.y-pt.y)
    })
    api.on(top,'lostpointercapture',()=>{drag=null})
  }
  api.on(svg,'keydown',e=>{
    const key=e.key
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home'].includes(key))return
    api.stop();e.preventDefault()
    const step=e.shiftKey?12:3
    if(key==='Home')reshape(...initial)
    else reshape(span+step*((key==='ArrowRight')-(key==='ArrowLeft')),height+step*((key==='ArrowUp')-(key==='ArrowDown')))
  })
  function seek(t){
    const u=2*Math.PI*(.5-.5*Math.cos(t*Math.PI)),r=1-Math.cos(u)
    reshape(initial[0]+37*Math.sin(u)-12*r,initial[1]-24*Math.sin(u)-9*r)
  }
  reshape(...initial)
  return {seek,play(){api.tween(p.duration,seek)}}
}
