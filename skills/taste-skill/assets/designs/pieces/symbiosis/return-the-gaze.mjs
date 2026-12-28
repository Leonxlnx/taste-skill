export const meta={
  id:'return-the-gaze',title:'Return the gaze',kind:'component',ratio:1.35,
  tags:['portrait','comparison','wildlife','eyes'],
  use:'Line up three pairs of eyes and open each portrait to see whose gaze it is.',
  interaction:'Choose an eye opening, select it again to return to the trio or move with the arrow keys.',
  defaults:{paper:'#0b0b09',ink:'#f3ede2',accent:'#ffb059',font:'Newsreader, Georgia, serif',
    images:['@wild/3','@wild/1','@wild/9'],names:['Red panda','Lynx','Chimpanzee'],duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .eye{position:absolute;left:0;width:100%;display:block;padding:0;border:0;background:transparent;overflow:hidden;cursor:pointer;text-align:left;user-select:none;touch-action:manipulation}
    .eye:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .lid,.lid img,.etch,.name{position:absolute;pointer-events:none}
    .lid{inset:0;overflow:hidden}
    .lid::after{content:'';position:absolute;inset:0;background:linear-gradient(to right,var(--paper) 0%,transparent 29%,transparent 84%,var(--paper))}
    .lid img{object-fit:cover}
    .etch{inset:0;width:100%;height:100%;stroke:var(--accent);fill:none}
    .name{display:block;left:3.4%;top:50%;transform:translateY(-42%);max-width:22%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.26;font-size:min(2.42cqw,3.8cqh);letter-spacing:-.02em;color:var(--ink);text-shadow:0 1px 5px #000b}
    .eye:hover .name,.eye:focus-visible .name,.eye[aria-pressed=true] .name{font-style:italic;color:var(--accent)}
    @container(aspect-ratio < 1){.name{max-width:41%;font-size:4.7cqw;top:auto;bottom:1%;transform:none}.lid::after{background:linear-gradient(transparent 65%,var(--paper) 104%)}}
  `)
  // Photograph width, height and the two pupils in a common 450-unit reference.
  const source=[[450,800,189,319,251,315],[450,321,183,164,269,162],[450,300,181,198,257,123]]
  const eyes=source.map(([W,H,x,y,u,v],i)=>{
    const label=String(p.names[i]??meta.defaults.names[i])
    const b=api.el('button',{class:'eye',type:'button','aria-label':'Open portrait of '+label},root)
    const lid=api.el('div',{class:'lid'},b)
    const img=api.el('img',{src:p.images[i%p.images.length],alt:''},lid)
    const etch=api.svg('svg',{class:'etch','aria-hidden':true,preserveAspectRatio:'none',viewBox:'0 0 1000 300'},b)
    const line=api.svg('path',{'vector-effect':'non-scaling-stroke','stroke-width':1.2,pathLength:1,'stroke-dasharray':1},etch)
    api.el('span',{class:'name'},b,label)
    const angle=Math.atan2(y-v,u-x)
    api.on(b,'click',()=>choose(index===i?-1:i))
    api.on(b,'keydown',e=>{
      const next={ArrowDown:(i+1)%3,ArrowUp:(i+2)%3,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2,Escape:-1}[e.key]
      if(next==null)return
      e.preventDefault()
      if(next>=0)eyes[next].b.focus({preventScroll:true})
      choose(next)
    })
    return {b,lid,img,line,W,H,cx:(x+u)/2,cy:(y+v)/2,span:Math.hypot(u-x,v-y),angle}
  })
  let w=1,h=1,state=[0,0,0],index=-1
  function pose(weights){
    state=weights
    const sum=weights.reduce((a,b)=>a+b,0),portrait=w<h
    let top=h*.016
    eyes.forEach(({b,lid,img,line,W,H,cx,cy,span,angle},i)=>{
      const open=weights[i]
      const height=h*(.312-.142*sum+.426*open)
      Object.assign(b.style,{top:top+'px',height:height+'px'})
      b.setAttribute('aria-pressed',String(i===index))
      const half=height*.478
      const upper=[],lower=[]
      for(let j=0;j<=32;j++){
        const f=j/32
        const reach=half*Math.pow(Math.sin(Math.PI*f),.86-.48*open)
        const tilt=height*(f-.5)*.09*((i%2)*2-1)
        upper.push(f*100+'% '+(height*.5-reach+tilt).toFixed(2)+'px')
        lower.unshift(f*100+'% '+(height*.5+reach+tilt).toFixed(2)+'px')
      }
      lid.style.clipPath='polygon('+upper.concat(lower).join(',')+')'
      const scale=Math.max(w*(.317-.106*open)/span,1.22*w/W,height*1.35/H)
      const centreX=w*(portrait?.505:.55)
      Object.assign(img.style,{width:W*scale+'px',height:H*scale+'px',
        left:centreX-cx*scale+'px',top:height*(.49-.094*open)-cy*scale+'px',
        transformOrigin:cx*scale+'px '+cy*scale+'px',transform:'rotate('+angle*(1-.82*open)+'rad)'})
      const rise=i%2?-1:1
      line.setAttribute('d','M128 '+(246+rise*6)+'Q495 '+(345+open*10)+' 872 '+(246-rise*6))
      line.style.strokeDashoffset=1-.86*open
      line.style.opacity=open
      top+=height+h*.016
    })
  }
  function choose(i){
    const from=state
    index=i
    api.tween(Math.min(950,p.duration*.36),t=>pose(from.map((v,k)=>v+(+(k===index)-v)*(.5-.5*Math.cos(t*Math.PI)))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((W,H)=>{w=W;h=H;pose(state)})
  function seek(t){
    const s=.5-.5*Math.cos(t*Math.PI)
    index=t>.32?1:-1
    pose([0,s,0])
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
