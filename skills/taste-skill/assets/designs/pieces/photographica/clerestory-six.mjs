export const meta={
  id:'clerestory-six',title:'Clerestory six',kind:'component',
  tags:['architecture','archive','perspective','contact sheet'],
  use:'Compare an architectural series through the deep, splayed openings of a moving façade.',
  interaction:'Move the sightline across the façade. Choose an opening to enlarge it, or use an arrow key to walk the series.',
  ratio:1.72,
  defaults:{paper:'#e7e8e3',ink:'#282a2d',accent:'#afb3b6',font:'Archivo, sans-serif',
    images:['@city/1','@city/0','@city/8','@city/5','@city/2','@city/4'],duration:1250}
}

export function mount(root,p,api){
  api.css(`
    .facade,.opening{position:absolute;inset:0;width:100%;height:100%;display:block}
    .opening{cursor:pointer;appearance:none;background:transparent;border:0;padding:0}
    .opening:focus-visible{background:color-mix(in srgb,var(--accent),transparent 58%);outline:none}
  `)
  const canvas=api.el('canvas',{class:'facade','aria-hidden':'true'},root)
  const g=canvas.getContext('2d')
  let W=1,H=1,x=.14,y=.18,chosen=2,weights=[0,0,1,0,0,0]
  const count=Math.max(1,Math.min(6,p.images.length))
  const images=p.images.slice(0,6).map(src=>{
    const f=api.el('img',{alt:''})
    api.on(f,'load',draw);f.src=src;return f
  })
  const openings=weights.map((_,i)=>{
    const b=api.el('button',{class:'opening',type:'button','aria-label':'Enlarge architectural photograph '+(i%count+1),'aria-pressed':i===chosen},root)
    api.on(b,'click',()=>choose(i===chosen?(i+1)%6:i))
    api.on(b,'keydown',e=>{
      if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const next=(i+(['ArrowLeft','ArrowUp'].includes(e.key)?5:1))%6
      openings[next].focus({preventScroll:true});choose(next)
    })
    return b
  })
  const mix=(a,b,t)=>a+(b-a)*t
  function face(points,colour){
    g.beginPath();for(const [a,b] of points)g.lineTo(a,b)
    g.closePath()
    if(colour){g.fillStyle=colour;g.fill()}
  }
  function draw(){
    const vertical=W<H*.91
    const base=Math.min(W,H)
    const gap=base*.025
    g.fillStyle=p.paper;g.fillRect(0,0,W,H)
    const X=W*x,Y=H*y
    // Broken transoms preserve the shape of the whole elevation even as
    // one opening borrows daylight from all five neighbours.
    let start=-.013
    for(let i=0;i<3;i++){
      const high=weights[2*i],low=weights[2*i+1]
      const end=start+.209+.399*(high+low)
      function wall(u,v){
        const lean=Math.sin(Math.PI*u)*(.058-v*.106)
        const a=u+lean,b=v+.028*Math.sin(Math.PI*u*2.7)*Math.sin(Math.PI*v)
        return vertical?[W*b,H*a]:[W*a,H*b]
      }
      const cut=[.61,.44,.356][i]*(1-high-low)+high*.743+low*.257
      for(let j=0;j<2;j++){
        const id=i*2+j
        const rise=(i===1?-.056:.046)
        const corners=[wall(start,j?cut+rise:-.01),wall(end,j?cut-rise:-.01),wall(end,j?1.01:cut-rise),wall(start,j?1.01:cut+rise)]
        const front=corners.map(([a,b],k)=>[a+gap*((vertical?k===0||k===1:k===0||k===3)?.57:-.57),b+gap*((vertical?k===0||k===3:k===0||k===1)?.57:-.57)])
        const depth=.078-.039*weights[id]
        const back=front.map(([a,b])=>[mix(a,X,depth),mix(b,Y,depth)])
        const xs=back.map(pt=>pt[0]),ys=back.map(pt=>pt[1])
        const L=Math.min(...xs),T=Math.min(...ys),w=Math.max(...xs)-L,h=Math.max(...ys)-T
        g.save();face(front,p.ink);g.clip()
        for(let side=0;side<4;side++){
          const next=(side+1)%4
          const a=front[side],b=front[next],c=back[next],d=back[side]
          const shades=vertical?[p.accent,p.paper,p.ink,p.ink]:[p.ink,p.ink,p.paper,p.accent]
          const grad=g.createLinearGradient(a[0],a[1],d[0],d[1])
          grad.addColorStop(0,shades[side]);grad.addColorStop(1,p.ink)
          face([a,b,c,d],grad)
        }
        face(back,p.ink);g.clip()
        const img=images[id%count]
        if(img?.naturalWidth){
          const k=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.04
          const w0=img.naturalWidth*k,h0=img.naturalHeight*k
          g.drawImage(img,L+(w-w0)*(.49+(x-.5)*.11),T+(h-h0)*(.48+(y-.5)*.11),w0,h0)
        }
        const shade=g.createLinearGradient(L,T,L+base*.062,T+base*.085)
        shade.addColorStop(0,'rgba(8,10,14,.62)');shade.addColorStop(1,'rgba(8,10,14,0)')
        g.fillStyle=shade;g.fillRect(L,T,w,h)
        g.restore()
        openings[id].style.clipPath='polygon('+front.map(([a,b])=>a+'px '+b+'px').join(',')+')'
      }
      start=end
    }
  }
  function select(index){
    const changed=index%count!==chosen%count
    chosen=index;openings.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:index%count},bubbles:true,composed:true}))
  }
  function choose(index){
    const from=weights.slice()
    select(index)
    api.tween(p.duration*.78,t=>{
      const u=t*t*t*(10+t*(-15+6*t))
      weights=from.map((w,i)=>mix(w,i===index?1:0,u));draw()
    })
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,1740/Math.max(1,w,h))
    W=w;H=h;canvas.width=Math.max(1,w*d);canvas.height=Math.max(1,h*d)
    g.setTransform(d,0,0,d,0,0);draw()
  })
  api.on(root,'pointermove',e=>{
    if(e.pointerType!=='mouse'||api.reduced)return
    const r=canvas.getBoundingClientRect()
    x=.06+.88*(e.clientX-r.left)/Math.max(1,r.width)
    y=.06+.88*(e.clientY-r.top)/Math.max(1,r.height)
    draw()
  })
  function seek(t){
    const u=t*t*(3-2*t)
    weights=[0,0,1-u,0,u,0]
    x=.14+.67*u;y=.18+.39*u
    draw();if(t===0||t===1)select(t?4:2)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
