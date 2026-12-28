export const meta = {
  id:'ferrite-type', title:'Ferrite type', kind:'text',
  tags:['magnet','filings','field'],
  use:'Set a dense display word in combed iron filings.',
  interaction:'Move a pointer over the letters to pull the filings, or tap or press Enter to sweep the magnet.',
  ratio:1.75, defaults:{text:'FLUX',paper:'#dce650',ink:'#171a12',accent:'#707625',font:'Anton, Impact, sans-serif',duration:2200}
}

export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}')
  const sheet = api.el('canvas',{tabindex:0,role:'button','aria-label':p.text + '. Sweep the magnet.'},root)
  const c = sheet.getContext('2d')
  const mask = document.createElement('canvas'), stamp = mask.getContext('2d',{willReadFrequently:true})
  const word = String(p.text).replace(/\s+/gu,' ').trim()
  const type = '400 200px ' + p.font
  let w=0,h=0,space=0,pitch=0,filings=[],progress=0,hand=null
  function prepare(){
    if(!w || !h) return
    stamp.font = type
    const m = stamp.measureText(word)
    const top=m.actualBoundingBoxAscent||150, bottom=m.actualBoundingBoxDescent||0
    const scale=Math.min(w*.79/Math.max(1,m.width),h*.65/(top+bottom))
    space = Math.min(w, h*1.6)
    pitch = Math.max(1.6,Math.min(space/178,(top+bottom)*scale/28))
    const cols = Math.max(1,Math.ceil(w/pitch)), rows = Math.max(1,Math.ceil(h/pitch))
    mask.width=cols; mask.height=rows
    stamp.translate(cols/2,rows/2)
    stamp.scale(scale/pitch,scale/pitch)
    stamp.font=type
    stamp.textAlign='center'
    stamp.fillText(word,0,(top-bottom)/2)
    const a=stamp.getImageData(0,0,cols,rows).data
    filings=[]
    // Sample the type once. A second, thinner fringe gives the cut edges bristles.
    let seed=487
    function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    for(let j=1;j<rows-1;j++){
      for(let i=1;i<cols-1;i++){
        const k=4*(i+j*cols)+3
        if(a[k]<22) continue
        const x=w/2+(i+.5-cols/2)*pitch,y=h/2+(j+.5-rows/2)*pitch
        const angle=Math.sin(x/space*13+y/space*4)*.48+Math.cos(y/space*12)*.35-1.08
        const edge=a[k]<160 || Math.min(a[k-4],a[k+4],a[k-cols*4],a[k+cols*4])<50
        const color=edge ? 0 : noise()<.16 ? 1 : 2
        filings.push([x+(noise()-.5)*pitch*.56,y+(noise()-.5)*pitch*.56,angle+(noise()-.5)*.51,
          (edge ? 2.8 : 1.05)*(.73+.66*noise())*pitch,noise(),color])
      }
    }
    paint()
  }
  function paint(){
    if(!w || !h) return
    c.fillStyle=p.paper; c.fillRect(0,0,w,h)
    const travel=.5-.5*Math.cos(Math.PI*progress)
    const mx=(hand?.[0]??(.14+.72*travel))*w
    const my=(hand?.[1]??(.53+.125*Math.cos(progress*Math.PI*4)))*h
    const radius=space*.162
    const piles=[new Path2D(),new Path2D(),new Path2D()]
    for(const [x,y,angle,len,weight,shade] of filings){
      const dx=mx-x,dy=my-y,r=Math.hypot(dx,dy)/radius
      const pull=Math.exp(-r*r*1.45)
      const shift=pull*(.15+.62*weight)
      const px=x+dx*shift, py=y+dy*shift
      // Filings have no preferred end. Rotate each to its closest pole.
      const turn=Math.atan2(dy,dx)-angle
      const bearing=angle+Math.atan2(Math.sin(turn*2),Math.cos(turn*2))*.5*Math.min(1,pull*3.1)
      const l=len*(1+.7*pull)
      const u=Math.cos(bearing)*l,v=Math.sin(bearing)*l
      piles[shade].moveTo(px-u,py-v); piles[shade].lineTo(px+u,py+v)
    }
    c.lineCap='round'
    for(const i of [0,2,1]){
      c.strokeStyle=i===1 ? p.accent : p.ink
      c.lineWidth=Math.max(.56,pitch*[.47,.31,.89][i])
      c.stroke(piles[i])
    }
  }
  function seek(t){ progress=t; hand=null; paint() }
  function play(){ api.tween(p.duration,seek) }
  api.resize((width,height)=>{
    if(width<=0 || height<=0) return
    const r=Math.min(devicePixelRatio||1,2,1550/Math.max(width,height))
    sheet.width=w=Math.max(1,Math.round(width*r))
    sheet.height=h=Math.max(1,Math.round(height*r))
    prepare()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted) prepare()}).catch(()=>{})
  api.on(sheet,'pointermove',e=>{
    if(api.reduced || (e.pointerType==='touch'&&!e.buttons)) return
    const b=sheet.getBoundingClientRect()
    api.stop(); hand=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]; paint()
  })
  api.on(sheet,'pointerleave',()=>{
    if(!hand) return
    const [x,y]=hand
    api.tween(540,t=>{const a=(1-t)**3; hand=[.86+(x-.86)*a,.655+(y-.655)*a]; paint()
      if(t===1){progress=1;hand=null}
    })
  })
  api.on(sheet,'click',play)
  api.on(sheet,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}})
  return {seek,play}
}
