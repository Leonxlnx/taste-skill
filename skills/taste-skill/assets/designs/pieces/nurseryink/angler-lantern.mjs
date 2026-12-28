export const meta={
  id:'angler-lantern',title:'Supper in the dark',kind:'component',
  tags:['deep ocean','picture book','search'],
  use:'Let a reader discover the hidden shoal with an anglerfish’s luminous lure.',
  interaction:'Move the light over the dark water with a pointer, a touch or the arrow keys. Press Space to sweep the shoal.',
  ratio:1.6,
  defaults:{paper:'#151830',ink:'#8daff4',accent:'#e3fa73',fin:'#ed8069',duration:3500}
}
export function mount(root,p,api){
  const n=p.paper,b=p.ink,y=p.accent,c=p.fin,d='#384778',w='#fff9dc'
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair;user-select:none}svg:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}')
  const s=api.svg,svg=s('svg',{role:'button',tabindex:0,'aria-label':'Search for the little fish with the lantern. Move with arrow keys or press Space for a sweep.'},root)
  const make=(parent,transform)=>s('g',{transform},parent)
  const shape=(el,fill,path,stroke,sw)=>s('path',{d:path,fill,stroke,'stroke-width':sw,'stroke-linecap':'round'},el)
  const circle=(el,x,cy,r,fill)=>s('circle',{cx:x,cy,r,fill},el)
  const tx=(el,v)=>el.setAttribute('transform',v)
  const defs=s('defs',{},svg)
  const comb=s('pattern',{id:'angler-comb',width:15,height:12,patternUnits:'userSpaceOnUse',patternTransform:'rotate(24)'},defs)
  shape(comb,n,'M0 0L13 1L0 2ZM4 5L15 5L7 6ZM0 10L8 9L6 10Z')
  const clip=s('clipPath',{id:'angler-beam'},defs), aperture=circle(clip,0,0,120,'black')
  const world=make(svg),beam=make(world)
  circle(beam,0,0,129,y).setAttribute('opacity','.18')
  circle(beam,0,0,120,y)
  circle(beam,0,0,119,'url(#angler-comb)').setAttribute('opacity','.17')
  const shoal=s('g',{'clip-path':'url(#angler-beam)'},world)
  const swimmers=[
    [541,72,.72,14],[636,93,.83,-19],[726,71,.52,-20],[818,145,.72,8],[604,207,.65,6],
    [727,202,1,-7],[669,252,.69,-19],[578,307,.75,13],[792,292,.82,-24],[716,359,.54,-11],
    [641,390,.97,15],[558,419,.68,5],[820,419,.93,6],[683,476,.61,-21],[752,492,.48,10]
  ].map(([x,z,m,r],i)=>{
    const g=make(shoal,'translate('+x+' '+z+') rotate('+r+') scale('+m+')')
    shape(g,n,'M-45 0Q-16 -23 14 -6L40 -20L32 -3L43 14L15 7Q-12 22 -45 0Z')
    shape(g,i%3===0?c:b,'M-9 -10L6 -19L8 -8ZM-12 -6Q0 -8 12 -1L-14 3Z')
    circle(g,-26,-2,3.8,w);circle(g,-27,-2,1.9,n)
    return {g,x,z,m,r}
  })
  const fish=make(world)
  const fin=make(fish,'translate(183 303)')
  shape(fin,c,'M9 -21Q-88 -99 -165 -101L-134 -49L-165 -54L-140 -12L-170 -6L-135 21L-146 66L-122 52L-130 103Q-35 77 19 36Z')
  shape(fin,n,'M-117 -74L-17 -2L-107 -47ZM-122 -28L-14 8L-112 -10ZM-108 4L-11 13L-110 26ZM-105 39L-10 23L-107 65Z')
  shape(fish,d,'M150 252Q172 169 135 128Q187 129 222 162L216 104L271 142L303 100L321 163Z')
  shape(fish,c,'M220 363Q162 409 199 480L220 448L230 472L248 449L278 478L306 393Z')
  const skin='M123 286Q168 198 263 151Q397 91 497 221Q453 220 403 272Q356 328 446 340L552 302Q521 438 349 450Q204 457 134 335L103 326Z'
  shape(fish,b,skin)
  shape(fish,'url(#angler-comb)',skin).setAttribute('opacity','.5')
  shape(fish,d,'M124 286Q193 138 343 150Q276 174 253 250Q193 248 150 310L126 302Z')
  shape(fish,w,'M148 330Q257 429 380 382Q491 371 552 302Q505 438 344 444Q210 455 148 330Z')
  shape(fish,c,'M302 345Q299 225 493 218Q440 246 411 278Q369 327 446 329L557 295Q536 340 471 366C414 401 336 411 302 345Z')
  shape(fish,n,'M320 342Q305 242 498 214Q450 259 408 301L432 334L545 309Q382 451 320 342Z')
  shape(fish,w,'M344 270L368 283L371 248L409 286L403 234L443 269L441 223L478 243L465 220L501 213L466 280L449 256L427 314L393 260L382 305L368 287L357 320Z')
  shape(fish,w,'M349 365L352 312L379 371L387 295L411 363L433 299L446 349L474 282L485 335L527 265L533 317Q408 395 349 365Z')
  shape(fish,n,'M355 368Q462 365 536 309Q480 373 407 379Z')
  const eye=make(fish,'translate(342 204)')
  circle(eye,0,0,57,n);circle(eye,-2,-2,50,w);circle(eye,-1,-1,42,y)
  const pupil=make(eye)
  circle(pupil,0,0,25,n);circle(pupil,-6,-10,8,w)
  shape(eye,n,'M-66 -38L-93 -64L-75 -66ZM-40 -59L-61 -98L-40 -92ZM-12 -65L-14 -99L1 -91Z')
  for(let i=0;i<5;i++){
    const x=168+i*18
    shape(fish,y,'M'+x+' '+(260-i*9)+'l11 -13 8 10 -12 12Z')
  }
  const paddle=make(fish,'translate(273 293)')
  shape(paddle,d,'M17 -14Q-39 -47 -116 24L-92 26L-106 49L-78 45L-80 68Q21 61 17 -14Z')
  shape(paddle,b,'M-93 16L0 -9L-66 16ZM-82 36L2 -1L-65 37ZM-61 54L1 11L-44 51Z')
  shape(fish,n,'M261 248Q307 256 289 314Q294 265 261 248ZM221 366L239 367L233 380ZM257 376L279 384L259 394Z')
  const rod=shape(world,'none','M0 0',b,9)
  const core=shape(world,'none','M0 0',n,3.5)
  const lantern=make(world)
  shape(lantern,n,'M-7 -32L9 -32L16 -14L-15 -13Z')
  circle(lantern,0,0,21,n);circle(lantern,0,1,15,w);circle(lantern,-2,4,11,y)
  shape(lantern,n,'M-29 -6h-15M30 -7l13 -6M-27 21l-10 9M24 24l10 9M0 32v12','none',n,3)
  let px=677,py=150
  api.resize((width,height)=>{
    const portrait=width<height
    svg.setAttribute('viewBox',portrait?'34 -155 790 870':'-10 -15 913 571')
    tx(world,portrait?'rotate(-39 440 270)':'rotate(0)')
  })
  function place(x,z,wave=0){
    px=Math.max(507,Math.min(788,x));py=Math.max(84,Math.min(433,z))
    const tr='translate('+px+' '+py+')'
    tx(beam,tr);tx(aperture,tr);tx(lantern,tr)
    const line='M316 158C360 '+(31+wave)+' '+(px-27)+' '+Math.min(42,py-74)+' '+px+' '+(py-24)
    rod.setAttribute('d',line);core.setAttribute('d',line)
    const angle=Math.atan2(py-204,px-342)
    tx(pupil,'translate('+16*Math.cos(angle)+' '+16*Math.sin(angle)+')')
    tx(fin,'translate(183 303) rotate('+((py-240)*-.045+wave*.4)+')')
    tx(paddle,'translate(273 293) rotate('+(-22*angle+wave*.4)+')')
    swimmers.forEach(({g,x,z,m,r},i)=>tx(g,'translate('+(x+wave*Math.sin(i+1))+' '+(z+wave*.2)+') rotate('+r+') scale('+m+')'))
  }
  function follow(e){
    if(!e.isPrimary)return
    const map=world.getScreenCTM()
    if(!map)return
    const v=svg.createSVGPoint()
    v.x=e.clientX; v.y=e.clientY
    const pos=v.matrixTransform(map.inverse())
    api.stop();place(pos.x,pos.y)
  }
  function seek(t){
    const f=.5-.5*Math.cos(t*Math.PI)
    place(677+90*Math.sin(f*3*Math.PI)-31*f,150+217*f-33*Math.sin(f*2*Math.PI),10*Math.sin(f*8*Math.PI))
  }
  const play=()=>api.tween(p.duration,seek)
  api.on(svg,'pointerdown',follow)
  api.on(svg,'pointermove',follow)
  api.on(svg,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const shift={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key]
    if(shift){e.preventDefault();api.stop();place(px+shift[0],py+shift[1])}
  })
  place(px,py)
  return {seek,play}
}
