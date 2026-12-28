export const meta={
  id:'voussoir-lock',title:'Voussoir lock',kind:'text',
  tags:['arch','masonry','keystone','inscription'],
  use:'Cut one inscription into the individual stones over a museum entrance.',
  interaction:'Touch a stone to lift the inscription from that point. Enter starts at the keystone. The arrow keys adjust the lift.',
  ratio:1.55,
  defaults:{text:'FORUM',paper:'#452132',ink:'#f7bba4',accent:'#bfcc8c',font:'Bodoni Moda, Georgia, serif',duration:2950}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().toUpperCase().replace(/\s+/g,' ')||'FORUM'
  api.css('button{display:block;width:100%;height:100%;background:none;border:0;padding:0;cursor:pointer;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const span=api.el('button',{type:'button','aria-label':'Set the stones of '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},span).getContext('2d')
  const face='700 146px '+p.font
  let W,H,S,y0,stones=[],origin=0,phase=0
  function arch(a,b,r=0,R=1){
    c.beginPath()
    c.arc(0,0,R,a-Math.PI/2,b-Math.PI/2)
    if(r)c.arc(0,0,r,b-Math.PI/2,a-Math.PI/2,true)
    else c.lineTo(0,0)
    c.closePath()
  }
  function fit(w,h){
    if(!w||!h)return
    const scale=Math.min(2.1,1700/w,1500/h)
    W=c.canvas.width=Math.max(1,Math.round(w*scale));H=c.canvas.height=Math.max(1,Math.round(h*scale))
    S=Math.min(W*.518,H*.819);y0=H*.49+S*.522
    const chars=Array.from(title),rows=[]
    const n=Math.max(1,Math.round(Math.sqrt(chars.length/6.4)))
    for(let i=0;i<chars.length;){
      while(chars[i]===' ')i++
      if(i>=chars.length)break
      let j=i+Math.ceil((chars.length-i)/Math.max(1,n-rows.length))
      if(j<chars.length&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge-i>.60*(j-i))j=edge
      }
      rows.push(chars.slice(i,j));i=j
    }
    stones=[];c.font=face
    for(const [i,row] of rows.entries()){
      const radius=.975-i*.371/rows.length,thick=.371/rows.length
      const step=Math.min(2.18/row.length,.489/rows.length**.5)
      const half=step*row.length*.5
      const pieces=Math.max(1,Math.round((Math.PI/2-half)/step))
      const outside=(Math.PI/2-half)/pieces
      for(let j=-pieces;j<row.length+pieces;j++){
        const g=row[j]||''
        const a=j<0?-half+j*outside:j<row.length?-half+j*step:half+(j-row.length)*outside
        const b=a+(g?step:outside),angle=(a+b)*.5
        stones.push({a,b,angle,g,metric:c.measureText(g),R:radius,r:radius-thick,
          key:i===0&&Math.abs(angle)<.001,cap:c.measureText('H').actualBoundingBoxAscent||112})
      }
    }
    seek(phase)
  }
  function fill(color){c.fillStyle=color;c.fill()}
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function seek(t){
    phase=t
    if(!W)return
    rect(p.paper,0,0,W,H)
    c.save();c.translate(W/2,y0);c.scale(S,S)
    // An inset garden, seen through the dark inner archivolt.
    c.save()
    c.beginPath();c.arc(0,0,.532,Math.PI,0);c.lineTo(.532,4);c.lineTo(-.532,4);c.closePath()
    c.clip();rect(p.accent,-.6,-.6,1.2,5)
    c.beginPath();c.arc(.156,-.277+.063*Math.sin(t*Math.PI)**2,.087,0,Math.PI*2);fill(p.ink)
    c.beginPath();c.moveTo(-.55,-.138);c.bezierCurveTo(-.19,-.22,.29,.034,.57,-.16);c.lineTo(.57,3);c.lineTo(-.57,3);fill(p.paper)
    for(const [x,h] of [[-.26,.32],[-.194,.24],[.31,.239],[.362,.194]]){
      c.beginPath();c.moveTo(x,-h-.06)
      c.bezierCurveTo(x-.045,-h*.5,x-.033,-.074,x,-.056)
      c.bezierCurveTo(x+.033,-.074,x+.045,-h*.5,x,-h-.06);fill(p.paper)
      rect(p.paper,x-.005,-.1,.01,.1)
    }
    for(let i=0;i<6;i++)rect(p.ink,-.166-i*.046,.004+i*.029,.332+i*.092,.009+i*.0016)
    c.restore()
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      rect(p.ink,.603,0,.373,4);rect(p.ink,.572,.018,.441,.047)
      rect(p.paper,.594,.075,.41,.013);rect(p.ink,.532,.005,.48,.012)
      for(let j=0;j<7;j++)rect('#45142b44',.631+j*.049,.09,.013,4)
      c.restore()
    }
    for(const [r,R] of [[.539,.553],[.573,.588],[.991,1.003],[1.022,1.034]]){
      arch(-Math.PI/2,Math.PI/2,r,R);fill(p.ink)
    }
    c.font=face
    for(const {a,b,angle,g,metric:m,R,r,key,cap} of stones){
      const offset=Math.abs(angle-origin)/(Math.PI/2+Math.abs(origin))
      const u=Math.max(0,Math.min(1,(t-.476*offset)/.524))
      const push=Math.sin(Math.PI*u)**2
      const rise=push*(key?.125:.103)
      const q=key?1.048:R,low=key?r-.031:r
      const sector=(b-a)/2-.0036
      c.save();c.rotate(angle)
      // The deep extrusion stays connected to the opening as each wedge backs out.
      arch(-sector,sector,low,q+rise)
      fill(key?p.accent:'#ae6565')
      c.translate(0,-rise)
      arch(-sector,sector,low,q);fill(p.ink)
      arch(-sector,sector,low,low+.014);fill('#5328374d')
      arch(-sector,sector,q-.009,q);fill('#fff5d252')
      if(key){
        arch(-sector+.022,sector-.022,low+.022,q-.022)
        c.lineWidth=.004;c.strokeStyle=p.paper;c.stroke()
      }
      if(g&&g!==' '){
        const wide=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
        const high=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
        const allowed=Math.max(.002,2*low*Math.tan(sector)*.872)
        const sy=Math.min((q-low)*.628/cap,allowed*1.35/Math.max(1,wide))
        const sx=Math.min(sy,allowed/Math.max(1,wide))
        c.translate(0,-(q+low)/2);c.scale(sx,sy)
        const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=m.actualBoundingBoxAscent-high/2
        c.fillStyle='#ffead8';c.fillText(g,x+1.5,y+2.25)
        c.fillStyle=p.paper;c.fillText(g,x,y)
      }
      c.restore()
    }
    c.restore()
  }
  const play=()=>{origin=0;api.tween(p.duration,seek)}
  api.on(span,'click',e=>{
    if(!e.detail)return play()
    const r=span.getBoundingClientRect()
    origin=Math.atan2((e.clientX-r.left)*W/r.width-W/2,Math.max(1,y0-(e.clientY-r.top)*H/r.height))
    api.tween(p.duration,seek)
  })
  api.on(span,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((phase+(e.key==='ArrowRight'?.04:.96))%1)
  })
  api.resize(fit)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
