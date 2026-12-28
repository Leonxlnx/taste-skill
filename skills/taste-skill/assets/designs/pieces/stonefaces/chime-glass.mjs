export const meta={
  id:'chime-glass',title:'Chime glass',kind:'text',
  tags:['pendulum','translucency','mobile','glass'],
  use:'Suspend the letters of a gallery name from a mobile of etched glass.',
  interaction:'Pluck a pane to pass the swing along the row. Left and Right pluck adjacent panes. Enter rocks the mobile.',
  ratio:1.6,
  defaults:{text:'Chime',paper:'#b7d5cb',ink:'#152c63',accent:'#e5ff86',font:'Instrument Serif, Georgia, serif',duration:4250}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().replace(/\s+/g,' ')||'Chime'
  api.css('button{display:block;width:100%;height:100%;background:none;border:none;padding:0;cursor:pointer;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const mobile=api.el('button',{type:'button','aria-label':'Swing the glass letters of '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},mobile).getContext('2d')
  const view=api.el('canvas'),v=view.getContext('2d'),face='400 205px '+p.font
  let W,H,panes=[],phase=0,picked=0
  function hang(w,h){
    if(!w||!h)return
    const px=Math.min(2.2,1650/w,1460/h)
    W=view.width=c.canvas.width=Math.max(1,Math.round(px*w))
    H=view.height=c.canvas.height=Math.max(1,Math.round(px*h))
    const wash=v.createLinearGradient(0,0,W*.32,H)
    wash.addColorStop(0,p.paper);wash.addColorStop(1,p.accent)
    v.fillStyle=wash;v.fillRect(0,0,W,H)
    const radius=Math.min(.356*W,.53*H)
    v.fillStyle=p.accent;v.beginPath();v.arc(.83*W,.19*H,radius*.79,0,Math.PI*2);v.fill()
    v.fillStyle=p.paper;v.beginPath();v.moveTo(0,.37*H);v.lineTo(W,.955*H);v.lineTo(W,H);v.lineTo(0,H);v.fill()
    v.fillStyle='#17536b26';v.beginPath();v.moveTo(0,.31*H);v.lineTo(W,1.12*H);v.lineTo(W,1.42*H);v.lineTo(0,.577*H);v.fill()
    v.fillStyle='#ffffff43';v.beginPath();v.moveTo(0,.93*H);v.lineTo(W,.659*H);v.lineTo(W,.706*H);v.lineTo(0,.963*H);v.fill()
    c.font=face
    const chars=Array.from(title),n=chars.length
    const lines=n<=8&&!title.includes(' ')?1:Math.max(1,Math.round(Math.sqrt(n*H/(2.4*W))))
    const rows=[]
    for(let i=0;i<n;){
      while(chars[i]===' ')i++
      if(i>=n)break
      let j=i+Math.ceil((n-i)/Math.max(1,lines-rows.length))
      if(j<n&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge-i>.55*(j-i))j=edge
      }
      rows.push(chars.slice(i,j).map(g=>({g,m:c.measureText(g)})));i=j
    }
    const spans=rows.map(row=>row.reduce((x,{m})=>x+Math.max(79,m.width+28),0))
    const a=Math.max(1,...rows.flat().map(({m})=>m.actualBoundingBoxAscent))
    const b=Math.max(0,...rows.flat().map(({m})=>m.actualBoundingBoxDescent))
    const step=H*.71/rows.length,sx=Math.min(.91*W/Math.max(...spans),step*1.12/(a+b))
    const sy=Math.min(step*.545/(a+b),sx*1.48)
    panes=[]
    for(const [j,row] of rows.entries()){
      let x=.5*(W-sx*spans[j])
      for(const [i,{g,m}] of row.entries()){
        const dx=sx*Math.max(79,m.width+28)
        const height=step*(.738+Math.sin(i*2.35+j)*.061)
        const y=H*.531+(j-(rows.length-1)/2)*step
        const base=(a-b)*sy/2
        if(g!==' ')panes.push({x:x+dx/2,y:y+step*Math.sin(1.7*i+j)*.063,w:dx*.93,h:height,g,m,
          base:base-step*Math.sin(1.7*i+j)*.063,sx,sy})
        x+=dx
      }
    }
    seek(phase)
  }
  function seek(t){
    phase=t
    if(!W)return
    c.drawImage(view,0,0)
    const states=panes.map(({x,y,w,h,...rest},i)=>{
      const lag=.254*Math.abs(i-picked)/Math.max(1,panes.length-1)
      const u=Math.max(0,Math.min(1,(t-lag)/.744))
      const impulse=Math.sin(Math.PI*u)**.76*(1-u)**.9
      const decay=Math.exp(-.86*Math.abs(i-picked)/Math.max(1,panes.length-1))
      const a=impulse*decay*Math.sin(u*(16.8+.51*(i%3)))
      const angle=Math.min(.51,w/H*1.88)*a
      const skew=.095*Math.sin(i*2.6)+a*.37
      const dx=x+(h*.42+.11*H)*Math.sin(angle)
      const dy=y-(h*.5+.11*H)*(1-Math.cos(angle))
      return {x,dx,dy,w,h,angle,skew,...rest}
    })
    for(const {x,dx,dy,w,h,angle} of states){
      const offset=h*.5-Math.min(h*.052,w*.102)
      c.beginPath();c.moveTo(x,-3);c.lineTo(dx-offset*Math.sin(angle),dy-offset*Math.cos(angle))
      c.strokeStyle='#1436469b';c.lineWidth=Math.max(.78,w*.006);c.stroke()
    }
    c.font=face
    for(const {dx,dy,w,h,angle,skew,g,m,base,sx,sy} of states){
      const width=w*Math.cos(skew),r=Math.min(width*.058,h*.04)
      c.save();c.translate(dx,dy);c.rotate(-angle)
      const path=(x,y)=>{c.beginPath();c.roundRect(x-width/2,y-h/2,width,h,r)}
      path(r*.39,r*.42);c.fillStyle='#15333388';c.fill()
      path(0,0);c.save();c.clip()
      // The view repeats with a different displacement and magnification in each sliver.
      c.save()
      c.rotate(angle);c.translate(-dx,-dy)
      c.drawImage(view,-.09*W+skew*w*.61,-.12*H+.072*H*Math.cos(dx/W*8),1.18*W,1.24*H)
      c.restore()
      const sheen=c.createLinearGradient(-width*.5,0,width*.5,0)
      for(const [z,color] of [[0,'#1c51625b'],[.043,'#ffffff8a'],[.091,'#ffffff19'],[.68,'#ffffff0d'],[.934,'#00525223'],[.98,'#ffffff97'],[1,'#153f4559']])sheen.addColorStop(z,color)
      c.fillStyle=sheen;c.fillRect(-width/2,-h/2,width,h)
      c.fillStyle='#ffffff33'
      c.beginPath();c.moveTo(-width/2,-h*.35);c.lineTo(width/2,-h*.49);c.lineTo(width/2,-h*.402);c.lineTo(-width/2,-h*.267);c.fill()
      c.save();c.translate(0,base);c.scale(sx*Math.cos(skew),sy)
      const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5
      c.fillStyle='#fff9de';c.fillText(g,x+1.5,1.5)
      c.fillStyle=p.ink;c.fillText(g,x,0)
      c.restore();c.restore()
      path(0,0);c.lineWidth=Math.max(.55,r*.18);c.strokeStyle='#ffffffcb';c.stroke()
      c.beginPath();c.arc(0,-h/2+Math.min(h*.052,w*.102),Math.min(w,h)*.029,0,2*Math.PI)
      c.fillStyle='#1f3a46';c.fill();c.strokeStyle='#ffffe8e3';c.stroke()
      c.restore()
    }
  }
  function play(){picked=0;api.tween(p.duration,seek)}
  api.on(mobile,'click',e=>{
    if(!e.detail)return play()
    const b=mobile.getBoundingClientRect()
    const x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height
    const delta=panes.map(a=>Math.hypot(x-a.x,y-a.y))
    picked=delta.indexOf(Math.min(...delta));api.tween(p.duration,seek)
  })
  api.on(mobile,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();picked=(picked+(e.key==='ArrowRight'?1:-1)+panes.length)%panes.length
    api.tween(p.duration,seek)
  })
  api.resize(hang)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)hang(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
