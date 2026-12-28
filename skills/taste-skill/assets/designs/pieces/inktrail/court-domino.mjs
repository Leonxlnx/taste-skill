export const meta={
  id:'court-domino',title:'Court domino',kind:'component',ratio:1.75,
  tags:['tennis','flip tiles','image pair','cursor trail'],
  use:'Cut between two courts by turning a bank of independently hinged picture tiles.',
  interaction:'Sweep over the mosaic to turn individual pieces. Tap or press Enter to finish a side. Arrows trace a path across the tiles.',
  defaults:{paper:'#0b2a25',ink:'#f7f5e7',accent:'#d8eb50',
    images:['@motion/4','@motion/6'],duration:2950}
}
export function mount(root,p,api){
  api.css(`
    .bank{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;touch-action:pan-y}
    .bank:focus-visible{outline-offset:-4px;outline-color:var(--accent)}
  `)
  const canvas=api.el('canvas',{class:'bank',tabindex:0,role:'group','aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,sin,cos,abs,PI,floor,round,hypot}=Math
  const clamp=x=>min(1,max(0,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let cols=10,rows=6,W=1,H=1,w=1,h=1,tiles=[],focus=0,keyboard=false,anchor=null,last=null,stop=null,selection=0,position=0
  const faces=[0,1].map(i=>{
    const im=api.el('img',{alt:''})
    const board=api.el('canvas'),pen=board.getContext('2d')
    api.on(im,'load',()=>{compose(i);display()})
    im.src=p.images[i%p.images.length]
    return {im,board,pen}
  })
  function compose(i){
    const {im,board,pen:g}=faces[i]
    board.width=W;board.height=H
    g.fillStyle=i?p.accent:p.ink;g.fillRect(0,0,W,H)
    if(im.naturalWidth){
      const k=max(W/im.naturalWidth,H/im.naturalHeight)
      const a=im.naturalWidth*k,b=im.naturalHeight*k
      g.drawImage(im,(W-a)/2,(H-b)/2,a,b)
    }
    // A single ball seam crosses both the image and the flat cloth insets.
    const short=min(W,H)
    const r=short*.408
    g.save()
    g.translate(i?W*.64:W*.362,H*.5)
    g.rotate((i?-.21:.24)*PI)
    g.beginPath();g.arc(0,0,r,0,PI*2)
    g.lineWidth=r*.038;g.strokeStyle=i?p.ink:p.accent;g.stroke()
    g.clip()
    g.fillStyle=i?p.ink:p.accent;g.globalAlpha=.88
    for(const edge of [-1,1]){g.beginPath();g.arc(0,edge*1.23*r,r*.984,0,PI*2);g.fill()}
    g.globalAlpha=1
    for(const side of [-1,1]){
      g.beginPath();g.arc(0,side*1.23*r,r*1.065,0,PI*2);g.lineWidth=r*.041;g.stroke()
    }
    g.restore()
  }
  function display(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const gap=max(.82,min(w,h)*.014)
    for(const a of tiles){
      const f=clamp(a.v),side=f>.5?1:0
      const x=a.col*w,y=a.row*h
      const angle=PI*f,n=sin(angle),s=max(.011,abs(cos(angle)))
      const reverse=(a.row+a.col)%2===0
      c.save()
      c.translate(x+w*.5,y+h*.5)
      const ww=w-gap,hh=h-gap
      c.transform(reverse?s:1,reverse?.098*n:0,reverse?0:-.098*n,reverse?1:s,0,0)
      c.drawImage(faces[side].board,x,y,w,h,-ww/2,-hh/2,ww,hh)
      if(n>.01){
        c.fillStyle=(side?'rgba(0,20,19,':'rgba(255,255,255,')+n*(side?.47:.33)+')'
        c.fillRect(-ww/2,-hh/2,ww,hh)
        c.fillStyle=side?p.ink:p.accent
        if(reverse)c.fillRect(-ww/2,-hh/2,n*ww*.057/s,hh)
        else c.fillRect(-ww/2,-hh/2,ww,n*hh*.057/s)
      }
      c.restore()
    }
    if(keyboard){
      const a=tiles[focus]
      c.strokeStyle=p.accent;c.lineWidth=max(3,w*.035);c.strokeRect(a.col*w+3,a.row*h+3,w-6,h-6)
    }
  }
  function pause(){stop?.();stop=null}
  function animate(){
    if(api.reduced){tiles.forEach(a=>a.v=a.end);display();return}
    if(stop)return
    stop=api.frame((_,dt)=>{
      let active=false
      for(const a of tiles){
        if(a.v===a.end)continue
        a.time+=dt
        const u=clamp(a.time/412)
        a.v=a.begin+(a.end-a.begin)*smooth(u)
        if(u===1)a.v=a.end
        else active=true
      }
      display()
      if(!active)pause()
    })
  }
  function target(a,end,delay){
    a.begin=a.v;a.end=end;a.time=-delay
  }
  function finish(i){
    api.stop();position=null
    const origin=tiles[i],side=1-origin.end
    for(const a of tiles)target(a,side,hypot(origin.col-a.col,origin.row-a.row)*53)
    if(selection!==side){
      selection=side
      root.dispatchEvent(new CustomEvent('select',{detail:{index:side%p.images.length},bubbles:true,composed:true}))
    }
    animate()
  }
  function brush(i){
    if(last===i)return
    api.stop();position=null
    const end=1-tiles[i].end
    const a=tiles[last??i],b=tiles[i]
    const n=max(1,abs(b.col-a.col),abs(b.row-a.row))
    for(let k=1;k<=n;k++){
      const x=round(a.col+(b.col-a.col)*k/n),y=round(a.row+(b.row-a.row)*k/n)
      target(tiles[y*cols+x],end,14*(n-k))
    }
    last=i;focus=i
    animate()
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    const col=min(cols-1,floor(clamp((e.clientX-b.left)/b.width)*cols))
    const row=min(rows-1,floor(clamp((e.clientY-b.top)/b.height)*rows))
    return row*cols+col
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    anchor=point(e);last=anchor;keyboard=false
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(!e.isPrimary||(!e.buttons&&e.pointerType!=='mouse'))return
    keyboard=false;brush(point(e))
  })
  api.on(canvas,'pointerup',e=>{
    if(anchor===point(e))finish(anchor)
    anchor=null
  })
  api.on(canvas,'pointerleave',()=>last=null)
  api.on(canvas,'pointercancel',()=>{anchor=last=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
    if(d){
      keyboard=true;last=focus
      brush((focus+d+tiles.length)%tiles.length)
    }else if(e.key===' '||e.key==='Enter')finish(focus)
    else return
    e.preventDefault()
  })
  function seek(t){
    pause();position=t;keyboard=false;last=null
    selection=t>=.5?1:0
    for(const a of tiles){
      const u=(a.col+.5)/cols,v=(a.row+.5)/rows
      const edge=u+.165*sin(PI*2*v-.42)-.078*cos(u*13+v*5)
      const crest=.24+1.26*t
      const amount=smooth((crest-edge)/.222)
      a.v=a.begin=amount;a.end=round(amount);a.time=0
    }
    display()
  }
  api.resize((a,b)=>{
    pause()
    const k=min(2,1700/max(1,a,b))
    W=canvas.width=max(1,round(a*k));H=canvas.height=max(1,round(b*k))
    cols=W/H<1?6:10;rows=min(11,max(4,round(cols*H/W)))
    w=W/cols;h=H/rows
    const old=tiles
    tiles=Array.from({length:rows*cols},(_,i)=>{
      const v=old[round(i*old.length/(cols*rows))]?.end??0
      return {col:i%cols,row:floor(i/cols),v,end:v,time:0,begin:v}
    })
    focus=floor(rows/2)*cols+floor(cols/2);last=null
    compose(0);compose(1)
    if(position!==null)seek(position);else display()
  })
  return {seek,play:()=>api.tween(p.duration,seek),destroy:pause}
}
