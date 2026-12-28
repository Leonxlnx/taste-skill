export const meta={
  id:'carp-at-dusk',title:'Carp at dusk',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','koi','illustration','pond'],
  use:'Lead three individually marked koi through the bends of a pond.',
  interaction:'Move a finger, pointer or the arrow keys to attract the fish. Tap or press Space to scatter them and Home to return to the eddy.',
  defaults:{paper:'#0c3234',ink:'#f6efd9',accent:'#e94123',scale:1,duration:7200}
}

export function mount(root,p,api){
  api.css(`
    .pond{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:crosshair}
    .pond:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'pond',tabindex:'0',role:'group','aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,sin,cos,hypot,PI,round,exp,abs}=Math, tau=2*PI
  const k=max(.52,min(1.33,+p.scale||1))
  const liveScale=[.53,.81,.65]
  let w,h,u,t=0,fish=[],pointer,run,remaining=0,surge=false,pulse=0,start
  function shape(pts,fill,alpha=1,stroke=false,line=1){
    c.globalAlpha=alpha;c.beginPath();c.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)
    }
    c.lineTo(...pts.at(-1))
    if(stroke){c.lineWidth=line;c.strokeStyle=fill;c.stroke()}
    else {c.closePath();c.fillStyle=fill;c.fill()}
    c.globalAlpha=1
  }
  function koi({nodes,z,tail},id){
    const L=u*liveScale[id]*k
    // A transverse section on the curved spine in body-length coordinates.
    function at(s,d=0){
      const f=min(32,max(0,s*32)),i=min(31,Math.floor(f)),a=nodes[i],b=nodes[i+1]
      const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)||1
      const swim=(s>.39?.044*(s-.39)*sin(11*s+tail):0)
      const off=L*(d+swim)/len
      return [a.x+dx*(f-i)-dy*off,a.y+dy*(f-i)+dx*off]
    }
    const tone=id===0?'#dca856':id===1?p.ink:p.accent
    function rays(base,points,alpha){
      c.beginPath()
      for(const end of points){c.moveTo(...base);c.lineTo(...end)}
      c.strokeStyle=p.ink;c.globalAlpha=alpha;c.lineWidth=max(.38,L*.00165);c.stroke();c.globalAlpha=1
    }
    const fin=(a,b,r,side)=>{
      const points=[]
      const beat=.023*sin(tail+side)
      const base=at(a,r*side)
      for(let j=0;j<=16;j++){
        const d=j/16
        const tip=at(a+(b-a)*(.72+.28*cos(d*PI))+beat*d,side*(r+.044*d+.073*sin(d*PI*.88)))
        points.push(tip)
      }
      shape([base,...points],p.ink,.57)
      rays(base,points,.45)
    }
    for(const side of [-1,1]){
      const root=at(.724,.012*side)
      const points=Array.from({length:18},(_,i)=>{
        const f=i/17
        return at(.874+.124*f,side*(.067*f+.027*sin(f*PI)))
      })
      shape([root,...points,at(.841,side*.017)],p.ink,.68)
      rays(root,points,.58)
      fin(.23,.41,.068,side)
      fin(.465,.58,.043,side)
    }
    const width=s=>.112*(sin(PI*s/.81)**.52)*(1-s)+.018*s
    const left=[],right=[]
    for(let i=0;i<=36;i++){
      const s=.80*i/36
      left.push(at(s,width(s)));right.push(at(s,-width(s)))
    }
    const outline=[...left,...right.reverse()]
    c.save();c.translate(u*.013,u*.036)
    shape(outline,'#00161b',.36)
    c.restore()
    shape(outline,tone);c.save();c.clip()
    for(let i=0;i<7;i++){
      const s=.086+i*.094, center=.042*sin(i*3+id)
      if(i===2&&id===1)continue
      const spot=[]
      for(let j=0;j<=22;j++){
        const a=tau*j/22,r=1+.22*sin(5*a+i*4)+.09*sin(8*a+id*8)
        spot.push(at(s+.062*cos(a)*r,center+.058*sin(a)*r))
      }
      const pigment=id===1?(i===4?'#362626':p.accent):id===0?'#502c20':(i%3?p.ink:'#261c18')
      shape(spot,pigment,id===0?.35:.98)
    }
    c.beginPath()
    for(let row=0;row<19;row++){
      const s=.196+row*.026
      for(let i=-3;i<=3;i++){
        const d=(i+row%2*.5)*.021*(1.17-s)
        c.moveTo(...at(s,d-.012))
        c.quadraticCurveTo(...at(s+.032,d),...at(s,d+.012))
      }
    }
    c.lineWidth=max(.38,L*.0018);c.strokeStyle='#5e302848';c.stroke()
    for(let j=0;j<4;j++){
      const trail=left.map((_,i)=>at(i*.022,width(i*.022)*(.95-.21*j)))
      shape(trail,'#422a1d',.079,true,L*.032)
    }
    shape([at(.235),at(.37,-.014),at(.5),at(.593)],p.ink,.61,true,L*.015)
    shape([at(.24),at(.34,-.009),at(.5),at(.59)],'#4b382d',.47,true,L*.003)
    c.restore()
    for(const side of [-1,1]){
      shape([at(.16,.069*side),at(.184,.036*side),at(.167,.005*side)],'#7e423b',.42,true,L*.0025)
      const eye=at(.073,.051*side)
      for(const [color,r] of [['#d3a454',.012],['#16191b',.009],[p.ink,.003]]){
        c.beginPath();c.arc(eye[0],eye[1],r*L,0,tau);c.fillStyle=color;c.fill()
      }
      const [x,y]=at(.025,.027*side)
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(...at(.036,.054*side),...at(.071,.077*side))
      c.strokeStyle=p.ink;c.lineWidth=max(.6,L*.0021);c.stroke()
    }
  }
  function draw(){
    c.clearRect(0,0,w,h)
    fish.forEach(koi)
    if(pulse>0){
      for(let i=0;i<3;i++){
        const r=(pulse-.11*i)*u*.42
        if(r<=0)continue
        c.beginPath();c.ellipse(pointer.x,pointer.y,r,r*.79,.04,0,tau)
        c.strokeStyle=p.ink;c.globalAlpha=(1-pulse)*.55;c.lineWidth=.85;c.stroke()
      }
      c.globalAlpha=1
    }
  }
  function stop(){run?.();run=null}
  function seek(q){
    stop();t=q;surge=false;pulse=0
    pointer={x:w*.5,y:h*.5}
    const A=min(.337*w,.601*h),B=min(.322*h,.46*w)
    fish=liveScale.map((scale,i)=>{
      let z=tau*q+[.07,2.4,4.52][i]
      const lead=z,nodes=[]
      for(let j=0;j<=32;j++){
        const x=w*.5+A*cos(z),y=h*.5+B*sin(z)
        nodes.push({x,y})
        z-=u*k*scale/32/max(1,hypot(A*sin(z),B*cos(z)))
      }
      return {nodes,tail:q*tau*5+i,z:Math.atan2(B*cos(lead),-A*sin(lead))}
    })
    draw()
  }
  function tick(dt){
    const amount=min(dt,40)/1000
    remaining-=amount
    if(surge)pulse=min(1,pulse+amount*1.25)
    fish.forEach((f,i)=>{
      const a=f.nodes[0], shift=i*tau/3, distance=surge?.39:.119
      const x=min(w-.07*u,max(u*.07,pointer.x+distance*u*cos(shift)))
      const y=min(h-.07*u,max(u*.07,pointer.y+distance*u*sin(shift)))
      const target=Math.atan2(y-a.y,x-a.x)
      const delta=Math.atan2(sin(target-f.z),cos(target-f.z))
      f.z+=max(-amount*6.4,min(amount*6.4,delta))
      const stride=min(hypot(x-a.x,y-a.y)*2.8,u*(surge?1.27:.66))*amount
      f.tail+=stride/u*14+amount*1.32
      a.x+=cos(f.z)*stride;a.y+=sin(f.z)*stride
      const length=u*liveScale[i]*k/32
      for(let j=1;j<=32;j++){
        const b=f.nodes[j],c=f.nodes[j-1]
        const prev=j===1?{x:-cos(f.z),y:-sin(f.z)}:{x:(c.x-f.nodes[j-2].x)/length,y:(c.y-f.nodes[j-2].y)/length}
        const dx=b.x-c.x+prev.x*length*.33,dy=b.y-c.y+prev.y*length*.33
        const l=hypot(dx,dy)||1
        b.x=c.x+dx*length/l;b.y=c.y+dy*length/l
      }
    })
    if(remaining<=0){stop();pulse=0}
    draw()
  }
  function lead(x,y,scatter=false){
    api.stop();pointer={x:max(0,min(w,x)),y:max(0,min(h,y))}
    remaining=scatter?1.04:1.83;surge=scatter;pulse=0
    if(api.reduced){
      const basis=(pointer.x/w+pointer.y/h)/2
      seek((basis+(scatter?.22:0))%1);pointer={x,y}
    }else if(!run)run=api.frame((_,dt)=>tick(dt))
  }
  function trace(e,scatter){
    const r=canvas.getBoundingClientRect()
    lead((e.clientX-r.left)*w/(r.width||1),(e.clientY-r.top)*h/(r.height||1),scatter)
  }
  api.on(canvas,'pointermove',e=>trace(e,false))
  api.on(canvas,'pointerdown',e=>{start=e;trace(e,false)})
  api.on(canvas,'pointerup',e=>{
    if(start&&hypot(start.clientX-e.clientX,start.clientY-e.clientY)<6)trace(e,true)
    start=null
  })
  api.on(canvas,'pointercancel',()=>{start=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d)lead(pointer.x+.117*w*d[0],pointer.y+.117*h*d[1])
    else if(e.key==='Home'){api.stop();seek(0)}
    else if(e.key===' '||e.key==='Enter')lead(pointer.x,pointer.y,true)
    else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    w=max(1,W);h=max(1,H);u=min(w,h);const dpi=min(2,1680/max(w,h))
    canvas.width=max(1,round(w*dpi));canvas.height=max(1,round(h*dpi))
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);seek(t)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
