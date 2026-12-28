export const meta={
  id:'sabre-meet',title:'At the salute',kind:'transition',ratio:1.88,
  tags:['fencing','sports','silkscreen','foil','lunge'],
  use:'Cut from the challenger to the defender in a fencing club programme.',
  interaction:'A low lunge meets a high parry. The blades lock briefly and open the next picture along the line of the riposte.',
  defaults:{paper:'#cbef26',ink:'#11224c',accent:'#ff4828',suit:'#fffdf1',duration:1490}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .bout{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'bout','aria-hidden':true},root)
  const shape=(g,d,fill)=>svg('path',{d,fill},g)
  const pos=(g,val)=>g.setAttribute('transform',val)
  const arena=shape(art,'',p.paper)
  const line=shape(art,'',p.ink)
  const lunge=svg('g',{},art)
  const l=(d,c=p.ink)=>shape(lunge,d,c)
  // Trailing boot, jacket with a tapered skirt and the bent forward knee.
  l('M311 300 Q264 306 222 345 L46 481 L18 470 L2 507 L63 513 L89 483 L258 391 L328 353Z')
  l('M124 440 L251 351 L214 386Z M39 500 L69 495 L59 505Z',p.suit)
  l('M285 304 Q393 295 466 349 Q493 360 473 391 L423 489 L448 508 L502 519 Q510 533 450 531 L383 523 L391 494 L421 394 L304 387 Q251 380 255 341Z')
  l('M456 380 Q446 401 418 458 L433 391Z M274 371 Q345 363 390 381Z',p.paper)
  l('M363 198 L391 232 L359 294 L317 366 Q270 354 221 321 Q273 265 298 225Z')
  l('M229 313 Q269 346 319 347 L315 360 Q267 354 218 324Z',p.accent)
  l('M252 287 Q299 267 322 235 Q314 268 252 287Z',p.paper)
  l('M329 252 L201 267 Q167 267 149 238 L88 163 L64 162 L36 144 L60 145 L44 125 L88 139 L108 146 L179 205 L305 213Z')
  l('M95 167 L108 148 L122 158 L105 179Z',p.accent)
  l('M346 200 L359 173 L387 173 L379 218Z')
  l('M346 182 Q343 119 390 112 Q441 104 448 153 L435 191 L415 215 L371 203Z')
  l('M395 119 Q442 114 443 155 L431 188 L411 208 L393 189 Q408 152 395 119Z',p.accent)
  l('M359 138 Q368 115 388 122 L394 148Z M346 189 L393 204 L385 214Z',p.suit)
  for(let i=0;i<5;i++)l('M'+(407-i)+' '+(134+12*i)+'l26 -3l-2 4Z')
  const attack=svg('g',{},lunge)
  shape(attack,'M323 205 Q349 196 386 219 L497 233 L524 222 L554 236 L545 259 L514 256 L487 270 L377 266 L316 251Z',p.ink)
  shape(attack,'M370 230 L479 243 L416 245Z M483 232 L497 233 L498 265 L485 269Z',p.suit)
  shape(attack,'M536 214 C582 215 587 254 562 276 L545 246Z',p.accent)
  const foil=shape(attack,'',p.ink)
  const guard=svg('g',{},art)
  const r=(d,c=p.suit)=>shape(guard,d,c)
  r('M858 319 Q918 322 948 370 L1054 492 Q1056 502 1089 502 L1117 515 Q1074 536 1013 517 L998 486 L866 384Z')
  r('M945 398 L1026 491 L1013 491Z M1063 500 L1100 511 L1060 511Z',p.ink)
  r('M875 313 Q804 312 761 353 Q739 369 734 411 L699 502 L636 516 Q594 537 680 535 L736 533 L739 511 L805 406 L927 375Z')
  r('M787 410 L736 499 L760 425Z M868 360 Q824 357 791 377Z',p.ink)
  r('M841 181 L893 180 Q929 224 921 276 L941 350 Q894 377 811 346 L838 288 L799 216Z')
  r('M817 327 Q890 352 937 328 L942 347 Q890 370 811 345Z',p.ink)
  r('M891 221 Q918 224 898 318 Q902 271 891 221Z',p.ink)
  r('M855 197 C900 176 977 165 979 148 L1026 61 L1024 38 L1033 50 L1063 32 L1055 54 L1044 75 L1024 162 Q1011 204 919 231 L863 228Z')
  r('M1013 86 L1041 93 L1037 110 L1005 101Z',p.ink)
  r('M788 136 C796 76 871 77 875 136 L857 192 L811 201 L792 176Z')
  r('M817 103 L826 143 L812 192 L791 173 L787 138 Q796 110 817 103Z',p.ink)
  r('M829 126 L869 130 L862 145Z M809 195 L861 175 L855 199Z',p.accent)
  for(let i=0;i<5;i++)r('M798 '+(127+10*i)+'l18 1l-1 3Z',p.suit)
  const counter=svg('g',{},guard)
  shape(counter,'M862 191 Q819 182 794 219 L767 272 L718 249 L686 250 L674 266 L710 285 L760 326 Q778 335 798 319 L877 229Z',p.suit)
  shape(counter,'M719 246 L735 253 L719 293 L702 284Z M817 231 L781 302 L795 264Z',p.ink)
  shape(counter,'M663 278 Q651 233 702 226 L682 254Z',p.accent)
  const parry=shape(counter,'',p.ink)
  const clash=svg('g',{},art)
  const flash=Array.from({length:7},(_,i)=>shape(clash,'',i%3?p.accent:p.ink))
  const swipe=shape(art,'',p.accent)
  to.style.zIndex='2'
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return (1-Math.cos(Math.PI*u))*.5
  }
  function seek(t){
    last=t
    from.inert=t>=.5;to.inert=t<.5
    from.style.opacity=t<.922?'1':'0'
    to.style.opacity=t>.527?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){to.style.clipPath='none';return}
    const left=560-w/(2*s),right=1120-left,top=295-h/(2*s),bottom=590-top
    const a=ease(t,.005,.396),b=ease(t,.089,.42),hit=ease(t,.41,.486)-ease(t,.50,.639),recoil=ease(t,.598,.959)
    const reach=left-829
    pos(lunge,'translate('+(reach*(1-a)-26+26*hit+reach*recoil)+' '+(17*(1-hit))+')')
    pos(guard,'translate('+((right-362)*(1-b)+16-16*hit+(right-268)*recoil)+' '+(-12*(1-hit))+')')
    pos(attack,'rotate('+(-29*(1-a)-17*recoil)+' 339 221)')
    pos(counter,'rotate('+(47*(1-b)+46*recoil)+' 858 211)')
    foil.setAttribute('d','M561 235 Q645 '+(196-21*hit)+' 770 119 L765 126 Q650 '+(204-19*hit)+' 565 244Z')
    parry.setAttribute('d','M672 252 Q580 '+(188+33*hit)+' 430 89 L437 87 Q589 '+(185+33*hit)+' 678 246Z')
    const roof=bottom+167-(bottom-top+209)*a,floor=bottom+170-374*b
    arena.setAttribute('d','M'+(left-2)+' '+(roof+138)+' L'+(right+2)+' '+(roof-135)+' V'+(floor+130)+' L'+(left-2)+' '+(floor+339)+'Z')
    line.setAttribute('d','M'+(left-2)+' '+(floor+335)+'L'+(right+2)+' '+(floor+126)+'v5L'+(left-2)+' '+(floor+345)+'Z')
    pos(clash,'translate(603 213) rotate('+37*hit+')')
    flash.forEach((g,i)=>{
      const u=ease(t,.407+.004*i,.578+.007*i)
      const length=(67+27*Math.sin(i*12))*Math.sin(Math.PI*u)
      pos(g,'rotate('+(i*360/7)+') translate('+(4+u*43)+' 0)')
      g.setAttribute('d','M0 0 L'+length+' '+(-.127*length)+' L'+(.81*length)+' '+(.114*length)+'Z')
    })
    // Split the page along the blade, extending the slit through both corners.
    const rip=(u,X,Y)=>{
      const x=609+(right-left+391)*u
      const k=609-(right-left+391)*u
      const d=(bottom-top+.62*(right-left)+233)*u*u
      const y=v=>207-.45*(v-609)
      return 'M'+X(k)+' '+Y(y(k))+' Q'+X(456)+' '+Y(276-2*d)+' '+X(x)+' '+Y(y(x))+' Q'+X(749)+' '+Y(144+2*d)+' '+X(k)+' '+Y(y(k))+'Z'
    }
    swipe.setAttribute('d',rip(ease(t,.499,.875),v=>v,v=>v))
    to.style.clipPath='path("'+rip(ease(t,.528,.964),v=>(v-left)*s,v=>(v-top)*s)+'")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/1120,h/590)
    art.setAttribute('viewBox',[560-w/(2*s),295-h/(2*s),w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
