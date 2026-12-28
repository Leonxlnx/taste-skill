export const meta={
  id:'twill-sett',title:'Twill sett',kind:'component',ratio:1.32,
  tags:['woven colour','textile','tartan','material'],
  use:'Work out the width of an accent stripe in a four-yarn repeat. The warp, weft and loose ends all use the same thread order.',
  interaction:'Pull sideways to change the thread count. Tap to inspect the weave more closely. Arrow keys adjust the stripe one thread at a time and Enter changes scale.',
  defaults:{paper:'#ede8dc',ink:'#092c32',accent:'#d6333a',stripe:'#93c5b0',threads:20,duration:2800}
}
export function mount(root,p,api){
  api.css(`
    .swatch{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-6px}
    .swatch:focus-visible{outline:3px dashed var(--paper);box-shadow:inset 0 0 0 7px var(--ink)}
    .length{position:absolute;right:16%;top:50%;transform:translateY(-50%) rotate(-12deg);transform-origin:100% 50%;background:var(--ink);box-shadow:1.4cqmin 1.1cqmin 3.8cqmin #25180f35,.22cqmin .4cqmin .58cqmin #2e171550;pointer-events:none}
    .length canvas{position:absolute;top:0;left:0;height:100%}
    .length:after{content:'';position:absolute;inset:0;background:linear-gradient(78deg,#fff1,transparent 35%,#07051426 47%,#fff2 54%,transparent 77%,#02041822 95%,#fff2);mix-blend-mode:soft-light}
  `)
  const field=api.el('div',{class:'swatch',role:'slider',tabindex:0,'aria-label':'Accent yarns in an 88-thread repeat. Enter changes magnification.','aria-valuemin':4,'aria-valuemax':40},root)
  const cloth=api.el('div',{class:'length'},field)
  const canvas=api.el('canvas',{'aria-hidden':true},cloth),ctx=canvas.getContext('2d')
  const tile=api.el('canvas',{width:1,height:1}),tc=tile.getContext('2d',{willReadFrequently:true})
  const colors=[p.ink,p.paper,p.accent,p.stripe]
  const rgb=colors.map(c=>{
    tc.fillStyle=c;tc.fillRect(0,0,1,1)
    return tc.getImageData(0,0,1,1).data
  })
  const n=88,unit=5,d=n*unit
  tile.width=tile.height=d
  const buffer=tc.createImageData(d,d), pixels=buffer.data
  const yarn=new Uint8Array(d*d),light=new Float32Array(d*d)
  // Two over, two under. A broad highlight runs along the exposed crown of each thread.
  for(let y=0;y<d;y++)for(let x=0;x<d;x++){
    const i=Math.floor(x/unit),j=Math.floor(y/unit),side=(i-j+n)%4<2
    const a=side?x:y,b=side?y:x
    const ridge=Math.sin(Math.PI*((a%unit+.5)/unit))
    const grain=.056*Math.cos(a*2.7+b*1.35)+.054*Math.sin(a*7+b*2.3)+.043*Math.sin(Math.floor(a/unit)*2.7)
    const phase=(i-j+n)%4
    const edge=(side ? phase===1&&y%unit===0 || phase===0&&y%unit===unit-1 : phase===2&&x%unit===0 || phase===3&&x%unit===unit-1)
    const k=x+d*y
    light[k]=.62+.49*ridge+grain-(edge?.21:0)+(side?.026:0)
    yarn[k]=side?i:j
    pixels[k*4+3]=255
  }
  const limit=x=>Math.round(Math.max(4,Math.min(40,x)))
  const start=limit(Number(p.threads)||20)
  let count=start,zoom=0,grab,order=[],w=1,h=1,s=1,edge=1,tail=1
  function weave(){
    order=Array.from({length:n},(_,i)=>{
      const x=Math.min(i,n-1-i)
      if(x<1)return 1
      if(x<3)return 0
      if(x<5)return 3
      if(x<7)return 0
      if(x===8||x===11)return 1
      if(x<14)return 0
      if(x<14+count/2)return 2
      if(x===35||x===38)return 1
      if(x>=36&&x<38)return 3
      return 0
    })
    // Keep an odd thread on only one side of the mirrored sett.
    if(count%2)order[n-1-14-Math.floor(count/2)]=0
    for(let i=0,k=0;i<light.length;i++,k+=4){
      const c=rgb[order[yarn[i]]],v=light[i]
      pixels[k]=c[0]*v;pixels[k+1]=c[1]*v;pixels[k+2]=c[2]*v
    }
    tc.putImageData(buffer,0,0)
  }
  function paint(){
    const pitch=s*(.0069+.0087*zoom)
    const repeat=n*pitch
    ctx.clearRect(0,0,canvas.width,h)
    // Anchor the repeat at the woven edge so the fringe follows the exact weft row.
    const top=Math.round(h/2)-repeat*.23
    ctx.save()
    ctx.translate(edge,top)
    ctx.scale(repeat/d,repeat/d)
    ctx.fillStyle=ctx.createPattern(tile,'repeat')
    ctx.fillRect(-edge*d/repeat,-top*d/repeat,edge*d/repeat,h*d/repeat)
    ctx.restore()
    ctx.lineCap='round'
    for(let j=Math.floor(-top/pitch);j<(h-top)/pitch;j++){
      const colour=colors[order[(j%n+n)%n]]
      const y=top+(j+.5)*pitch
      const length=tail*(.63+.153*Math.cos(j*.46)+.101*Math.sin(j*2.26)+.08*Math.sin(j*1.54))
      const pull=tail*(.12*Math.sin(j*.29)+.064*Math.sin(j*3.1)+.112)
      for(let m=0;m<3;m++){
        ctx.beginPath()
        ctx.moveTo(edge-pitch,y)
        ctx.bezierCurveTo(edge+length*.21,y+(m-1)*pitch*.31,edge+length*.72,y+pull*.1+pitch*Math.sin(j+m),edge+length*(.98-.037*m),y+pull+pitch*(m-1)*.84)
        ctx.strokeStyle=m===0?'#2815155a':colour
        ctx.lineWidth=pitch*(m===0?.87:m===1?.71:.32)
        ctx.stroke()
      }
    }
    ctx.lineCap='butt'
    for(let i=0;i<4;i++){
      ctx.strokeStyle=i%2?'#ffffff66':'#05072859'
      ctx.setLineDash([pitch*.75,pitch*.2])
      ctx.lineWidth=pitch*.36
      ctx.beginPath();ctx.moveTo(edge-pitch*(.32+i*.52),0);ctx.lineTo(edge-pitch*(.32+i*.52),h);ctx.stroke()
    }
    ctx.setLineDash([])
    field.setAttribute('aria-valuenow',count)
    field.setAttribute('aria-valuetext',count+' accent threads of 88, '+(zoom>.5?'close view':'full view'))
  }
  function draw(value,z=zoom){
    const c=limit(value),change=c!==count
    if(!change&&z===zoom)return
    count=c;zoom=z
    if(change)weave()
    paint()
  }
  weave()
  api.resize((width,height)=>{
    const fullW=Math.max(2,width+height*.31)
    const fullH=Math.max(2,height*1.15+width*.52)
    const scale=Math.min(2,1680/Math.max(fullW,fullH))
    w=Math.round(scale*fullW);h=Math.round(scale*fullH)
    s=Math.max(40,Math.min(width,height)*scale)
    edge=w;tail=Math.ceil(s*.114)
    canvas.width=w+tail;canvas.height=h
    cloth.style.width=fullW+'px';cloth.style.height=fullH+'px'
    canvas.style.width=fullW*(w+tail)/w+'px'
    paint()
  })
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:count-4,threads:count,repeat:order.map(i=>colors[i])},bubbles:true,composed:true}))
  }
  function inspect(){
    const a=zoom,b=zoom<.5?1:0
    api.tween(460,t=>draw(count,a+(b-a)*(.5-.5*Math.cos(t*Math.PI))))
  }
  api.on(field,'pointerdown',e=>{
    if(grab||e.button)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:count,moved:false}
    field.setPointerCapture(e.pointerId)
  })
  api.on(field,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)draw(grab.from+dx*65/field.getBoundingClientRect().width)
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(field,name,e=>{
    if(grab?.id!==e.pointerId)return
    const {from,moved}=grab
    grab=null
    if(name!=='pointerup')draw(from)
    else if(moved)commit()
    else inspect()
  })
  api.on(field,'keydown',e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();inspect();return}
    const value={Home:4,End:40,ArrowLeft:count-1,ArrowDown:count-1,ArrowRight:count+1,ArrowUp:count+1,Escape:start}[e.key]
    if(value==null)return
    e.preventDefault();api.stop();draw(value);commit()
  })
  function seek(t){
    const k=.5-.5*Math.cos(Math.PI*t)
    draw(start+(36-start)*k,Math.sin(t*Math.PI)**2*.81)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
