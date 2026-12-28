export const meta={
  id:'harbour-negative',title:'Harbour negative',kind:'component',ratio:1.32,
  tags:['double exposure','portrait','film poster','dodging'],
  use:'Print a moving second negative into the middle tones of a portrait. Reserve patches of the first exposure by hand.',
  interaction:'Brush to hold back the second exposure. Start in a cleared patch to print it back. Arrows position the brush. Space applies it. Escape clears the marks.',
  defaults:{paper:'#fff4df',ink:'#101c46',accent:'#ed4330',images:['@fashion/1','@coast/7'],duration:5100}
}

export function mount(root,p,api){
  api.css(`
    .print{width:100%;height:100%;display:block;cursor:crosshair;touch-action:pan-y}
    .print:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'print',role:'group',tabindex:'0','aria-label':'Double exposure. Arrows move brush. Space dodges or restores a patch. Escape resets.'},root)
  const c=canvas.getContext('2d')
  const face=api.el('img',{alt:''}),sea=api.el('img',{alt:''})
  const plate=api.el('canvas'),matte=api.el('canvas'),film=api.el('canvas'),mask=api.el('canvas'),light=api.el('canvas')
  const print=plate.getContext('2d',{willReadFrequently:true}),key=matte.getContext('2d')
  const wash=film.getContext('2d'),dodge=mask.getContext('2d',{willReadFrequently:true}),pass=light.getContext('2d')
  const clamp=n=>Math.min(1,Math.max(0,n))
  const glyph=api.el('canvas')
  glyph.width=256;glyph.height=1
  const chart=glyph.getContext('2d',{willReadFrequently:true})
  const g=chart.createLinearGradient(0,0,255,0)
  g.addColorStop(0,p.ink);g.addColorStop(.21,p.ink);g.addColorStop(.5,p.accent);g.addColorStop(.815,p.paper)
  chart.fillStyle=g;chart.fillRect(0,0,256,1)
  const palette=chart.getImageData(0,0,256,1).data
  let W=1,H=1,advance=.27,pen=[.5,.51],cursor=false,stroke,marks=[]
  function prepare(){
    if(!face.naturalWidth||!sea.naturalWidth)return
    const a=face.naturalWidth,b=face.naturalHeight
    const s=Math.max(W/a,H/b)*1.12
    print.drawImage(face,(W-a*s)*.535,(H-b*s)*.312,a*s,b*s)
    try{
      const data=print.getImageData(0,0,W,H),v=data.data
      const result=key.createImageData(W,H),q=result.data
      for(let i=0;i<v.length;i+=4){
        const l=Math.round(.21*v[i]+.72*v[i+1]+.07*v[i+2])
        for(let j=0;j<3;j++)v[i+j]=palette[l*4+j]
        q[i+3]=255*clamp((l-27)/58)*clamp((207-l)/44)
      }
      print.putImageData(data,0,0)
      key.putImageData(result,0,0)
    }catch{key.fillStyle='#888';key.fillRect(0,0,W,H)}
    const z=Math.max(W/sea.naturalWidth,H/sea.naturalHeight)*1.47
    film.width=Math.min(2650,Math.ceil(sea.naturalWidth*z))
    film.height=Math.min(2650,Math.ceil(sea.naturalHeight*z))
    wash.drawImage(sea,0,0,film.width,film.height)
    wash.globalCompositeOperation='color'
    wash.fillStyle=p.ink;wash.fillRect(0,0,film.width,film.height)
    wash.globalCompositeOperation='source-over'
    draw()
  }
  function draw(){
    if(!face.naturalWidth||!sea.naturalWidth)return
    c.drawImage(plate,0,0)
    pass.globalCompositeOperation='source-over'
    pass.drawImage(film,(W-film.width)*advance,(H-film.height)*.32)
    pass.globalCompositeOperation='destination-in';pass.drawImage(matte,0,0)
    pass.globalCompositeOperation='destination-out';pass.drawImage(mask,0,0)
    c.globalAlpha=.88
    c.drawImage(light,0,0);c.globalAlpha=1
    if(cursor){
      c.strokeStyle=p.paper;c.lineWidth=2
      c.beginPath();c.arc(W*pen[0],H*pen[1],radius(),0,Math.PI*2);c.stroke()
      c.strokeStyle=p.ink;c.lineWidth=1;c.stroke()
    }
  }
  const radius=()=>.102*Math.min(W,H)
  function dab([u,v,restore]){
    const x=u*W,y=v*H,r=radius()
    const brush=dodge.createRadialGradient(x,y,.23*r,x,y,r)
    brush.addColorStop(0,'black');brush.addColorStop(.61,'rgba(0,0,0,.7)');brush.addColorStop(1,'transparent')
    dodge.globalCompositeOperation=restore?'destination-out':'source-over'
    dodge.fillStyle=brush;dodge.fillRect(x-r,y-r,2*r,2*r)
  }
  function selected(){
    return dodge.getImageData(Math.min(W-1,Math.floor(W*pen[0])),Math.min(H-1,Math.floor(H*pen[1])),1,1).data[3]>128
  }
  function mark(restore){
    const sample=[...pen,restore]
    if(marks.length>=1700)marks=marks.filter((_,i)=>!(i%2))
    marks.push(sample);dab(sample)
  }
  function position(e,r){return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]}
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0||stroke)return
    api.stop();cursor=false
    const r=canvas.getBoundingClientRect()
    pen=position(e,r);stroke={id:e.pointerId,r,restore:selected()}
    canvas.setPointerCapture(e.pointerId)
    mark(stroke.restore);draw()
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==stroke?.id)return
    const next=position(e,stroke.r),prev=pen
    const steps=Math.ceil(Math.hypot((next[0]-prev[0])*W,(next[1]-prev[1])*H)/(.3*radius()))
    for(let i=1;i<=steps;i++){
      pen=prev.map((n,k)=>n+(next[k]-n)*i/steps)
      mark(stroke.restore)
    }
    draw()
  })
  api.on(canvas,'lostpointercapture',e=>{if(e.pointerId===stroke?.id)stroke=null})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' ','Escape'].includes(e.key))return
    api.stop();e.preventDefault();cursor=true
    if(e.key==='Escape'){cursor=false;marks=[];dodge.clearRect(0,0,W,H)}
    else if(e.key===' ')mark(selected())
    else pen=[clamp(pen[0]+.061*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))),clamp(pen[1]+.061*((e.key==='ArrowDown')-(e.key==='ArrowUp')))]
    draw()
  })
  api.on(canvas,'blur',()=>{cursor=false;draw()})
  function seek(t){advance=.08+.84*(.5-.5*Math.cos(t*Math.PI));cursor=false;draw()}
  api.resize((w,h)=>{
    const d=Math.min(1.45,1420/Math.max(1,w,h))
    W=Math.max(1,Math.round(w*d));H=Math.max(1,Math.round(h*d))
    for(const node of [plate,matte,light,canvas,mask]){node.width=W;node.height=H}
    marks.forEach(dab)
    prepare()
  })
  api.on(face,'load',prepare);api.on(sea,'load',prepare)
  if(p.images?.length){face.src=p.images[0];sea.src=p.images[1%p.images.length]}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
