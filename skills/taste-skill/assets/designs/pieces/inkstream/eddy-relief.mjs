export const meta={
  id:'eddy-relief',title:'Eddy relief',kind:'component',ratio:1.72,
  tags:['interference','op art','printmaking','vortices'],
  use:'Keep the opening of a record sleeve clear while two pools of engraved lines pull into one another.',
  interaction:'Turn the print by tracing a circle around the eddy. Arrow keys rotate it in small increments.',
  defaults:{paper:'#202dc0',ink:'#f1efdf',accent:'#95eac7',lines:27,twist:1,center:.695,duration:9100}
}
export function mount(root,p,api) {
  api.css(`
    .etch{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}
    .etch:active{cursor:grabbing}
    .etch:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'etch',role:'slider',tabindex:0,'aria-label':'Vortex rotation in degrees','aria-valuemin':0,'aria-valuemax':360,'aria-valuenow':0},root)
  const c=canvas.getContext('2d',{alpha:false})
  const chip=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const color=ink=>{chip.fillStyle=ink;chip.fillRect(0,0,1,1);return chip.getImageData(0,0,1,1).data}
  const ground=color(p.paper), pale=color(p.ink), sea=color(p.accent)
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n))
  const tau=Math.PI*2, pitch=clamp(+p.lines,9,47), turn=clamp(+p.twist,-1.7,1.7)
  let W,H,side,cx,cy,frame,cols,rows,field,width,dye
  let time=0, angle=0

  function carve(){
    const theta=time*tau, rot=angle+theta
    const a=1.29+.18*Math.cos(theta), b=1.2-.17*Math.sin(theta)
    const lean=.34*Math.sin(theta)+.45, wind=turn*(3.46+.76*Math.sin(theta))
    // The geometric mean of the distances to two moving poles gives both
    // separate ovals and a shared contour. Twist the coordinates before cutting.
    for(let j=0,k=0;j<rows;j++){
      const y=(j*4-cy)/side
      for(let i=0;i<cols;i++,k++){
        const x=(i*4-cx)/side, r=x*x+y*y
        if(r>.63){field[k]=pitch*1.65;width[k]=.5;dye[k]=0;continue}
        const phi=rot+.65+wind/(1+11*r)+.37*Math.sin(x*5+theta)+.25*Math.sin(6*y-theta)
        const cos=Math.cos(phi),sin=Math.sin(phi)
        const u=(x*cos+y*sin)*a,v=(y*cos-x*sin)*b
        const x1=u-.301-.05*Math.cos(theta),y1=v-.046*Math.sin(theta)
        const x2=u+.201,y2=v+.022
        const left=Math.sqrt(x1*x1+y1*y1+.0005),right=Math.sqrt(x2*x2+y2*y2+.0002)
        const h=Math.sqrt(left*right)+.023*Math.sin(u*19+v*6+theta)*Math.sin(v*11-theta)+.076*v
        field[k]=pitch*(h+.17*right)/.601
        width[k]=.54+.235*Math.sin(10*(left-right)+lean+theta)+.14*Math.sin(9*v+theta*2)
        dye[k]=clamp(.05+.9*Math.cos(8*(left+right)+theta)*Math.sin(7*u+theta))
      }
    }
    const out=frame.data
    for(let y=0,d=0;y<H;y++){
      const row=(y>>2)*cols,t=(y&3)*.25
      for(let i=0;i<W;i+=4){
        const j=row+(i>>2),n=j+cols
        let z=field[j]*(1-t)+field[n]*t, s=width[j]*(1-t)+width[n]*t, f=dye[j]*(1-t)+dye[n]*t
        const dz=(field[j+1]*(1-t)+field[n+1]*t-z)*.25
        const ds=(width[j+1]*(1-t)+width[n+1]*t-s)*.25
        const df=(dye[j+1]*(1-t)+dye[n+1]*t-f)*.25
        const dy=(field[n]-field[j])*.25
        const aa=Math.max(.017,Math.sqrt(dz*dz+dy*dy))
        for(let x=i;x<Math.min(W,i+4);x++,z+=dz,s+=ds,f+=df){
          const stripe=s*.5-Math.abs(z-(z|0)-.5)
          const cover=z>=pitch?0:clamp(.5+stripe/aa)
          out[d++]=ground[0]+cover*(pale[0]-ground[0]+(sea[0]-pale[0])*f)
          out[d++]=ground[1]+cover*(pale[1]-ground[1]+(sea[1]-pale[1])*f)
          out[d++]=ground[2]+cover*(pale[2]-ground[2]+(sea[2]-pale[2])*f)
          out[d++]=255
        }
      }
    }
    c.putImageData(frame,0,0)
  }
  api.resize((w,h)=>{
    const d=Math.min(2,Math.sqrt(1160000/Math.max(1,w*h)),1800/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    cx=W*(.5+(clamp(+p.center,.15,.85)-.5)*clamp((W/H-.75)/.8))
    cy=H*(W<H*.75?.59:.5);side=Math.min(W,H)*1.12
    frame=c.createImageData(W,H);cols=Math.ceil(W/4)+1;rows=Math.ceil(H/4)+1
    field=new Float32Array(cols*rows);width=new Float32Array(field.length);dye=new Float32Array(field.length)
    carve()
  })
  let last=0
  function bearing(e){
    const r=canvas.getBoundingClientRect()
    return Math.atan2((e.clientY-r.top)*H/Math.max(1,r.height)-cy,(e.clientX-r.left)*W/Math.max(1,r.width)-cx)
  }
  function spin(rad){
    api.stop();angle=((rad%tau)+tau)%tau
    canvas.setAttribute('aria-valuenow',Math.round(angle*360/tau))
    carve()
  }
  api.on(canvas,'pointerdown',e=>{if(e.button!==0)return;api.stop();canvas.setPointerCapture(e.pointerId);last=bearing(e)})
  api.on(canvas,'pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    const now=bearing(e);spin(angle+now-last);last=now
  })
  api.on(canvas,'keydown',e=>{
    const a={ArrowRight:angle+tau/36,ArrowLeft:angle-tau/36,ArrowDown:angle-tau/36,ArrowUp:angle+tau/36,Home:0,End:tau-.001}[e.key]
    if(typeof a==='number'){e.preventDefault();spin(a)}
  })
  function seek(t){time=t;carve()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
