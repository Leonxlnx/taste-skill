export const meta={
  id:'a-readers-things',title:'A reader’s things',kind:'component',
  tags:['detail','painting','typography','reading'],
  use:'Put the objects in Berthe Morisot’s Reading back into their places in the painting.',
  interaction:'Choose any illustrated word. Choose it again or press Escape to return to the sentence.',
  ratio:1.5,defaults:{
    paper:'#f0cdd4',ink:'#311a29',accent:'#982947',font:'"Instrument Serif",Georgia,serif',
    images:['@art/3'],words:['A hat,','a book','and a fan.'],credit:'Berthe Morisot, Reading, 1873',duration:1650
  }
}
const details=[[202,74,96,64],[206,307,111,101],[384,340,108,88]]
export function mount(root,p,api) {
  api.css(`
    .sentence{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    text{font-family:var(--font);fill:var(--ink);letter-spacing:-.023em}
    .entry{position:absolute;cursor:pointer;background:none;padding:0;border:none}
    .entry:hover{box-shadow:0 2px var(--accent)}
    .credit{position:absolute;width:90%;left:5%;bottom:4.7%;font:500 min(1.58cqw,2.52cqh) Manrope,Arial,sans-serif;letter-spacing:-.018em;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @container(max-aspect-ratio: 1/1){.credit{font-size:min(3.2cqw,2.5cqh)}}
  `)
  const art=api.svg('svg',{class:'sentence','aria-hidden':'true'},root)
  const uri=p.images[0]||null
  const painting=api.svg('image',{href:uri,preserveAspectRatio:'none'},art)
  const group=api.svg('g',{},art)
  const mark=api.svg('g',{fill:'none',stroke:'var(--accent)','stroke-linecap':'round'},art)
  const ring=api.svg('path',{'vector-effect':'non-scaling-stroke',d:'M78 8C114 21 107 84 73 96C36 112 -6 99 0 52C6 3 65 -9 93 9Q105 18 105 27'},mark)
  const fields=details.map(([x,y,a,b],i)=>{
    const label=p.words[i]||meta.defaults.words[i]
    const button=api.el('button',{class:'entry',type:'button','aria-label':label},root)
    const cut=api.svg('svg',{viewBox:`${x} ${y} ${a} ${b}`,preserveAspectRatio:'none',overflow:'hidden'},group)
    api.svg('image',{href:uri,width:600,height:600,preserveAspectRatio:'none'},cut)
    const text=api.svg('text',{lengthAdjust:'spacingAndGlyphs'},art,label)
    api.on(button,'click',()=>choose(i))
    return {text,button,cut,label}
  })
  api.el('div',{class:'credit'},root,p.credit)
  let W=1,H=1,selected=0,target=-1,phase=0,highlight=0
  const lerp=(a,b,t)=>a+(b-a)*t
  const trim=t=>Math.max(0,Math.min(1,t))
  const ease=t=>{const s=trim(t);return s*s*(3-2*s)}
  function box(node,[x,y,w,h]){
    node.setAttribute('x',x);node.setAttribute('y',y)
    node.setAttribute('width',w);node.setAttribute('height',h)
  }
  function draw(q,light){
    phase=q;highlight=light
    const tall=W<=H,ratio=1600/1023
    const a=Math.min(W*(tall?.914:.61),H*(tall?.565:.78)*ratio),b=a/ratio
    const left=tall?(W-a)/2:.044*W,top=(H*(tall?.64:.905)-b)/2
    box(painting,[left,top,a,b])
    painting.setAttribute('opacity',ease((q-.47)/.48))
    group.setAttribute('opacity',1-ease((q-.89)/.11))
    const [cx,cy,cw,ch]=details[selected]
    mark.setAttribute('transform',`translate(${left+a*cx/600} ${top+b*cy/600}) scale(${cw*a/60000} ${ch*b/60000})`)
    ring.setAttribute('stroke-width',Math.max(1.7,.0034*W))
    ring.setAttribute('stroke-dasharray','360 360')
    ring.setAttribute('stroke-dashoffset',360*(1-light))
    mark.setAttribute('opacity',light)
    const blockW=Math.min(W,H*(tall?1.15:1.72))
    const x0=(W-blockW)/2
    fields.forEach(({text,button,cut,label},i)=>{
      const [x,y,w,h]=details[i]
      const xText=[.482,.107,.415][i],wText=[.325,.435,.521][i],xCrop=[.17,.576,.068][i],wCrop=[.272,.275,.296][i]
      const line=H*(.184+.276*i)
      const imageH=Math.min(H*.205,wCrop*blockW*.66)
      const source=[x0+xCrop*blockW,line-imageH/2,wCrop*blockW,imageH]
      const dest=[left+x*a/600,top+y*b/600,w*a/600,h*b/600]
      const f=ease((q-.03*i)/.92)
      const image=source.map((v,j)=>lerp(v,dest[j],f))
      image[1]-=Math.sin(Math.PI*f)*.064*H*(i===0?-.3:1)
      box(cut,image)
      const xEnd=tall?[.063,.345,.626][i]*W:.691*W
      const endW=tall?[.188,.204,.31][i]*W:[.159,.207,.269][i]*W
      const yEnd=H*(tall?.752:.287+i*.161)
      const size=lerp(Math.min(H*.255,blockW*.192),Math.min(H*.119,W*(tall?.113:.078)),f)
      const tx=lerp(x0+xText*blockW,xEnd,f),ty=lerp(line,yEnd,f),tw=lerp(wText*blockW,endW,f)
      text.setAttribute('x',tx);text.setAttribute('y',ty+.318*size)
      text.setAttribute('textLength',tw)
      text.setAttribute('font-size',size/Math.max(1,label.length/13))
      text.style.fill=i===selected&&light>.12?'var(--accent)':'var(--ink)'
      const startX=Math.min(source[0],x0+xText*blockW)
      const startW=Math.max(source[0]+source[2],x0+(xText+wText)*blockW)-startX
      const buttonH=Math.max(size,14)
      Object.assign(button.style,{left:lerp(startX,xEnd,f)+'px',top:ty-buttonH/2+'px',width:lerp(startW,endW,f)+'px',height:buttonH+'px'})
      button.setAttribute('aria-pressed',String(i===target))
    })
  }
  function choose(i){
    const from=phase,previous=highlight
    if(i===target)i=-1
    target=i
    if(i!==-1)selected=i
    if(i===-1)api.tween(.56*p.duration,t=>draw(from*(1-ease(t)),previous*(1-ease(t*3))))
    else{
      api.tween((from>.98?.27:.78)*p.duration,t=>draw(from+(1-from)*ease(t*1.25),ease((t-(from>.98?0:.65))/(from>.98?1:.35))))
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
  }
  api.on(root,'keydown',e=>{
    if(e.key==='Escape'){choose(-1);return}
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    const current=fields.findIndex(({button})=>button===e.target)
    if(current<0)return
    e.preventDefault()
    const n=(current+(['ArrowRight','ArrowDown'].includes(e.key)?1:2))%3
    fields[n].button.focus({preventScroll:true})
    if(n!==target)choose(n)
  })
  api.resize((w,h)=>{W=w;H=h;draw(phase,highlight)})
  function seek(t){selected=1;target=t>.35?1:-1;draw(ease(t/.79),ease((t-.7)/.3))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
