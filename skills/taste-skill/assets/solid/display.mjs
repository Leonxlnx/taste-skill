// Every canvas gets the same light rig. Contexts are local, created only
// when a visitor can see a moving object. The PNG export uses the matching
// software renderer even when hardware compositing is disabled.
import {booth} from './booth.mjs'
import {fit} from './raster.mjs'

const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float openSky;
uniform vec3 basis[3];
uniform vec2 origin, zoom, lamp;
uniform float deep, lens;
out vec3 viewNormal;
out vec3 metre;
out float openness;
vec3 camera(vec3 pt) {
  return vec3(dot(basis[0],pt),dot(basis[1],pt),dot(basis[2],pt));
}
void main() {
  vec3 p=camera(position*vec3(1.,1.,deep));
  vec3 n=camera(normal/vec3(1.,1.,deep));
  float w=1.-p.z*lens;
  vec2 slope=p.xy*lens/w;
  vec2 xy=n.xy+slope*n.z;
  viewNormal=vec3(dot(lamp,xy),dot(vec2(-lamp.y,lamp.x),xy),n.z-dot(n.xy,slope));
  openness=openSky;
  metre=position*vec3(1.,1.,deep);
  gl_Position=vec4(origin*w+p.xy*zoom,-p.z*lens,w);
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D studio;
uniform float allowance;
in vec3 viewNormal;
in vec3 metre;
uniform vec3 lattice;
uniform vec4 wire;
in float openness;
out vec4 ink;
void main() {
  vec3 n=normalize(viewNormal);
  ink=vec4(texture(studio,n.xy*allowance+0.5).rgb*openness,1.);
  if(lattice.x>0.){
    vec3 uvw=metre*lattice.x+vec3(.17,.48,.12);
    vec3 w=sqrt(dFdx(uvw)*dFdx(uvw)+dFdy(uvw)*dFdy(uvw));
    if(metre.x<wire.w)return;
    vec3 dist=abs(fract(uvw+0.5)-0.5)/max(w,vec3(.00001));
    vec3 lines=clamp(lattice.y+.5-dist,0.,1.)*smoothstep(.00005,.003,w)*(1.-smoothstep(.13,.41,w));
    float l=max(max(lines.x,lines.y),lines.z*.87);
    float edge=pow(1.-clamp(n.z,0.,1.),3.);
    float f=.5-.39*n.y-.2*n.x;
    vec3 lit=vec3(lattice.z > 0. ? .036+.12*f : .63+.37*f);
    ink=vec4(mix(lit,wire.rgb,clamp(max(l,edge)*(.55+f*.79),0.,1.))*openness,1.);
  }
}`

// The small context can also render onto a detached canvas which is
// immediately copied into several visible tiles in the same frame.
export function lightbox(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false,powerPreference:'low-power'})
  if(!gl)return
  let material,shape,shader,uniforms,geometry,light,handlers=[],buffers=[]
  let missing=false
  function fail(){
    missing=true
    for(const cb of handlers)cb()
  }
  function compile(kind,source){
    const piece=gl.createShader(kind)
    if(!piece)throw Error('Missing shader context')
    gl.shaderSource(piece,source)
    gl.compileShader(piece)
    gl.attachShader(shader,piece)
    gl.deleteShader(piece)
  }
  function reset(){
    shader=gl.createProgram()
    if(!shader)throw Error('Missing canvas context')
    compile(gl.VERTEX_SHADER,vertex)
    compile(gl.FRAGMENT_SHADER,fragment)
    gl.linkProgram(shader)
    if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error('3D preview unavailable')
    gl.useProgram(shader)
    uniforms={}
    for(const id of ['basis[0]','origin','zoom','lamp','deep','lens','allowance','lattice','wire'])
      uniforms[id]=gl.getUniformLocation(shader,id)
    geometry=gl.createVertexArray()
    gl.bindVertexArray(geometry)
    buffers=[]
    for(let i=0;i<4;i++){
      const buf=gl.createBuffer()
      buffers.push(buf)
      if(i===3)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf)
      else{
        gl.bindBuffer(gl.ARRAY_BUFFER,buf)
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,0,0)
      }
    }
    light=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,light)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(shader,'studio'),0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.enable(gl.CULL_FACE)
    gl.frontFace(gl.CW)
    gl.clearColor(0,0,0,0)
    gl.clearDepth(1)
    material=shape=undefined
    missing=false
  }
  function dispose(){
    if(!gl.isContextLost()){
      for(const b of buffers)gl.deleteBuffer(b)
      if(shader)gl.deleteProgram(shader)
      if(geometry)gl.deleteVertexArray(geometry)
      if(light)gl.deleteTexture(light)
    }
    shape=material=light=shader=geometry=undefined
    buffers=[]
  }
  function lost(e){e.preventDefault();fail()}
  function restore(){
    try{reset()}catch{dispose();fail()}
    if(!missing)for(const cb of handlers)cb()
  }
  try{reset()}catch{dispose();return}
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',restore)
  return {
    onStatus(cb){handlers.push(cb);return ()=>{handlers=handlers.filter(x=>x!==cb)}},
    draw(mesh,w,h,pose={},image){
      if(missing||!shader||gl.isContextLost())return false
      if(canvas.width!==w)canvas.width=w
      if(canvas.height!==h)canvas.height=h
      if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)return false
      if(mesh!==shape){
        for(const [i,array] of [mesh.coord,mesh.normal,mesh.ao,mesh.tri].entries()){
          const t=i===3?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER
          gl.bindBuffer(t,buffers[i])
          gl.bufferData(t,array,gl.STATIC_DRAW)
        }
        shape=mesh
      }
      const map=image||booth(pose.tint||0,384)
      if(map!==material){
        const {pixels,w:size}=map
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength))
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.uniform1f(uniforms.allowance,.5-.5/size)
        material=map
      }
      const {axes,depth,ca,sa,eye,dx,dy,scale,guide}=fit(mesh,w,h,pose)
      gl.viewport(0,0,w,h)
      gl.uniform3fv(uniforms['basis[0]'],axes)
      gl.uniform2f(uniforms.origin,dx*2/w-1,1-dy*2/h)
      gl.uniform2f(uniforms.zoom,scale*2/w,-scale*2/h)
      gl.uniform2f(uniforms.lamp,ca,sa)
      gl.uniform1f(uniforms.deep,depth)
      gl.uniform1f(uniforms.lens,1/eye)
      if(guide){
        gl.uniform3f(uniforms.lattice,guide.freq,guide.thick,guide.bright?1:0)
        gl.uniform4f(uniforms.wire,...guide.stroke,guide.stop)
      }else gl.uniform3f(uniforms.lattice,0,0,0)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,mesh.tri.length,gl.UNSIGNED_INT,0)
      return true
    },
    dispose(){
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',restore)
      handlers=[]
      dispose()
    }
  }
}
