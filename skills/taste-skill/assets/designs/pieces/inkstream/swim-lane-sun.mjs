export const meta={
  id:'swim-lane-sun',title:'Swim lane sun',kind:'component',ratio:1.75,
  tags:['swimming','caustics','ceramic','optics'],
  use:'Set a pool timetable in the band of shade above a tiled lane in moving sunlight.',
  interaction:'Touch the water to send a ring outwards. Arrows place the disturbance and Space drops it again.',
  defaults:{paper:'#04354d',ink:'#21a4ab',accent:'#e3ffd9',depth:1,tiles:9,duration:7400}
}

export function mount(root,p,api) {
  api.css(`
    .pool{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y}
    .pool:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'pool',role:'button',tabindex:0,'aria-label':'Drop a ripple in the swimming pool. Move its origin with the arrow keys.'},root)
  const c=canvas.getContext('2d',{alpha:false})
  const swatch=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const dye=color=>{swatch.fillStyle=color;swatch.fillRect(0,0,1,1);return swatch.getImageData(0,0,1,1).data}
  const deep=dye(p.paper), pool=dye(p.ink), sun=dye(p.accent)
  const clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
  const tau=Math.PI*2, depth=clip(+p.depth,.15,1.9), tiles=clip(+p.tiles,3,28)
  const waves=[
    [.24,3.8,.89,1,.1],[1.68,4.7,.73,-1,2.4],[2.5,6.6,.59,1,4.4],
    [-.59,7.7,.57,2,1.6],[.98,9.3,.44,-2,.7],[2.2,12.2,.35,2,1.5],[-.83,15.7,.23,3,4.2]
  ]
  let W,H,S,pad,count,stamp,light,dx,dy,glass,shade,base,paths
  let t=0,px=.68,py=.64,ring=0,impact=0
  function setup() {
    S=Math.min(W,H);pad=Math.ceil(S*.145)
    count=W+2*pad
    const n=W*H
    stamp=c.createImageData(W,H)
    light=new Float32Array(n);glass=new Float32Array(n)
    dx=new Float32Array(count);dy=new Float32Array(count)
    base=new Float32Array(n);shade=new Float32Array(n)
    // Resolve the x contribution to the seven plane waves just once.
    paths=waves.map(([a,h,curvature,speed,lag])=>{
      const nx=Math.cos(a),ny=Math.sin(a),k=h*tau/S
      const cos=new Float32Array(count),sin=new Float32Array(count)
      for(let j=0;j<count;j++){
        cos[j]=Math.cos(k*nx*(j-pad))*curvature*depth/k
        sin[j]=Math.sin(k*nx*(j-pad))*curvature*depth/k
      }
      return {cos,sin,ny,nx,ky:k*ny,speed,lag}
    })
    for(let y=0,d=0;y<H;y++){
      for(let x=0;x<W;x++,d++){
        const u=(x-.61*W)/S,v=(y-.48*H)/S
        const a=(u+.38*v)*tiles,b=(v-.38*u)*tiles*.91
        const i=Math.floor(a),j=Math.floor(b)
        const dist=Math.min(a-i,i+1-a,b-j,j+1-b)
        const seam=clip(1-dist*S/tiles/1.35)
        const glaze=Math.sin(234*i+49*j+Math.sin(j)*54)*.04
        const stripe=b>2&&b<3
        base[d]=(.74+glaze)*(stripe?.18:1)-seam*.136
        const aperture=clip(.96+2.6*(u*.64+.96*v+.07))
        shade[d]=.018+.982*aperture*aperture*(3-2*aperture)
      }
    }
  }

  function expose(){
    light.fill(0)
    const phase=t*tau,rad=ring*S,ox=px*W,oy=py*H
    // Refract parallel rays and distribute each ray's energy among the
    // four nearest cells. A fold in the wave focuses several rays together.
    for(let y=-pad;y<H+pad;y++){
      dx.fill(0);dy.fill(0)
      for(const path of paths){
        const a=path.ky*y+path.speed*phase+path.lag
        const ca=Math.cos(a),sa=Math.sin(a)
        for(let i=0;i<count;i++){
          const slope=path.cos[i]*sa+path.sin[i]*ca
          dx[i]+=slope*path.nx;dy[i]+=slope*path.ny
        }
      }
      for(let i=0;i<count;i++){
        const x=i-pad
        let u=x+dx[i],v=y+dy[i]
        if(impact>0){
          const a=x-ox,b=y-oy,d=Math.sqrt(a*a+b*b)+.01
          const q=(d-rad)/S
          if(q>-.12&&q<.12){
            const f=Math.sin(102*q)*(1-Math.abs(q)/.12)**2*S*.041*impact/d
            u+=a*f;v+=b*f
          }
        }
        if(u<0||v<0||u>=W-1||v>=H-1)continue
        const ix=u|0,iy=v|0,fx=u-ix,fy=v-iy,j=ix+W*iy
        light[j]+=(1-fx)*(1-fy);light[j+1]+=fx*(1-fy)
        light[j+W]+=(1-fx)*fy;light[j+W+1]+=fx*fy
      }
    }
    const out=stamp.data
    for(let j=1;j<light.length-1;j++)glass[j]=(light[j-1]+light[j]*2+light[j+1])*.25
    for(let j=0,i=0;j<light.length;j++){
      const flux=j<W||j>=light.length-W?glass[j]:(glass[j-W]+glass[j]*2+glass[j+W])*.25
      const sh=shade[j], mid=clip(.12+base[j]*(.12+.85*sh))
      const highlight=clip((flux-.44)*.31)*sh
      for(let k=0;k<3;k++){
        const tile=deep[k]+(pool[k]-deep[k])*mid
        out[i++]=tile+(sun[k]-tile)*highlight
      }
      out[i++]=255
    }
    c.putImageData(stamp,0,0)
  }
  api.resize((w,h)=>{
    const ratio=Math.min(1.35,Math.sqrt(176000/Math.max(1,w*h)),910/Math.max(1,w,h))
    W=canvas.width=Math.max(2,Math.round(w*ratio));H=canvas.height=Math.max(2,Math.round(h*ratio))
    setup();expose()
  })
  function drop(x,y){
    px=clip(x);py=clip(y)
    if(api.reduced){ring=.21;impact=1;expose();return}
    api.tween(1480,q=>{ring=.045+.78*(1-(1-q)**1.55);impact=(1-q)**1.45;expose()})
  }
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0)return
    const b=canvas.getBoundingClientRect()
    drop((e.clientX-b.left)/Math.max(1,b.width),(e.clientY-b.top)/Math.max(1,b.height))
  })
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08],Enter:[0,0],' ':[0,0]}[e.key]
    if(Array.isArray(d)){e.preventDefault();drop(px+d[0],py+d[1])}
  })
  function seek(q){t=q;impact=0;expose()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
