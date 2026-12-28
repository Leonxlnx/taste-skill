export const meta={
  id:'return-arc',title:'Return arc',kind:'text',
  tags:['athletics','hairpin','speed','ambigram'],
  use:'Send a racing wordmark around a hairpin into its own upside-down impression.',
  interaction:'Pull horizontally to feed the curve. Tap or press Enter to run a lap. The arrow keys advance by one tenth of a turn.',
  ratio:1.75,defaults:{text:'REBOUND',paper:'#f384b7',ink:'#211221',accent:'#f2ff7a',font:'Anton, Impact, sans-serif',duration:2900}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().toUpperCase().replace(/\s+/g,' ')||'REBOUND'
  api.css('button{position:absolute;inset:0;background:transparent;padding:0;border:0;cursor:ew-resize;touch-action:pan-y;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const lane=api.el('button',{type:'button','aria-label':'Run the '+title+' hairpin'},root)
  const c=api.el('canvas',{'aria-hidden':'true'},lane).getContext('2d')
  const film=api.el('canvas'), f=film.getContext('2d'), face='400 190px '+p.font
  let W,H,cap,R,C,span,repeat,pos=0,grab
  function bend(w,h){
    if(!w||!h)return
    const px=Math.min(2.2,1750/w,1440/h)
    W=c.canvas.width=Math.max(1,Math.round(px*w));H=c.canvas.height=Math.max(1,Math.round(px*h))
    const body=Math.min(H,W*.595)
    C=W*.722;R=body*.128
    span=W*.658
    repeat=span+Math.PI*R+W*.039
    const chars=Array.from(title),lines=Math.max(1,Math.round(Math.sqrt(chars.length*.225*body/span)))
    const rows=[]
    for(let i=0;i<chars.length;){
      while(chars[i]===' ')i++
      if(i>=chars.length)break
      let j=i+Math.ceil((chars.length-i)/Math.max(1,lines-rows.length))
      if(j<chars.length&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge>i+.54*(j-i))j=edge
      }
      rows.push(chars.slice(i,j).join(''));i=j
    }
    f.font=face
    const ms=rows.map(s=>f.measureText(s)),a=Math.max(1,...ms.map(m=>m.actualBoundingBoxAscent)),b=Math.max(0,...ms.map(m=>m.actualBoundingBoxDescent))
    const longest=Math.max(1,...ms.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight))
    cap=Math.min(body*.279,span*(a+b)/longest*rows.length*1.89)
    film.width=Math.ceil(span*1.35);film.height=Math.max(2,Math.ceil(cap*1.32))
    f.font=face;f.fillStyle=p.ink
    const height=film.height/rows.length
    for(const [i,row] of rows.entries()){
      const line=ms[i]
      f.save()
      f.translate(film.width/2,height*(i+.5))
      f.scale((film.width-1)/longest,height*(rows.length===1?.976:.922)/(a+b))
      f.fillText(row,(line.actualBoundingBoxLeft-line.actualBoundingBoxRight)*.5,(a-b)*.5)
      f.restore()
    }
    scroll(pos)
  }
  function scroll(value){
    pos=value
    if(!W)return
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.save()
    c.transform(1,-Math.min(.094,H*.136/W),-.162,1,0,H*.5+W*.5*Math.min(.094,H*.136/W))
    // Paired strokes trace the racing line. Both narrow to a point as they leave the bend.
    const curve=Math.PI*R
    function stripe(a,b,l,fill){
      c.beginPath()
      c.moveTo(l,-(a+b)/2);c.lineTo(C,-b)
      c.arc(C,0,b,-Math.PI/2,Math.PI/2)
      c.lineTo(l+W*.04,(a+b)/2)
      c.lineTo(C,a);c.arc(C,0,a,Math.PI/2,-Math.PI/2,true)
      c.closePath();c.fillStyle=fill;c.fill()
    }
    stripe(.105*R,.739*R,-.25*W,p.ink)
    stripe(.406*R,.554*R,-.12*W,p.accent)
    stripe(.835*R,.974*R,-.05*W,p.ink)
    stripe(1.055*R,R+cap*.98,C-W*.04,p.accent)
    stripe(R+cap*1.08,R+cap*1.16,.194*W,p.ink)
    const offset=((value%1)+1)%1*repeat
    // A tangent frame for each printed strip keeps the counters continuous on the half-circle.
    function print(start){
      if(start>curve+C||start+span<-C-.2*W)return
      const pitch=Math.max(1,span/480)
      for(let x=0;x<span;x+=pitch){
        const width=Math.min(pitch,span-x),d=start+x+.5*width
        const angle=Math.max(0,Math.min(Math.PI,d/R))
        const sin=Math.sin(angle),cos=Math.cos(angle)
        const px=C+(d<0?d:d>curve?curve-d:R*sin)
        if(px<-.16*W)continue
        const edge=R+.095*R
        const y=-edge*cos
        const scale=.86+.14*cos
        const onCurve=d>=0&&d<=curve
        const slices=onCurve?4:1
        c.save();c.translate(px+(edge-R)*sin,y);c.rotate(angle)
        for(let band=0;band<slices;band++){
          const top=cap*scale*(1-band/slices)
          const widthOut=width*(onCurve?(edge+top)/R:1)+.52
          c.drawImage(film,x*film.width/span,band*film.height/slices,width*film.width/span,film.height/slices,-widthOut*.5,-top,widthOut,cap*scale/slices+.38)
        }
        c.restore()
      }
    }
    for(let i=-1;i<3;i++)print(-span-W*.0195+offset+repeat*i)
    c.restore()
  }
  function seek(t){scroll(2*(t*t*t*(10+t*(-15+6*t))))}
  function play(){
    const start=pos%1
    api.tween(p.duration,t=>scroll(start+(2-start)*(t*t*t*(10+t*(-15+6*t)))))
  }
  api.on(lane,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    api.stop();lane.setPointerCapture(e.pointerId)
    grab={x:e.clientX,where:pos,id:e.pointerId,moved:false}
  })
  api.on(lane,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(!grab.moved&&Math.abs(dx)<4)return
    grab.moved=true;scroll(grab.where+dx/lane.clientWidth)
  })
  api.on(lane,'pointerup',e=>{if(grab?.id===e.pointerId){const moved=grab.moved;grab=null;if(!moved)play()}})
  api.on(lane,'lostpointercapture',()=>{grab=null})
  api.on(lane,'click',e=>{if(!e.detail)play()})
  api.on(lane,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();scroll(pos+(e.key==='ArrowRight'?.1:-.1))
  })
  api.resize(bend)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)bend(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
