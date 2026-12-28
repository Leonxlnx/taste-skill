export const meta = {
  "id": "bunting-alphabet",
  "title": "Bunting alphabet",
  "kind": "component",
  "tags": [
    "maritime",
    "encoding",
    "textile",
    "canvas"
  ],
  "use": "Turn a short name into a hoist of maritime alphabet flags for a club or a race entry.",
  "interaction": "Edit the letters below the flags. Tap the cloth or press Enter to catch a gust.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#cae4ed",
    "ink": "#142e4a",
    "accent": "#e52d26",
    "font": "\"Archivo\", sans-serif",
    "text": "AHOY",
    "blue": "#123a8f",
    "gold": "#ffd12a",
    "duration": 2200
  }
}

export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:100%;cursor:pointer;touch-action:pan-y}
    canvas:focus-visible{outline-offset:-5px}
    input{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:transparent;
      border:none;border-bottom:1px solid currentColor;text-align:center;padding:0 0 .11em .18em;
      min-width:1em;font-weight:800;letter-spacing:.18em;text-transform:uppercase;line-height:1.1;max-width:90%}
    input::selection{background:var(--ink);color:var(--paper)}
  `)
  const canvas=api.el('canvas',{role:'button',tabindex:'0','aria-label':'Flutter the flags'},root)
  const field=api.el('input',{'aria-label':'Signal word, up to ten letters',maxlength:10,autocomplete:'off',spellcheck:'false',placeholder:'A'},root)
  const c=canvas.getContext('2d')
  const clean=v=>String(v||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,10)
  const linen='#fffbec',navy=p.blue,red=p.accent,yellow=p.gold,black='#141922'
  const tiles=new Map()
  function cloth(letter){
    if(tiles.has(letter))return tiles.get(letter)
    const tile=api.el('canvas',{width:400,height:400}),b=tile.getContext('2d')
    b.scale(4,4)
    if(letter==='A'||letter==='B'){
      b.beginPath()
      b.moveTo(0,0);b.lineTo(100,0);b.lineTo(100,100);b.lineTo(50,72);b.lineTo(0,100);b.clip()
    }
    // Draw upright first, then turn the hoist to meet the overhead line.
    b.translate(100,0);b.rotate(Math.PI/2)
    function rect(color,x=0,y=0,w=100,h=100){b.fillStyle=color;b.fillRect(x,y,w,h)}
    function patch(color,...points){
      b.fillStyle=color;b.beginPath()
      for(const [x,y] of points)b.lineTo(x,y)
      b.closePath();b.fill()
    }
    function bands(colors,horizontal=false){
      const size=100/colors.length
      colors.forEach((v,i)=>horizontal?rect(v,0,i*size,100,size+.15):rect(v,i*size,0,size+.15))
    }
    function box(color,size){rect(color,50-size/2,50-size/2,size,size)}
    function saltire(color){
      patch(color,[0,0],[11,0],[100,89],[100,100],[89,100],[0,11])
      patch(color,[89,0],[100,0],[100,11],[11,100],[0,100],[0,89])
    }
    rect(linen)
    switch(letter){
      case 'A':rect(navy,50);break
      case 'B':rect(red);break
      case 'C':bands([navy,linen,red,linen,navy],true);break
      case 'D':rect(yellow);rect(navy,0,25,100,50);break
      case 'E':bands([navy,red],true);break
      case 'F':patch(red,[50,0],[100,50],[50,100],[0,50]);break
      case 'G':bands([yellow,navy,yellow,navy,yellow,navy]);break
      case 'H':rect(red,50);break
      case 'I':rect(yellow);b.fillStyle=black;b.beginPath();b.arc(50,50,24,0,2*Math.PI);b.fill();break
      case 'J':bands([navy,linen,navy],true);break
      case 'K':bands([yellow,navy]);break
      case 'L':rect(black);rect(yellow,0,0,50,50);rect(yellow,50,50,50,50);break
      case 'M':rect(navy);saltire(linen);break
      case 'N':for(let i=0;i<16;i++)if((i+Math.floor(i/4))%2===0)rect(navy,i%4*25,Math.floor(i/4)*25,25,25);break
      case 'O':rect(yellow);patch(red,[0,0],[100,0],[100,100]);break
      case 'P':rect(navy);box(linen,48);break
      case 'Q':rect(yellow);break
      case 'R':rect(red);rect(yellow,0,40,100,20);rect(yellow,40,0,20);break
      case 'S':box(navy,50);break
      case 'T':bands([red,linen,navy]);break
      case 'U':rect(red,0,0,50,50);rect(red,50,50,50,50);break
      case 'V':saltire(red);break
      case 'W':rect(navy);box(linen,66);box(red,33);break
      case 'X':rect(navy,0,40,100,20);rect(navy,40,0,20);break
      case 'Y':rect(red);for(let i=-1;i<6;i++)patch(yellow,[i*40,0],[i*40+20,0],[i*40-80,100],[i*40-100,100]);break
      case 'Z':patch(yellow,[0,0],[100,0],[50,50]);patch(navy,[100,0],[100,100],[50,50])
        patch(red,[100,100],[0,100],[50,50]);patch(black,[0,100],[0,0],[50,50]);break
    }
    // Woven threads, a stitched folded hem and a canvas heading.
    for(let i=0;i<100;i+=.75){
      rect('rgba(255,255,255,.09)',i,0,.24)
      rect('rgba(14,18,37,.1)',0,i,100,.25)
    }
    rect('#e8dfc7',0,0,4)
    rect('#8c856c',3.3,0,.45)
    b.strokeStyle='#1f22394f';b.lineWidth=.85;b.strokeRect(1,1,98,98)
    b.strokeStyle='#fff9dc94';b.lineWidth=.42;b.setLineDash([1.5,.9]);b.strokeRect(2,2,96,96)
    for(const y of [2.4,97.6]){
      b.strokeStyle='#806539';b.setLineDash([]);b.lineWidth=.6;b.fillStyle=black
      b.beginPath();b.arc(2,y,1,0,Math.PI*2);b.fill();b.stroke()
    }
    tiles.set(letter,tile)
    return tile
  }
  let w=1,h=1,phase=0
  function render(t){
    phase=t
    const word=field.value||'A',n=word.length,wind=2*Math.PI*t
    const area=h*.69
    let size=0,cols=n,rows=1
    for(let r=1;r<=n;r++){
      const m=Math.ceil(n/r)
      const unit=Math.min(w*.90/(m*1.12),area/(r*1.32))
      if(unit>size){cols=m;size=unit;rows=Math.ceil(n/cols)}
    }
    c.clearRect(0,0,w,h)
    const f=Math.min(w*.82/(n*1.03+.4),h*.137)
    field.style.fontSize=f+'px'
    field.style.width=(n*1.04+.48)+'em'
    for(let row=0;row<rows;row++){
      const letters=word.slice(row*cols,(row+1)*cols)
      const span=size*1.12, y=h*.025+(area-size*1.32*rows)/2+row*size*1.32
      const line=x=>y+size*(.04+.22*4*(x/w)*(1-x/w)+.014*Math.cos(wind+x/w*4+row))
      c.beginPath()
      for(let x=0;x<=100;x++)c.lineTo(w*x/100,line(w*x/100))
      c.strokeStyle=p.ink;c.lineWidth=Math.max(.9,size*.019);c.stroke()
      c.strokeStyle='#e7d2a4';c.lineWidth=Math.max(.4,size*.012);c.stroke()
      c.setLineDash([size*.011,size*.017]);c.strokeStyle='#846342';c.stroke();c.setLineDash([])
      for(let i=0;i<letters.length;i++){
        const tile=cloth(letters[i])
        const x=w/2+(i-(letters.length-1)/2)*span-size*.5
        const local=wind-(row*cols+i)*1.24
        c.save();c.translate(x,line(x)+size*.02)
        c.transform(1,(line(x+size)-line(x))/size,.047+.047*Math.sin(local),1,0,0)
        c.scale(size/100,size/100)
        const steps=Math.min(153,Math.max(45,Math.round(size*.92)))
        const step=100/steps
        for(let j=0;j<steps;j++){
          const u=j/steps,q=u*Math.PI*4.2-local
          const a=Math.sin(q)+.4*Math.cos(1.7*q+.6)
          const b=.5+.5*Math.cos(q+.28)
          const len=97+3.1*a+2.7*Math.sin(local*2+u*5)
          const strip=j*step
          c.drawImage(tile,400*u,0,400/steps,400,strip,.25*a,step+.53,len)
          c.save()
          c.globalCompositeOperation='source-atop'
          const shade=.27*b*b+.06*Math.cos(2.4*q)
          c.fillStyle=`rgba(11,19,51,${Math.max(0,shade)})`
          c.fillRect(strip,3,step+.05,len)
          c.fillStyle=`rgba(255,249,210,${.16*(1-b)**3})`
          c.fillRect(strip,3,step+.05,len)
          c.restore()
        }
        for(const pin of [2.3,97.7]){
          c.strokeStyle=p.ink;c.lineWidth=.68;c.beginPath();c.ellipse(pin,-.25,1.04,3.2,0,0,2*Math.PI);c.stroke()
        }
        c.restore()
      }
    }
  }
  function play(){api.tween(p.duration,render)}
  field.value=clean(p.text)||'AHOY'
  api.on(field,'focus',()=>field.select())
  api.on(field,'input',()=>{
    const cursor=clean(field.value.slice(0,field.selectionStart)).length
    field.value=clean(field.value);field.setSelectionRange(cursor,cursor)
    render(phase)
  })
  api.on(field,'blur',()=>{if(!field.value)field.value='A'})
  api.on(field,'keydown',e=>{if(e.key==='Enter'){field.blur();play()}})
  api.on(canvas,'click',play)
  api.on(canvas,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}})
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const d=Math.min(2,1860/Math.max(w,h))
    canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d)
    c.setTransform(d,0,0,d,0,0);render(phase)
  })
  return {seek:render,play}
}
