export const meta = {
  id:'wound-caption',title:'Wound caption',kind:'transition',
  tags:['spiral','type on a path','record sleeves','aperture'],
  use:'Carry a title around the changing image on a record sleeve or exhibition index.',
  interaction:'The next scene unspools from a tight coil, carrying type on the moving outer edge.',
  ratio:1.26,defaults:{paper:'#f8eaea',ink:'#341235',accent:'#e60042',font:'Space Mono, Consolas, monospace',text:'AFTER IMAGE',duration:1910}
}

export function mount(root,p,api) {
  const {from,to}=api
  const coil=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  Object.assign(coil.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3'})
  to.style.zIndex='2'
  const ribbon=api.svg('path',{fill:'var(--paper)'},coil)
  const leader=api.svg('path',{fill:'var(--accent)'},coil)
  const copy=String(p.text||'AFTER IMAGE').trim().toUpperCase()||'AFTER IMAGE'
  const alphabet=Array.from(copy+'  ').slice(0,34)
  const repeat=Math.max(1,Math.round(24/alphabet.length))
  const letters=Array.from({length:repeat*alphabet.length},(_,i)=>
    api.svg('text',{x:0,y:0,fill:'var(--ink)','font-weight':700,'text-anchor':'middle'},coil,alphabet[i%alphabet.length]))
  const tau=Math.PI*2
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let time=0,w=1,h=1
  function seek(t) {
    time=t
    from.inert=t>.5
    to.inert=t<=.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    coil.style.display=t>0&&t<1?'block':'none'
    const s=Math.min(w,h), A=smooth(t/.56),B=smooth((t-.43)/.57)
    const wind=A*(1-B)
    const x=w*.5-s*.044*wind,y=h*.5+s*.034*wind
    const radius=.176*s*wind+Math.hypot(w,h)*.51*B
    const pitch=.256*s*wind
    const angle=tau*(.15+.81*smooth(t)+.24*t)
    const belt=.113*s*wind
    const xy=(u,rim)=>{
      const r=radius+pitch*u+rim,a=angle+u*tau
      return [x+r*Math.cos(a),y+r*Math.sin(a)]
    }
    const inner=[],outer=[]
    for(let i=0;i<=100;i++) {
      inner.push(xy(i/100,0))
      outer.push(xy(i/100,belt))
    }
    const path=pts=>'M'+pts.map(q=>q.join(' ')).join('L')+'Z'
    ribbon.setAttribute('d',path(inner.concat(outer.reverse())))
    const cap=[xy(.941,0),xy(.941,belt)]
    for(let j=1;j<=7;j++)cap.push(xy(.941+j*.059/7,belt))
    for(let j=7;j>=1;j--)cap.push(xy(.941+j*.059/7,0))
    leader.setAttribute('d',path(cap))
    to.style.clipPath=t===1?'none':'polygon('+inner.map(([a,b])=>a+'px '+b+'px').join(',')+')'
    from.style.transform=t===0?'none':'scale('+(1+.15*smooth(t))+')'
    // Solve the quadratic approximation of arc length for evenly spaced characters.
    const start=radius+belt*.5
    const measure=.91*(start+pitch*.455)
    const em=Math.min(belt*.89,measure*tau/letters.length*1.35)
    letters.forEach((g,i)=>{
      const l=measure*(i+.5)/letters.length
      const u=2*l/Math.max(.00001,start+Math.sqrt(start*start+2*pitch*l))
      const [cx,cy]=xy(u,belt*.25)
      const tangent=angle+u*tau+Math.atan2(tau*(start+pitch*u),pitch)
      g.setAttribute('font-size',em)
      g.setAttribute('transform','translate('+cx+' '+cy+') rotate('+tangent*180/Math.PI+')')
    })
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
