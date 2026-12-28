export const meta = {
  id:'onyx-inlay', title:'Onyx inlay', kind:'transition',
  tags:['mineral','crescent','gilt','inlay'],
  use:'Join a stone or metal detail to the object or room that contains it.',
  interaction:'A curved section of veined onyx sweeps close to the lens. Light runs down the polished bevel before the view clears.',
  ratio:1.55, defaults:{paper:'#0b1413',ink:'#384d49',accent:'#ead8ad',duration:1780}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .dusk,.onyx,.onyx>*,.mineral>*{position:absolute;inset:0;width:100%;height:100%}
    .dusk{background:var(--paper)}
    .onyx{pointer-events:none;filter:drop-shadow(-1.6cqmin .4cqmin 1.6cqmin #01070969)}
    .mineral{background:linear-gradient(158deg,var(--paper) 22%,var(--ink) 49%,var(--paper) 79%)}
    .metal{background:linear-gradient(170deg,var(--ink),var(--accent) 36%,var(--paper) 57%,var(--accent) 77%,var(--ink))}
    .bevel{background:linear-gradient(124deg,var(--ink),var(--paper) 58%,var(--accent) 145%)}
    .specular{background:linear-gradient(158deg,transparent 39%,var(--accent) 51%,transparent 54%);background-size:100% 320%;opacity:.25}
  `)
  const dusk=api.el('div',{class:'dusk'},root)
  dusk.appendChild(to)
  const mount=api.el('div',{class:'onyx','aria-hidden':'true'},root)
  const cut=name=>api.el('div',{class:name},mount)
  const stone=cut('mineral'), bevel=cut('bevel'), edge=cut('metal'), inlay=cut('metal')
  const rock=api.svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'},stone)
  rock.style.overflow='visible'
  const flash=api.el('div',{class:'specular'},stone)
  // Closely spaced mineral seams bend round larger inclusions.
  for(let i=0;i<24;i++) {
    const y=i*5-15+Math.sin(i*7.37)*3
    const displacement=2+Math.cos(i*1.6)*2
    const d=`M-5 ${y} Q6 ${y+displacement} 9 ${y+8}
      T18 ${y+13} Q21 ${y+12-displacement} 23 ${y+15}
      C26 ${y+18} 26 ${y+17} 39 ${y+18+displacement}
      L56 ${y+29}`
    api.svg('path',{d,fill:'none',stroke:i%3===0?'var(--accent)':'var(--paper)',
      opacity:.14+.08*Math.sin(i),'stroke-width':.08+(i%7===0?.73:.085)},rock)
  }
  const fade=(t,a,b)=>{
    const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return (1-Math.cos(Math.PI*x))*.5
  }

  function seek(t) {
    const sweep=fade(t,.045,.96)
    const glint=fade(t,.15,.87)
    const base=117-186*sweep
    const still=fade(t,.065,.28)*(1-fade(t,.77,.94))
    const points=Array.from({length:45},(_,i)=>{
      const v=i/44, a=2*v-1, q=1-a*a
      const x=base+31*a*a+(sweep-.41)*36*a
      return {x,y:100*v,thick:1.4+19*q}
    })
    const line=k=>points.map(({x,y,thick})=>[x+k*thick,y])
    const trim=(el,pts)=>el.style.clipPath=`polygon(${pts.map(([x,y])=>x.toFixed(3)+'% '+y.toFixed(3)+'%').join(',')})`
    const strip=(el,a,b)=>trim(el,[...line(a),...line(b).reverse()])
    trim(dusk,[...line(.54),[100,100],[100,0]])
    if(t===1)dusk.style.clipPath='none'
    strip(stone,0,1)
    strip(bevel,.89,1)
    strip(edge,0,.033)
    strip(inlay,.821,.836)
    rock.style.transform=`translateX(${base}%) rotate(${15*glint-6}deg)`
    flash.style.backgroundPosition=`50% ${100-100*glint}%`
    mount.style.opacity=still
    from.style.transform=t===0?'none':`scale(${1+.114*sweep}) translateX(${-4*sweep}%)`
    to.style.transform=t===1?'none':`scale(${1+.13*(1-glint)}) translateX(${4*(1-glint)}%)`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.53
    to.inert=t<.53
    from.style.pointerEvents=from.inert?'none':'auto'
    dusk.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
