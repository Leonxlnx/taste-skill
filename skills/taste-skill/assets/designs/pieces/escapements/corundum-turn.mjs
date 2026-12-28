export const meta={
  id:'corundum-turn',title:'Corundum turn',kind:'component',ratio:1.43,
  tags:['gemology','ruby','step cut','refraction'],
  use:'Rotate a loose step-cut corundum under the bench light to inspect the table, girdle and pavilion.',
  interaction:'Drag horizontally or use arrow keys to roll the stone in the tweezers. Home shows the table and End the pavilion.',
  defaults:{paper:'#e4e6e2',ink:'#171c23',accent:'#bf1647',duration:4600}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}canvas:active{cursor:grabbing}canvas:focus-visible{outline-offset:-5px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Stone rotation','aria-valuemin':0,'aria-valuemax':360,tabindex:0},root)
  const c=view.getContext('2d')
  const {PI,cos,sin,sqrt,abs,min,max}=Math
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const unit=a=>a.map(v=>v/Math.hypot(a[0],a[1],a[2]))
  const madd=(a,t,b)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]]
  const clamp=x=>min(1,max(0,x))
  const sections=[[.59,.335],[.76,.268],[.89,.178],[1,.04],[1,-.04],[.84,-.27],[.56,-.56],[.28,-.77],[.018,-.93]]
  const template=[[-.59,-1],[.59,-1],[1,-.59],[1,.59],[.59,1],[-.59,1],[-1,.59],[-1,-.59]]
  const rings=sections.map(([r,z])=>template.map(([x,y])=>[x*r,y*r+Math.sign(y)*.38,z]))
  const facets=[]
  function face(points,kind){
    const n=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])))
    facets.push({points,n,h:dot(n,points[0]),kind})
  }
  face(rings[0],'table')
  for(let j=1;j<rings.length;j++){
    const up=rings[j-1],down=rings[j]
    for(let i=0;i<8;i++){
      const n=(i+1)%8
      face([up[i],down[i],down[n],up[n]],j===4?'girdle':j<4?'crown':'pavilion')
    }
  }
  face(rings.at(-1).slice().reverse(),'culet')
  // Only planes sharing an edge can clip a ray footprint on this facet.
  for(const f of facets)f.edges=facets.filter(g=>g!==f&&g.points.filter(a=>f.points.includes(a)).length===2)
  const swatch=api.el('canvas')
  swatch.width=swatch.height=1
  const picker=swatch.getContext('2d')
  picker.fillStyle=p.accent;picker.fillRect(0,0,1,1)
  const rgb=Array.from(picker.getImageData(0,0,1,1).data).slice(0,3)
  let W,H,k,turn=.29,drag,eye,hits
  const index=1.76
  function grad(x,y,u,v,pal){
    const g=c.createLinearGradient(x,y,u,v)
    pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g
  }
  function blade(sign){
    c.save();c.scale(1,sign)
    const outer=new Path2D('M-8 .42L-1.6 1.15Q-1.1 1.18 -.86 1.23L-.11 1.37L.13 1.38L.13 1.485Q-1.1 1.67 -2.2 1.6L-8 1.3Z')
    c.save();c.translate(.12,.12*sign);c.fillStyle='#182d3b1a';c.fill(outer);c.restore()
    c.fillStyle=grad(-.87,1.15,-.94,1.65,[p.ink,'#929da5','#ecf0ee','#5c6973','#1c252e','#63707b',p.ink]);c.fill(outer)
    c.strokeStyle=p.ink;c.lineWidth=.009;c.stroke(outer)
    c.save();c.clip(outer)
    for(let i=0;i<76;i++){
      c.beginPath();c.moveTo(-5,.78+i*.011);c.lineTo(.16,1.33+i*.006)
      c.strokeStyle=i%3?'#fbffff36':'#09132457';c.lineWidth=.0027;c.stroke()
    }
    for(let i=0;i<16;i++){
      c.fillStyle='#161c22';c.fillRect(-.14+i*.017,1.37,.009,.045)
    }
    c.restore();c.restore()
  }
  // Shoot a parallel ray bundle from each projected polygon. The last two
  // coordinates carry its original pixel footprint through all reflections.
  function project(poly,f,d,denom){
    let out=[]
    for(const v of poly){
      const u=(f.h-dot(f.n,v))/denom
      out.push([v[0]+u*d[0],v[1]+u*d[1],v[2]+u*d[2],v[3],v[4]])
    }
    for(const wall of f.edges){
      const prev=out;out=[]
      let a=prev.at(-1),da=dot(wall.n,a)-wall.h
      for(const b of prev){
        const db=dot(wall.n,b)-wall.h
        if((da>1e-8)!==(db>1e-8)){
          const t=da/(da-db)
          out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),a[3]+t*(b[3]-a[3]),a[4]+t*(b[4]-a[4])])
        }
        if(db<=1e-8)out.push(b)
        a=b;da=db
      }
      if(out.length<3)return null
    }
    return out
  }
  function area(poly){
    let a=0,prev=poly.at(-1)
    for(const b of poly){a+=prev[3]*b[4]-prev[4]*b[3];prev=b}
    return abs(a)*.5
  }
  function path(poly){
    const d=new Path2D()
    d.moveTo(poly[0][3],poly[0][4])
    for(let i=1;i<poly.length;i++)d.lineTo(poly[i][3],poly[i][4])
    d.closePath()
    return d
  }
  function radiance(d){
    const [x,y,z]=d
    const stripe=abs(x+.39*y+.06)
    return .13+.48*max(0,-y)+.26*max(0,-z)+
      (stripe<.22&&y<.49?.61:0)+(x>.45&&y>.11?.44:0)+
      .77*Math.pow(max(0,x*.56-y*.66+z*.5),14)
  }
  function dye(L,depth){
    const v=max(.13,L-.095*depth)
    const a=rgb.map(col=>min(255,Math.round(col*v+max(0,v-1.08)*108)))
    return 'rgb('+a.join(',')+')'
  }
  function trace(poly,d,from,level){
    if(level===3&&hits>680)return
    for(const f of facets){
      if(f===from)continue
      const u=dot(f.n,d)
      if(u<.0002)continue
      const part=project(poly,f,d,u)
      if(!part)continue
      const size=area(part)
      if(size<.000048)continue
      const r=1-index*index*(1-u*u)
      const bounce=madd(d,-2*u,f.n)
      const exit=r>=0?madd(d.map(v=>v*index),sqrt(r)-index*u,f.n):bounce
      const power=r>=0?radiance(screen(exit)):.34+.58*radiance(screen(bounce))
      const q=path(part)
      c.fillStyle=dye(power,level);c.strokeStyle=c.fillStyle;c.lineWidth=.003
      c.fill(q);c.stroke(q);hits++
      if(r<0&&level<3&&size>.012)trace(part,bounce,f,level+1)
    }
  }
  let screen
  function render(a){
    turn=a
    const degrees=((Math.round(a*180/PI)%360)+360)%360
    view.setAttribute('aria-valuenow',degrees)
    view.setAttribute('aria-valuetext',degrees+' degrees')
    if(!W)return
    c.setTransform(k,0,0,k,view.width*.536,view.height*.49)
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    c.fillStyle=grad(-W*.45,-H*.5,W*.44,H*.42,['#fff8','#fff0','#1b2b3c18']);c.fillRect(-W,-H,2*W,2*H)
    c.rotate(-.43)
    c.save();c.translate(.23,.25);c.scale(1.05,1.37)
    const shadow=c.createRadialGradient(0,0,.1,0,0,1.26)
    shadow.addColorStop(0,'#1c102048');shadow.addColorStop(.64,'#21192620');shadow.addColorStop(1,'#25131a00')
    c.fillStyle=shadow;c.fillRect(-2,-2,4,4);c.restore()
    const ca=cos(a),sa=sin(a)
    screen=u=>[ca*u[0]+sa*u[2],u[1],-sa*u[0]+ca*u[2]]
    eye=[-sa,0,ca]
    blade(-1);blade(1)
    hits=0
    const edges=[]
    for(const f of facets){
      const u=dot(eye,f.n)
      if(u<.0001)continue
      const entry=f.points.map(point=>[...point,...screen(point).slice(0,2)])
      const outline=path(entry)
      c.fillStyle=dye(.52,0);c.fill(outline)
      // Snell refraction at the air / stone interface, then internal
      // reflection at each facet above the critical incidence angle.
      const d=madd(eye.map(v=>-v/index),u/index-sqrt(1-(1-u*u)/(index*index)),f.n)
      trace(entry,d,f,0)
      const reflect=screen(madd(eye.map(v=>-v),2*u,f.n))
      const sheen=radiance(reflect)
      c.save();c.clip(outline)
      c.globalAlpha=clamp(.035+Math.pow(1-u,5)*.51+max(0,sheen-.92)*.55)
      c.fillStyle=grad(-1,-1.25,1,1.25,['#ffffff','#fff7f9','#c9dee2','#f9ffff']);c.fill(outline)
      if(f.kind==='table'){
        c.globalAlpha=.28
        const flare=new Path2D('M-2 -2H1.5L-2 1.2Z')
        c.translate(-sa*.83,.14);c.fillStyle='#fff9ee';c.fill(flare)
      }
      c.restore()
      edges.push([outline,sheen])
    }
    for(const [d,shine] of edges){
      c.strokeStyle=shine>.9?'#ffede89e':'#f3dbd637';c.lineWidth=shine>.9?.005:.003;c.stroke(d)
    }
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=min(2,1360/max(w,h))
    view.width=Math.round(w*d);view.height=Math.round(h*d)
    k=min(view.width/4,view.height/4.04)
    W=view.width/k;H=view.height/k;render(turn)
  })
  api.on(view,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();view.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,a:turn,w:view.getBoundingClientRect().width}
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId===drag?.id)render(drag.a+(e.clientX-drag.x)*PI*1.72/drag.w)
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const dst={ArrowRight:turn+.085,ArrowLeft:turn-.085,ArrowUp:turn+.085,ArrowDown:turn-.085,Home:0,End:PI}[e.key]
    if(Number.isFinite(dst)){e.preventDefault();api.stop();render(dst)}
  })
  function seek(t){render(.29+PI*(.98*t*t*(3-2*t)-.18*sin(2*PI*t)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
