export const meta={
  id:'canopy-mouthful',title:'A mouthful of canopy',kind:'component',
  tags:['dinosaurs','prehistoric plants','reach'],
  use:'Let a young reader choose which hanging leaf a long-necked dinosaur will reach for next.',
  interaction:'Tap a leaf or choose one with Tab and Enter. Arrow keys move between branches. The canopy grows back after the last bite.',
  ratio:1.62,
  defaults:{paper:'#9bd8c8',ink:'#163f39',accent:'#bd3531',crest:'#ff9057',leaf:'#ecfa86',duration:1870}
}
export function mount(root,p,api){
  const k=p.ink,c=p.accent,h=p.crest,y=p.leaf,w='#fffbd9',d='#397c65',b='#713148'
  api.css('svg{display:block;width:100%;height:100%;user-select:none;touch-action:manipulation}g[role=button]{cursor:pointer}g[role=button]:focus-visible{outline:none}g[role=button]:focus-visible .choice,g[role=button]:hover .choice{stroke:var(--ink);stroke-width:6}')
  const v=api.svg,svg=v('svg',{role:'group','aria-label':'Choose a leaf for the dinosaur'},root)
  const g=(parent,transform)=>v('g',{transform},parent)
  const cut=(parent,d,fill,stroke,width)=>v('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const dot=(parent,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},parent)
  const tx=(el,d)=>el.setAttribute('transform',d)
  const defs=v('defs',{},svg)
  const flecks=v('pattern',{id:'canopy-drybrush',height:21,width:29,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-19)'},defs)
  cut(flecks,'M1 2L8 4L0 6ZM14 2L21 2L18 6ZM3 12L15 10L10 15ZM22 7L28 10L24 13ZM16 18L25 16L18 20Z',k)
  const valley=g(svg)
  const sun=g(valley)
  dot(sun,0,0,139,h)
  dot(sun,0,0,139,'url(#canopy-drybrush)').setAttribute('opacity','.16')
  cut(valley,'M-1000 473Q-63 315 230 455L511 414L601 457L771 319L961 415L1460 392V1600H-1000Z',d)
  const trees=g(svg)
  cut(trees,'M721 678Q833 374 861 92L943 -55Q854 362 889 675Z',k)
  for(const [x,z,r,s] of [[-30,465,-42,1.3],[92,498,39,.63],[818,463,-42,.86],[936,446,26,1.6],[751,505,-63,.85]]){
    const fern=g(trees,'translate('+x+' '+z+') rotate('+r+') scale('+s+')')
    cut(fern,'M6 4Q-4 -141 29 -244Q-18 -134 -5 5Z',k)
    for(let i=0;i<6;i++){
      const branch=g(fern,'translate('+(i*i*.53)+' '+(-46-i*31)+') scale('+(1.1-.1*i)+')')
      cut(branch,'M2 5Q-69 -8 -84 -72Q-22 -63 2 5ZM0 1Q7 -42 74 -71Q68 -8 0 1Z',i%2?k:d)
    }
  }
  const ceiling=g(trees)
  cut(ceiling,'M270 -840H1700V-66L928 246L860 176L793 197L839 108L749 130L697 50L626 85L572 21L528 34L481 -33L376 15L432 -71L277 -47L356 -122Z',k)
  for(const [x,z,rot] of [[401,-39,64],[521,12,-32],[601,44,55],[686,33,-29],[756,68,31],[826,80,-61],[888,174,-74],[914,180,51]]){
    const leaf=g(ceiling,'translate('+x+' '+z+') rotate('+rot+')')
    cut(leaf,'M0 -69Q-73 -3 -12 72Q55 28 0 -69Z',d)
    cut(leaf,'M0 -40L-12 55L4 2Z',k)
  }
  cut(svg,'M-900 497Q480 462 1630 522V1400H-900Z',k)
  cut(svg,'M71 531L174 525L238 536L183 541ZM383 514L561 509L504 518ZM687 547L784 539L806 546L705 556ZM-114 591L213 580L166 597ZM330 608L564 582L445 612Z',d)
  const animal=g(svg)
  function leg(parent,x,z,depth,back){
    const foot=g(parent,'translate('+x+' '+z+')')
    cut(foot,'M-34 -8Q-21 52 -37 100L-29 123L42 120Q52 100 22 91Q19 40 37 -9Z',back?b:c)
    cut(foot,'M-8 120Q-7 95 8 100L14 119ZM17 119Q19 94 32 102L40 119Z',back?h:w)
    tx(foot,'translate('+x+' '+z+') scale(1 '+depth+')')
  }
  leg(animal,274,344,1,true)
  leg(animal,424,347,1,true)
  const tail=g(animal,'translate(224 295)')
  cut(tail,'M64 -25Q-99 4 -155 -107Q-198 -190 -134 -210Q-208 -211 -201 -127Q-192 42 13 103Z',c)
  cut(tail,'M-191 -123Q-157 44 38 59L25 99Q-154 66 -191 -123Z',h)
  cut(tail,'M-147 -100L-152 -138L-128 -113L-118 -126L-114 -74L-75 -106L-80 -43L-36 -64L-18 6L-88 -10Z',b)
  const torso='M153 336Q164 245 272 241Q391 222 437 285Q495 380 441 411Q382 447 278 421Q152 421 153 336Z'
  cut(animal,torso,c)
  cut(animal,torso,'url(#canopy-drybrush)').setAttribute('opacity','.33')
  cut(animal,'M163 338Q241 407 345 370L436 330L455 377Q435 464 265 421Q187 413 163 338Z',h)
  for(const [x,z,r] of [[198,305,13],[230,276,12],[257,306,21],[296,272,18],[328,302,9],[359,267,11],[293,340,8]]){
    dot(animal,x,z,r,b);dot(animal,x-r*.21,z-r*.24,r*.4,h)
  }
  leg(animal,211,361,1.12,false)
  leg(animal,386,360,1.09,false)
  const neck=cut(animal,'',c)
  const shadow=cut(animal,'',h)
  const grain=cut(animal,'','url(#canopy-drybrush)')
  grain.setAttribute('opacity','.32')
  const crest=Array.from({length:6},()=>cut(animal,'',b))
  const skull=g(animal),jaw=g(skull)
  cut(jaw,'M-6 2Q46 18 105 3Q121 35 42 49L-9 37Z',h)
  cut(jaw,'M-5 5Q48 1 98 0Q82 22 6 22Z',b)
  cut(jaw,'M3 19Q28 3 57 17Q21 27 3 19Z',h)
  cut(skull,'M-26 26Q-49 -63 24 -63Q61 -64 69 -32Q110 -49 119 -5Q127 19 91 19L10 17Q-5 46 -26 26Z',c)
  cut(skull,'M13 11Q43 24 113 6Q98 28 15 20Z',k)
  cut(skull,'M92 -18Q101 -29 106 -10Z',k)
  const eye=g(skull,'translate(23 -26)')
  dot(eye,0,0,24,w);dot(eye,7,-4,13,k);dot(eye,11,-8,4,w)
  dot(skull,-8,3,13,h)
  cut(skull,'M-5 -54L-32 -72L-8 -76L-5 -91L15 -73L24 -88L33 -60Z',b)
  const locations=[[481,92,-21],[611,156,22],[743,191,-23],[803,285,32]]
  const fruit=locations.map(([x,z,a],i)=>{
    const node=v('g',{tabindex:0,role:'button','aria-label':'Reach for leaf '+(i+1)},svg)
    cut(node,'M0 -352Q-35 -202 0 -67','none',k,5)
    const blade=g(node)
    cut(blade,'M-4 -95Q-72 -44 -17 29L-3 44Q70 -25 -4 -95Z',y).setAttribute('class','choice')
    cut(blade,'M-2 -81L1 -40L25 -58L1 -34L-3 19L-5 -18L-29 -44L-5 -27Z',k)
    cut(blade,'M-4 -95Q-72 -44 -17 29L-3 44Q70 -25 -4 -95Z','url(#canopy-drybrush)').setAttribute('opacity','.17')
    return {node,blade,x,z,a}
  })
  let chosen=-1,missing=new Set(),rise=0,currentX=524,currentY=232
  // Each ridge sits on the same Bézier spine as the leading edge of the neck.
  function reach(x,z,bite,bob){
    currentX=x;currentY=z
    const px=x-26,py=z+13,dx=x-412
    const cx=411+dx*.42,cy=z+21
    const edge='M337 284C417 281 '+cx+' '+cy+' '+px+' '+py
    const throat='L'+(x+6)+' '+(z+34)+'C'+(x-60)+' '+(z+77)+' 503 402 416 417L370 344Z'
    neck.setAttribute('d',edge+throat);grain.setAttribute('d',edge+throat)
    shadow.setAttribute('d','M'+(x-13)+' '+(z+29)+'C'+(x-74)+' '+(z+66)+' 450 370 364 383L415 417C503 402 '+(x-60)+' '+(z+77)+' '+(x+6)+' '+(z+34)+'Z')
    crest.forEach((shape,i)=>{
      const t=.1+.136*i,u=1-t
      const xx=u**3*337+3*u*u*t*417+3*u*t*t*cx+t**3*px
      const yy=u**3*284+3*u*u*t*281+3*u*t*t*cy+t**3*py
      shape.setAttribute('d','M'+xx+' '+yy+'l-23 -24 20 -4 12 23Z')
    })
    tx(skull,'translate('+x+' '+z+') rotate('+(-12+8*Math.sin(Math.PI*bite)-bob*6)+')')
    tx(jaw,'rotate('+(8+27*bite)+' 2 5)')
    tx(eye,'translate(23 -26) scale(1 '+(1-.8*bob)+')')
    tx(tail,'translate(224 295) rotate('+((x-505)*.036-6*bob)+')')
  }
  const smooth=t=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v)}
  function paint(i,t,hidden,originX=515,originY=239-rise*.31){
    const target=fruit[i],advance=smooth(t/.45),home=smooth((t-.58)/.42)
    const startX=originX+(target.x-94-originX)*advance,startY=originY+(target.z-rise+29-originY)*advance
    const chew=Math.sin(smooth((t-.45)/.55)*Math.PI*3)**2
    const x=startX+(515-startX)*home,z=startY+(239-rise*.31-startY)*home-11*chew
    reach(x,z,.15+.81*Math.sin(smooth(t/.52)*Math.PI)+.24*chew,chew)
    fruit.forEach(({node,blade,x,z,a},j)=>{
      const eaten=hidden.has(j)||(j===i&&t>.49)
      const refill=hidden.size===fruit.length-1&&t>.74
      const amount=refill?smooth((t-.74)/.26):eaten?0:j===i?1-smooth((t-.41)/.08):1
      tx(node,'translate('+x+' '+(z-rise)+')')
      tx(blade,'rotate('+(a+6*Math.sin(t*Math.PI*4+j)*Math.sin(t*Math.PI))+') scale('+amount+')')
      node.setAttribute('aria-disabled',amount===0?'true':'false')
      node.setAttribute('tabindex',amount===0?-1:0)
      node.style.visibility=amount===0?'hidden':'visible'
    })
  }
  function feed(i,keyboard=false){
    if(missing.has(i))return
    const startX=currentX,startY=currentY,prev=new Set(missing)
    const last=prev.size===fruit.length-1
    chosen=i
    api.tween(p.duration,t=>{
      paint(i,t,prev,startX,startY)
      if(t>=.49&&!missing.has(i)){
        missing.add(i)
        root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
      }
      if(t===1){
        if(last){
          missing.clear()
          if(keyboard&&!root.getRootNode?.().activeElement)fruit[0].node.focus({preventScroll:true})
        }
      }
    })
  }
  function next(i,step){
    for(let j=1;j<=fruit.length;j++){
      const idx=(i+step*j+fruit.length)%fruit.length
      if(!missing.has(idx))return idx
    }
    return 0
  }
  fruit.forEach(({node},i)=>{
    api.on(node,'click',()=>feed(i))
    api.on(node,'keydown',e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
      if(step){e.preventDefault();fruit[next(i,step)].node.focus({preventScroll:true})}
      else if(e.key===' '||e.key==='Enter'){
        e.preventDefault()
        const last=missing.size===fruit.length-1
        feed(i,true)
        if(!last)fruit[next(i,1)].node.focus({preventScroll:true})
      }
    })
  })
  api.resize((width,height)=>{
    const tall=width<height
    rise=tall?229:0
    svg.setAttribute('viewBox',tall?'0 -332 900 1075':'0 -5 940 580')
    tx(ceiling,'translate(0 '+(-rise)+')')
    tx(sun,'translate(249 '+(151-rise*.6)+')')
    paint(Math.max(0,chosen),0,missing)
  })
  function seek(t){
    missing=t>=.49?new Set([2]):new Set()
    paint(2,t,new Set())
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
