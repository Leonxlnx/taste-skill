export const meta={
  id:'cobalt-cornet',title:'Cobalt cornet',kind:'transition',ratio:1.72,
  tags:['brass','jazz','cut paper','music'],
  use:'Move between stage cameras or programme spreads on a brass pickup.',
  interaction:'Three pistons play a syncopated figure. The next view vibrates inside the bell and bursts out on the long note.',
  defaults:{paper:'#162593',ink:'#ffefc2',accent:'#ffb629',shadow:'#e94c35',duration:1650}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .orchestra{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'orchestra','aria-hidden':true},root)
  const stage=svg('g',{},art)
  const horn=svg('g',{},stage)
  const draw=(d,fill,parent=horn)=>svg('path',{d,fill},parent)
  const stroke=(d,color,size)=>svg('path',{d,fill:'none',stroke:color,'stroke-width':size},horn)
  const at=(g,tr)=>g.setAttribute('transform',tr)
  from.style.zIndex='2';to.style.zIndex='3'
  draw('M56 207 Q39 244 60 286 L92 278 L116 257 L189 254 L189 229 L116 230 L86 210Z',p.accent)
  draw('M63 212 L82 213 L81 277 L64 281Z M105 234 L184 234 L184 240 L107 243Z',p.ink)
  const tubing='M141 241 L539 234 C701 226 722 449 549 452 L223 455 C82 455 73 310 201 310 L528 310'
  stroke(tubing,p.shadow,54)
  stroke(tubing,p.accent,40)
  stroke('M146 232 L547 226 Q628 227 647 281 M174 322 Q97 360 176 427 M216 444 L418 441 M493 441 L536 441 Q636 441 647 378',p.ink,8)
  draw('M307 373 L307 393 Q303 422 277 422 L250 422 Q218 422 218 388 L218 358 L239 358 L239 386 Q239 399 253 399 L273 399 Q284 399 284 386 L284 373Z',p.accent)
  draw('M218 366 L239 366 L239 378 L218 378Z M284 376 L307 376 L307 387 L284 387Z',p.shadow)
  const pistons=[278,366,455].map((x,i)=>{
    const stop=svg('g',{},horn)
    at(stop,'translate('+x+' 0)')
    const key=svg('g',{},stop)
    draw('M-10 129 L11 129 L11 241 L-10 241Z',p.accent,key)
    draw('M-6 129 L-1 129 L-1 205 L-6 205Z',p.ink,key)
    draw('M-31 114 Q2 106 31 116 L29 138 Q-5 147 -30 137Z',p.shadow,key)
    svg('ellipse',{cx:0,cy:114,rx:31,ry:8,fill:p.ink},key)
    draw('M-23 199 L23 199 L29 401 L-28 404Z',p.shadow,stop)
    draw('M-23 209 L4 210 L14 393 L-24 393Z',p.accent,stop)
    draw('M-19 222 L-10 222 L-8 384 L-20 384Z',p.ink,stop)
    draw('M-29 195 Q0 191 29 196 L30 218 L-30 215Z M-34 392 L31 390 L32 407 Q-5 413 -34 406Z',p.accent,stop)
    draw('M-30 193 L29 194 L29 201 L-30 200Z M-34 392 L19 390 L19 395 L-34 399Z',p.ink,stop)
    return key
  })
  const bell=svg('g',{},horn)
  draw('M504 283 C645 276 715 165 765 88 L771 502 Q665 326 499 337Z',p.accent,bell)
  draw('M502 312 Q666 312 750 421 L773 500 Q650 343 502 338Z',p.shadow,bell)
  draw('M516 287 C624 281 685 218 733 154 Q658 292 516 300Z',p.ink,bell)
  draw('M482 274 L512 273 L512 345 L482 344Z',p.accent,bell)
  draw('M485 279 L504 279 L504 291 L485 291Z M484 327 L508 325 L508 340 L484 340Z',p.shadow,bell)
  svg('ellipse',{cx:785,cy:294,rx:124,ry:210,fill:p.ink},bell)
  svg('ellipse',{cx:785,cy:294,rx:112,ry:197,fill:p.shadow},bell)
  svg('ellipse',{cx:796,cy:294,rx:94,ry:176,fill:p.paper},bell)
  draw('M697 227 Q676 319 712 380 Q690 367 686 309 Q685 264 697 227Z',p.accent,bell)
  const sounds=[-46,-23,0,23,46].map((a,i)=>{
    const g=svg('g',{transform:'translate(930 292) rotate('+a+')'},horn)
    return draw(i%2?'M0 0 L83 -17 L96 4Z':'M0 0 Q38 -20 81 -5 L81 11 Q34 1 0 0Z',i%2?p.accent:p.ink,g)
  })
  const waves=[p.shadow,p.ink,p.accent].map(c=>svg('ellipse',{fill:'none',stroke:c},stage))
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return (1-Math.cos(v*Math.PI))/2
  }
  function seek(t){
    last=t
    from.inert=t>=.47
    to.inert=t<.47
    from.style.opacity=t<.405?'1':'0'
    to.style.opacity=t>.352?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    const opening=ease(t,0,.402)
    const x=(w+h*.8)*opening-h*.4
    from.style.clipPath=t===0||t===1?'none':'path("M'+x+' -1 C'+(x+h*.32)+' '+h*.23+' '+(x-h*.36)+' '+h*.78+' '+x+' '+(h+1)+' H'+(w+h)+' V-1Z")'
    if(t===0||t===1){to.style.clipPath='none';return}
    const enter=ease(t,.06,.398),breath=ease(t,.54,.79)
    const pulse=Math.sin(6*Math.PI*ease(t,.22,.676))
    const dx=-(w/s*.5+606)*(1-enter)-168*breath
    const dy=(1-enter)*181-32*breath
    const scale=1+.025*pulse+.36*breath
    at(horn,'translate('+dx+' '+dy+')')
    at(bell,'translate(490 310) scale('+scale+') translate(-490 -310)')
    pistons.forEach((g,i)=>{
      const tap=(start)=>Math.sin(Math.PI*ease(t,start,start+.144))**2
      const d=tap([.15,.236,.34][i])+tap([.445,.538,.594][i])
      at(g,'translate(0 '+d*60+')')
    })
    sounds.forEach((g,i)=>{
      const a=ease(t,.24+i*.013,.635+i*.009)
      at(g,'translate('+(48*a)+' 0) scale('+Math.sin(Math.PI*a)+')')
    })
    const ring=ease(t,.352,.521)
    const bloom=ease(t,.572,.997)
    const cx=(490+306*scale+dx)*(1-bloom)+540*bloom
    const cy=(310-16*scale+dy)*(1-bloom)+300*bloom
    const rx=86*scale*ring+(w/s*.78+130)*bloom
    const ry=163*scale*ring+(h/s*.78+130)*bloom
    waves.forEach((wave,i)=>{
      const k=ease(t,.51+i*.023,.856+i*.023)
      const width=(27-i*6)*Math.sin(Math.PI*k)
      for(const [name,v] of Object.entries({cx,cy,rx:rx+149*k,ry:ry+128*k,'stroke-width':width}))wave.setAttribute(name,v)
    })
    // On a tall cover the instrument lifts to a playing angle. Rotate the
    // opening about the same point to keep the live image against the lip.
    const tilt=-36*ease(h/w,.77,1.22)*(1-bloom)
    at(stage,'rotate('+tilt+' 540 300)')
    const cos=Math.cos(tilt*Math.PI/180),sin=Math.sin(tilt*Math.PI/180)
    const point=(u,v)=>{
      const x=cx+u*rx-540,y=cy+v*ry-300
      return (w/2+(x*cos-y*sin)*s)+' '+(h/2+(x*sin+y*cos)*s)+' '
    }
    const k=.55228475
    const lens='M'+point(1,0)+'C'+point(1,k)+point(k,1)+point(0,1)+
      'C'+point(-k,1)+point(-1,k)+point(-1,0)+
      'C'+point(-1,-k)+point(-k,-1)+point(0,-1)+
      'C'+point(k,-1)+point(1,-k)+point(1,0)+'Z'
    to.style.clipPath='path("'+lens+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/(1080-95*ease(h/w,.77,1.22)),h/600)
    art.setAttribute('viewBox',[540-w/s*.5,300-h/s*.5,w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
