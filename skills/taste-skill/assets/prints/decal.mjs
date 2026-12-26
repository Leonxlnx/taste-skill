import {field} from '../contours/contour.mjs'

const sat=x=>Math.min(1,Math.max(0,x))
function paper(color){
  if(typeof color!=='string'||!/^#[0-9A-Fa-f]{6}$/.test(color))throw Error('Use #RRGGBB for the paper.')
  return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
}
function frame({width,height,data}){
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>16384||height>16384||width*height>16e6||
    !['[object Uint8Array]','[object Uint8ClampedArray]'].includes(Object.prototype.toString.call(data))||!ArrayBuffer.isView(data)||data.BYTES_PER_ELEMENT!==1||data.length!==width*height*4)throw Error('Use RGBA pixels up to 16 megapixels.')
}
// Cut the border in the flat design, before it meets the camera.
// An enclosed counter is paper unless explicitly requested as a hole.
export function cut(image,{border=.06,color='#ffffff',open=false}={}){
  frame(image)
  if(typeof open!=='boolean')throw Error('Use a boolean for open.')
  if(!Number.isFinite(border)||border<0||border>.25)throw Error('Give the border as a fraction from 0 to 0.25.')
  const [red,green,blue]=paper(color)
  const {width:w,height:h,data:src}=image
  const side=Math.min(w,h)*border
  if(side===0)return {width:w,height:h,data:new Uint8ClampedArray(src)}
  const pad=2+Math.ceil(side),width=w+2*pad,height=h+2*pad,count=width*height
  if(count>2400000)throw Error('Reduce the artwork or the width of the border.')
  const data=new Uint8ClampedArray(count*4)
  for(let y=0;y<h;y++)data.set(src.subarray(y*w*4,(y+1)*w*4),4*((y+pad)*width+pad))
  const grid=field({width,height,data})
  if(!grid.some(n=>n<0))throw Error('Choose a design with opaque ink.')
  if(!open){
    const outside=new Uint8Array(count),todo=new Uint32Array(count)
    let top=0
    function add(i){
      if(outside[i]||grid[i]<=side-.5)return
      outside[i]=1;todo[top++]=i
    }
    add(0)
    while(top){
      const i=todo[--top],x=i%width
      if(x) add(i-1)
      if(x<width-1)add(i+1)
      if(i>=width)add(i-width)
      if(i+width<count)add(i+width)
    }
    for(let i=0;i<count;i++)if(!outside[i])grid[i]=Math.min(grid[i],side-.5)
  }
  for(let i=0,j=0;i<count;i++,j+=4){
    const a=data[j+3]/255,b=sat(side+.5-grid[i])*(1-a),alpha=a+b
    if(!alpha)continue
    data[j]=(data[j]*a+red*b)/alpha
    data[j+1]=(data[j+1]*a+green*b)/alpha
    data[j+2]=(data[j+2]*a+blue*b)/alpha
    data[j+3]=255*alpha
  }
  return {width,height,data}
}

// A plane in the original, uncropped photograph. Column and row are image
// pixels. Geometry uses the outer edges of pixels, samples use their centers.
const point=(m,x,y)=>{
  const t=m[6]*x+m[7]*y+m[8]
  return [(m[0]*x+m[1]*y+m[2])/t,(m[3]*x+m[4]*y+m[5])/t]
}
function inverse(m){
  const [a,b,c,d,e,f,g,h,i]=m
  // Scale cancels in projective coordinates.
  return [e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d]
}
const area=([x,y],[a,b],[c,d])=>(a-x)*(d-y)-(c-x)*(b-y)
const span=([x,y],[a,b])=>Math.hypot(a-x,b-y)
const number=(n,lo,hi,name)=>{
  if(!Number.isFinite(n)||n<lo||n>hi)throw Error('Use '+name+' from '+lo+' to '+hi+'.')
  return n
}
export function quad(w,h,p){
  number(w,2,99999,'width')
  number(h,2,99999,'height')
  const valid=q=>Array.isArray(q)&&q.length===2&&Number.isFinite(q[0])&&Number.isFinite(q[1])&&
    q[0]>=0&&q[0]<=w&&q[1]>=0&&q[1]<=h
  if(!Array.isArray(p)||p.length!==4||!Array.from(p).every(valid))
    throw Error('Place four corners inside the picture.')
  const [a,b,c,d]=p
  const area4=p.map((q,i)=>area(q,p[(i+1)%4],p[(i+3)%4]))
  if(Math.min(...area4)<Math.max(.5,Math.max(...area4)/60))
    throw Error('Place the corners clockwise. Use a flat surface that faces the camera.')
  const x=b[0]-c[0],y=b[1]-c[1],u=d[0]-c[0],v=d[1]-c[1]
  const e=a[0]-b[0]+c[0]-d[0],f=a[1]-b[1]+c[1]-d[1],k=x*v-u*y
  const g=(v*e-u*f)/k,j=(x*f-y*e)/k
  return [b[0]*(1+g)-a[0],d[0]*(1+j)-a[0],a[0],
          b[1]*(1+g)-a[1],d[1]*(1+j)-a[1],a[1],g,j,1]
}
export function center(w,h){
  return [[.14*w,.18*h],[.86*w,.18*h],[.86*w,.82*h],[.14*w,.82*h]]
}

// Fit the art before projection. A measured ratio for the physical face
// is more accurate than guessing depth from a single view.
export function placement(spec,width,height){
  const {w,h,pins,fill=false,x=.5,y=.5,size=1,tilt=0}=spec
  const m=quad(w,h,pins)
  const [a,b,c,d]=pins
  const ratio=spec.ratio??(span(a,b)+span(c,d))/(span(a,d)+span(c,b))
  number(width,1,99999,'art width');number(height,1,99999,'art height')
  number(ratio,.01,100,'surface ratio');number(size,.01,1,'coverage')
  number(x,0,1,'horizontal alignment');number(y,0,1,'vertical alignment')
  number(tilt,-180,180,'rotation')
  if(typeof fill!=='boolean')throw Error('Use a boolean for fill.')
  let corners=pins
  if(!fill){
    const t=tilt*Math.PI/180,q=Math.cos(t),r=Math.sin(t)
    const bw=width*Math.abs(q)+height*Math.abs(r),bh=width*Math.abs(r)+height*Math.abs(q)
    const s=Math.min(ratio/bw,1/bh)*size
    const px=x*(ratio-bw*s)+bw*s/2,py=y*(1-bh*s)+bh*s/2
    corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const u=i*width*s*.5,v=j*height*s*.5
      const [x,y]=point(m,(px+u*q-v*r)/ratio,py+u*r+v*q)
      return [Math.max(0,Math.min(w,x)),Math.max(0,Math.min(h,y))]
    })
  }
  const front=quad(w,h,corners)
  const back=inverse(front)
  return {w,h,corners,front,back}
}

// One transparent layer, including the curl shadow. Retain the uncropped
// photo below it. A straight cut is fine if a sticker is inappropriate.
function press(spec,width,height,amount){
  const {direction=-26,radius=.064}=spec
  number(direction,-180,180,'roll angle')
  number(radius,.012,.4,'bend radius')
  number(amount,0,1,'progress')
  const t=direction*Math.PI/180,nx=Math.cos(t),ny=Math.sin(t)
  const w=nx*width,h=ny*height
  const lo=Math.min(0,w)+Math.min(0,h),hi=Math.max(0,w)+Math.max(0,h)
  // Start edge-on. As the material makes contact it leans towards
  // the viewer and finally curls back on itself. Arc length is preserved.
  const blend=Math.min(amount/.81,1)
  const angle=.5*Math.PI*(1+blend*blend*(3-2*blend))
  const r=Math.max(1e-6,radius*Math.min(width,height)*Math.min(1,amount/.16))
  return {nx,ny,r,angle,boundary:lo+(hi-lo)*amount,lo,hi}
}

// Sample in premultiplied alpha so an edge over a dark surface has no
// black or white fringe. Precompute lower resolutions for small targets.
function plates(image){
  frame(image)
  const {data}=image
  let {width:w,height:h}=image
  let ink=new Uint8ClampedArray(data)
  for(let i=0;i<ink.length;i+=4){
    const a=ink[i+3]/255
    ink[i]*=a;ink[i+1]*=a;ink[i+2]*=a
  }
  const stack=[{ink,w,h}]
  while(w>=20&&h>=20){
    const a=w>>1,b=h>>1,out=new Uint8ClampedArray(a*b*4)
    for(let y=0;y<b;y++)for(let x=0;x<a;x++){
      const n=(w*y+x)*8
      for(let j=0;j<4;j++){
        const i=n+j
        out[4*(y*a+x)+j]=(ink[i]+ink[i+4]+ink[i+w*4]+ink[i+w*4+4])/4
      }
    }
    ink=out;w=a;h=b;stack.push({ink,w,h})
  }
  return stack
}
const lerp=(a,b,t)=>a+(b-a)*t
function pick(plate,u,v,out){
  if(!(u>=0&&v>=0&&u<=1&&v<=1))return 0
  const {ink,w,h}=plate
  const xx=Math.max(0,Math.min(w-1,u*w-.5)),yy=Math.max(0,Math.min(h-1,v*h-.5))
  const x=xx|0,y=yy|0
  const dx=xx-x,dy=yy-y
  const a=(x+y*w)*4,b=x>=w-1?a:a+4,row=y===h-1?0:w*4
  const low=a+row,high=b+row
  for(let k=3;k>=0;k--){
    out[k]=lerp(lerp(ink[a+k],ink[b+k],dx),lerp(ink[low+k],ink[high+k],dx),dy)
    if(k===3&&out[3]<.5)return 0
  }
  return out[3]/255
}

function setup(chain,spec,width,height,amount){
  const {w:W,h:H}=chain[0]
  const {w,h,mode='label'}=spec
  if(!['label','flat','ink'].includes(mode))throw Error('Use label, flat or ink.')
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||width>8192||height>8192||width*height>12e6)throw Error('Use a picture up to 12 megapixels and 8192px per side.')
  const {corners,back:m}=placement(spec,W,H)
  const {nx,ny,r,angle,boundary,hi,lo}=press(spec,W,H,amount)
  const moving=mode==='label'&&amount>0&&amount<1
  const sx=width/w,sy=height/h
  const [a,b,c,d]=corners
  const ratio=Math.max(sx*Math.max(span(a,b),span(d,c))/W,sy*Math.max(span(a,d),span(b,c))/H)
  const level=Math.min(chain.length-1,Math.max(0,Math.floor(-Math.log2(ratio))))
  const blur=Math.min(chain.length-1,Math.max(0,Math.round(Math.log2(r*.42))))
  const tip=moving?boundary:hi
  const offsetX=r*(.29-.18*nx),offsetY=r*(.93-.21*ny),slip=offsetX*nx+offsetY*ny
  const halfTurn=Math.PI*r
  const limit=Math.sin(angle)*r,tangent=1/Math.min(-.0000001,Math.cos(angle))
  return {m,W,H,corners,sx,sy,mode,moving,level,blur,nx,ny,r,angle,tip,hi,lo,offsetX,offsetY,slip,halfTurn,limit,tangent}
}

function project(chain,width,height,amount,config){
  const {m,W,H,corners,sx,sy,mode,moving,level,blur,nx,ny,r,angle,
    tip,hi,lo,offsetX,offsetY,slip,halfTurn,limit,tangent}=config
  const paint=new Float32Array(4)
  const plate=chain[level],penumbra=chain[blur]
  const data=new Uint8ClampedArray(width*height*4)
  const result={width,height,data}
  if(!amount&&mode==='label')return result
  let left=0,top=0,right=width,bottom=height
  if(!moving){
    const x=corners.map(v=>v[0]*sx),y=corners.map(v=>v[1]*sy)
    left=Math.max(0,Math.floor(Math.min(...x))-1);top=Math.max(0,Math.floor(Math.min(...y))-1)
    right=Math.min(width,Math.ceil(Math.max(...x))+1);bottom=Math.min(height,Math.ceil(Math.max(...y))+1)
  }
  // Sweep a cylinder across the design. Distances along the bent paper
  // are arc lengths. The rear surface occludes only where it has paper.
  const dx=m[0]/sx*W,dy=m[3]/sx*H,dz=m[6]/sx
  for(let y=top;y<bottom;y++){
    const px=(left+.5)/sx,py=(y+.5)/sy
    let tx=(m[0]*px+m[1]*py+m[2])*W,ty=(m[3]*px+m[4]*py+m[5])*H,tw=m[6]*px+m[7]*py+m[8]
    for(let x=left,j=4*(width*y+left);x<right;x++,j+=4,tx+=dx,ty+=dy,tw+=dz){
      if(tw<=0)continue
      const u=tx/tw,v=ty/tw
      let red=0,green=0,blue=0,alpha=0
      if(!moving){
        if(!(u>=0&&u<=W&&v>=0&&v<=H))continue
        alpha=pick(plate,u/W,v/H,paint)
        if(!alpha)continue
        red=paint[0];green=paint[1];blue=paint[2]
      }else{
        const along=u*nx+v*ny,dist=along-tip
        if(dist>r+Math.max(0,slip)||along<lo-(hi-lo))continue
        const arc=dist>0?r*Math.asin(Math.min(1,dist/r)):0
        const far=dist<=limit?angle*r+(dist-limit)*tangent-dist:halfTurn-arc-dist
        if(along<lo&&along+far>hi+r*5)continue
        // The lower half is still face up, the upper half shows its
        // unprinted back. A grazing reflection runs along the bend.
        if(dist<=r&&(along>=lo||dist>0)){
          const fold=dist>0?arc-dist:0
          alpha=pick(plate,(u+nx*fold)/W,(v+ny*fold)/H,paint)
          if(alpha){
            const theta=arc/r
            const shading=1-.33*Math.sin(theta)**2
            const gloss=dist>0?91*Math.exp(-((theta-.57)**2)*20)*alpha:0
            red=Math.min(255*alpha,paint[0]*shading+gloss)
            green=Math.min(255*alpha,paint[1]*shading+gloss)
            blue=Math.min(255*alpha,paint[2]*shading+gloss)
          }
        }
        // Occlusion from the lifted half falls on both the backing
        // and the pressed face. Sample the footprint, not its box.
        const under=dist-slip
        if(under<r){
          const drift=under<=limit?angle*r+(under-limit)*tangent-under:halfTurn-r*Math.asin(under/r)-under
          const uu=(u+nx*drift-offsetX)/W,vv=(v+ny*drift-offsetY)/H
          const cover=pick(penumbra,uu,vv,paint)
          if(cover){
            const loss=cover*.52*sat((1-under/r)*2.1)*sat(angle-1.42)
            alpha+=(1-alpha)*loss
            red*=1-loss;green*=1-loss;blue*=1-loss
          }
        }
        if(dist<=r&&along+far<=hi){
          const uu=(u+nx*far)/W,vv=(v+ny*far)/H
          const top=pick(plate,uu,vv,paint)
          if(top){
            const theta=dist<=limit?Math.PI-angle:arc/r
            const shade=229-108*Math.sin(theta)**2+24*Math.exp(-((theta-.49)**2)*16)
            const k=1-top,base=top*shade*.945
            red=red*k+base+.055*paint[0]
            green=green*k+base*.992+.055*paint[1]
            blue=blue*k+base*.963+.055*paint[2]
            alpha=alpha*k+top
          }
        }
        if(!alpha)continue
      }
      data[j]=red/alpha;data[j+1]=green/alpha;data[j+2]=blue/alpha;data[j+3]=alpha*255
    }
  }
  return result
}

export function printLayer(image){
  const chain=plates(image)
  return (spec,width,height,amount=1)=>project(chain,width,height,amount,setup(chain,spec,width,height,amount))
}

// Project directly into the photo's pixels. Both paths use the same
// premultiplied images, fold parameters and inverse camera.
const vertex=`#version 300 es
void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform highp sampler2D ink;
uniform mat3 camera;
uniform vec2 art;
uniform vec2 target;
uniform vec4 roll;
uniform vec4 arc;
uniform vec4 reach;
uniform vec2 shadow;
out vec4 layer;
float sq(float t){return t*t;}
float sat(float t){return clamp(t,0.,1.);}
vec4 readAt(vec2 xy,float lod){
  if(any(lessThan(xy,vec2(0.)))||any(greaterThan(xy,art)))return vec4(0.);
  return textureLod(ink,xy/art,lod);
}
void main(){
  layer=vec4(0.);
  vec3 plane=camera*vec3(gl_FragCoord.x,target.y-gl_FragCoord.y,1.);
  if(plane.z<=0.)return;
  vec2 uv=plane.xy/plane.z;
  if(roll.z<=0.){
    layer=readAt(uv,reach.z);
    return;
  }
  vec2 axis=roll.xy;
  float r=roll.z,tip=roll.w;
  float angle=arc.x,edge=arc.y,tangent=arc.z,halfTurn=arc.w;
  float lo=reach.x,hi=reach.y;
  float along=dot(uv,axis),d=along-tip,slip=dot(shadow,axis);
  if(d>r+max(0.,slip)||along<lo-(hi-lo))return;
  float turn=asin(sat(d/r));
  float back=d<=edge?angle*r+(d-edge)*tangent-d:halfTurn-r*turn-d;
  if(along<lo&&along+back>hi+r*5.)return;
  if(d<=r&&(along>=lo||d>0.)){
    float fold=d>0.?turn*r-d:0.;
    layer=readAt(uv+axis*fold,reach.z);
    float gloss=d>0.?(91./255.)*exp(-20.*sq(turn-.57))*layer.a:0.;
    layer.rgb=min(vec3(layer.a),layer.rgb*(1.-.33*sq(sin(turn)))+gloss);
  }
  float under=d-slip;
  if(under<r){
    float drift=under<=edge?angle*r+(under-edge)*tangent-under:halfTurn-r*asin(sat(under/r))-under;
    float cover=readAt(uv+axis*drift-shadow,reach.w).a;
    float loss=cover*.52*sat((1.-under/r)*2.1)*sat(angle-1.42);
    layer=layer*(1.-loss)+vec4(0.,0.,0.,loss);
  }
  if(d<=r&&along+back<=hi){
    vec4 printColor=readAt(uv+axis*back,reach.z);
    float t=d<=edge?3.14159265-angle:turn;
    float shade=(229.-108.*sq(sin(t))+24.*exp(-16.*sq(t-.49)))/255.;
    vec3 sheet=vec3(1.,.992,.963)*.945*shade*printColor.a+.055*printColor.rgb;
    layer=layer*(1.-printColor.a)+vec4(sheet,printColor.a);
  }
}`

function fast(){
  const view=document.createElement('canvas')
  const gl=view.getContext('webgl2',{premultipliedAlpha:true,powerPreference:'low-power',depth:false,antialias:false})
  if(!gl)return
  const p=gl.createProgram(),paper=gl.createTexture()
  const clear=()=>{
    gl.deleteProgram(p)
    gl.deleteTexture(paper)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(kind)
    gl.shaderSource(sh,source)
    gl.compileShader(sh)
    gl.attachShader(p,sh)
    gl.deleteShader(sh)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){clear();return}
  gl.useProgram(p)
  const u={}
  for(const name of ['ink','camera','art','target','roll','arc','reach','shadow'])u[name]=gl.getUniformLocation(p,name)
  gl.uniform1i(u.ink,0)
  const t=gl.TEXTURE_2D
  gl.bindTexture(t,paper)
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST)
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.disable(gl.DITHER)
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE)
  let current
  return {
    clear,
    draw(chain,width,height,config){
      if(gl.isContextLost())return
      const {m,W,H,sx,sy,moving,level,blur,nx,ny,r,angle,tip,hi,lo,offsetX,offsetY,halfTurn,limit,tangent}=config
      if(Math.max(W,H)>max)return
      if(view.width!==width)view.width=width
      if(view.height!==height)view.height=height
      if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)return
      if(current!==chain){
        gl.texParameteri(t,gl.TEXTURE_MAX_LEVEL,chain.length-1)
        for(const [i,{ink,w,h}] of chain.entries()){
          const array=new Uint8Array(ink.buffer,ink.byteOffset,ink.byteLength)
          gl.texImage2D(t,i,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,array)
        }
        if(gl.getError()!==gl.NO_ERROR)return
        current=chain
      }
      gl.uniformMatrix3fv(u.camera,false,[
        m[0]*W/sx,m[3]*H/sx,m[6]/sx,
        m[1]*W/sy,m[4]*H/sy,m[7]/sy,
        m[2]*W,m[5]*H,m[8]
      ])
      gl.uniform2f(u.art,W,H)
      gl.uniform2f(u.target,width,height)
      gl.uniform4f(u.roll,nx,ny,moving?r:0,tip)
      gl.uniform4f(u.arc,angle,limit,tangent,halfTurn)
      gl.uniform4f(u.reach,lo,hi,level,blur)
      gl.uniform2f(u.shadow,offsetX,offsetY)
      gl.viewport(0,0,width,height)
      gl.drawArrays(gl.TRIANGLES,0,3)
      if(!gl.isContextLost())return view
    }
  }
}

// Put this transparent canvas directly above the original photo.
// Use mix-blend-mode: multiply on the canvas only for the ink setting.
export function proof(canvas,{gpu=true}={}){
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('Use an unbound canvas.')
  let chain,closed=false,device
  if(gpu&&typeof document!=='undefined'){
    try{device=fast()}catch{/* A locked-down browser can still print. */}
  }
  function stop(){
    device?.clear()
    device=undefined
  }
  return {
    get accelerated(){return Boolean(device)},
    upload(image){
      if(closed)throw Error('Proof is closed.')
      chain=plates(image)
    },
    draw(spec,width,height,amount=1){
      if(!chain)throw Error('Upload the artwork first.')
      const config=setup(chain,spec,width,height,amount)
      if(canvas.width!==width)canvas.width=width
      if(canvas.height!==height)canvas.height=height
      if(!amount&&config.mode==='label'){ctx.clearRect(0,0,width,height);return}
      if(device){
        let bitmap
        try{bitmap=device.draw(chain,width,height,config)}catch{/* Draw this frame on the CPU. */}
        if(bitmap){
          ctx.save()
          ctx.globalCompositeOperation='copy'
          ctx.drawImage(bitmap,0,0)
          ctx.restore()
          return
        }
        stop()
      }
      const {data}=project(chain,width,height,amount,config)
      ctx.putImageData(new ImageData(data,width,height),0,0)
    },
    dispose(){
      stop()
      chain=undefined
      closed=true
    }
  }
}
