export const meta = {
  id:'starlight-pylon', title:'Starlight pylon', kind:'text',
  tags:['cinema','rooftop','marquee','signwriting'],
  use:'Raise the name of a venue in individual channel letters above a theatre canopy.',
  interaction:'Tap the roof or press Enter to raise the sign. Use the arrow keys to advance the chase lights.',
  ratio:1.72,
  defaults:{text:'STARDUST',paper:'#68c6d5',ink:'#ffefc7',accent:'#df3933',font:'Anton, Impact, sans-serif',duration:2750}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().toUpperCase().replace(/\s+/g,' ')||'STARDUST'
  api.css('button{display:block;width:100%;height:100%;background:none;border:0;padding:0;cursor:pointer;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Raise the marquee for '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},stage).getContext('2d')
  const night='#33272c', brass='#ffb944', font='400 148px '+p.font
  let W,H,step=0,letters=[],roof,slope,cap,depth
  const wrap=v=>Math.min(1,Math.max(0,v))
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function burst(x,y,r,angle,col) {
    c.save();c.translate(x,y);c.rotate(angle)
    c.beginPath()
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, len=i%2?r*.17:i%4?r*.58:r
      c.lineTo(Math.cos(a)*len,Math.sin(a)*len)
    }
    c.closePath();c.fillStyle=col;c.fill();c.restore()
  }
  function size(w,h) {
    if(!w||!h)return
    let d=Math.min(2,1750/w,1560/h)
    W=c.canvas.width=Math.max(1,Math.round(w*d));H=c.canvas.height=Math.max(1,Math.round(h*d))
    c.font=font
    const capM=c.measureText('H').actualBoundingBoxAscent||113
    const limit=Math.max(9,Math.round(Math.sqrt(title.length*W/H*4.9)))
    const rows=[]
    for(let word of title.split(' ')){
      const chars=Array.from(word)
      if(rows.length&&rows.at(-1).length+chars.length+1<=limit)rows.at(-1).push(' ',...chars)
      else {
        const length=Math.ceil(chars.length/Math.ceil(chars.length/limit))
        while(chars.length)rows.push(chars.splice(0,length))
      }
    }
    const widths=rows.map(line=>line.map(g=>c.measureText(g).width+capM*.086))
    const maxW=Math.max(...widths.map(line=>line.reduce((a,b)=>a+b,0)),1)
    const sx=Math.min(.87*W/maxW,1.35*H*.37/(capM*rows.length))
    cap=Math.min(H*.372/(1+(rows.length-1)*1.24),sx*capM*1.52)
    const lineH=cap*1.24
    roof=.565*H+.41*(cap+(rows.length-1)*lineH)
    slope=-Math.min(.113*H/W,.127)
    depth=Math.min(W*.0093,cap*.063)
    letters=[]
    rows.forEach((line,r)=>{
      let x=-widths[r].reduce((a,b)=>a+b,0)*sx*.5
      line.forEach((g,j)=>{
        const advance=sx*widths[r][j]
        if(g!==' ')letters.push({x:x+advance*.5,y:-.227*cap-(rows.length-1-r)*lineH,sx,sy:cap/capM,g})
        x+=advance
      })
    })
    seek(step)
  }
  function seek(t) {
    step=t
    if(!W)return
    const pulse=Math.sin(Math.PI*t), q=Math.min(W,H)
    rect(p.paper,0,0,W,H)
    const light=c.createLinearGradient(0,0,0,H*.82)
    light.addColorStop(0,'#1c285318');light.addColorStop(1,'#fffae456')
    rect(light,0,0,W,H)
    const starX=.766*W, starY=roof+slope*(starX-W/2)+letters[0].y-cap-.089*q
    burst(starX,starY,.114*q*(1+.19*pulse),Math.PI*.56+Math.PI*2*t,p.ink)
    burst(starX,starY,.069*q,Math.PI*.56+Math.PI*2*t,p.accent)
    burst(W*.845,starY-.034*q,.038*q,.32-2*Math.PI*t,p.ink)
    burst(W*.156,starY+.102*q,.054*q,.21-Math.PI*t,p.ink)
    c.save()
    c.transform(1,slope,0,1,W*.5,roof)
    const beam=Math.max(1,Math.min(cap*.032,W*.006))
    const top=letters[0].y
    // A cross brace sits behind the descenders on each line.
    for(let y=top;y<0;y+=1.24*cap){
      rect(night,-.421*W,y+cap*.04,.84*W,beam*1.32)
      rect(p.ink,-.421*W,y+cap*.04,.84*W,beam*.32)
    }
    for(let j=0;j<7;j++){
      rect(night,(j-3)*W*.13,top+cap*.04,beam*.84,-top)
      rect(p.accent,(j-3)*W*.13,top+cap*.04,beam*.28,-top)
    }
    c.font=font;c.textAlign='center';c.lineJoin='round'
    letters.forEach(({x,y,g,sx,sy},i)=>{
      const u=wrap((t-.53*i/Math.max(1,letters.length-1))/.47)
      const sink=wrap(u/.38), rise=wrap((u-.38)/.62)
      const drop=sink*sink*(3-2*sink)-(1+2.67*(rise-1)**3+1.67*(rise-1)**2)
      const offset=drop*Math.min(cap*.99,-y+cap*.84)
      c.save();c.beginPath();c.rect(-W,y-1.42*cap,W*2,cap*1.63);c.clip()
      c.translate(x,y+offset);c.scale(sx,sy)
      const stroke=3.8
      c.strokeStyle=night;c.lineWidth=stroke
      c.strokeText(g,depth/sx,depth*.72/sy)
      c.fillStyle=p.accent
      const n=Math.max(2,Math.ceil(depth/1.5))
      for(let j=n;j>=0;j--)c.fillText(g,j/n*depth/sx,j/n*depth*.72/sy)
      c.lineWidth=stroke*1.27;c.strokeStyle=p.accent;c.strokeText(g,0,0)
      c.fillStyle=p.ink;c.fillText(g,0,0)
      c.restore()
    })
    // The soffit recedes from the front row of bulbs.
    const band=Math.min(H*.132,W*.124)
    rect(night,-W,-beam,W*2,H)
    rect(p.ink,-W,0,W*2,band*.13)
    rect(p.accent,-W,band*.13,W*2,band*.8)
    rect(brass,-W,band*.87,W*2,band*.055)
    const count=Math.max(9,Math.ceil(W/(band*.52)))
    for(let j=0;j<count+2;j++){
      const x=-W/2+(j-.5)*W/count
      const lit=Math.cos((j/count*3-t*6)*Math.PI*2)>-.59
      for(const [dy,r,col] of [[.539,.187,night],[.503,.146,lit?p.ink:brass],[.467,.061,lit?'#fff':p.ink]]){
        c.beginPath();c.arc(x,dy*band,r*band,0,Math.PI*2);c.fillStyle=col;c.fill()
      }
    }
    rect('#532329',-W,band*1.13,W*2,H)
    c.transform(1,0,-.8,1,0,band*1.13)
    for(let i=-6;i<12;i++){
      rect(night,W*i/9,0,W*.019,H)
      rect('#9c453d',W*i/9,0,W*.004,H)
    }
    c.restore()
  }
  const play=()=>api.tween(p.duration,seek)
  api.on(stage,'click',play)
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((step+(e.key==='ArrowRight'?.025:.975))%1)
  })
  api.resize(size)
  root.ownerDocument.fonts?.load(font,title).then(()=>{if(!api.signal.aborted)size(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
