export const meta={
  id:'night-minims',title:'Night minims',kind:'text',
  tags:['blackletter','broad nib','textura'],
  use:'Cut a blackletter title into beveled strokes with a traveling wedge of red.',
  interaction:'Tap the lettering or press Enter to turn the broad edge. Left and right arrows set its angle.',
  ratio:2,
  defaults:{text:'Nacht',paper:'#17161b',ink:'#f7f1e4',accent:'#ff4633',font:'Newsreader, Georgia, serif',edge:1,duration:2450}
}
// Each run records the centre of a flat nib. Minims share a narrow diamond terminal.
const cuts={
  a:[53,'6 47 20 34 39 42 39 91 47 97 52 90/35 59 12 70 12 91 21 98 39 84'],
  b:[52,'4 10 14 2 14 89 29 98 44 87 44 41 35 33 14 48'],
  c:[42,'37 43 23 34 12 43 12 88 25 98 41 85'],
  d:[52,'16 7 42 36 42 86 27 98 11 89 11 44 25 34 42 43'],
  e:[48,'11 69 40 51 24 34 11 43 11 87 25 98 43 85'],
  f:[36,'10 124 14 15 27 3 39 10/1 47 33 47'],
  g:[53,'44 31 39 43 23 34 11 45 11 89 20 97 39 84/39 41 39 117 23 129 7 120'],
  h:[54,'3 10 13 3 13 96/13 49 32 34 43 43 43 94 32 111'],
  i:[27,'2 41 10 34 15 40 15 90 22 96 28 90/9 13 17 20'],
  j:[27,'2 41 10 34 15 40 15 117 3 128 -8 120/9 13 17 20'],
  k:[53,'3 10 13 3 13 96/13 66 40 37/19 60 41 78 41 91 49 98 53 91'],
  l:[29,'3 10 13 3 13 89 21 98 29 90'],
  m:[83,'2 41 10 34 15 41 15 96/15 50 34 34 43 42 43 96/43 50 62 34 71 42 71 90 78 97 84 90'],
  n:[55,'2 41 10 34 15 41 15 96/15 50 34 34 43 42 43 90 50 97 56 90'],
  o:[52,'12 44 26 34 41 42 41 87 27 98 12 90 12 44'],
  p:[53,'1 41 9 34 14 41 14 125/14 49 32 34 43 42 43 88 29 98 14 90'],
  q:[52,'44 31 40 42 24 34 11 45 11 89 20 97 40 84/40 41 40 125'],
  r:[43,'2 41 10 34 15 41 15 89 24 97 31 90/15 51 31 34 41 42'],
  s:[44,'37 40 24 34 11 44 11 59 34 72 34 88 21 98 6 90/7 79 37 52'],
  t:[37,'3 29 13 19 13 88 23 98 35 88/2 43 35 43'],
  u:[55,'2 41 9 34 14 41 14 90 23 98 42 83/42 38 42 90 50 97 56 90'],
  v:[54,'1 41 8 34 14 41 14 89 27 98 43 83 43 42 36 34'],
  w:[83,'1 41 8 34 14 41 14 89 27 98 42 83 42 38/42 82 56 98 71 84 71 42 64 34'],
  x:[52,'2 41 9 34 15 41 40 90 47 97 54 90/45 37 9 96'],
  y:[54,'2 41 9 34 14 41 14 90 23 98 42 83/42 38 42 117 26 129 9 120'],
  z:[46,'5 46 14 35 38 41 9 91 30 88 38 96 26 123 12 129 1 121'],
  ß:[58,'4 10 13 4 13 119/13 17 30 3 43 13 43 31 28 45 47 59 47 85 34 98 26 91'],
  A:[73,'3 97 37 6 62 88 70 96 77 88/8 70 56 54/2 88 19 96'],
  B:[72,'5 23 25 4 57 10 61 34 36 50 59 57 61 79 43 97 15 87 15 25/31 11 31 90'],
  C:[67,'63 15 38 5 15 25 15 77 37 97 62 78/35 11 35 82'],
  D:[75,'3 21 25 4 61 24 61 78 38 97 15 86 15 28/33 12 33 90'],
  E:[68,'63 15 38 5 15 25 15 77 37 97 62 78/34 12 34 82/10 55 54 44'],
  F:[66,'3 20 23 4 57 11 66 3/26 10 26 82 12 97 -1 90/9 57 53 46'],
  G:[76,'64 15 40 5 15 25 15 77 37 97 62 78 62 50 45 56/34 12 34 82'],
  H:[79,'1 14 12 5 20 14 20 83 8 96/70 4 59 15 59 84 69 97 77 88/6 64 71 40'],
  I:[44,'4 15 16 5 28 12 28 82 15 96 1 87/11 37 12 72'],
  J:[47,'5 15 17 5 31 13 31 100 14 117 -5 109/14 36 14 87'],
  K:[79,'2 14 15 5 22 14 22 84 10 97/8 61 35 52 69 7/35 52 60 87 72 96 78 87'],
  L:[67,'1 20 22 4 30 12 30 74 9 91 31 88 53 97 66 84/12 33 12 70'],
  M:[104,'2 16 14 5 22 14 22 82 11 97/22 23 42 5 53 14 53 92/53 23 73 5 84 14 84 85 95 97 103 87'],
  N:[85,'0 17 13 5 24 13 24 82 10 97/27 20 63 91/80 5 65 15 65 94/10 32 10 69'],
  O:[78,'16 24 39 5 62 23 62 78 39 97 16 78 16 24/35 11 35 82'],
  P:[71,'3 20 25 4 58 16 58 49 40 62 24 54/23 10 23 83 10 96'],
  Q:[78,'16 24 39 5 62 23 62 78 39 97 16 78 16 24/35 11 35 82/38 74 65 106 76 99'],
  R:[75,'3 20 25 4 58 16 58 43 26 56/23 10 23 83 10 96/36 53 60 87 71 96 78 87'],
  S:[65,'59 15 39 5 15 20 15 43 49 61 49 81 30 97 5 84/7 70 57 36'],
  T:[72,'1 22 20 4 54 13 72 4/39 12 39 80 21 96 5 86/23 29 23 70'],
  U:[81,'0 16 12 5 19 13 19 79 39 96 62 78 62 14 73 5/33 20 33 79/62 75 70 96 78 87'],
  V:[78,'1 15 12 5 19 13 40 96 69 9'],
  W:[108,'1 15 12 5 19 13 31 96 54 20 73 96 98 9'],
  X:[79,'2 17 13 5 26 13 57 87 69 97 79 88/67 6 12 96'],
  Y:[76,'1 15 13 5 20 13 39 52 65 7/39 52 39 84 23 96 10 87'],
  Z:[69,'3 23 17 5 57 12 10 90 32 84 53 96 64 85/13 57 54 46']
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{border:none;background:none;cursor:pointer;padding:0}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Turn the chisel of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d')
  const weight=Math.min(1.3,Math.max(.5,Number(p.edge)||1))
  const glyphs=[]
  let zoom=1,state=1
  // A small mark is another cut of the same flat nib. An unlisted mark
  // goes through the browser shaper with its whole line, including joined scripts.
  const marks={
    '\u0300':[[-8,-8,5,5]],'\u0301':[[8,-8,-5,5]],
    '\u0302':[[-13,4,0,-7,13,4]],'\u030c':[[-13,-7,0,4,13,-7]],
    '\u0303':[[-15,3,-8,-4,7,3,14,-4]],'\u0304':[[-13,0,13,0]],
    '\u0308':[[-11,-3,-6,3],[5,-3,10,3]],
    '\u0327':[[1,0,-4,7,6,12,0,20,-9,18]]
  }
  const face='700 111px '+p.font
  function native(ch){
    const rtl=/^[^\p{L}]*[\u0590-\u08ff]/u.test(ch)
    ctx.direction=rtl?'rtl':'ltr'
    const box=ctx.measureText(ch)
    const rise=box.actualBoundingBoxAscent||84,fall=box.actualBoundingBoxDescent||0
    const scale=Math.min(1,150/Math.max(1,rise+fall))
    const left=Math.max(0,box.actualBoundingBoxLeft||0)
    const width=scale*(left+Math.max(box.width,box.actualBoundingBoxRight||0))
    return {ch,rtl,scale,width:width+7,left:scale*left,base:Math.max(rise*scale-23,Math.min(97,129-fall*scale))}
  }
  function letter(ch){
    if(/^[0-9.,&'’!?:;-]$/u.test(ch))return native(ch)
    const [base,mark,...more]=Array.from(ch)
    if(!cuts[base]||more.length||(mark&&!marks[mark])||(mark==='\u0327'&&!/[Cc]/.test(base)))return null
    const [width,drawing]=cuts[base]
    const paths=drawing.split('/').map(path=>path.split(' ').map(Number))
    if(mark&&(base==='i'||base==='j'))paths.pop()
    const body=paths.length
    if(mark){
      const y=mark==='\u0327'?98:/[A-Zbdfhklt]/.test(base)?-13:14
      for(const path of marks[mark])paths.push(path.map((v,i)=>v+(i%2?y:width/2)))
    }
    return {width:width+7,paths,body}
  }
  let W=0,H=0
  function fit(w,h){
    if(!w||!h)return
    W=w;H=h
    const ratio=Math.min(2.4,2220/w,1650/h)
    canvas.width=w*ratio;canvas.height=h*ratio
    ctx.font=face;ctx.textAlign='left'
    const rows=[],limit=Math.max(248,394*Math.sqrt(w/h))
    glyphs.length=0
    for(const text of copy.split(/\r?\n/)){
      if(!text.trim()){rows.push({row:[],span:0});continue}
      const words=text.trim().split(/\s+/u).map(token=>
        token.normalize('NFD').match(/\P{M}\p{M}*|\p{M}+/gu).map(letter))
      if(words.some(word=>word.includes(null))){
        const run=native(text)
        rows.push({row:[{...run,x:0}],span:run.width})
        continue
      }
      let row=[],span=0
      const emit=()=>{rows.push({row,span});row=[];span=0}
      for(const word of words){
        if(span&&span+25+word.reduce((n,g)=>n+g.width,0)>limit)emit()
        if(span)span+=25
        for(const glyph of word){
          row.push({...glyph,x:span});span+=glyph.width
        }
      }
      emit()
    }
    const step=rows.some(r=>r.row.some(g=>g.paths&&g.paths.length>g.body))?184:166
    let halfW=1,halfH=rows.length*step/2
    rows.forEach(({row,span},i)=>{
      halfW=Math.max(halfW,span/2+9)
      for(const item of row){
        const x=item.x-(span-7)/2,y=(i-(rows.length-1)/2)*step-53
        glyphs.push({...item,x,y})
        for(const path of item.paths||[]){
          for(let j=0;j<path.length;j+=2){
            halfW=Math.max(halfW,Math.abs(x+path[j])+11)
            halfH=Math.max(halfH,Math.abs(y+path[j+1])+14)
          }
        }
      }
    })
    zoom=Math.min(canvas.width*.909/(2*halfW),canvas.height*.97/(2*halfH))
    seek(state)
  }
  function facet(x,y,u,v,a,b,side){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
    ctx.lineTo(u+a*side,v-b*side);ctx.lineTo(x+a*side,y-b*side)
    ctx.closePath();ctx.fill()
  }
  function seek(t){
    state=t;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(zoom,0,0,zoom,canvas.width/2,canvas.height/2)
    ctx.font=face;ctx.textAlign='left'
    glyphs.forEach(({x,y,paths,ch,scale,rtl,left,base,width,body},index)=>{
      const offset=.44*index/Math.max(1,glyphs.length-1)
      ctx.save();ctx.translate(x,y)
      if(!paths){
        ctx.direction=rtl?'rtl':'ltr'
        const u=Math.max(0,Math.min(1,(t-offset)/.56))
        ctx.fillStyle=p.ink
        if(u>0&&u<1){
          const mid=(rtl?1-u:u)*(width+36)-18
          const glint=ctx.createLinearGradient(mid-18,0,mid+18,0)
          glint.addColorStop(0,p.ink);glint.addColorStop(.5,p.accent);glint.addColorStop(1,p.ink)
          ctx.fillStyle=glint
        }
        ctx.translate(left,base);ctx.scale(scale,scale);ctx.fillText(ch,0,0)
        ctx.restore();return
      }
      paths.forEach((path,j)=>{
        for(let i=0;i<path.length-2;i+=2){
          const u=Math.min(1,Math.max(0,(t-offset-.07*(j%3)-.007*i)/.33))
          const turn=Math.sin(Math.PI*u)**2
          const nib=weight*(j>=body ? .69 : 1)
          const a=(7.85-4.9*turn)*nib,b=(5.2+5.1*turn)*nib
          const px=path[i],py=path[i+1],qx=path[i+2],qy=path[i+3]
          const stamp=Math.abs(qx-px)<12&&Math.abs(qy-py)<13
          ctx.strokeStyle=p.ink;ctx.lineWidth=2.2
          ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(qx,qy);ctx.stroke()
          ctx.fillStyle=p.ink
          facet(px,py,qx,qy,a,b,-1)
          facet(px,py,qx,qy,a,b,1)
          ctx.fillStyle=p.accent
          const wedge=Math.max(stamp?.92:.15,turn)
          facet(px,py,qx,qy,a,b,wedge)
        }
      })
      ctx.restore()
    })
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();api.stop();seek(Math.max(0,Math.min(1,state+(e.key==='ArrowRight'?.04:-.04))))
    }
  })
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted&&glyphs.some(g=>g.ch))fit(W,H)})
  return {seek,play}
}
