export const meta = {
  id:'sprocket-advance', title:'Sprocket advance', kind:'transition',
  tags:['film','perforation','mechanical'],
  use:'Advance one frame on a backlit strip of film in a photographic sequence.',
  interaction:'Scrub to pull away from the gate, advance the film and register the next frame.',
  ratio:1.55, defaults:{paper:'#f6f1df',ink:'#161617',accent:'#bf8050',duration:1410}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .lightbox,.film,.film::before,.film::after{position:absolute;inset:0;pointer-events:none}
    .lightbox{background:linear-gradient(90deg,
      color-mix(in srgb,var(--ink) 24%,var(--paper)),var(--paper) 7% 93%,
      color-mix(in srgb,var(--ink) 24%,var(--paper)))}
    .film{z-index:1;pointer-events:auto}
    .film::before{content:"";inset:-40% -6.5% -150%;
      box-shadow:0 0 1.4cqmin #0006;
      background:linear-gradient(90deg,var(--ink),color-mix(in srgb,var(--ink) 84%,var(--accent)) .7%,
        var(--ink) 1.7% 5%,color-mix(in srgb,var(--ink) 36%,var(--accent)) 5% 5.13%,
        var(--ink) 5.13% 98.9%,color-mix(in srgb,var(--ink) 76%,var(--accent)) 99.3%,var(--ink))}
    .film::after{content:"";z-index:2;inset:-38% -6.5% -148%;
      opacity:var(--reflection);background:linear-gradient(113deg,transparent 28%,#fff3 43%,transparent 56%);
      background-size:190% 100%;background-position:var(--glint) center}
    .film.rest::before,.film.rest::after,.film.rest .perfs{display:none}
    .perfs{position:absolute;width:6.5%;height:288%;top:-39%;fill:var(--paper);pointer-events:none}
    .perfs.left{right:100%}.perfs.right{left:100%}
  `)
  const table=api.el('div',{class:'lightbox','aria-hidden':'true'},root)
  const film=api.el('div',{class:'film'},root)
  film.appendChild(from)
  film.appendChild(to)
  for(const side of ['left','right']){
    const holes=api.svg('svg',{class:'perfs '+side,'aria-hidden':'true',viewBox:'0 0 100 2880',preserveAspectRatio:'none'},film)
    for(let j=0;j<32;j++){
      api.svg('rect',{x:26,y:17+j*90,width:48,height:48,rx:7,ry:7},holes)
    }
  }
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=0?'hidden':'visible'
    table.hidden=t<=0||t>=1
    film.classList.toggle('rest',table.hidden)
    if(table.hidden){
      film.style.transform=to.style.transform='none'
      film.style.setProperty('--reflection',0)
      film.style.setProperty('--glint',t<=0?'0%':'100%')
      return
    }
    const pull=ease(Math.min(t,1-t)/.296)
    const advance=ease((t-.203)/.555)
    const bounce=.011*Math.sin(Math.PI*ease((t-.719)/.119))
    const zoom=1-.177*pull
    film.style.transform=`scale(${zoom}) translateY(${-108*(advance+bounce)}%)`
    to.style.transform='translateY(108%)'
    film.style.setProperty('--reflection',String(pull*.44))
    film.style.setProperty('--glint',`${Math.round(t*100)}%`)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
