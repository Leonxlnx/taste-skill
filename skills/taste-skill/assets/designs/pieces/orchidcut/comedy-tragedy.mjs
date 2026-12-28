export const meta={
  id:'comedy-tragedy',title:'Comedy and tragedy',kind:'transition',ratio:1.55,
  tags:['theatre','masks','repertory','silhouette'],
  use:'Carry two live performances in the mouth and eye cutouts of opposing theatre masks.',
  interaction:'Comedy swings down with the first picture caught inside it. Tragedy rises to meet it, swaps places and swings clear of the second.',
  defaults:{paper:'#501437',ink:'#fef0c6',accent:'#fa5136',foil:'#ffbc3d',duration:2060}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .masks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'masks','aria-hidden':true},root)
  const put=(g,d,fill)=>svg('path',{d,fill},g)
  const pose=(g,s)=>g.setAttribute('transform',s)
  const ribbons=svg('g',{},art)
  const left=svg('g',{},art),right=svg('g',{},art)
  const laugh='M-185 -198 Q-88 -122 -25 -160 Q72 -208 184 -203 C164 -56 162 169 4 222 C-94 215 -184 80 -185 -198Z'
  const mourn='M-177 -185 Q-96 -231 14 -182 Q88 -149 179 -204 C182 -32 111 191 6 223 C-144 181 -167 -30 -177 -185Z'
  const face=(g,d,fill)=>svg('path',{d,fill,'fill-rule':'evenodd'},g)
  face(left,laugh+'M-137 -31 Q-113 -114 -29 -40 Q-63 -48 -115 -27Z M27 -42 Q106 -121 137 -44 Q74 -61 27 -42Z M-103 40 Q-8 101 111 21 C83 156 -31 194 -103 40Z',p.ink)
  put(left,'M-163 -72 Q-129 -167 -42 -82 Q-112 -120 -163 -72Z M48 -86 Q98 -171 157 -91 Q109 -125 48 -86Z M-11 -64 L-34 25 L18 22 L-11 13Z',p.paper)
  put(left,'M-92 85 Q-13 193 91 89 Q-7 231 -92 85Z M-118 16 Q-113 67 -76 66Z M84 45 Q114 30 120 -2Z',p.accent)
  put(left,'M-155 -156 Q-84 -115 -10 -144 Q-66 -101 -155 -156Z M24 -161 Q106 -195 163 -191 L155 -145 Q124 -177 24 -161Z',p.foil)
  svg('circle',{cx:-89,cy:5,r:22,fill:p.accent},left)
  svg('circle',{cx:85,cy:-4,r:21,fill:p.accent},left)
  face(right,mourn+'M-132 -56 Q-75 -51 -22 -88 Q-48 -8 -132 -56Z M27 -84 Q82 -42 128 -49 Q56 -3 27 -84Z M-84 127 Q-2 -33 97 120 Q-3 74 -84 127Z',p.accent)
  put(right,'M-145 -105 Q-65 -96 -23 -137 Q-34 -73 -145 -105Z M23 -127 Q72 -94 139 -83 Q60 -59 23 -127Z M9 -62 L41 30 L-27 21 L13 13Z M-77 146 Q12 90 76 147 Q7 117 -77 146Z',p.paper)
  put(right,'M-122 -28 Q-82 -14 -55 -20 L-98 59Z M75 -10 Q96 60 124 -21 Q100 -10 75 -10Z M102 5 C92 32 80 46 95 59 C120 59 110 31 102 5Z',p.ink)
  put(right,'M-143 -163 Q-78 -195 -2 -172 Q-91 -184 -133 -127Z M29 -160 Q112 -133 159 -178 Q139 -134 37 -139Z',p.foil)
  for(let i=0;i<6;i++){
    const x=-54+i*18
    put(right,'M'+x+' '+(162+Math.cos(i)*8)+'l'+(-x*.45)+' 28l'+(x*.45+4)+' -24Z',p.paper)
  }
  const cords=[
    put(ribbons,'',p.accent), put(ribbons,'',p.foil),
    put(ribbons,'',p.ink),put(ribbons,'',p.foil)
  ]
  let w=1,h=1,s=1,last=0,vertical=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    last=t
    from.inert=t>=.5;to.inert=t<.5
    from.style.opacity=t<.826?'1':'0'
    to.style.opacity=t>.116?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){from.style.clipPath=to.style.clipPath='none';return}
    const a=ease(t,.04,.419),b=ease(t,.126,.461)
    const out=ease(t,.53,.828),lift=ease(t,.601,.974)
    const span=h/s*.5+631
    const ax=302+94*vertical-98*(1-a)+35*out,ay=275-173*vertical-span*(1-a)+span*out
    const bx=669-97*vertical+98*(1-b)-96*lift,by=344+176*vertical+span*(1-b)-span*lift
    const alpha=-17+48*(1-a)+61*out
    const beta=16-61*(1-b)-92*lift
    pose(left,'translate('+ax+' '+ay+') rotate('+alpha+')')
    pose(right,'translate('+bx+' '+by+') rotate('+beta+')')
    // Each slot lives inside its own mask, including during the counter-swing.
    function portrait(plane,x,y,angle,u){
      const theta=angle*Math.PI/180
      const cos=Math.cos(theta),sin=Math.sin(theta)
      const width=(w+h)/s
      const q=1+u*width/67
      const point=(a,b)=>[w*.5+(x-480+q*(a*cos-b*sin))*s,h*.5+(y-310+q*(a*sin+b*cos))*s].join(' ')+' '
      plane.style.clipPath='path("M'+point(-148,-112)+' Q'+point(0,-143)+point(149,-114)+' C'+point(143,43)+point(88,158)+point(1,182)+' C'+point(-95,148)+point(-149,46)+point(-148,-112)+'Z")'
    }
    portrait(from,ax,ay,alpha,1-ease(t,0,.409))
    portrait(to,bx,by,beta,ease(t,.579,.989))
    const lo=480-w/(2*s)-49-112*vertical,hi=960-lo
    cords.forEach((g,i)=>pose(g,i<2?'translate('+94*vertical+' '+(-173*vertical)+')':'translate('+(-97*vertical)+' '+176*vertical+')'))
    pose(ribbons,'translate(0 '+(span*(1-a)-span*lift)+')')
    const wave=47*Math.sin(10*t)
    cords[0].setAttribute('d','M'+lo+' 137 Q128 '+(89+wave)+' 164 275 Q67 192 '+lo+' 255Z')
    cords[1].setAttribute('d','M'+lo+' 310 Q95 '+(61+wave)+' 177 225 Q129 162 '+lo+' 390Z')
    cords[2].setAttribute('d','M'+hi+' 353 Q807 '+(570-wave)+' 726 359 Q824 471 '+hi+' 239Z')
    cords[3].setAttribute('d','M'+hi+' 486 Q831 '+(530+wave)+' 772 348 Q887 483 '+hi+' 401Z')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);vertical=ease(h/w,.89,1.3)
    s=Math.min(w/(960-340*vertical),h/(620+380*vertical))
    art.setAttribute('viewBox',[480-w/(2*s),310-h/(2*s),w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
