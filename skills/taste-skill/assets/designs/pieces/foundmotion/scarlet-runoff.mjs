export const meta={
  id:'scarlet-runoff',title:'Scarlet runoff',kind:'component',ratio:1.55,
  tags:['pixel sorting','video art','plumage','color'],
  use:'Pull colour out of a plume or painted surface by rearranging its actual pixels in order of brightness.',
  interaction:'Drag the falling edge up or down. Move right to lengthen the sort. Arrows adjust the edge and length. Space toggles a clean print.',
  defaults:{paper:'#0f1822',images:['@wild/4'],duration:3200}
}

export function mount(root,p,api){
  api.css(`
    .plume{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}
    canvas.plume{touch-action:pan-y;cursor:crosshair}
    canvas:focus-visible{outline:2px solid white;outline-offset:-4px}
  `)
  const image=api.el('img',{class:'plume',alt:'',draggable:false},root)
  const sheet=api.el('canvas',{class:'plume',role:'slider',tabindex:'0','aria-label':'Falling color. Up and down place the edge. Space shows the source.',
    'aria-valuemin':'0','aria-valuemax':'100'},root)
  const c=sheet.getContext('2d',{willReadFrequently:true})
  const clamp=x=>Math.min(1,Math.max(0,x))
  let w=1,h=1,out,pixels,ordered,rank,uneven
  let edge=.64,fall=.61,bypass=false
  const bins=new Uint32Array(128)
  function setup(){
    if(!image.naturalWidth)return
    const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)
    const sw=image.naturalWidth*scale,sh=image.naturalHeight*scale
    c.drawImage(image,(w-sw)/2,(h-sh)/2,sw,sh)
    try{
      const data=c.getImageData(0,0,w,h)
      pixels=new Uint32Array(data.data.buffer)
      out=c.createImageData(w,h)
      ordered=new Uint32Array(out.data.buffer)
      rank=new Uint8Array(w*h)
      uneven=new Float32Array(w)
      for(let i=0;i<rank.length;i++){
        const j=i*4
        rank[i]=(54*data.data[j]+183*data.data[j+1]+19*data.data[j+2])>>9
      }
      // Fixed fibre lengths keep the surface coherent while the sort window moves.
      for(let x=0;x<w;x++){
        const t=x/w
        uneven[x]=.092*Math.sin(10*t+.7)+.032*Math.sin(19*t)+.014*Math.cos(162*t)+
          .075*(rank[x+w*Math.floor(.42*h)]/127-.5)+.043*Math.sin(7.843*x+Math.sin(x*.71))
      }
    }catch{pixels=null}
    draw()
  }
  function draw(){
    sheet.setAttribute('aria-valuenow',Math.round(fall*100))
    sheet.setAttribute('aria-valuetext',bypass?'Original photograph':Math.round(fall*100)+' percent at row '+Math.round(edge*100)+' percent')
    sheet.style.opacity=bypass?'0':'1'
    if(!pixels||bypass)return
    ordered.set(pixels)
    // Stable counting sort inside a different window of every column.
    for(let x=0;x<w;x++){
      const drift=uneven[x]
      const middle=edge+drift+(.5-x/w)*.16
      const length=fall*(.57+drift*.7+.16*Math.cos(38*x/w)+.19*rank[x+Math.floor(h*.72)*w]/127)
      const lo=x+w*Math.floor(clamp(middle-.47*length)*h)
      const hi=x+w*Math.floor(clamp(middle+.53*length)*h)
      if(hi-lo<3*w)continue
      bins.fill(0)
      for(let j=lo;j<hi;j+=w)bins[rank[j]]++
      let start=lo
      for(let k=127;k>=0;k--){
        const n=bins[k]
        bins[k]=start;start+=w*n
      }
      for(let j=lo;j<hi;j+=w){
        const k=rank[j]
        ordered[bins[k]]=pixels[j]
        bins[k]+=w
      }
    }
    c.putImageData(out,0,0)
  }
  function set(x,y){fall=clamp(x);edge=clamp(y);bypass=false;draw()}
  function seek(t){set(.28+.55*Math.sin(t*Math.PI),.17+.59*(.5-.5*Math.cos(t*Math.PI)))}
  let drag
  function move(e){
    if(drag?.id!==e.pointerId)return
    set((e.clientX-drag.left)/drag.width,(e.clientY-drag.top)/drag.height)
  }
  api.on(sheet,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop()
    const {left,top,width,height}=sheet.getBoundingClientRect()
    drag={id:e.pointerId,left,top,width,height}
    sheet.setPointerCapture(e.pointerId)
    move(e)
  })
  api.on(sheet,'pointermove',move)
  api.on(sheet,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(sheet,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '){bypass=!bypass;draw();return}
    const step=e.shiftKey ? .01 : .055
    set(fall+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),edge+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  })
  api.resize((x,y)=>{
    const d=Math.min(1.42,1220/Math.max(1,x,y),Math.sqrt(645000/Math.max(1,x*y)))
    w=sheet.width=Math.max(1,Math.round(x*d));h=sheet.height=Math.max(1,Math.round(y*d))
    setup()
  })
  api.on(image,'load',setup)
  if(p.images?.[0])image.src=p.images[0]
  return {seek,play:()=>api.tween(p.duration,seek)}
}
