export const meta={
  id:'macaw-paintbox',title:'Macaw paintbox',kind:'component',ratio:1.55,
  tags:['ornithology','colour','fan','collage'],
  use:'Match five hues on a macaw’s wing to a feather enlarged behind its portrait.',
  interaction:'Pick a quill or use the arrow keys to travel from the blue tips to the red coverts.',
  defaults:{paper:'#fff4c6',ink:'#431d29',accent:'#d83b36',font:'Fraunces, Georgia, serif',
    alt:'A red macaw in profile',images:['@wild/6','@wild/4'],names:['Petrol','Lagoon','Citron','Saffron','Carmine'],duration:4100}
}

export function mount(root,p,api){
  api.css(`
    .face,.field,.wing,.plume,.name{position:absolute;user-select:none;pointer-events:none}
    .face{clip-path:polygon(13% 100%,10.8% 87%,10.4% 77%,11.2% 72%,13.6% 67%,16% 64%,19.6% 62.6%,17.5% 60%,14.8% 54%,13.9% 49.5%,14.8% 41.4%,12.1% 40%,13.9% 40.1%,11.2% 39%,12.7% 39%,10.5% 37.7%,12% 38%,11% 35.6%,12.5% 36.2%,11.4% 34.2%,12.6% 34.9%,12.4% 32.6%,14.1% 30%,17.3% 27.1%,22% 24.7%,27% 21.9%,32% 20.3%,36% 19.4%,45% 18.7%,52% 19.3%,57% 20.6%,63% 22.8%,69% 25.6%,74% 29%,77% 32.1%,80% 34.2%,82% 36.8%,81.4% 39%,84.9% 47.6%,84.2% 48.8%,85.8% 54.6%,85% 58.2%,88% 62.7%,86.8% 63%,90.4% 65.5%,93% 68.6%,97.2% 72.5%,100% 76.4%,100% 100%);object-fit:cover}
    .field{overflow:hidden;border-radius:50%;background:var(--accent)}
    .wing,.plume{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
    .plume{top:50%;left:50%;width:auto;aspect-ratio:1067/1600}.quill{position:absolute;display:block;cursor:pointer;background:var(--accent);border:0;padding:0;outline:none;transform-origin:50% 100%;clip-path:polygon(60% 0,74% 2%,89% 7%,97% 13%,99% 24%,85% 27%,99% 25%,100% 36%,98% 46%,85% 49%,98% 47%,96% 54%,91% 60%,78% 63%,90% 61%,82% 74%,73% 80%,49% 89%,43% 99%,39% 100%,39% 88%,18% 83%,32% 84%,13% 81%,4% 68%,1% 52%,17% 54%,1% 51%,1% 49%,23% 52%,1% 48%,5% 34%,12% 24%,24% 15%,40% 5%)}
    .quill::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(100deg,#0002 15%,#fff0 50%,#0007 51%,#0000 79%);mix-blend-mode:multiply}
    .quill::after{content:'';position:absolute;inset:7% 48% -4% 41%;border-radius:68% 0 0 0;border-left:max(1px,.18cqmin) solid var(--paper);opacity:.62;transform:skewX(-1deg)}
    .quill:focus-visible .plume{opacity:.55}
    .quill:focus-visible::after{opacity:1;border-left-width:5px}
    .quill:hover .plume{filter:brightness(1.13)}
    .name{left:4.7%;top:7.5%;font-size:min(4.7cqw,7.2cqh);letter-spacing:-.05em;line-height:1;max-width:29%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .name::before{content:'';display:block;width:.81em;height:.1em;background:var(--accent);margin-bottom:.31em;clip-path:polygon(1% 40%,99% 0,92% 61%,3% 97%)}
    @container(aspect-ratio < 1){.name{max-width:44%;font-size:7.5cqw;top:5%}}
  `)
  const src=i=>p.images[i%p.images.length]
  const field=api.el('div',{class:'field'},root)
  const wing=api.el('img',{class:'wing',src:src(1),alt:''},field)
  const face=api.el('img',{class:'face',src:src(0),alt:String(p.alt??'').trim()},root)
  const name=api.el('span',{class:'name','aria-hidden':true},root)
  const hues=[[.47,.85],[.71,.685],[.37,.567],[.338,.43],[.718,.24]]
  const names=hues.map((_,i)=>String(p.names[i]??meta.defaults.names[i]))
  const quills=hues.map(([x,y],i)=>{
    const b=api.el('button',{class:'quill',type:'button','aria-label':'Enlarge '+names[i]},root)
    const photo=api.el('img',{class:'plume',src:src(1),alt:''},b)
    photo.style.objectPosition=x*100+'% '+y*100+'%'
    photo.style.transformOrigin=photo.style.objectPosition
    photo.style.transform='translate('+(-x*100)+'%,'+(-y*100)+'%) scale(3.9) rotate(26deg)'
    api.on(b,'click',()=>select(i))
    api.on(b,'keydown',e=>{
      const k=e.key
      const next=['ArrowUp','ArrowRight'].includes(k)?(i+1)%5:['ArrowLeft','ArrowDown'].includes(k)?(i+4)%5:k==='Home'?0:k==='End'?4:-1
      if(next<0)return
      e.preventDefault()
      quills[next].focus({preventScroll:true})
      select(next)
    })
    return b
  })
  let w=1,h=1,s=1
  function pose(value){
    s=value
    const a=Math.floor(s),b=Math.min(4,a+1),f=s-a,closest=Math.round(s)
    const px=hues[a][0]*(1-f)+hues[b][0]*f,py=hues[a][1]*(1-f)+hues[b][1]*f
    wing.style.objectPosition=wing.style.transformOrigin=100*px+'% '+100*py+'%'
    wing.style.transform='scale(3.35) rotate('+((s-2)*7)+'deg)'
    name.textContent=names[closest]
    name.style.transform='translateY('+(-Math.sin(f*Math.PI)*.17)+'em)'
    const tall=w<h
    const baseX=(tall?.58:.516)*w,baseY=h*1.065
    quills.forEach((q,i)=>{
      const lift=Math.max(0,1-Math.abs(i-s))
      const x=w*(tall?[.098,.131,.207,.34,.49]:[.072,.083,.15,.265,.402])[i]
      const y=h*(tall?[.905,.774,.65,.541,.477]:[.84,.62,.412,.246,.146])[i]
      const len=Math.hypot(baseX-x,baseY-y)*(1+.076*lift)
      const width=Math.min(w*.156,h*(tall?.134:.218))*(1+.074*lift)
      Object.assign(q.style,{width:width+'px',height:len+'px',left:baseX-width/2+'px',top:baseY-len+'px',
        transform:'rotate('+Math.atan2(x-baseX,baseY-y)+'rad)',zIndex:String(i+1+Math.round(lift*12))})
      q.setAttribute('aria-pressed',String(i===closest))
    })
    face.style.transform='translateX('+(2-s)*.4+'%)'
  }
  api.resize((width,height)=>{
    w=width;h=height
    const tall=w<h
    const fw=Math.max(w*(tall?.98:.635),h*.82)
    const dia=Math.max(w*.65,h*(tall?.76:1.15))
    Object.assign(face.style,{left:(w*(tall?.708:.828)-fw*.49)+'px',top:(h*(tall?.116:.086)-fw*.279)+'px',height:1.5*fw+'px',width:fw+'px'})
    Object.assign(field.style,{left:(w*(tall?.822:.91)-dia/2)+'px',top:h*.024+'px',width:dia+'px',height:dia+'px'})
    pose(s)
  })
  function select(index){
    const from=s
    api.tween(Math.min(850,p.duration*.24),t=>pose(from+(index-from)*(1-(1-t)**4)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t){pose(1+3*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
