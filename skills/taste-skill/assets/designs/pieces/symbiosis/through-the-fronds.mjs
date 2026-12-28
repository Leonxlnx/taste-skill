export const meta={
  id:'through-the-fronds',title:'Through the fronds',kind:'component',ratio:1.55,
  tags:['toucan','foliage','parallax','annotation'],
  use:'Direct attention to the eye, bill and bib of a toucan in profile.',
  interaction:'Touch a feature to part the leaves and draw its outline. Touch again to pull back, or use the arrow keys and Escape.',
  defaults:{paper:'#0c190c',ink:'#f9f8dd',accent:'#f1ff74',font:'Instrument Serif, Georgia, serif',
    images:['@wild/2','@garden/4'],labels:['Eye','Bill','Bib'],duration:3300}
}
export function mount(root,p,api){
  api.css(`
    .scope{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;border:0;background:transparent;overflow:hidden;text-align:left;cursor:zoom-in;touch-action:manipulation}
    .scope:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .scope *{position:absolute;pointer-events:none;user-select:none}
    .subject,.sketch{inset:0;width:100%;height:100%;object-fit:cover}
    .sketch{overflow:visible;fill:none;stroke:var(--accent);stroke-linecap:round;stroke-width:1.1;filter:drop-shadow(0 1px 2px #02180688)}
    .foliage{inset:0}
    .foliage img{inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.91)}
    .foliage img:first-child{transform-origin:0 0;object-position:30% 47%;filter:brightness(.77)}
    .foliage img:nth-child(2){transform-origin:100% 100%;object-position:53% 63%}
    .foliage img:nth-child(3){transform-origin:0 100%;object-position:15% 34%;filter:brightness(.56) blur(2px)}
    .word{font-size:min(6.7cqh,8.5cqw);font-style:italic;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.22;color:var(--ink);text-shadow:0 1px 15px #101300}
  `)
  const button=api.el('button',{class:'scope',type:'button'},root)
  const lens=api.el('div',{},button)
  api.el('img',{src:p.images[0],class:'subject',alt:''},lens)
  const art=api.svg('svg',{class:'sketch','aria-hidden':true,viewBox:'0 0 530 353'},lens)
  const outlines=[
    'M157 79C166 65 193 78 187 97C185 110 157 113 154 94C152 86 156 78 165 77',
    'M185 58C225 39 378 50 388 138Q386 161 375 146M366 142C311 121 213 155 189 133',
    'M131 115C127 150 178 156 173 204C170 286 255 269 251 190Q249 155 227 142'
  ].map(d=>api.svg('path',{d,pathLength:1,'stroke-dasharray':1},art))
  const leaves=api.el('div',{class:'foliage'},button)
  // The splits follow the long axis of each leaf, with shorter secondary cuts.
  const masks=[
    '0 0,62% 0,56% 2%,43% 4%,35% 7%,30% 7.5%,34% 0,28.7% 8%,25% 10%,19% 16%,17% 17%,24% 2%,15.5% 18%,11% 22%,6% 33%,4% 34%,12% 13%,4% 35%,0 41%',
    '100% 14%,97% 21%,95% 26%,92% 30%,92% 33%,99% 28%,90% 36%,85% 47%,85% 49%,80% 56%,96% 44%,78% 59%,74% 66%,70% 69%,64% 73%,61% 76%,59% 79%,83% 61%,58% 81%,49% 91%,47% 91%,44% 94%,36% 100%,100% 100%',
    '0 58%,12% 68%,24% 79%,38% 80%,45% 83%,59% 91%,61% 91%,48% 93%,64% 92%,72% 95%,85% 100%,0 100%'
  ]
  const cut=masks.map(points=>{
    const el=api.el('img',{src:p.images[1%p.images.length],alt:''},leaves)
    el.style.clipPath='polygon('+points+')'
    return el
  })
  const word=api.el('span',{class:'word','aria-hidden':true},button)
  const features=[[172,91,2.38],[286,100,1.76],[205,202,1.95]]
  const names=features.map((_,i)=>String(p.labels[i]??meta.defaults.labels[i]))
  const home=[0,0,0],clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let w=1,h=1,z=1,left=0,top=0,weights=home,target=-1
  function pose(a){
    weights=a
    const reveal=a[0]+a[1]+a[2]
    const base=Math.max(w/530,h/353)
    const narrow=Math.min(1,w/h)
    z=base
    left=Math.min(0,Math.max((w-530*z)*.43,w*.255-172*z))
    top=(h-353*z)*.32
    let x=0,y=0
    features.forEach(([fx,fy,zoom],i)=>{
      const scale=base*(1+(zoom-1)*Math.max(.4,narrow))
      z+=a[i]*(scale-base)
      x+=a[i]*(w*.47-scale*fx)
      y+=a[i]*(h*.43-scale*fy)
      outlines[i].style.strokeDashoffset=1-smooth((a[i]-.4)/.6)
      outlines[i].style.opacity=smooth((a[i]-.4)/.42)
    })
    left=Math.max(w-530*z,Math.min(0,x+left*(1-reveal)))
    top=Math.max(h-353*z,Math.min(0,y+top*(1-reveal)))
    Object.assign(lens.style,{width:530*z+'px',height:353*z+'px',left:left+'px',top:top+'px'})
    const motion=1-(1-reveal)**2
    cut[0].style.transform='translate(-'+motion*16+'%,-'+motion*11+'%) rotate('+-8*motion+'deg)'
    cut[1].style.transform='translate('+reveal*12+'%,'+reveal*18+'%) rotate('+reveal*-16+'deg)'
    cut[2].style.transform='translateY('+reveal*17+'%) rotate('+reveal*12+'deg)'
    const peak=Math.max(...a),i=a.indexOf(peak)
    word.textContent=names[i]
    word.style.opacity=smooth((peak-.68)/.32)
    word.style.left=(i===2?60:54)+'%'
    word.style.maxWidth=(i===2?36:43)+'%'
    word.style.top=71+5*(1-peak)+'%'
    button.style.cursor=reveal>.7?'zoom-out':'zoom-in'
    button.setAttribute('aria-label',reveal>.7?'Pull back from '+names[i]:'Explore the toucan’s '+names.join(', '))
  }
  api.resize((W,H)=>{w=W;h=H;pose(weights)})
  function focus(index){
    const from=weights
    target=index
    api.tween(Math.min(1050,p.duration*.32),t=>pose(from.map((v,i)=>v+(+(i===index)-v)*smooth(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(button,'click',e=>{
    if(target>=0)return focus(-1)
    if(!e.detail)return focus(0)
    const box=button.getBoundingClientRect()
    const x=((e.clientX-box.left)*w/box.width-left)/z,y=((e.clientY-box.top)*h/box.height-top)/z
    const distances=features.map(([u,v])=>Math.hypot(x-u,y-v))
    focus(distances.indexOf(Math.min(...distances)))
  })
  api.on(button,'keydown',e=>{
    const next={ArrowRight:(target+2)%4-1,ArrowLeft:(target+4)%4-1,Home:-1,End:2,Escape:-1}[e.key]
    if(next==null)return
    e.preventDefault();focus(next)
  })
  function seek(t){
    const a=smooth(t*1.3)
    target=a>.5?1:-1
    pose([0,a,0])
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
