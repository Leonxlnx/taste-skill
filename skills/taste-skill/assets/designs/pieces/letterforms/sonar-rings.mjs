export const meta={
  id:'sonar-rings',title:'Sonar rings',kind:'text',
  tags:['contour','op art','wave'],
  use:'Carry a name into a field of concentric contours that merge wherever two letterforms meet.',
  interaction:'Tap to send a pulse from that position. Enter sends it across the full width.',
  ratio:1.75,
  defaults:{text:'HUM',paper:'#352268',ink:'#fcf1d8',accent:'#f45c3a',font:'Unbounded, Arial Black, sans-serif',rings:8,duration:3070}
}
// Squared distance to a row of sites via the lower envelope of parabolas.
function distance(input,out,sites,cuts,length){
  let k=0
  sites[0]=0;cuts[0]=-Infinity;cuts[1]=Infinity
  for(let q=1;q<length;q++){
    let j=sites[k],cross=(input[q]+q*q-input[j]-j*j)/(2*q-2*j)
    while(cross<=cuts[k]){
      k--
      j=sites[k]
      cross=(input[q]+q*q-input[j]-j*j)/(2*q-2*j)
    }
    sites[++k]=q;cuts[k]=cross;cuts[k+1]=Infinity
  }
  k=0
  for(let q=0;q<length;q++){
    while(cuts[k+1]<q)k++
    const a=sites[k]
    out[q]=(a-q)*(a-q)+input[a]
  }
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{padding:0;border:0;background:transparent;cursor:pointer}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Pulse the outline of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d',{willReadFrequently:true})
  const face='770 235px '+p.font
  const waves=Math.min(17,Math.max(3,Number(p.rings)||8))
  const swatch=api.el('canvas').getContext('2d')
  function color(value){swatch.clearRect(0,0,1,1);swatch.fillStyle=value;swatch.fillRect(0,0,1,1);return swatch.getImageData(0,0,1,1).data}
  const colors=[color(p.paper),color(p.ink),color(p.accent)]
  const scratch=new Uint8ClampedArray(4),packed=new Uint32Array(scratch.buffer)
  function mix(a,b,t){
    for(let i=0;i<4;i++)scratch[i]=a[i]+(b[i]-a[i])*t
    return packed[0]
  }
  let frame,pixels,field,shift,lookup,W=0,H=0,pitch=0,state=1,origin=-.2
  function map(w,h){
    if(!w||!h)return
    const ratio=Math.min(2,1460/w,1060/h,Math.sqrt(1000000/(w*h)))
    W=canvas.width=Math.max(2,Math.round(w*ratio));H=canvas.height=Math.max(2,Math.round(h*ratio))
    const sheet=api.el('canvas');sheet.width=W;sheet.height=H
    const g=sheet.getContext('2d')
    g.font=face;g.letterSpacing='-7px'
    const limit=Math.max(560,805*Math.sqrt(w/h))
    const lines=[]
    for(const text of copy.split(/\r?\n/)){
      let line=''
      for(const token of text.split(/\s+/)){
        const word=line?line+' '+token:token
        if(line&&g.measureText(word).width>limit){lines.push(line);line=token}
        else line=word
        if(g.measureText(line).width>limit*1.55){
          const a=Array.from(line)
          while(a.length>6)lines.push(a.splice(0,5).join(''))
          line=a.join('')
        }
      }
      if(line)lines.push(line)
    }
    const metrics=lines.map(line=>g.measureText(line))
    const span=Math.max(64,...metrics.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight))
    const height=metrics.reduce((v,m)=>v+m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+38,0)-38
    const zoom=Math.min(W*.71/span,H*.54/Math.max(60,height))
    g.translate(W/2,H/2);g.scale(zoom,zoom)
    let top=-height/2
    lines.forEach((text,i)=>{
      const m=metrics[i]
      g.fillText(text,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,top+m.actualBoundingBoxAscent)
      top+=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+38
    })
    pitch=Math.max(5,Math.min(W,H)/(waves*2.7))
    const alpha=g.getImageData(0,0,W,H).data,N=W*H,L=Math.max(W,H)
    const horizontal=new Float32Array(N)
    const row=new Float64Array(L),result=new Float64Array(L),sites=new Int32Array(L),cuts=new Float64Array(L+1)
    for(let y=0;y<H;y++){
      for(let x=0;x<W;x++)row[x]=alpha[4*(y*W+x)+3]>=84?0:1e9
      distance(row,result,sites,cuts,W)
      horizontal.set(result.subarray(0,W),y*W)
    }
    frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer)
    field=new Uint16Array(N);shift=new Int16Array(W)
    const max=Math.min(65000,Math.ceil(Math.hypot(W,H)*4)+1250)
    lookup=new Uint32Array(max)
    for(let x=0;x<W;x++){
      for(let y=0;y<H;y++)row[y]=horizontal[y*W+x]
      distance(row,result,sites,cuts,H)
      for(let y=0;y<H;y++){
        const i=y*W+x
        if(result[y]===0)pixels[i]=mix(colors[0],colors[1],alpha[4*i+3]/255)
        else field[i]=Math.min(max-650,Math.round(Math.sqrt(result[y])*4))
      }
    }
    seek(state)
  }
  function seek(t){
    state=t;if(!frame)return
    const phase=t*3,pulse=Math.sin(Math.PI*t)**2
    const width=pitch*(1+.1*pulse)
    for(let i=0;i<lookup.length;i++){
      const d=(i-600)/4
      const k=d/width-phase
      const f=Math.abs(k-Math.floor(k)-.5)
      const band=.128+.095*Math.cos((k/3+.25)*Math.PI*2)
      const aa=Math.min(1,Math.max(0,(band-f)*width+.5))
      const face=(Math.floor(k)%3+3)%3===1?colors[1]:colors[2]
      lookup[i]=mix(colors[0],face,aa*Math.min(1,Math.max(0,d-pitch*.22)))
    }
    for(let x=0;x<W;x++){
      const radius=Math.abs(x/W-origin)
      shift[x]=600+Math.round(1.7*pitch*pulse*Math.sin(radius*7-t*9))
    }
    for(let y=0,i=0;y<H;y++){
      for(let x=0;x<W;x++,i++)if(field[i])pixels[i]=lookup[field[i]+shift[x]]
    }
    ctx.putImageData(frame,0,0)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    const rect=button.getBoundingClientRect()
    origin=e.detail?(e.clientX-rect.left)/rect.width:-.2
    play()
  })
  api.resize(map)
  root.ownerDocument.fonts?.load(face,copy).then(()=>{if(!api.signal.aborted)map(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
