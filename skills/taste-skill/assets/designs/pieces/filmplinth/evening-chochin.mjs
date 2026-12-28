export const meta={
  id:'evening-chochin',title:'Evening chōchin',kind:'component',ratio:1.38,
  tags:['woodblock','lantern','paper','lighting'],
  use:'View a sequence of prints wrapped around the ribs of a collapsible paper lantern.',
  interaction:'Pull the centre lantern down to open the folds, push it up to dim the paper, or tap to turn to another print. Up and Down adjust the folds. Left and Right turn the lantern.',
  defaults:{paper:'#0b1421',ink:'#ffedbb',accent:'#bf2a20',images:['@woodcut/5','@woodcut/1','@woodcut/7','@woodcut/9','@woodcut/3'],duration:2540}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;cursor:ns-resize;touch-action:pan-x pinch-zoom;outline-offset:-4px}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Paper lantern. '+meta.interaction},root)
  const c=view.getContext('2d'),behind=api.el('canvas'),stage=behind.getContext('2d')
  const sources=p.images.map(()=>api.el('img',{alt:''})),wrap=n=>sources.length?(n%sources.length+sources.length)%sources.length:0
  const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x))
  const silk=api.el('canvas'),s=silk.getContext('2d')
  let W=1,H=1,span=.85,turn=0,drag,chosen=0,cache=''
  function weave(t,w,h){
    const key=[t,w,h].join()
    if(cache===key)return
    cache=key
    silk.width=Math.max(2,Math.ceil(w));silk.height=Math.max(2,Math.ceil(h))
    s.fillStyle=p.ink;s.fillRect(0,0,silk.width,silk.height)
    const n=Math.max(64,Math.min(245,Math.ceil(w*.52)))
    // Equal increments in azimuth, compressed as they turn away from the light.
    for(let i=0;i<n;i++){
      const u=i/n+t,a=u-Math.floor(u),img=sources[wrap(Math.floor(u))]
      if(!img?.naturalWidth)continue
      const x=w*(.5-.5*Math.cos(pi*i/n))
      const dx=w*(.5-.5*Math.cos(pi*(i+1)/n))-x
      const width=img.naturalWidth*.966
      s.drawImage(img,.017*img.naturalWidth+a*width,img.naturalHeight*.026,width/n,img.naturalHeight*.948,x,0,dx+.98,h)
    }
  }
  function lamp(ctx,x,y,r,h,rot,power,tassel){
    const width=2*r
    weave(rot,width,2.38*r)
    ctx.save();ctx.translate(x,y)
    ctx.strokeStyle='#1b1716';ctx.lineWidth=r*.023
    ctx.beginPath();ctx.moveTo(0,-H);ctx.lineTo(0,0);ctx.stroke()
    ctx.strokeStyle='#dcc59072';ctx.lineWidth=r*.006;ctx.stroke()
    function section(v){
      return r*Math.sqrt(Math.max(.18,1-.795*(2*v-1)**2))*(.989+.011*Math.cos(v*68*pi))
    }
    const rows=Math.max(90,Math.min(290,Math.ceil(h*.56)))
    ctx.beginPath()
    for(let i=0;i<=rows;i++)ctx.lineTo(section(i/rows),h*i/rows)
    for(let i=rows;i>=0;i--)ctx.lineTo(-section(i/rows),h*i/rows)
    ctx.closePath();ctx.fillStyle=p.ink;ctx.fill()
    ctx.save();ctx.clip()
    for(let i=0;i<rows;i++){
      const v=i/rows,b=section((i+.5)/rows)
      ctx.drawImage(silk,0,v*silk.height,silk.width,silk.height/rows,-b,h*v,b*2,h/rows+1.12)
    }
    ctx.fillStyle=p.ink;ctx.globalCompositeOperation='screen';ctx.globalAlpha=.105+.14*power;ctx.fillRect(-r,0,width,h)
    let glow=ctx.createRadialGradient(0,.49*h,0,0,.49*h,r*1.04)
    glow.addColorStop(0,'#fffada72');glow.addColorStop(.64,'#fffae62a');glow.addColorStop(1,'#fffae600')
    ctx.fillStyle=glow;ctx.globalAlpha=power;ctx.fillRect(-r,0,width,h)
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
    const edge=ctx.createLinearGradient(-r,0,r,0)
    ;[[0,'#05091bef'],[.11,'#1b142688'],[.29,'#442e120f'],[.6,'#ebdcaa05'],[.88,'#0e111f70'],[1,'#0d0e1cef']].forEach(([k,col])=>edge.addColorStop(k,col))
    ctx.fillStyle=edge;ctx.fillRect(-r,0,width,h)
    const cover=ctx.createLinearGradient(0,0,0,h)
    cover.addColorStop(0,'#160d12cb');cover.addColorStop(.16,'#25151c14')
    cover.addColorStop(.82,'#0000');cover.addColorStop(1,'#160e13cc')
    ctx.fillStyle=cover;ctx.fillRect(-r,0,width,h)
    for(let j=1;j<34;j++){
      const v=j/34,b=section(v),y=v*h
      ctx.beginPath();ctx.moveTo(-b,y);ctx.quadraticCurveTo(0,y+r*.092*(.5-v),b,y)
      ctx.strokeStyle='#130d1161';ctx.lineWidth=Math.max(.56,r*.006);ctx.stroke()
      ctx.save();ctx.translate(0,r*.007)
      ctx.beginPath();ctx.moveTo(-b,y);ctx.quadraticCurveTo(0,y+r*.092*(.5-v),b,y)
      ctx.strokeStyle='#fff9d44f';ctx.lineWidth=r*.006;ctx.stroke();ctx.restore()
    }
    ctx.globalAlpha=(1-power)*.69
    ctx.fillStyle=p.paper;ctx.fillRect(-r,0,width,h);ctx.restore()
    const lacquer=ctx.createLinearGradient(-.5*r,0,.5*r,0)
    ;['#07080f','#20202a','#50453d','#151216','#030511','#14121a','#363339'].forEach((col,i)=>lacquer.addColorStop(i/6,col))
    for(const cap of [0,1]){
      const cy=cap?h-r*.024:-r*.087
      ctx.fillStyle=lacquer;ctx.fillRect(-.487*r,cy,.974*r,.112*r)
      ctx.fillStyle='#be9d68';ctx.fillRect(-.487*r,cy+.019*r,.974*r,.006*r)
      ctx.fillStyle='#080916';ctx.fillRect(-.452*r,cap?cy+.11*r:cy-.015*r,.904*r,.021*r)
    }
    if(tassel){
      ctx.translate(0,h+r*.129)
      ctx.strokeStyle=p.accent;ctx.lineWidth=.014*r;ctx.beginPath()
      ctx.moveTo(0,-.04*r);ctx.lineTo(0,.158*r);ctx.stroke()
      ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(0,.165*r,.052*r,0,pi*2);ctx.fill()
      for(let i=-12;i<=12;i++){
        ctx.beginPath();ctx.moveTo(i*.002*r,.196*r)
        ctx.quadraticCurveTo(i*.007*r,.345*r,i*.0058*r,.53*r+r*.014*Math.cos(i))
        ctx.strokeStyle=i%5?p.accent:'#f5ab757d';ctx.lineWidth=r*.008;ctx.stroke()
      }
      ctx.fillStyle='#cfae79';ctx.fillRect(-.05*r,.22*r,.1*r,.024*r)
    }
    ctx.restore()
  }
  function background(){
    const a=Math.min(W,H)
    stage.fillStyle=p.paper;stage.fillRect(0,0,W,H)
    const l=stage.createRadialGradient(.5*W,H*.4,0,.5*W,.42*H,H*.68)
    l.addColorStop(0,'#fce5a132');l.addColorStop(1,'#ffe09100')
    stage.fillStyle=l;stage.fillRect(0,0,W,H)
    lamp(stage,.826*W,H*.242,.145*a,.4*a,3,.54,true)
    lamp(stage,.065*W,-.076*a,.163*a,.421*a,1,.71,true)
    stage.globalAlpha=.26;stage.fillStyle=p.paper;stage.fillRect(0,0,W,H);stage.globalAlpha=1
  }
  function draw(){
    c.drawImage(behind,0,0)
    const r=Math.min(W*.313,H*(.285+.052*(1-span)))
    lamp(c,W*.473,H*.086,r,H*(.341+.365*span),turn,.34+.66*span,true)
  }
  function place(t,k,settle=false){
    turn=t;span=clamp(k);draw()
    const index=wrap(Math.round(t))
    if(settle&&index!==chosen){chosen=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  function set(t,k){
    const a=turn,b=span
    if(a===t&&b===k){place(t,k,true);return}
    api.tween(.46*p.duration,x=>{
      const s=x*x*(3-2*x)
      place(a+(t-a)*s,b+(k-b)*s-.07*Math.sin(pi*x)*Math.abs(t-a),x===1)
    })
  }
  sources.forEach((img,i)=>{api.on(img,'load',()=>{cache='';background();draw()});if(p.images[i])img.src=p.images[i]})
  api.resize((w,h)=>{
    const d=Math.min(1.7,1536/Math.max(1,w,h))
    W=view.width=behind.width=Math.max(1,Math.round(w*d));H=view.height=behind.height=Math.max(1,Math.round(h*d))
    background();draw()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,y:e.clientY,start:span};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dy=e.clientY-drag.y
    if(Math.abs(dy)<4&&!drag.moved)return
    drag.moved=true;place(turn,drag.start+dy*2.7/view.clientHeight)
  })
  api.on(view,'pointerup',e=>{if(e.pointerId===drag?.id){set(Math.round(turn)+(drag.moved?0:1),span);drag=null}})
  api.on(view,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(view,'keydown',e=>{
    if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key))set(Math.round(turn)+(e.key==='ArrowLeft'?-1:1),span)
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){api.stop();place(turn,span+(e.key==='ArrowDown'?.12:-.12))}
    else return
    e.preventDefault()
  })
  function seek(t){const s=t*t*(3-2*t);place(s,.85-.65*Math.sin(pi*s)**2,t===1)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
