export const meta = {
  id:'quill-current',title:'Quill current',kind:'text',
  tags:['copperplate','signature','script'],
  use:'Sign a name in a sloped copperplate hand with a long returning flourish.',
  interaction:'Tap to write the signature or press Enter. Arrow keys move the nib.',
  ratio:2.08,
  defaults:{text:'Silber',paper:'#123d36',ink:'#ffeed7',accent:'#ff7561',font:'Instrument Serif, Georgia, serif',pressure:1,duration:2650}
}

// Coordinates in pen space, baseline 100. A slash denotes lifting the nib.
const hand = {
 a:[52,'M0 81Q4 77 9 71/M43 52C27 26 0 57 6 88C9 111 33 97 43 57/M45 44Q31 134 52 81'],
 b:[53,'M0 81C46 40 29 -15 16 7C12 15 11 77 9 97C3 52 49 17 45 68C42 103 20 109 16 91Q26 104 53 81'],
 c:[44,'M0 81Q4 77 9 71/M34 59Q43 30 18 47C-6 69 -1 126 44 81'],
 d:[52,'M0 81Q4 77 9 71/M42 54C36 32 7 42 5 80C3 120 37 96 42 52L48 0Q26 139 52 81'],
 e:[46,'M0 81C42 64 42 37 24 45C-4 60 -3 132 46 81'],
 f:[37,'M0 81C23 60 41 -8 28 1C13 3 14 74 13 111C11 168 -9 145 8 103Q19 89 37 81/M-1 48L38 44'],
 g:[52,'M0 81Q4 77 9 71/M42 55C31 23 0 56 5 89C11 114 40 90 44 45L39 115C36 163 -9 151 12 127Q20 118 52 81'],
 h:[54,'M0 81C25 51 39 -5 22 3Q13 5 9 100C12 45 52 18 42 71Q33 119 54 81'],
 i:[26,'M0 81Q16 30 14 49C4 102 9 113 26 81/M17 18L15 25'],
 j:[28,'M0 81Q18 32 17 46L15 119C14 156 -21 149 -4 127Q14 108 28 81/M17 18L15 25'],
 k:[51,'M0 81C26 52 39 -12 23 4Q13 12 9 100C14 50 42 32 42 54Q40 67 18 73C36 68 27 122 51 81'],
 l:[29,'M0 81C31 43 33 -14 18 5C11 13 8 58 10 87Q13 113 29 81'],
 m:[83,'M0 81Q15 16 10 61L9 99C16 39 48 22 41 74L39 99C46 40 77 27 72 62Q59 127 83 81'],
 n:[56,'M0 81Q17 14 11 64L9 99C20 37 51 24 44 71Q35 123 56 81'],
 o:[52,'M37 46C9 33 -3 87 12 97C33 113 50 72 40 50C26 30 29 99 52 81'],
 p:[53,'M0 81Q14 34 13 47L7 142/M11 82C27 27 54 35 44 74C39 106 18 105 18 92Q28 106 53 81'],
 q:[51,'M0 81Q4 77 9 71/M42 54C24 21 -3 65 7 93C16 111 39 88 45 45L40 144Q31 116 51 81'],
 r:[41,'M0 81Q15 61 15 44Q15 31 8 48Q7 57 29 54C21 101 29 109 41 81'],
 s:[44,'M0 81Q20 56 23 44C26 35 12 36 20 56C60 103 -1 110 6 87Q22 112 44 81'],
 t:[34,'M0 81Q4 77 9 71/M22 17C12 55 -2 137 34 81/M-2 48L40 44'],
 u:[54,'M0 81Q13 27 12 50C-1 134 37 96 44 45Q32 132 54 81'],
 v:[47,'M0 81Q10 19 10 63C9 146 48 66 40 47Q35 81 47 81'],
 w:[79,'M0 81Q12 20 11 57C3 126 34 102 39 47Q31 132 63 84Q83 48 67 45Q63 80 79 81'],
 x:[50,'M-5 64C27 5 16 147 50 81/M43 44Q29 68 3 98'],
 y:[54,'M0 81Q11 36 12 48C-3 130 40 99 44 45L39 118C36 158 -5 147 9 130Q39 105 54 81'],
 z:[48,'M0 63Q8 33 42 48L10 93C35 67 49 102 29 130C-5 170 -17 118 48 81'],
 ß:[61,'M0 81C17 64 5 7 32 6Q69 8 26 50C73 58 46 120 21 93Q15 83 28 89Q41 105 61 81'],
 A:[84,'M-17 84Q-16 120 9 86L61 5Q64 -3 63 10L63 81Q66 113 90 81/M7 69Q23 63 81 65'],
 B:[84,'M12 32C34 -15 107 1 77 35Q66 46 30 49C120 32 73 123 7 92/M35 6L20 95'],
 C:[78,'M74 32C104 -7 32 -17 13 61C2 116 63 110 81 72'],
 D:[87,'M17 29C74 -45 133 78 47 97Q9 106 2 85Q18 111 33 6'],
 E:[70,'M66 27C92 -7 4 -9 28 35Q34 42 51 44C-37 45 17 133 76 80'],
 F:[74,'M-5 29C13 -5 59 21 84 -1/M49 9C33 56 35 111 3 98Q-14 91 0 78/M12 57L68 49'],
 G:[85,'M77 31C113 -17 12 -9 11 67C11 111 59 111 68 61L60 112C53 152 -1 140 30 117L91 81/M49 63L88 57'],
 H:[92,'M-6 35C15 26 44 -36 32 27L15 98/M14 65C43 32 64 82 90 31Q102 -5 88 4C70 16 64 146 101 81'],
 I:[49,'M-8 32C4 4 58 3 58 6Q40 3 32 44C18 135 -21 92 -4 85Q8 82 20 92Q37 109 57 81'],
 J:[66,'M3 31Q31 -1 77 5Q57 11 48 81C33 173 -26 144 -1 117Q15 104 73 81'],
 K:[84,'M-5 29Q37 -23 30 21L14 99/M91 9C68 -3 58 45 22 51C59 35 50 139 93 81'],
 L:[72,'M-6 91C34 93 75 -20 40 6C17 17 33 107 1 100C-9 85 19 91 38 98Q78 113 81 81'],
 M:[114,'M-10 91Q7 125 35 7L42 95L93 5Q72 143 122 81'],
 N:[94,'M-10 92Q14 121 34 5L68 98Q85 -17 107 7'],
 O:[87,'M71 12C26 -21 -16 97 38 99C84 101 102 -4 56 10Q43 15 46 32'],
 P:[82,'M-2 28C19 -7 86 -11 80 25Q75 61 30 53/M34 10L17 99'],
 Q:[89,'M72 12C28 -18 -14 97 36 99C85 102 107 1 52 7/M19 88Q44 77 69 108Q89 130 103 102'],
 R:[86,'M-3 27C26 -11 98 -1 73 34Q59 51 27 48C64 37 53 136 95 81/M34 9L15 98'],
 S:[83,'M76 30C104 -6 33 -3 23 18C7 46 94 58 65 87C42 113 -17 89 7 69Q15 62 22 71'],
 T:[75,'M-8 29C12 -11 55 27 90 2/M52 10Q34 119 8 97Q-3 88 7 80'],
 U:[89,'M-7 29Q32 -16 29 15C-10 148 66 106 81 4Q48 145 98 81'],
 V:[79,'M-11 24Q22 -11 25 14L32 98C49 61 111 -18 66 11'],
 W:[114,'M-8 26Q25 -17 24 18L23 99L69 5L68 99Q144 -14 102 11'],
 X:[84,'M-3 23C34 -46 41 154 92 81/M92 10Q81 -1 57 32L-2 101'],
 Y:[86,'M-4 22Q29 -16 25 17C1 108 53 75 78 5L57 106C47 153 -4 137 15 117L95 81'],
 Z:[79,'M-4 31C15 -11 48 19 82 4L0 99Q35 85 59 103Q81 118 93 82']
}

export function mount(root,p,api) {
  const name=String(p.text||meta.defaults.text).normalize('NFC').trim()||meta.defaults.text
  api.css('button{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer}canvas{display:block;width:100%;height:100%}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Write '+name},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button), pen=canvas.getContext('2d')
  const measure=api.svg('path'),cache=new Map()
  const pressure=Math.min(1.7,Math.max(.45,Number(p.pressure)||1))
  function sample(d) {
    if(cache.has(d))return cache.get(d)
    measure.setAttribute('d',d)
    const length=measure.getTotalLength(), n=Math.max(2,Math.ceil(length/1.6)),points=[]
    for(let i=0;i<=n;i++) {
      const q=measure.getPointAtLength(i/n*length)
      points.push({x:q.x+(100-q.y)*.245,y:q.y})
    }
    const edge=points.map(({x,y},i)=>{
      const a=points[Math.max(0,i-1)], b=points[Math.min(n,i+1)]
      const dx=b.x-a.x,dy=b.y-a.y,mag=Math.hypot(dx,dy)||1
      const w=(.95+4.12*Math.pow(Math.max(0,(dy-.18*dx)/mag),1.25)*pressure)*(.27+.73*Math.min(1,i*.38,(n-i)*.38))
      return [x-dy/mag*w,y+dx/mag*w,x+dy/mag*w,y-dx/mag*w]
    })
    cache.set(d,{edge,length})
    return cache.get(d)
  }
  function trace(edge,n) {
    pen.beginPath()
    for(let k=0;k<=n;k++)pen.lineTo(edge[k][0],edge[k][1])
    for(let k=n;k>=0;k--)pen.lineTo(edge[k][2],edge[k][3])
    pen.closePath();pen.fill()
  }
  // Use the copperplate pen for marks with known placement. A name with
  // other marks or a joining script goes through the native shaper as a unit.
  const accents={
    '\u0300':(x,y)=>['M'+(x-9)+' '+(y-13)+'l14 14'],
    '\u0301':(x,y)=>['M'+(x+8)+' '+(y-13)+'l-13 14'],
    '\u0302':(x,y)=>['M'+(x-12)+' '+(y+1)+'l12 -14 12 14'],
    '\u030c':(x,y)=>['M'+(x-12)+' '+(y-13)+'l12 14 12 -14'],
    '\u0303':(x,y)=>['M'+(x-15)+' '+(y-1)+'c7 -22 22 13 30 -9'],
    '\u0304':(x,y)=>['M'+(x-14)+' '+(y-6)+'h28'],
    '\u0308':(x,y)=>[-10,10].map(dx=>'M'+(x+dx)+' '+(y-5)+'l-1 6'),
    '\u0327':x=>['M'+x+' 98l-5 8c14 -2 9 19 -10 14']
  }
  const face='italic 100px '+p.font
  function native(ch){
    const rtl=/^[^\p{L}]*[\u0590-\u08ff]/u.test(ch)
    pen.direction=rtl?'rtl':'ltr'
    const box=pen.measureText(ch)
    const rise=box.actualBoundingBoxAscent||84,fall=box.actualBoundingBoxDescent||0
    const size=Math.min(1,148/Math.max(1,rise+fall))
    const left=Math.max(0,box.actualBoundingBoxLeft||0)
    const advance=size*(left+Math.max(box.width,box.actualBoundingBoxRight||0))+6
    return {ch,rtl,size,advance,left:3+size*left,base:Math.max(rise*size-22,Math.min(100,126-fall*size))}
  }
  function letter(ch){
    if(/^[0-9.,&'’!?:;-]$/u.test(ch))return native(ch)
    const [letter,mark,...more]=Array.from(ch)
    if(!hand[letter]||more.length||(mark&&!accents[mark])||(mark==='\u0327'&&!/[Cc]/.test(letter)))return null
    const [advance,paths]=hand[letter]
    return {letter,mark,advance,paths}
  }
  let strokes=[],total=0,state=1,scale=1,W=0,H=0
  function layout(w,h) {
    if(!w||!h)return
    W=w;H=h
    const ratio=Math.min(2.5,2100/w,1650/h)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    pen.font=face;pen.textAlign='left'
    strokes=[];total=0
    const limit=Math.max(230,300*Math.sqrt(w/h)*1.25)
    const lines=[]
    for(const line of name.split(/\r?\n/)){
      if(!line.trim()){lines.push({run:[],x:0});continue}
      const words=line.trim().split(/\s+/u).map(token=>
        token.normalize('NFD').match(/\P{M}\p{M}*|\p{M}+/gu).map(letter))
      if(words.some(word=>word.includes(null))){
        const glyph=native(line)
        lines.push({run:[{...glyph,x:0}],x:glyph.advance})
        continue
      }
      let run=[],x=0
      const emit=()=>{lines.push({run,x});run=[];x=0}
      for(const glyphs of words){
        const word=glyphs.reduce((sum,g)=>sum+g.advance,0)
        if(x&&x+25+word>limit)emit()
        if(x)x+=25
        for(const glyph of glyphs){
          run.push({...glyph,x});x+=glyph.advance
        }
      }
      emit()
    }
    const step=lines.some(l=>l.run.some(g=>g.mark))?187:175
    let width=146,height=lines.length*step+45
    lines.forEach(({run,x},i)=>{
      width=Math.max(width,x+84)
      const y=(i-(lines.length-1)/2)*step-62
      for(const g of run){
        const left=g.x-x/2-9
        if(!g.paths){
          const length=Math.max(40,g.advance*1.55)
          strokes.push({...g,x:left+9,y,start:total,length});total+=length
          continue
        }
        let paths=g.paths.split('/')
        if(g.mark){
          if(g.letter==='i'||g.letter==='j')paths=paths.slice(0,1)
          const cy=/[A-Zbdfhklt]/.test(g.letter)?-11:25
          paths.push(...accents[g.mark](g.advance*.5,cy))
        }
        for(const d of paths){
          const path=sample(d)
          strokes.push({...path,x:left,y,start:total});total+=path.length+6
        }
      }
      if(i===lines.length-1){
        const reach=Math.max(78,x*.56)
        const flourish=sample('M'+(-reach)+' 144C'+(-reach*.43)+' 103 '+(reach*.54)+' 105 '+(reach+10)+' 128C'+(reach*1.17)+' 143 '+(reach*.87)+' 154 '+(reach*.44)+' 132')
        strokes.push({...flourish,x:0,y:y+4,flourish:true,start:total})
        total+=flourish.length
      }
    })
    // The loop at the end of a long name can extend beyond the glyph advances.
    for(const stroke of strokes)if(stroke.edge){
      for(const [a,b,c,d] of stroke.edge){
        width=Math.max(width,2*Math.abs(stroke.x+a),2*Math.abs(stroke.x+c))
        height=Math.max(height,2*Math.abs(stroke.y+b),2*Math.abs(stroke.y+d))
      }
    }
    scale=Math.min(canvas.width*.93/width,canvas.height*.95/height)
    seek(state)
  }
  function seek(t){
    state=t
    pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,canvas.width,canvas.height)
    pen.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
    const cursor=total*(t+.14*Math.sin(Math.PI*t))
    for(const s of strokes){
      pen.save();pen.translate(s.x,s.y)
      const part=Math.max(0,Math.min(1,(cursor-s.start)/s.length))
      pen.fillStyle=s.flourish?p.accent:p.ink
      if(s.ch){
        pen.direction=s.rtl?'rtl':'ltr'
        pen.font=face;pen.textAlign='left'
        const draw=()=>{
          pen.save();pen.translate(s.left,s.base);pen.scale(s.size,s.size)
          pen.fillText(s.ch,0,0);pen.restore()
        }
        if(part<1){
          pen.globalAlpha=.16;draw();pen.globalAlpha=1
          pen.beginPath();pen.rect(s.rtl?s.advance*(1-part):0,-30,s.advance*part,166);pen.clip()
        }
        if(part>0)draw()
      }else{
        if(part<1){pen.globalAlpha=.16;trace(s.edge,s.edge.length-1);pen.globalAlpha=1}
        if(part>0)trace(s.edge,Math.floor(part*(s.edge.length-1)))
      }
      pen.restore()
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();api.stop();seek(Math.max(0,Math.min(1,state+(e.key==='ArrowRight'?.04:-.04))))
    }
  })
  api.resize(layout)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted&&strokes.some(s=>s.ch))layout(W,H)})
  return {seek,play}
}
