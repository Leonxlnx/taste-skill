export const meta = {
  id:'reeded-countermarch', title:'Reeded countermarch', kind:'transition',
  tags:['cast glass','fluting','refraction'],
  use:'Move between furniture studies or perfume still lifes through a pane of fluted glass.',
  interaction:'Glass ribs catch the light, then alternate banks lift and drop at different speeds to exchange the views.',
  ratio:1.52,
  defaults:{paper:'#0b1417', ink:'#fcfff7', accent:'#8ce7d7', ribs:17, duration:1470}
}

let serial=0
export function mount(root,p,api) {
  const {from,to,svg,el}=api
  const filterId='counterslide-'+(++serial)
  const count=Math.max(5,Math.min(32,Math.round(Number(p.ribs)||17)))
  api.css(`
    .pane,.silver,.reverse,.flute{position:absolute;inset:0}
    .pane,.flute{overflow:hidden}
    .silver{pointer-events:none}
    .flute{right:auto;background:linear-gradient(to right,
      var(--paper),transparent 13%,transparent 42%,var(--accent) 78%,
      var(--ink) 88%,transparent 95%,var(--paper))}
    .flute::after{content:'';position:absolute;inset:0;
      background:linear-gradient(to bottom,transparent 30%,var(--ink) 50%,transparent 70%);
      transform:translateY(var(--glance)) skewY(-32deg);transform-origin:50%}
  `)
  const pane=el('div',{class:'pane'},root)
  pane.appendChild(from)
  const reverse=el('div',{class:'reverse'},pane)
  reverse.appendChild(to)
  const silver=el('div',{class:'silver','aria-hidden':'true'},root)
  const defs=svg('defs',{},svg('svg',{width:0,height:0,'aria-hidden':'true'},root))
  const filter=svg('filter',{id:filterId,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const field=svg('feImage',{result:'ribs',preserveAspectRatio:'none',x:0,y:0},filter)
  const focus=svg('feDisplacementMap',{in:'SourceGraphic',in2:'ribs',xChannelSelector:'R',yChannelSelector:'G'},filter)
  const glass=Array.from({length:count},(_,i)=>{
    const up=i%2===0,mid=(i+.5)/count
    const node=el('div',{class:'flute'},silver)
    node.style.width=100/count+'%'
    node.style.left=100*i/count+'%'
    return {node,up,mid,delay:.34*(up?mid:1-mid)+.036*Math.sin(i*2.7)}
  })
  let w=1,h=1,last=0,scale=0
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))

  // Each reed has a concave shoulder and a convex middle. Give adjacent
  // columns different vertical focal points, preserving both outer edges.
  function cast(){
    const slab=el('canvas')
    const nx=slab.width=24*count,ny=slab.height=36
    const g=slab.getContext('2d')
    const film=g.createImageData(nx,ny)
    const pitch=w/count
    const height=Math.min(h*.147,pitch*1.65)
    scale=2*Math.max(height,pitch*.68)
    for(let i=0;i<nx;i++){
      const reed=Math.floor(i/24)
      const phase=(i%24+.5)/24, lens=Math.sin(Math.PI*phase)
      const dx=.638*pitch*Math.sin(2*Math.PI*phase)*Math.pow(lens,.45)
      for(let j=0;j<ny;j++){
        const dy=height*Math.sin(Math.PI*(j+.5)/ny)*lens*(reed%2?-1:1)
        const k=4*(i+j*nx)
        film.data[k]=127.5+255*dx/scale
        film.data[k+1]=127.5+255*dy/scale
        film.data[k+3]=255
      }
    }
    g.putImageData(film,0,0)
    for(const n of [filter,field]){
      n.setAttribute('width',w)
      n.setAttribute('height',h)
    }
    field.setAttribute('href',slab.toDataURL())
  }

  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    reverse.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    reverse.style.opacity=t===0?'0':'1'
    const active=t>0&&t<1
    silver.style.visibility=active?'visible':'hidden'
    reverse.style.background=active?'var(--paper)':'transparent'
    if(!active) {
      pane.style.filter=reverse.style.clipPath=from.style.transform=to.style.transform='none'
      return
    }
    const charge=ease(t/.31)*ease((1-t)/.38)
    const pitch=w/count
    let mask=''
    for(let i=0;i<count;i++){
      const {node,up,mid,delay}=glass[i]
      const open=ease((t-.094-delay)/.45)
      const x=pitch*i
      if(open>0) {
        const y=up?h*(1-open):h*open
        const y1=up?y:-1,y2=up?h+1:y
        mask+='M'+(x-.48)+' '+y1+'V'+y2+'H'+(x+pitch+.48)+'V'+y1+'Z'
      }
      const light=ease((t-.33*mid)/.6)
      const ripple=Math.sin(6.283*light)
      node.style.setProperty('--glance',(light*155-78)*(up?1:-1)+'%')
      node.style.opacity=String(charge*(.34+.09*ripple))
    }
    reverse.style.clipPath=mask?'path("'+mask+'")':'inset(50%)'
    pane.style.filter='url(#'+filterId+')'
    focus.setAttribute('scale',scale*charge)
    from.style.transform='scale('+(1+.123*charge)+') translateX('+(-3*charge)+'%)'
    to.style.transform='scale('+(1+.087*charge)+') translateX('+2*charge+'%)'
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    cast()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
