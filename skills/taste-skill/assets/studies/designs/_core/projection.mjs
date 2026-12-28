// WebGL2 patch renderer for thin, two-sided photographic surfaces.
// Position callbacks work in CSS pixels. +x points right, +y down, +z forward.
import {mod} from './motion.mjs'

const vertex=`#version 300 es
precision highp float;
in vec3 position;
in vec2 uv;
uniform vec3 camera;
out vec2 st;
void main(){
  float d=camera.z-position.z;
  gl_Position=vec4((position.xy * vec2(2.,-2.) / camera.xy) * camera.z, .96*d-.12*camera.z,d);
  st=uv;
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D poster;
uniform vec4 paper;
uniform vec4 glass;
uniform vec4 focus;
in vec2 st;
out vec4 outColor;
void main(){
  // A positive extension gives the high-speed trail room beyond the edge of a card.
  if(glass.w>0.){
    vec2 uv=(st-.5)*glass.xy+.5;
    float fan=glass.w*pow(smoothstep(.22,1.,st.y),1.25);
    vec3 rgb=vec3(0.);
    float a=0.;
    for(int k=0;k<11;k++){
      float t=float(k)*.1-.5;
      vec2 p=st-vec2(.02,t)*fan;
      vec2 src=uv-vec2(.02,t)*fan*glass.xy;
      float weight=1.-abs(t)*.95;
      weight*=step(0.,min(p.x,p.y))*step(max(p.x,p.y),1.);
      vec3 tint=vec3(1.+1.78*t,1.-t*.31,1.-1.9*t);
      rgb+=texture(poster,src,1.4*fan).rgb*weight*tint;
      a+=weight;
    }
    if(a<.03)discard;
    outColor=vec4(rgb/a,clamp(a/7.9,0.,1.)*paper.w);
    return;
  }
  vec2 p=(st-.5)*paper.xy;
  vec2 q=abs(p)-(paper.xy*.5-paper.z);
  float sdf=length(max(q,0.))+min(max(q.x,q.y),0.)-paper.z;
  float mask=clamp(.5-sdf/max(fwidth(sdf),.1),0.,1.);
  if(mask<.01)discard;
  vec2 uv=(st-.5)*glass.xy+.5;
  vec2 screen=gl_FragCoord.xy/focus.xy*2.-1.;
  float edge=smoothstep(.72,1.05,max(abs(screen.x),abs(screen.y)));
  vec2 dp=dFdx(uv);
  vec2 dy=dFdy(uv);
  float blur=focus.z*edge+focus.w;
  vec4 c=texture(poster,uv,blur*.65);
  if(blur>.025){
    vec2 shift=(dp*screen.x+dy*screen.y)*blur;
    vec4 lo=texture(poster,uv-shift,blur*.6);
    vec4 hi=texture(poster,uv+shift,blur*.6);
    c.rgb=vec3(lo.r,mix(c.g,(lo.g+hi.g)*.5,.25),hi.b);
  }
  c.rgb*=glass.z;
  outColor=vec4(c.rgb,c.a*mask*paper.w);
}`

export function projection({node,items,el,pic,redraw,listen,win}){
  let canvas=el('canvas',node)
  canvas.setAttribute('aria-hidden','true')
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'})
  let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
  let program,buffer,loc={},textures=[],images=[],alive=true,base=[],cursor=0
  let camera,w,h,r,edges
  let floats=new Float32Array(5*6*40)
  function setup(){
    program=gl.createProgram()
    for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,text);gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
        const log=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw Error(log)
      }
      gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    for(const name of ['paper','camera','focus','glass'])loc[name]=gl.getUniformLocation(program,name)
    buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    for(const [key,n,off] of [['position',3,0],['uv',2,12]]){
      const a=gl.getAttribLocation(program,key)
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a,n,gl.FLOAT,false,20,off)
    }
    gl.clearColor(0,0,0,0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }
  function upload(img,i){
    if(!gl || !alive || !img.naturalWidth)return
    const tex=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    try{
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.generateMipmap(gl.TEXTURE_2D)
      textures[i]=tex
    }catch{gl.deleteTexture(tex);fallback()}
    redraw()
  }
  function fallback(){
    canvas.style.display='none'
    gl=null;redraw()
  }
  if(gl){
    try{setup()}catch{fallback()}
    listen(canvas,'webglcontextlost',e=>{e.preventDefault();fallback()})
  }
  // The DOM path is also used for external images without CORS headers.
  if(gl)images=items.map((item,i)=>{
    const im=new win.Image()
    if(/^https?:\/\//i.test(item.src))im.crossOrigin='anonymous'
    im.onload=()=>upload(im,i)
    im.onerror=fallback
    im.src=item.src
    return im
  })
  function begin(width,height,focal,fringe=0){
    cursor=0;camera=focal;w=width;h=height;edges=fringe
    if(!gl)return
    r=Math.min(win.devicePixelRatio || 1,2,2600/Math.max(w,h))
    const W=Math.round(w*r),H=Math.round(h*r)
    if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H}
    gl.viewport(0,0,W,H)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(loc.camera,w,h,camera)
  }
  function card(i,pw,ph,pos,{columns=1,rows=1,radius=0,light=1,alpha=1,blur=0,streak=0}={}){
    i=mod(i,items.length)
    if(alpha<=0 || pw<=0 || ph<=0)return
    if(!gl){
      const center=pos(.5,.5),a=pos(0,.5),b=pos(1,.5),c=pos(.5,0),d=pos(.5,1)
      if(center[2]>camera*.93)return
      let img=base[cursor]
      if(!img) {
        img=base[cursor]=pic(i)
        Object.assign(img.style,{position:'absolute',left:'50%',top:'50%',objectFit:'cover',pointerEvents:'none'})
      }
      cursor++
      if(img.getAttribute('src')!==items[i].src)img.src=items[i].src
      const x=b.map((v,k)=>(v-a[k])/pw),y=d.map((v,k)=>(v-c[k])/ph)
      Object.assign(img.style,{display:'block',width:pw+'px',height:ph+'px',opacity:alpha,borderRadius:radius+'px',
        zIndex:String(Math.round(10000+center[2])),filter:'brightness('+light+')',
        transform:'translate(-50%,-50%) perspective('+camera+'px) matrix3d('+[...x,0,...y,0,0,0,1,0,...center,1].join(',')+')'})
      return
    }
    if(!textures[i])return
    const ratio=images[i].naturalWidth/images[i].naturalHeight, cut=pw/ph/ratio
    gl.bindTexture(gl.TEXTURE_2D,textures[i])
    gl.uniform4f(loc.paper,pw,ph,radius,alpha)
    gl.uniform4f(loc.glass,Math.min(cut,1),Math.min(1/cut,1),light,streak)
    gl.uniform4f(loc.focus,canvas.width,canvas.height,edges*r,blur*r)
    const n=columns*rows*30
    if(floats.length<n)floats=new Float32Array(n)
    let k=0
    const point=(p,u,v)=>{floats[k++]=p[0];floats[k++]=p[1];floats[k++]=p[2];floats[k++]=u;floats[k++]=v}
    for(let j=0;j<rows;j++){
      const v=j/rows*(1+streak*.56),v2=(j+1)/rows*(1+streak*.56)
      let a=pos(0,v),b=pos(0,v2)
      for(let l=0;l<columns;l++){
        const u=l/columns,u2=(l+1)/columns,c=pos(u2,v),d=pos(u2,v2)
        point(a,u,v);point(b,u,v2);point(c,u2,v);point(c,u2,v);point(b,u,v2);point(d,u2,v2)
        a=c;b=d
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER,floats.subarray(0,k),gl.STREAM_DRAW)
    gl.drawArrays(gl.TRIANGLES,0,k/5)
  }
  const end=()=>{for(let i=cursor;i<base.length;i++)base[i].style.display='none'}
  const dispose=()=>{
    alive=false
    for(const im of images)im.onload=im.onerror=null
    if(gl){
      for(const tex of textures)if(tex)gl.deleteTexture(tex)
      gl.deleteBuffer(buffer);gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    gl=null
  }
  return {begin,card,end,dispose}
}

// Pitch about x followed by a roll within the image plane.
export function rotate(pitch,roll=0) {
  const c=Math.cos(pitch),s=Math.sin(pitch),a=Math.cos(roll),b=Math.sin(roll)
  return (x,y,z)=>{
    const v=c*y-s*z
    return [x*a-v*b,x*b+v*a,y*s+z*c]
  }
}
