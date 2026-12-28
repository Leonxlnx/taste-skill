export const meta={
  id:'plaster-model',title:'The plaster model',kind:'transition',ratio:1.55,
  tags:['art school','eye','plaster','profile','collage'],
  use:'Move from a drawing class to a student portfolio through a life-size cast.',
  interaction:'A profile cuts the first sheet. A strip bearing a single drawn eye slips into register and the lids open across the page.',
  defaults:{paper:'#193bbb',ink:'#fffae8',accent:'#ff8ab9',pencil:'#140f20',duration:1810}
}

export function mount(root,p,api){
  const {svg,from,to}=api
  api.css('[data-taste-plane]{isolation:isolate} .plaster{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const art=svg('svg',{class:'plaster','aria-hidden':true},root)
  const cast=svg('g',{},art)
  const put=(g,d,c)=>svg('path',{d,fill:c},g)
  const draw=(d,c=p.ink)=>put(cast,d,c)
  const at=(g,tr)=>g.setAttribute('transform',tr)
  // Shared contour for the edge of the page and the plaster silhouette.
  const contour=(X,Y)=>{
    const point=(x,y)=>X(x)+' '+Y(y)+' '
    return 'M'+point(437,-24)+'C'+point(598,-13)+point(623,47)+point(603,114)+
      'Q'+point(631,129)+point(612,161)+'L'+point(629,224)+
      'Q'+point(629,238)+point(612,251)+'L'+point(676,336)+
      'Q'+point(688,349)+point(633,356)+'L'+point(622,376)+
      'Q'+point(648,384)+point(618,393)+'Q'+point(636,407)+point(608,421)+
      'Q'+point(603,428)+point(606,437)+'C'+point(628,479)+point(571,479)+point(546,469)+
      'L'+point(512,461)+'Q'+point(490,506)+point(526,536)+
      'C'+point(584,567)+point(653,565)+point(720,657)
  }
  draw(contour(v=>v,v=>v)+' L751 982 L112 982 L132 660 Q146 603 218 579 Q334 551 331 421 Q310 359 242 340 Q176 324 199 253 Q141 254 174 183 Q126 156 185 92 Q164 48 235 31 Q234 -21 291 -24Z')
  draw('M278 368 Q356 398 384 343 C402 426 470 436 514 458 Q448 446 408 423 Q391 543 313 559 Q388 452 278 368Z',p.paper)
  draw('M408 448 Q432 532 511 553 Q469 561 420 509Z M508 470 Q487 503 517 538 Q470 523 471 491Z',p.paper)
  draw('M165 643 Q296 584 370 542 Q332 592 310 605 Q415 570 561 564 Q404 585 298 655Z M400 654 Q496 588 619 594 Q518 593 472 656Z',p.paper)
  draw('M528 356 Q569 313 615 322 Q592 340 562 351Z M572 342 Q606 339 607 351 Q592 340 572 355Z M621 340 L668 333 L625 343Z M605 361 Q589 368 580 372 Q590 359 605 361Z M572 386 Q616 367 632 382 L592 386Z M580 396 L621 392 Q595 406 580 396Z M581 420 L608 414 L598 424Z M553 445 L601 456 Q568 469 553 445Z',p.pencil)
  draw('M300 226 Q362 179 431 234 L417 304 L393 354 Q366 382 354 328 Q327 300 300 226Z',p.paper)
  draw('M351 288 C317 213 427 209 405 276 Q387 300 387 331 Q357 358 358 307 Q376 326 377 303 Q412 241 373 247 Q341 248 351 288Z')
  draw('M382 263 Q355 266 371 294 Q382 301 382 284Z')
  draw('M441 179 Q521 184 559 157 L513 191 Q497 225 483 246Z M559 192 L607 166 L591 199Z M455 310 Q456 373 526 427 Q484 413 449 364Z',p.paper)
  const locks=[
    [228,95,1.02,41],[305,35,1.24,2],[416,10,1.41,-52],[531,32,1.1,-13],
    [557,102,.94,34],[465,116,1.08,-103],[347,109,1.21,-55],
    [217,186,1.07,80],[309,195,.84,-80],[402,192,.76,9],
    [248,272,1.05,29],[301,340,.76,-41]
  ].map(([x,y,r,a],i)=>{
    const g=svg('g',{transform:'translate('+x+' '+y+') scale('+r+')'},cast)
    const swirl=svg('g',{},g)
    put(swirl,'M-41 47 C-91 18 -59 -69 12 -52 Q74 -36 53 24 Q39 48 12 55 Q-13 67 -41 47Z',p.ink)
    put(swirl,'M-47 41 C-90 -17 -19 -75 32 -39 C60 -17 49 16 21 24 Q-11 38 -21 12 Q-24 -17 -1 -15 Q19 -14 11 2 Q2 -11 -7 -1 C-15 24 34 22 32 -8 C22 -58 -72 -34 -47 41Z',p.paper)
    put(swirl,'M-38 17 Q-9 66 40 22 Q3 78 -38 17Z',p.pencil)
    return {swirl,a,i}
  })
  const band=svg('g',{},art)
  const strip=put(band,'',p.accent)
  put(band,'M376 276 Q500 150 701 245 Q588 220 530 241 Q442 243 376 276Z',p.pencil)
  put(band,'M364 286 Q445 195 607 243 Q693 273 753 269 Q586 342 462 326Z',p.pencil)
  put(band,'M406 281 Q490 219 597 250 L704 274 Q547 346 406 281Z',p.ink)
  const pupil=svg('g',{},band)
  svg('circle',{r:44,fill:p.pencil},pupil)
  svg('circle',{r:17,cx:9,cy:-12,fill:p.ink},pupil)
  put(band,'M422 306 Q557 363 692 293 Q584 366 422 306Z',p.pencil)
  for(let i=0;i<8;i++){
    const x=387+21*i,y=267-37*Math.sin(i*.22)
    put(band,'M'+x+' '+y+'l'+(3*i-42)+' -32 l'+(54-3*i)+' 27Z',p.pencil)
  }
  from.style.zIndex='2';to.style.zIndex='3'
  let w=1,h=1,s=1,last=0
  function ease(t,a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function seek(t){
    last=t
    from.inert=t>=.52;to.inert=t<.52
    from.style.opacity=t<.427?'1':'0'
    to.style.opacity=t>.541?'1':'0'
    art.style.display=t>0&&t<1?'':'none'
    if(t===0||t===1){from.style.clipPath=to.style.clipPath='none';return}
    const left=450-.5*w/s,right=900-left,top=320-.5*h/s,bottom=640-top
    const cut=ease(t,0,.4)
    const dx=left-749+(right-left+1200)*cut
    const X=x=>(x+dx-left)*s,Y=y=>(y-top)*s
    from.style.clipPath='path("'+contour(X,Y)+' V'+(h+30)+' H'+(w+25)+' V-25 H'+X(437)+'Z")'
    const land=ease(t,.06,.354)
    at(cast,'translate('+((left-755)*(1-land)+47*ease(t,.47,.77))+' 0)')
    locks.forEach(({swirl,a,i})=>{
      const turn=ease(t,.049+i*.011,.283+.011*i)
      at(swirl,'rotate('+(a-(1-turn)*85)+')')
    })
    const align=ease(t,.22,.426),blink=ease(t,.464,.546)-ease(t,.547,.624)
    at(band,'translate('+(1-align)*(right+161)+' 277) scale(1 '+(1-.875*blink)+') translate(0 -277)')
    strip.setAttribute('d','M'+(left-1)+' 218 L'+(right+1)+' 188 V337 L'+(left-1)+' 361Z')
    at(pupil,'translate('+(495+90*ease(t,.316,.48))+' 273)')
    const open=ease(t,.541,.754)
    const span=144*open+(w/s*.67+184)*ease(t,.597,.866)
    const height=43*open+(h/s+201)*ease(t,.67,.992)
    const cx=(550-100*ease(t,.63,.79)-left)*s,cy=(277+43*ease(t,.604,.811)-top)*s
    const x=s*span,y=s*height
    to.style.clipPath='path("M'+(cx-x)+' '+cy+' C'+(cx-x*.49)+' '+(cy-y*1.6)+' '+(cx+x*.24)+' '+(cy-y*.86)+' '+(cx+x)+' '+cy+' Q'+cx+' '+(cy+y*2)+' '+(cx-x)+' '+cy+'Z")'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w/900,h/640)
    art.setAttribute('viewBox',[450-.5*w/s,320-.5*h/s,w/s,h/s].join(' '))
    seek(last)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
