// Four optical transforms on one texture. The repeat seams are in the gutters.
const frag = `#version 300 es
precision highp float;
uniform sampler2D frames;
uniform vec2 size,tilt;
uniform float gain,travel,cols;
uniform int effect;
out vec4 outColor;
void main(){
  vec2 p=gl_FragCoord.xy/size*vec2(1.,-1.)+vec2(-.5,.5);
  vec2 d=(p-tilt)*vec2(1.,.84);
  float q=dot(d,d)*3.1;
  vec2 uv=p;
  if(effect==3){
    uv+=d*(q-.52)*gain*.49;
  }else if(effect==1){
    uv+=d*max(0.,q-.19)*gain*.275;
  }else if(effect==2){
    uv+=d*gain*.075*q;
  }
  vec2 scale=vec2(cols/3.,cols/size.x*size.y/5.05);
  uv=uv*scale+vec2(.5,.375+travel);
  float strength=effect==0?0.:gain;
  vec2 stepv=d*scale*pow(min(1.3,q),1.85)*strength*(effect==1?.17:effect==2?.115:.026);
  if(effect==1)stepv*=vec2(1.,.09);
  vec3 c=vec3(0.);
  if(length(stepv)<.00015)c=texture(frames,uv).rgb;
  else{
    for(int i=0;i<13;i++){
      float r=float(i)/12.-.5;
      vec3 tint=vec3(1.+r*1.94,1.-r*.15,1.-r*1.92);
      c+=texture(frames,uv+stepv*r).rgb*tint*(1.-abs(r)*.88);
    }
    c/=9.92;
  }
  outColor=vec4(c*.92,1.);
}`
const vert=`#version 300 es
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`
export function createLens(canvas,source){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
  if(!gl)return
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);gl.deleteProgram(p);return}
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);return}
  gl.useProgram(p)
  const uniforms=Object.fromEntries(['size','tilt','gain','effect','cols','travel'].map(u=>[u,gl.getUniformLocation(p,u)]))
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
  gl.generateMipmap(gl.TEXTURE_2D)
  return {
    draw(cols,mode,amount,travel,x,y){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(uniforms.size,canvas.width,canvas.height)
      gl.uniform2f(uniforms.tilt,x,y)
      gl.uniform1i(uniforms.effect,mode)
      gl.uniform1f(uniforms.gain,amount/200)
      gl.uniform1f(uniforms.travel,travel)
      gl.uniform1f(uniforms.cols,cols)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose(){
      gl.deleteTexture(texture);gl.deleteProgram(p)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}
