export const meta={
  id:'stadium-cells',title:'Stadium cells',kind:'text',
  tags:['lcd','alphabet','concert','segment'],
  use:'Spell a set title in a purpose-built, slanted liquid-crystal alphabet.',
  interaction:'Tap a character to send a voltage pulse out from it. Press Enter to sweep left to right. The arrow keys step the pulse.',
  ratio:2.08,
  defaults:{text:'REPLAY',paper:'#cce957',ink:'#1a261b',accent:'#fa4928',font:'IBM Plex Mono, monospace',duration:2200}
}

// Clockwise perimeter, split waist, then six diagonals and verticals from the waist.
const wires=[
  [0,0,60,0],[60,0,60,49],[60,49,60,98],[0,98,60,98],[0,49,0,98],[0,0,0,49],
  [0,49,30,49],[30,49,60,49],[0,0,30,49],[30,0,30,49],[60,0,30,49],
  [60,98,30,49],[30,98,30,49],[0,98,30,49]
]
const key={
  A:'0124567',B:'012379c',C:'0345',D:'01239c',E:'034567',F:'04567',G:'023457',
  H:'124567',I:'039c',J:'1234',K:'456ab',L:'345',M:'12458a',N:'12458b',O:'012345',
  P:'014567',Q:'012345b',R:'014567b',S:'023567',T:'09c',U:'12345',V:'45ad',
  W:'1245bd',X:'8abd',Y:'8ac',Z:'03ad',
  0:'012345ad',1:'12',2:'013467',3:'012367',4:'12567',5:'023567',6:'0234567',7:'012',
  8:'01234567',9:'0123567','-':'67','+':'679c','/':'ad',' ':'','_':'3','=':'367','*':'678abd'
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().replace(/\s+/g,' ').toUpperCase()||'REPLAY'
  api.css('button{position:absolute;inset:0;padding:0;border:0;background:transparent;cursor:pointer;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const board=api.el('button',{type:'button','aria-label':'Light up '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},board).getContext('2d')
  const face='700 100px '+p.font
  let W,H,layout=[],xUnit,yUnit,origin=0,position=0
  const alternate=p.font!==meta.defaults.font
  function fit(w,h){
    if(!w||!h)return
    const scale=Math.min(2.2,1800/w,1440/h)
    W=c.canvas.width=Math.max(1,Math.round(w*scale));H=c.canvas.height=Math.max(1,Math.round(h*scale))
    c.font=face
    const copy=Array.from(title),n=copy.length
    const count=n<=8?n:Math.max(1,Math.ceil(n/Math.max(1,Math.round(Math.sqrt(n*H/(2.4*W))))))
    const rows=[]
    for(let i=0;i<n;){
      while(copy[i]===' ')i++
      if(i>=n)break
      let end=Math.min(n,i+count)
      if(end<n&&copy[end]!==' '){
        const space=copy.lastIndexOf(' ',end)
        if(space>i+.45*count)end=space
      }
      rows.push(copy.slice(i,end));i=end
    }
    const size=g=>g===':'||g==='.'?36:g===' '?45:86
    const widths=rows.map(row=>row.map(size).reduce((a,b)=>a+b,0))
    xUnit=Math.min(.906*W/Math.max(...widths),H*.8/(rows.length*134))
    yUnit=Math.min(H*.72/(rows.length*134-24),xUnit*1.78)
    layout=[]
    for(const [i,row] of rows.entries()){
      let x=(W-widths[i]*xUnit)/2
      for(const g of row){
        const cx=x+.5*size(g)*xUnit, cy=.5*H+134*yUnit*(i-(rows.length-1)/2)
        const box=c.measureText(g)
        layout.push({g,cx,cy,box,seq:key[g]})
        x+=size(g)*xUnit
      }
    }
    seek(position)
  }
  function segment(index){
    const [x,y,a,b]=wires[index]
    const len=Math.hypot(a-x,b-y)
    const inset=index<6?1.12:index<8?1.4:index===9||index===12?6.6:9.1
    const wide=index<8?6.34:index===9||index===12?5.64:5
    c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x))
    c.beginPath()
    c.moveTo(inset,0);c.lineTo(inset+wide,-wide);c.lineTo(len-inset-wide,-wide)
    c.lineTo(len-inset,0);c.lineTo(len-inset-wide,wide);c.lineTo(inset+wide,wide)
    c.closePath();c.fill();c.restore()
  }
  function seek(t){
    position=t
    if(!W)return
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const polar=c.createLinearGradient(0,0,W,H*.33)
    for(const [x,a] of [[0,'#0000001a'],[.11,'#ffffff08'],[.5,'#ffffff02'],[.502,'#ffffff14'],[.7,'#ffffff0d'],[.703,'#00000002'],[1,'#0000001e']])polar.addColorStop(x,a)
    c.fillStyle=polar;c.fillRect(0,0,W,H)
    const span=Math.max(.5,origin,1-origin)
    c.font=face
    for(const [idx,{g,cx,cy,box,seq}] of layout.entries()){
      if(g===' ')continue
      const lag=Math.abs(idx/Math.max(1,layout.length-1)-origin)/span
      const u=(t-.55*lag)/.45
      const bright=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,u))))
      c.save()
      c.setTransform(xUnit,0,-.106*xUnit,yUnit,cx-xUnit*(30-49*.106),cy-yUnit*49)
      if(!alternate&&seq!=null){
        for(let index=0;index<wires.length;index++){
          const set=seq.includes(index.toString(16))
          const f=u*1.32-.32*((index*5+idx)%14)/13
          const current=f>0&&f<1
          // Dark traces stay visible between pulses, including the unpowered contacts.
          const k=current?Math.sin(f*Math.PI):0
          const power=set?1-.90*k*k:.074+.86*k*k
          c.fillStyle=p.ink;c.globalAlpha=power*.15
          c.save();c.translate(.35,1.52);segment(index);c.restore()
          c.globalAlpha=power;segment(index)
          if(current){
            c.globalAlpha=(set?1:.8)*Math.sin(f*Math.PI)**6
            c.fillStyle=p.accent;segment(index)
          }
        }
      } else {
        const height=box.actualBoundingBoxAscent+box.actualBoundingBoxDescent||100
        const width=box.actualBoundingBoxLeft+box.actualBoundingBoxRight||60
        const mark=g===':'||g==='.'
        c.translate(30,mark?59:49)
        c.scale((mark?14:71)/width,(mark?g===':'?62:14:108)/height)
        c.fillStyle=p.ink;c.fillText(g,box.actualBoundingBoxLeft-width/2,box.actualBoundingBoxAscent-height/2)
        c.globalAlpha=bright;c.fillStyle=p.accent;c.fillText(g,box.actualBoundingBoxLeft-width/2,box.actualBoundingBoxAscent-height/2)
      }
      c.restore()
    }
    // A continuous rail of sloped LCD bars follows the scan, including between words.
    const bottom=layout.at(-1).cy+69*yUnit
    const count=Math.max(12,Math.min(96,Math.round(W/(xUnit*9.8))))
    const pitch=W*.876/count
    c.save();c.translate(.062*W,bottom);c.transform(1,0,-.12,1,0,0)
    for(let i=0;i<count;i++){
      const delta=Math.abs(i/count-origin)/span
      const a=Math.max(0,1-Math.abs(t-.55*delta-.222)/.105)
      const active=a>.12||i>=count*.862
      c.fillStyle=active?p.accent:p.ink;c.globalAlpha=active?1:.24
      c.fillRect(i*pitch,0,pitch*.78,Math.min(yUnit*5,H*.03)*(1+1.6*a))
    }
    c.restore()
  }
  function play(){origin=0;api.tween(p.duration,seek)}
  api.on(board,'click',e=>{
    if(!e.detail)return play()
    const box=board.getBoundingClientRect()
    const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height
    const distances=layout.map(({cx,cy})=>Math.hypot(x-cx,y-cy))
    origin=distances.indexOf(Math.min(...distances))/Math.max(1,layout.length-1)
    api.tween(p.duration,seek)
  })
  api.on(board,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((position+(e.key==='ArrowRight'?.04:.96))%1)
  })
  api.resize(fit)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
