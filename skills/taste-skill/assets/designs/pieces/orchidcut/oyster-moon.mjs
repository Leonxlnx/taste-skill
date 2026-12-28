export const meta={
  id:'oyster-moon',title:'Oyster moon',kind:'transition',ratio:1.43,
  tags:['jewellery','shell','pearl','seaside','engraving'],
  use:'Carry a collection photograph into the next through an engraved shell and its pearl.',
  interaction:'The picture rolls into a pearl. A fan of flutes rises from the hinge, the lower lip tips forward and the second view fills the scallop.',
  defaults:{paper:'#5dd4bd',ink:'#112f46',accent:'#ff8e9b',pearl:'#fff8eb',duration:2140}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .shell{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'shell','aria-hidden':true},root)
  const put=(g,d,fill)=>svg('path',{d,fill},g)
  const pose=(g,s)=>g.setAttribute('transform',s)
  const lid=svg('g',{},art)
  const scallop=(point)=>
    'M'+point(-62,16)+
    'Q'+point(-185,-7)+point(-305,-97)+
    'C'+point(-373,-135)+point(-366,-208)+point(-314,-224)+
    'C'+point(-344,-282)+point(-293,-343)+point(-245,-325)+
    'C'+point(-253,-383)+point(-182,-430)+point(-113,-397)+
    'C'+point(-82,-477)+point(66,-478)+point(109,-398)+
    'C'+point(172,-435)+point(244,-393)+point(245,-325)+
    'C'+point(317,-345)+point(342,-267)+point(315,-227)+
    'C'+point(361,-213)+point(383,-155)+point(307,-95)+
    'Q'+point(186,-9)+point(61,16)+'Z'
  const outline=scallop((x,y)=>x+' '+y+' ')
  put(lid,outline,p.ink)
  const flutes=[
    'M-44 -5 Q-132 -58 -294 -119 C-355 -149 -347 -194 -312 -205 Q-150 -123 -44 -5Z',
    'M-40 -9 Q-143 -135 -293 -223 C-345 -262 -295 -333 -245 -300 Q-93 -148 -40 -9Z',
    'M-28 -19 Q-111 -198 -220 -307 C-260 -351 -177 -409 -127 -376 Q-56 -269 -28 -19Z',
    'M-6 -25 Q-18 -209 -96 -378 C-77 -455 70 -458 94 -378 C40 -266 9 -122 -6 -25Z',
    'M24 -15 Q61 -235 124 -379 C180 -416 253 -337 218 -300 Q115 -195 24 -15Z',
    'M44 -10 Q106 -166 246 -302 C293 -337 345 -248 286 -215 Q163 -151 44 -10Z',
    'M47 -1 Q177 -139 314 -205 C354 -171 348 -138 290 -109 Q177 -82 47 -1Z'
  ].map((d,i)=>put(lid,d,i%2?p.accent:p.pearl))
  for(let i=-3;i<=3;i++){
    const a=20.2*i,q=1-Math.abs(i)*.055
    const g=svg('g',{transform:'rotate('+a+') scale('+q+')'},lid)
    put(g,'M0 -63 Q-7 -202 1 -406 Q12 -179 0 -63Z',p.ink)
    put(g,'M-23 -160 L-21 -362 Q-12 -267 -23 -160Z M23 -160 Q13 -247 22 -357Z',i%2?p.pearl:p.accent)
  }
  const bowl=svg('g',{},art)
  put(bowl,'M-349 -45 Q-207 -135 4 -124 Q225 -135 349 -45 Q292 62 0 111 Q-280 82 -349 -45Z',p.ink)
  put(bowl,'M-308 -40 C-186 -108 186 -119 309 -40 Q169 8 0 18 Q-119 14 -308 -40Z',p.accent)
  const pearl=svg('g',{},art)
  svg('circle',{r:123,fill:p.ink},pearl)
  svg('circle',{r:114,fill:p.pearl},pearl)
  put(pearl,'M-105 27 Q-48 109 40 56 Q85 28 93 -27 Q129 76 29 104 Q-80 126 -105 27Z',p.accent)
  put(pearl,'M-86 -19 Q-70 -91 8 -91 Q-57 -76 -86 -19Z M-62 60 Q-35 86 18 77 Q-29 98 -62 60Z',p.paper)
  const lip=svg('g',{},art)
  put(lip,'M-349 -47 Q-267 -21 -210 -36 Q-166 -4 -99 -25 Q-40 9 0 -21 Q57 8 100 -29 Q160 0 209 -41 Q261 -21 349 -47 C279 81 140 134 0 158 Q-256 118 -349 -47Z',p.ink)
  put(lip,'M-322 -24 Q-239 0 -216 -16 Q-149 70 -71 125 Q-253 80 -322 -24Z M-190 -12 Q-133 4 -105 -8 L-36 125 Q-99 94 -190 -12Z M-84 -1 Q-35 19 1 1 Q50 19 82 -4 L1 134Z M108 -6 Q160 4 193 -11 Q99 91 40 124Z M216 -19 Q263 3 322 -25 Q255 76 71 125Z',p.pearl)
  put(lip,'M-272 1 Q-211 63 -137 83 Q-215 47 -272 1Z M-152 13 L-68 94 L-135 16Z M-44 24 L0 120 L41 23Z M142 19 L66 97 L157 12Z M272 -3 Q218 42 129 88 Q228 55 272 -3Z',p.accent)
  const stars=[[89,183,45],[778,108,31],[749,197,17]].map(([x,y,a])=>{
    const g=svg('g',{transform:'translate('+x+' '+y+')'},art)
    return {path:put(g,'M0 -58 Q4 -7 41 0 Q5 6 0 58 Q-5 5 -41 0 Q-4 -5 0 -58Z',p.pearl),a}
  })
  from.style.zIndex='2';to.style.zIndex='3'
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    last=t
    from.inert=t>=.5;to.inert=t<.5
    from.style.opacity=t<.473?'1':'0'
    to.style.opacity=t>.543?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){from.style.clipPath=to.style.clipPath='none';return}
    const open=ease(t,.099,.457),roll=ease(t,.275,.49),fold=ease(t,.545,.732)
    const x=440+37*Math.sin(Math.PI*roll)-245*fold
    const y=347-53*roll-43*Math.sin(Math.PI*roll)+218*fold
    const cx=w/2+(x-440)*s,cy=h/2+(y-325)*s
    const radius=(Math.hypot(w,h)-108*s)*(1-ease(t,0,.331))+108*s*(1-ease(t,.343,.468))
    from.style.clipPath='circle('+radius+'px at '+cx+'px '+cy+'px)'
    const raise=481+(h/(2*s)+305)*(1-ease(t,.025,.303))+147*fold
    pose(lid,'translate(440 '+raise+') scale(1 '+(.19+.81*open)+')')
    flutes.forEach((g,i)=>pose(g,'rotate('+((3-i)*5.5*(1-ease(t,.134+.012*i,.411+.006*i)))+')'))
    const dip=raise-38
    pose(bowl,'translate(440 '+dip+')')
    pose(lip,'translate(440 '+dip+') scale(1 '+(1-.8*fold)+')')
    pose(pearl,'translate('+x+' '+y+') rotate('+(90*(1-roll)-140*fold)+') scale('+(1-.77*fold)+')')
    stars.forEach(({path,a},i)=>{
      const u=ease(t,.24+.044*i,.613+.048*i)
      pose(path,'rotate('+(90*u)+') scale('+Math.sin(u*Math.PI)*a/38+')')
    })
    // Grow the next view from the hinge, preserving all seven scallops.
    const flip=ease(t,.546,.746),push=ease(t,.674,.991)
    const k=flip+push*Math.max(w/s/218,h/s/211)
    const hinge=434+(h/s*.59+160)*push
    const point=(x,y)=>(w*.5+x*k*s)+' '+(h*.5+(hinge-325+y*k)*s)+' '
    to.style.clipPath='path("'+scallop(point)+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/880,h/650)
    art.setAttribute('viewBox',[440-w/(2*s),325-h/(2*s),w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
