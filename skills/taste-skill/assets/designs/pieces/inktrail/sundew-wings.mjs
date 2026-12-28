export const meta={
  id:'sundew-wings',title:'Sundew wings',kind:'component',ratio:1.6,
  tags:['cutouts','natural history','cursor trail'],
  use:'Pair flower studies with folded specimens. Each pair of wings is cut from its own photograph.',
  interaction:'Lead the flight with a cursor or a sweeping touch. Tap a wing to see its source, then tap again to return. Arrow keys choose a specimen and Enter unfolds it.',
  defaults:{paper:'#e7eadc',ink:'#28251d',accent:'#c9a65a',
    images:['@garden/3','@garden/1','@garden/7','@garden/5','@garden/0','@garden/8','@wild/4'],duration:3480}
}
export function mount(root,p,api){
  api.css(`
    .flight{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;touch-action:pan-y;
      background:radial-gradient(ellipse at 38% 30%,#fff5,transparent 58%,#43321412)}
    .flight:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'flight',tabindex:0,role:'group','aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,sin,cos,PI,abs,hypot}=Math
  const fore=new Path2D('M2 -8 C14 -47 57 -68 90 -70 C111 -69 91 -26 81 -9 Q73 4 55 7 Q19 10 2 -8 Z')
  const hind=new Path2D('M4 -7 C24 -12 54 -5 72 8 Q81 15 73 23 Q75 35 65 34 Q66 44 55 44 Q52 55 44 49 Q38 59 32 52 Q25 61 19 50 Q13 58 11 44 Q1 26 4 -7 Z')
  const veins=new Path2D('M3 -9 Q27 -6 40 -32 L57 -52 L88 -69 M7 -8 Q29 -9 63 -36 L95 -54 M11 -7 Q23 -3 50 -11 L87 -21 M35 -26 L34 -42 L50 -59 M56 -51 L60 -62 M61 -34 L65 -16 L68 4 M5 1 Q15 15 26 21 L63 33 M12 11 L17 23 L18 51 M25 20 L35 35 L35 54 M35 35 L48 50 M24 7 L52 17 L75 21')
  function make(im,k){
    const swatch=api.el('canvas')
    swatch.width=436;swatch.height=592
    const a=swatch.getContext('2d')
    a.scale(4,4);a.translate(0,77)
    for(const pattern of [hind,fore]){
      a.save()
      a.clip(pattern)
      a.fillStyle=k%2?p.ink:p.accent;a.fillRect(0,-77,108,148)
      if(im.naturalWidth){
        const scale=max(107/im.naturalWidth,150/im.naturalHeight)
        const w=im.naturalWidth*scale,h=im.naturalHeight*scale
        a.drawImage(im,(104-w)*.5,-h*.5-5,w,h)
      }
      a.strokeStyle=p.ink;a.lineWidth=7;a.stroke(pattern)
      a.lineWidth=2.2;a.strokeStyle=p.accent;a.stroke(pattern)
      a.globalAlpha=.6;a.lineWidth=.85;a.strokeStyle=p.ink;a.stroke(veins)
      a.translate(0,-.7);a.lineWidth=.43;a.strokeStyle='#fff9d6';a.stroke(veins)
      a.restore()
    }
    const sheen=a.createLinearGradient(0,0,95,0)
    sheen.addColorStop(0,'#1b160acc');sheen.addColorStop(.28,'#22191500')
    sheen.addColorStop(.6,'#fff6d20c');sheen.addColorStop(.98,'#3f210f4d')
    a.globalCompositeOperation='source-atop';a.fillStyle=sheen;a.fillRect(0,-77,108,148)
    return swatch
  }
  const sources=p.images.map((src,i)=>{
    const im=api.el('img',{alt:''})
    api.on(im,'load',()=>{sources[i].wing=make(im,i);paint()})
    im.src=src
    return {im,wing:make(im,i)}
  })
  const members=[[.09,.61,.112,.8],[.23,.37,.189,.29],[.29,.775,.143,.68],[.43,.555,.108,.97],[.48,.204,.147,.48],[.868,.227,.107,1.08],[.709,.56,.317,.36]]
  let W=1,H=1,span=1,pose=[],unfold=0,selected=6,down=null,marks=[],last=null,choice=false,clock=0
  const clamp=x=>max(0,min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const mix=(a,b,t)=>a+(b-a)*t
  function group(t=0){
    return members.map(([x,y,r,a],i)=>{
      const lift=sin(t*PI),u=PI*2*t+.84*i
      const px=mix(x,.15+.68*i/6,t)+.142*lift*sin(u*1.13)
      const py=mix(y,.49+.223*cos(i*1.17+.8),t)+.19*lift*cos(u)
      return [px,py,r,a+lift*.71*sin(u),1-.76*lift*(.5+.5*cos(t*PI*12+i))]
    })
  }
  function butterfly([x,y,s,a,f],i){
    const r=span*s,art=sources[i%sources.length]
    c.save();c.translate(x*W,y*H);c.rotate(a)
    c.scale(r*.01,r*.01)
    if(choice&&i===selected&&unfold<.1){
      c.strokeStyle=p.ink;c.lineWidth=1.3;c.beginPath();c.arc(0,0,116,0,PI*2);c.stroke()
    }
    for(const sign of [-1,1]){
      c.save();c.scale(sign*f,1)
      c.shadowColor='#221e1a58';c.shadowBlur=r*(.077+.074*(1-f))
      c.shadowOffsetX=r*.039;c.shadowOffsetY=r*(.07+.13*(1-f))
      c.drawImage(art.wing,0,-77,109,148)
      c.restore()
    }
    c.fillStyle=p.ink;c.strokeStyle=p.ink;c.lineWidth=1.26
    c.beginPath();c.ellipse(0,6,3.8,29,0,0,PI*2);c.fill()
    c.beginPath();c.ellipse(0,-11,5,12,0,0,PI*2);c.fill()
    c.beginPath();c.arc(0,-25,3.8,0,PI*2);c.fill()
    c.beginPath()
    for(const sign of [-1,1]){
      c.moveTo(0,-24);c.quadraticCurveTo(5*sign,-40,15*sign,-49)
      c.moveTo(15*sign,-49);c.arc(15*sign,-49,1.1,0,2*PI)
    }
    c.stroke();c.strokeStyle=p.accent;c.lineWidth=.82
    c.beginPath();c.moveTo(-1,-18);c.lineTo(-1,25);c.stroke();c.restore()
  }
  function paint(){
    if(!pose.length)return
    c.clearRect(0,0,W,H)
    const source=sources[selected%sources.length].im
    if(source.naturalWidth&&unfold>0){
      const size=max(W/source.naturalWidth,H/source.naturalHeight)*(1.08-.08*unfold)
      const w=source.naturalWidth*size,h=source.naturalHeight*size
      c.globalAlpha=unfold
      c.drawImage(source,(W-w)/2,(H-h)/2,w,h)
      c.globalAlpha=1
    }
    for(let i=0;i<pose.length;i++){
      const [x,y,r,a,f]=pose[i],hero=selected===i
      const u=unfold
      if(u===1&&!hero)continue
      const px=mix(x,hero?.832:x*2.7-.85,u)
      const py=mix(y,hero?.802:y*2.7-.85,u)
      butterfly([px,py,mix(r,hero?.143:.04,u),a+u*.44,f*(1-.64*sin(u*PI))],i)
    }
  }
  function choose(i){
    const next=i%sources.length
    if(selected%sources.length!==next)root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))
    selected=i
  }
  function open(i){
    choose(i)
    const start=unfold,end=unfold>.51?0:1,from=pose
    choice=false;last=null;marks=[]
    api.tween(740,t=>{
      const u=smooth(t)
      unfold=mix(start,end,u)
      if(!end)pose=group().map((a,j)=>a.map((v,k)=>mix(from[j][k],v,u)))
      paint()
    })
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
  }
  function follow(x,y){
    if(unfold>.01)return
    if(!last){last=[x,y];return}
    const dx=(x-last[0])*W,dy=(y-last[1])*H
    if(hypot(dx,dy)<span*.077)return
    const segment=Math.atan2(dx,-dy)
    const from=pose
    marks.push([x,y,segment])
    if(marks.length>19)marks.shift()
    const base=group()
    const to=members.map((entry,i)=>{
      const mark=marks[marks.length-1-(6-i)*3]
      if(!mark)return base[i]
      const [u,v,a]=mark
      return [u+.046*sin(i*7),v+.083*cos(i*11),entry[2]*.74,a,1]
    })
    choice=false;last=[x,y];clock+=.34
    api.tween(630,t=>{
      pose=to.map((row,i)=>{
        const u=1-(1-t)**(2.4+i*.29)
        const a=row.map((v,k)=>mix(from[i][k],v,u))
        const da=row[3]-from[i][3]
        a[3]=from[i][3]+Math.atan2(sin(da),cos(da))*u
        a[4]=max(.2,a[4]-.74*sin(PI*t)*(.5+.5*cos(t*PI*4+i+clock)))
        return a
      })
      paint()
    })
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    down=point(e);last=down
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{if(e.isPrimary&&(down||e.pointerType==='mouse'))follow(...point(e))})
  api.on(canvas,'pointerleave',()=>last=null)
  api.on(canvas,'pointercancel',()=>down=null)
  api.on(canvas,'pointerup',e=>{
    if(!down||!e.isPrimary)return
    const [x,y]=point(e)
    if(hypot((x-down[0])*W,(y-down[1])*H)<10){
      const dist=pose.map(([u,v,r])=>hypot((u-x)*W,(v-y)*H)/r)
      open(unfold>.5?selected:dist.indexOf(min(...dist)))
    }
    down=null
  })
  api.on(canvas,'keydown',e=>{
    if(e.key===' '||e.key==='Enter')open(selected)
    else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
      choose((selected+(['ArrowLeft','ArrowUp'].includes(e.key)?6:1))%7)
      choice=true;paint()
    }else return
    e.preventDefault()
  })
  function seek(t){unfold=0;marks=[];last=null;choice=false;pose=group(t);paint()}
  api.resize((w,h)=>{
    const k=min(2,1750/max(w,h,1))
    W=canvas.width=max(1,Math.round(w*k));H=canvas.height=max(1,Math.round(h*k))
    span=min(H,W*.68)
    if(!pose.length)pose=group()
    paint()
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
