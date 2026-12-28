export const meta={
  id:'orchard-eclipse',title:'Eclipse over the orchard',kind:'component',
  tags:['astronomy','folklore','occultation'],
  use:'Move the Moon across a woodcut Sun to find the instant of totality.',
  interaction:'Drag the Moon, tap to line up the two faces, or use the arrow keys. Space moves to totality.',
  ratio:1.55,
  defaults:{paper:'#edafa4',ink:'#282342',accent:'#ffcf56',rays:'#ce492b',night:'#454373',duration:4500}
}
export function mount(root,p,api){
  const n=p.ink,y=p.accent,r=p.rays,w='#fff4c4',h=p.night
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;user-select:none}svg:active{cursor:grabbing}svg:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}')
  const v=api.svg,svg=v('svg',{tabindex:0,role:'slider','aria-label':'Position of the Moon across the Sun','aria-valuemin':0,'aria-valuemax':100},root)
  const g=(parent,transform)=>v('g',{transform},parent)
  const cut=(parent,d,fill,stroke,sw)=>v('path',{d,fill,stroke,'stroke-width':sw,'stroke-linecap':'round'},parent)
  const dot=(parent,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},parent)
  const tx=(el,d)=>el.setAttribute('transform',d)
  const dusk=v('rect',{x:-1250,y:-960,width:2500,height:1920,fill:h},svg)
  const stars=g(svg)
  for(const [x,z,f] of [[-347,-153,1],[-250,-220,.47],[-408,11,.59],[-296,91,.38],[-176,-149,.84],[335,-191,.7],[414,-74,.59],[349,49,.78],[267,-102,1],[142,-243,.42],[29,-277,.74],[-110,-296,.4],[-206,-340,.9],[236,-318,.45]]){
    cut(g(stars,'translate('+x+' '+z+') scale('+f+')'),'M-29 0L-6 -5L0 -29L6 -6L31 0L6 5L0 32L-5 5ZM-16 -17L0 -5L18 -17L6 0L18 17L0 5L-18 17L-6 0Z',w)
  }
  const fire=g(svg),corona=g(svg)
  for(let i=0;i<24;i++){
    const flame=g(fire,'rotate('+(i*15)+')')
    cut(flame,i%2?'M-19 -143Q-35 -181 -7 -204Q12 -218 -1 -238Q34 -224 9 -192Q-1 -181 19 -143Z':'M-20 -143L-6 -200L0 -267L11 -202L20 -143Z',r)
    cut(flame,i%2?'M-11 -141Q-21 -178 -6 -190L-1 -193Q-9 -178 11 -141Z':'M-12 -144L0 -222L9 -145Z',y)
    const shine=g(corona,'rotate('+(i*15+7)+')')
    cut(shine,'M-12 -132Q-20 -175 7 -207Q-3 -169 12 -132ZM-4 -189L-1 -'+(225+(i%3)*17)+'L5 -191Z',w)
  }
  dot(svg,0,0,160,r);dot(svg,0,0,153,w);dot(svg,0,0,147,y)
  const face=g(svg)
  for(const side of [-1,1]){
    const cheek=g(face,'scale('+side+' 1)')
    cut(cheek,'M18 -38Q49 -91 111 -52Q52 -68 18 -38Z',n)
    cut(cheek,'M24 -15Q66 -56 106 -10Q75 16 24 -15Z',w)
    cut(cheek,'M22 -13Q55 -68 110 -9Q55 -40 22 -13Z',n)
    dot(cheek,60,-14,16,n);dot(cheek,56,-20,4,w)
    cut(cheek,'M42 3Q84 16 107 -3Q81 27 42 3Z',r)
    dot(cheek,87,42,30,r)
    cut(cheek,'M69 34l21 -15M68 45l30 -21M73 53l31 -22M83 56l21 -15','none',y,2.4)
    for(let i=0;i<10;i++){
      const hair=g(cheek,'rotate('+(4+i*8)+')')
      cut(hair,'M0 -139L1 -'+(112+(i%3)*6)+'L3 -139Z',r)
    }
  }
  cut(face,'M0 -38Q-4 -4 -21 29Q-9 42 8 34L-6 26Z',r)
  cut(face,'M-50 67Q-24 77 -7 67L2 72L13 66L50 64Q11 125 -50 67Z',r)
  cut(face,'M-46 69Q-2 86 43 67Q-2 97 -46 69Z',n)
  cut(face,'M-20 103Q0 109 19 101Q0 117 -20 103Z',r)
  const moon=g(svg)
  dot(moon,0,0,163,w);dot(moon,0,0,159,n)
  cut(moon,'M-28 -147C-194 -104 -179 127 -14 149Q-127 81 -101 -42Q-85 -111 -28 -147Z',h)
  const dimples=[[-111,-33,17],[-74,-94,11],[-48,124,10],[-116,48,8],[-15,-123,15],[68,-104,8],[123,48,9],[24,131,5],[-95,77,12],[-91,14,7]]
  for(const [x,z,radius] of dimples){
    const crater=g(moon,'translate('+x+' '+z+') scale('+radius/10+')')
    cut(crater,'M-9 6A11 11 0 1 1 9 2Q3 -9 -6 -2Z',w).setAttribute('opacity','.55')
  }
  cut(moon,'M12 -49Q44 -81 94 -40Q57 -60 12 -49ZM23 1Q63 16 105 -17Q74 37 23 1ZM38 7L28 25L47 10L47 30L58 11L67 26L70 6L84 19L80 1L101 6L91 -7Z',w)
  cut(moon,'M9 -29L5 17L-12 34L7 39M9 73Q25 86 55 65','none',w,4)
  dot(moon,83,49,21,h)
  cut(moon,'M69 41l20 -8M68 50l29 -11M72 58l27 -10M79 64l16 -7','none',w,2)
  const bank=g(svg)
  cut(bank,'M-1300 60H-480Q-225 85 -134 226Q107 290 273 132Q383 67 544 117H1300V1300H-1300Z',n)
  const lit=g(bank)
  for(const [x,z,scale] of [[-296,153,1.3],[-194,204,.76],[259,175,1.16],[159,219,.73],[398,124,1.5],[-435,98,1.08]]){
    const tree=g(bank,'translate('+x+' '+z+') scale('+scale+')')
    cut(tree,'M-8 9L-4 -38Q-60 -36 -41 -76Q-68 -113 -29 -117Q-27 -163 8 -141Q41 -158 41 -117Q66 -100 41 -76Q56 -38 7 -39L10 9Z',n)
    cut(tree,'M0 5L2 -96L6 -79L26 -104L6 -70L4 -57L-26 -97L-15 -69L0 -51Z',h)
    dot(tree,-24,-110,7,r);dot(tree,15,-69,6,r);dot(tree,12,-124,5,r)
  }
  const house=g(bank,'translate(4 204)')
  cut(house,'M-65 9V-52L-87 -47L-13 -121L30 -90L28 -121H54V-74L96 -41L71 -44V46H-65Z',n)
  cut(house,'M-61 -46L-14 -99L47 -53L-13 -88Z',r)
  for(const x of [-38,-12,30])cut(lit,'M'+(x+4)+' 171h17v24h-17Z',y)
  bank.appendChild(lit)
  cut(bank,'M-398 172Q-261 209 -165 281M173 270Q260 183 411 163M218 273Q311 208 392 212','none',h,5)
  let position=.23,drag=null,range=326
  const clamp=x=>Math.max(0,Math.min(1,x))
  function pose(t){
    position=t
    const x=(t-.5)*range*2,z=-x*.09,blackout=Math.exp(-((x/99)**2))
    tx(moon,'translate('+x+' '+z+')')
    tx(fire,'rotate('+(x*.06)+')')
    tx(face,'translate('+(x*.017)+' 0)')
    tx(corona,'rotate('+(-x*.19)+')')
    dusk.style.opacity=String(blackout)
    fire.style.opacity=String(1-blackout)
    stars.style.opacity=String(.17+.83*blackout)
    corona.style.opacity=String(blackout*blackout)
    lit.style.opacity=String(.1+blackout*.9)
    svg.setAttribute('aria-valuenow',Math.round(t*100))
    svg.setAttribute('aria-valuetext',Math.abs(x)<4?'Totality':(t<.5?'Approaching':'Leaving')+' totality')
  }
  api.resize((width,height)=>{
    const tall=width<height
    range=tall?211:311
    svg.setAttribute('viewBox',tall?'-295 -335 590 784':'-465 -289 930 613')
    tx(bank,'translate(0 '+(tall?96:25)+')')
    pose(position)
  })
  function go(t){
    const from=position
    api.tween(p.duration*.3,v=>pose(from+(t-from)*(.5-.5*Math.cos(v*Math.PI))))
  }
  function point(e){
    const map=svg.getScreenCTM()
    return map?(e.clientX-map.e)/map.a:0
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={x:point(e),value:position,moved:false};svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    const dx=point(e)-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    const t=clamp(drag.value+dx/(2*range))
    pose(Math.abs(t-.5)<.013?.5:t)
  })
  api.on(svg,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    if(!drag.moved)go(position<.48?.5:position<.52?.92:.22)
    drag=null
  })
  api.on(svg,'pointercancel',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(d){e.preventDefault();api.stop();pose(clamp((Math.round(position*40)+d)/40))}
    else if([' ','Enter','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?1:.5)}
  })
  function seek(t){pose(t<.44?.25*(1-Math.cos(t*Math.PI/.44)):t<.56?.5:.5+.25*(1-Math.cos((t-.56)*Math.PI/.44)))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
