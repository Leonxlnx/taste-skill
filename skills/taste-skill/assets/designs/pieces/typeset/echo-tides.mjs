export const meta={
  id:'echo-tides',title:'Echo tides',kind:'text',
  tags:['wave','repetition','music','optical'],
  use:'Send a standing wave through five lines of a performance title before resolving to one.',
  interaction:'Scrub to shape the wave or replay to compress the echoes.',
  ratio:1.55,
  defaults:{text:'ECHO',font:'Barlow Condensed, Impact, sans-serif',paper:'#c4f014',ink:'#10140a',accent:'#1937ce',duration:2380}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const canvas=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=canvas.getContext('2d')
  const font='900 215px '+p.font
  const primary=root.ownerDocument.createElement('canvas')
  const echo=root.ownerDocument.createElement('canvas')
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*x*(x*(6*x-15)+10))
  let t=api.reduced?1:.335

  function makePlates(){
    c.font=font
    c.letterSpacing='-7px'
    const m=c.measureText(word)
    const tw=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
    const th=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    const width=Math.max(1,Math.round(Math.min(canvas.width*.88,canvas.height*tw/th*.88)))
    const height=Math.max(1,Math.round(Math.min(canvas.height*.592,width*th/tw*1.52)))
    for(const plate of [primary,echo]){
      plate.width=width
      plate.height=height
      const g=plate.getContext('2d')
      g.font=font
      g.letterSpacing='-7px'
      g.fillStyle=plate===primary?p.ink:p.accent
      g.scale(width/tw,height/th)
      g.fillText(word,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    }
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    const W=canvas.width,H=canvas.height
    const w=primary.width,h=primary.height
    const start=Math.round((W-w)*.5)
    c.clearRect(0,0,W,H)
    if(t>=.915){c.drawImage(primary,start,Math.round((H-h)/2));return}
    const grow=ease((t-.382)/.532)
    const stop=1-ease((t-.34)/.49)
    const row=Math.min(H*.18,h*.72)
    const phase=t*Math.PI*4.86
    const main=row+(h-row)*grow
    const outer=row*(1-ease((t-.351)/.375))
    const inner=row*(1-ease((t-.476)/.389))
    const edges=[-main/2-inner-outer,-main/2-inner,-main/2,main/2,main/2+inner,main/2+inner+outer]
    // Adjacent rows depend on the very same moving edge. The trough of
    // one line always opens room for the line below.
    const slice=Math.max(1,Math.ceil(w/420))
    const edge=new Float64Array(6)
    for(let x=0;x<w;x+=slice){
      const width=Math.min(slice,w-x)
      const a=(x+width/2)/w*Math.PI*2.35
      for(let j=0;j<6;j++){
        const amp=j===0||j===5?outer:j===1||j===4?inner:row*stop
        edge[j]=H/2+edges[j]+amp*(.344*Math.sin(a-phase+j*1.7)+.106*Math.sin(a*1.77+phase*.735))
      }
      for(let j=0;j<5;j++){
        if((j===0||j===4)&&outer<1)continue
        if((j===1||j===3)&&inner<1)continue
        const delta=edge[j+1]-edge[j]
        if(delta<1)continue
        const gutter=j===2?(1-grow)*.046:.046
        c.drawImage(j%2?echo:primary,x,0,width,h,start+x,edge[j]+delta*gutter,width,delta*(1-2*gutter))
      }
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    canvas.width=Math.max(1,Math.round(w*d))
    canvas.height=Math.max(1,Math.round(h*d))
    makePlates()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted)makePlates()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
