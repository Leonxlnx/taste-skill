export const meta={
  id:'gum-pressure',title:'Gum pressure',kind:'text',
  tags:['inflatable','membrane','squash','rubber'],
  use:'Inflate a short word into glossy rubber lettering for an expressive identity.',
  interaction:'Press into the lettering and slide to move the dent. Release to spring back, or use Enter to bounce.',
  ratio:1.75,defaults:{text:'POP',paper:'#d9ceff',ink:'#d91461',accent:'#fff2dd',font:'Archivo, Arial Black, sans-serif',duration:1870}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;background:none;cursor:pointer;touch-action:pan-y;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Press the inflated type'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const rubber=api.el('canvas'),r=rubber.getContext('2d',{willReadFrequently:true})
  const font='900 225px '+p.font,text=String(p.text).trim().replace(/\s+/gu,' ')
  let w=0,h=0,base=0,size=0,cx=.5,depth=0,lift=0,pressed=false
  function tint(color){
    r.clearRect(0,0,1,1);r.fillStyle=color;r.fillRect(0,0,1,1)
    return r.getImageData(0,0,1,1).data
  }
  function prepare(){
    if(!w||!h)return
    const ink=tint(p.ink),light=tint(p.accent)
    r.clearRect(0,0,w,h)
    r.font=font;r.letterSpacing='12px'
    const met=r.measureText(text),up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const scale=Math.min(w*.836/(met.width+16),h*.58/Math.max(1,up+low+16))
    size=scale*(up+low+16)
    base=h*.491+size*.5
    r.save()
    r.translate(w*.5,h*.491+scale*(up-low)*.5)
    r.scale(scale,scale)
    r.lineWidth=15;r.lineJoin='round';r.textAlign='center'
    r.strokeStyle=p.ink;r.fillStyle=p.ink
    r.strokeText(text,0,0)
    r.fillText(text,0,0)
    r.restore()
    const field=r.getImageData(0,0,w,h),rgba=field.data
    const n=w*h,d=new Float32Array(n)
    // Forward and backward chamfer scans estimate the distance from the welded seam.
    for(let i=0;i<n;i++)if(rgba[i*4+3]>125)d[i]=Math.min(1+d[i-1],1+d[i-w],1.414+d[i-w-1],1.414+d[i-w+1])||0
    for(let i=n-1;i>=0;i--)if(d[i])d[i]=Math.min(d[i],1+d[i+1],1+d[i+w],1.414+d[i+w+1],1.414+d[i+w-1])||0
    // Round the ridges of the pressure field before calculating surface normals.
    const soft=new Float32Array(n),z=new Float32Array(n)
    const b=Math.max(1,Math.floor(size*.037)),diameter=2*b+1
    for(let y=0;y<h;y++){
      let total=0
      for(let x=-b;x<w;x++){
        if(x+b<w)total+=d[y*w+x+b]
        if(x>b)total-=d[y*w+x-b-1]
        if(x>=0)soft[y*w+x]=total/diameter
      }
    }
    for(let x=0;x<w;x++){
      let total=0
      for(let y=-b;y<h;y++){
        if(y+b<h)total+=soft[(y+b)*w+x]
        if(y>b)total-=soft[(y-b-1)*w+x]
        if(y>=0)z[y*w+x]=Math.sqrt(Math.max(0,total/diameter*size*.22))
      }
    }
    for(let i=w+1;i<n-w-1;i++){
      const k=i*4
      if(!rgba[k+3])continue
      const dx=(z[i+1]-z[i-1])*.82,dy=(z[i+w]-z[i-w])*.82
      const inv=1/Math.sqrt(1+dx*dx+dy*dy)
      const nx=-dx*inv,ny=-dy*inv
      const diffuse=.7-.28*ny-.15*nx+.19*inv
      const band=Math.max(0,-nx*.194-ny*.56+inv*.805)
      const shine=Math.min(1,band**54*.94+.16*band**8+.34*Math.max(0,.82*ny+.572*inv)**28)
      for(let j=0;j<3;j++)rgba[k+j]=ink[j]*diffuse*(1-shine)+light[j]*shine
    }
    r.putImageData(field,0,0)
    render()
  }
  function render(){
    if(!w||!h)return
    c.clearRect(0,0,w,h)
    const y=base+.067*size
    c.save()
    c.translate(w*.5,y);c.scale(w*.474,Math.max(1,.071*size))
    const shade=c.createRadialGradient(0,0,0,0,0,1)
    shade.addColorStop(0,p.ink);shade.addColorStop(1,'rgba(40,0,30,0)')
    c.globalAlpha=.27-.13*lift
    c.fillStyle=shade;c.fillRect(-1,-1,2,2)
    c.restore()
    // Expand across the axis of compression, keeping the sole planted.
    const stretch=1+depth*.069
    const step=Math.max(1,Math.floor(w/530))
    for(let x=0;x<w;x+=step){
      const dx=(x/w-cx)*4.3
      const falloff=1/(1+dx*dx*dx*dx)
      const k=1-depth*(.086+.34*falloff)
      const dx0=Math.round((x-w*.5)*stretch+w*.5)
      const dx1=Math.round((x+step-w*.5)*stretch+w*.5)
      c.drawImage(rubber,x,0,step,h,dx0,base*(1-k)-lift*size*.24,dx1-dx0,h*k)
    }
  }
  function seek(t){
    cx=.5
    if(t<.27){depth=.5-.5*Math.cos(t/.27*Math.PI);lift=0}
    else{
      const u=(t-.27)/.73
      depth=Math.cos(5.5*Math.PI*u)*(1-u)**2.4
      lift=Math.max(0,Math.sin(3*Math.PI*u))*(1-u)**2
    }
    render()
  }
  function play(){api.tween(p.duration,seek)}
  function locate(e){
    const b=button.getBoundingClientRect()
    cx=Math.max(.08,Math.min(.92,(e.clientX-b.left)/b.width))
  }
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||api.reduced)return
    pressed=true;button.setPointerCapture(e.pointerId)
    locate(e)
    const before=depth
    lift=0
    api.tween(210,t=>{depth=before+(1-before)*(1-(1-t)**3);render()})
  })
  api.on(button,'pointermove',e=>{if(pressed&&e.isPrimary){locate(e);render()}})
  api.on(button,'lostpointercapture',()=>{
    if(!pressed)return
    pressed=false
    const before=Math.max(.33,depth)
    api.tween(.66*p.duration,t=>{
      depth=before*Math.cos(5.5*Math.PI*t)*(1-t)**2.4
      lift=before*Math.max(0,Math.sin(3*Math.PI*t))*(1-t)**2
      render()
    })
  })
  api.on(button,'click',e=>{if(!e.detail||api.reduced)play()})
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1180/Math.max(x,y))
    canvas.width=rubber.width=w=Math.max(1,Math.round(k*x))
    canvas.height=rubber.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
