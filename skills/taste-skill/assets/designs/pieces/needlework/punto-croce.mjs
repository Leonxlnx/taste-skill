export const meta={
  id:'punto-croce',title:'Punto croce',kind:'component',ratio:1.26,
  tags:['cross-stitch','monogram','textile','embroidery'],
  use:'Personalise an initial in a laurel wreath, one embroidered cross at a time.',
  interaction:'Draw over blank linen to stitch, or start on a cross to unpick it. Arrow keys move the needle, Space stitches, Delete erases, and Home restores the motif.',
  defaults:{paper:'#fff4d8',ink:'#b9182a',accent:'#334830',font:'Bodoni Moda, Georgia, serif',text:'M',images:['@material/0'],duration:3150}
}
export function mount(root,p,api) {
  api.css(`
    .ground,.ground img,.ground:after{position:absolute;inset:0;width:100%;height:100%;display:block}
    .ground{background:var(--ink);user-select:none;isolation:isolate}
    .ground img{object-fit:cover;pointer-events:none;z-index:-1;filter:saturate(.91) brightness(.92)}
    .ground:after{content:'';pointer-events:none;background:linear-gradient(119deg,#fff1,transparent 58%,#28020027)}
    .hoop{position:absolute;width:89cqmin;height:89cqmin;left:50%;top:51%;transform:translate(-50%,-50%) rotate(-9deg);
      background:repeating-radial-gradient(circle closest-side,#69340747 0 .11cqmin,transparent .14cqmin .44cqmin),
       conic-gradient(from 25deg,#b5602b,#d68d4e,#7b341a,#cb8342,#f4c283,#b5602b);
      border-radius:50%;box-shadow:inset 0 .12cqmin .22cqmin #fff7,0 .68cqmin 0 #773f20,.4cqmin 1.5cqmin .9cqmin #31140566,1.2cqmin 2.8cqmin 3.2cqmin #2b0d005e}
    .linen{position:absolute;inset:3.3%;border-radius:50%;overflow:hidden;background:var(--paper);
      box-shadow:inset 0 .4cqmin 2cqmin #55220680,0 0 0 .18cqmin #4a190e80,0 .3cqmin 0 #ffda9d}
    .linen:before{content:'';position:absolute;inset:0;
      background:radial-gradient(circle at center,#44220560 0 5%,transparent 14%) -.95cqmin -.95cqmin / 2.13cqmin 2.13cqmin,
       repeating-linear-gradient(90deg,transparent 0 .21cqmin,#6f371624 .23cqmin .35cqmin,#fff5 .36cqmin .44cqmin),
       repeating-linear-gradient(0deg,#fff4 0 .14cqmin,#72311a26 .14cqmin .23cqmin,transparent .25cqmin .45cqmin);
      mix-blend-mode:multiply;pointer-events:none}
    .linen canvas{display:block;width:100%;height:100%;position:relative;cursor:crosshair;outline:none;touch-action:none;border-radius:inherit}
    .linen:has(canvas:focus-visible){outline:.5cqmin solid var(--ink);outline-offset:.26cqmin}
    .screw{position:absolute;width:22%;height:7%;left:39%;top:-5.5%;overflow:visible}
    .needle{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;overflow:visible}
  `)
  const ground=api.el('div',{class:'ground'},root)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},ground)
  const hoop=api.el('div',{class:'hoop'},ground)
  const s=api.svg,clasp=s('svg',{class:'screw',viewBox:'0 0 220 70','aria-hidden':true},hoop)
  const defs=s('defs',{},clasp)
  const finish=s('linearGradient',{id:'bronze',x1:'0%',x2:'0%',y1:'0%',y2:'100%'},defs)
  for(const [offset,c] of [[0,'#805820'],[.18,'#e6b866'],[.3,'#fff6ca'],[.48,'#d7a353'],[.71,'#815218'],[1,'#c59850']])s('stop',{offset,'stop-color':c},finish)
  for(const [x,y,width,height] of [[45,10,19,53],[144,10,19,53],[40,51,28,16],[139,51,28,16],[3,15,192,15],[0,9,23,27],[171,4,43,35]])s('rect',{x,y,width,height,rx:3,fill:'url(#bronze)',stroke:'#664320','stroke-width':1},clasp)
  for(let i=0;i<16;i++)s('path',{d:'M'+(66+4.7*i)+' 15l4 15',stroke:'#67462b','stroke-width':1.9},clasp)
  for(let i=0;i<8;i++)s('path',{d:'M171 '+(6+4*i)+'h42',stroke:'#312415','stroke-opacity':.43,'stroke-width':1},clasp)
  const linen=api.el('div',{class:'linen'},hoop)
  const size=39,step=25,half=19,dim=size*step
  const screen=api.el('canvas',{width:dim,height:dim,tabindex:0,role:'application','aria-label':'Cross-stitch canvas. '+p.text+'. Move with arrows. Space toggles a stitch. Home restores.'},linen)
  const ctx=screen.getContext('2d')
  const over=s('svg',{viewBox:'0 0 1000 1000',class:'needle','aria-hidden':true},hoop)
  for(const [stroke,width,offset] of [['#48120952',5,4],['var(--ink)',4,0],['#fff5',1,-1]])s('path',{d:'M822 614 C919 687 1127 592 1137 732 S928 937 1004 814 Q1067 736 1182 880 T1553 702',fill:'none',stroke,'stroke-width':width,transform:'translate(0 '+offset+')'},over)
  const pin=s('g',{transform:'translate(822 614) rotate(-23)'},over)
  for(const [stroke,width,offset] of [['#1a0b0670',8,6],['#4d4a47',6,0],['#fffffc',3,-1]])s('path',{d:'M0 17 Q0 -11 4 -11 Q9 -11 7 11 L3 202Z',fill:'none',stroke,'stroke-width':width,transform:'translate('+offset+' '+offset+')'},pin)
  const key=(x,y)=>(y+half)*size+x+half
  const valid=(x,y)=>Math.hypot(x,y)<19
  let hand=null,focus=false,arrow={x:0,y:0},cursor=null,t=1
  const edits=new Map(),base=new Map()
  function floss(color) {
    const pad=api.el('canvas',{width:38,height:38}),c=pad.getContext('2d')
    for(const dir of [1,-1]) {
      c.save();c.translate(19,19);c.rotate(dir*Math.PI*.25)
      c.lineCap='round'
      for(const [y,width,stroke] of [[2.3,9,'#43220f77'],[0,8,color],[2.5,2,'#230f0e57'],[.45,1.2,'#fdf1dd76'],[-1.9,.8,'#fffffccc']]) {
        c.beginPath();c.moveTo(-14,y);c.quadraticCurveTo(-3,y-1.6,14,y);c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
      }
      c.restore()
    }
    return pad
  }
  const thread=[null,floss(p.ink),floss(p.accent)]
  let motif=[]
  function design() {
    base.clear()
    // Mirrored stems, alternating pairs of leaves, and three rosebuds on each side.
    for(const side of [-1,1]) {
      const put=(x,y,col=2)=>{x*=side;if(valid(x,y))base.set(key(x,y),col)}
      for(let j=0;j<=56;j++) {
        const a=j/56*2.86
        put(Math.round(15*Math.sin(a)),Math.round(15*Math.cos(a)))
      }
      for(const [x,y,dx,dy] of [[3,15,1,-1],[6,14,1,1],[9,12,0,-1],[11,10,1,0],[13,7,-1,-1],[14,5,1,-1],[15,1,-1,-1],[15,-2,1,-1],[14,-5,-1,-1],[13,-7,1,-1],[11,-10,-1,-1]]) {
        for(let l=1;l<4;l++){put(x+l*dx,y+l*dy);if(l!==3)put(x+l*dx-dy,y+l*dy+dx)}
      }
      for(const [x,y] of [[4,-14],[12,-9],[11,10]]) {
        for(const [i,j] of [[0,0],[0,-1],[-1,-1],[1,-1],[0,1],[2,0],[-2,0],[1,0],[-1,0],[1,1],[-1,1]])put(x+i,y+j,1)
      }
    }
    const pattern=api.el('canvas',{width:size,height:size}),c=pattern.getContext('2d')
    const label=Array.from(String(p.text).trim()||'M').slice(0,8).join('')
    c.font='700 21px '+p.font;c.textAlign='center';c.textBaseline='alphabetic'
    const metrics=c.measureText(label),h=metrics.actualBoundingBoxAscent||15
    const baseline=19.5+(h-(metrics.actualBoundingBoxDescent||0))*.5
    // Thicken the fine strokes before sampling the linen grid so the hairlines stay connected.
    c.lineJoin='round';c.lineWidth=1.22
    c.strokeText(label,19.5,baseline,18)
    c.fillText(label,19.5,baseline,18)
    const mask=c.getImageData(0,0,size,size).data
    for(let i=0;i<size*size;i++)if(mask[4*i+3]>84)base.set(i,1)
    motif=[...base].sort(([a],[b])=>Math.abs(a%size-half)-Math.abs(b%size-half)||a-b)
    paint()
  }
  function paint() {
    ctx.clearRect(0,0,dim,dim)
    const count=Math.floor(motif.length*t)
    const stamp=(index,color)=>{
      if(color)ctx.drawImage(thread[color],index%size*step-6.5,Math.floor(index/size)*step-6.5)
    }
    for(let i=0;i<motif.length;i++) {
      const [index,color]=motif[i]
      if(edits.has(index))continue
      ctx.globalAlpha=i<count?1:.13
      stamp(index,color)
    }
    ctx.globalAlpha=1
    edits.forEach((v,k)=>stamp(k,v))
    const pt=cursor||(focus?arrow:null)
    if(pt) {
      ctx.lineWidth=3.5;ctx.strokeStyle=p.ink
      ctx.strokeRect((pt.x+half)*step-1,(pt.y+half)*step-1,step+2,step+2)
    }
  }
  design()
  root.ownerDocument.fonts?.load('700 21px '+p.font).then(()=>{if(!api.signal.aborted)design()}).catch(()=>{})
  function position(e) {
    const b=linen.getBoundingClientRect(),r=screen.offsetWidth||1
    const a=9*Math.PI/180,x=(e.clientX-b.left-b.width/2)*size/r,y=(e.clientY-b.top-b.height/2)*size/r
    const dx=Math.round(x*Math.cos(a)-y*Math.sin(a)),dy=Math.round(x*Math.sin(a)+y*Math.cos(a))
    return valid(dx,dy)?{x:dx,y:dy}:null
  }
  function stitch({x,y},force) {
    const i=key(x,y)
    const active=edits.has(i)?edits.get(i):base.get(i)
    const color=force??(active?0:1)
    edits.set(i,color);return color
  }
  api.on(screen,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    cursor=position(e)
    if(!cursor)return
    api.stop();t=1
    hand={color:stitch(cursor),previous:cursor}
    screen.setPointerCapture(e.pointerId)
    paint()
  })
  api.on(screen,'pointermove',e=>{
    const point=position(e)
    if(point?.x===cursor?.x&&point?.y===cursor?.y)return
    cursor=point
    if(hand&&cursor&&screen.hasPointerCapture(e.pointerId)) {
      const {x,y}=hand.previous,dx=cursor.x-x,dy=cursor.y-y,n=Math.max(Math.abs(dx),Math.abs(dy),1)
      for(let i=1;i<=n;i++)stitch({x:x+Math.round(dx*i/n),y:y+Math.round(dy*i/n)},hand.color)
      hand.previous=cursor
    }
    paint()
  })
  api.on(screen,'lostpointercapture',()=>hand=null)
  api.on(screen,'pointerleave',()=>{cursor=null;paint()})
  api.on(screen,'focus',()=>{focus=true;paint()})
  api.on(screen,'blur',()=>{focus=false;paint()})
  api.on(screen,'keydown',e=>{
    const dirs={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]}
    if(!Object.hasOwn(dirs,e.key)&&![' ','Delete','Backspace','Home','Enter'].includes(e.key))return
    api.stop();e.preventDefault();t=1;cursor=null
    if(Object.hasOwn(dirs,e.key)) {
      const [dx,dy]=dirs[e.key],x=arrow.x+dx,y=arrow.y+dy
      if(valid(x,y))arrow={x,y}
    }else if(e.key==='Home')edits.clear()
    else stitch(arrow,e.key===' '||e.key==='Enter'?undefined:0)
    paint()
  })
  function seek(v){t=.16+.84*v;paint()}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
