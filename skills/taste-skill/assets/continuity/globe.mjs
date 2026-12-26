// Orthographic globe for an actual equirectangular map. East is right,
// north is up, longitude zero is in the middle of the source image.
// All rendering is explicit. No network, listeners, timers or scroll traps.
const rad=Math.PI/180;
const wrap=t=>t-Math.floor(t);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function axes(longitude=0,latitude=0){
  if(![longitude,latitude].every(Number.isFinite)||Math.abs(latitude)>90)
    throw Error('Supply angles in degrees, latitude between -90 and 90.');
  const a=longitude*rad,b=latitude*rad;
  const x=Math.sin(a),z=Math.cos(a),e=Math.cos(b),n=Math.sin(b);
  return [z,0,-x, -x*n,e,-z*n, x*e,n,z*e];
}

// Both conversions use unit-square coordinates, including when a clipped
// or enlarged canvas extends outside the viewport.
export function locate(longitude,latitude,view={}){
  const [x,y,z]=axes(longitude,latitude).slice(6);
  const a=axes(view.longitude,view.latitude);
  const dot=i=>a[i]*x+a[i+1]*y+a[i+2]*z;
  return {x:.5+dot(0)*.5,y:.5-dot(3)*.5,depth:dot(6)};
}
export function identify(u,v,view={}){
  const x=2*u-1,y=1-2*v,r=1-x*x-y*y;
  if(!(r>=-1e-10))return;
  const z=Math.sqrt(Math.max(0,r)),a=axes(view.longitude,view.latitude);
  const local=i=>a[i]*x+a[i+3]*y+a[i+6]*z;
  return {longitude:Math.atan2(local(0),local(2))/rad,latitude:Math.asin(clamp(local(1),-1,1))/rad};
}

// Use the distance along each parallel for the east-west derivative.
// Heights and radius share a unit. No guessed elevation from brightness.
export function normals({width:w,height:h,samples,radius,step=1,offset=0}){
  if(!(w===h*2&&Number.isInteger(h)&&h>=2&&w<=4096&&samples?.length===w*h&&
    [radius,step,offset].every(Number.isFinite)&&radius>0&&step>0))
    throw Error('Provide a 2:1 global height grid and a positive radius.');
  const data=new Uint8Array(w*h*4);
  const dx=Math.PI/h,c=new Float64Array(w),s=new Float64Array(w);
  for(let i=0;i<w;i++){
    const a=dx*(i+.5)-Math.PI;
    s[i]=Math.sin(a);c[i]=Math.cos(a);
  }
  for(let j=0;j<h;j++){
    const b=Math.PI/2-dx*(j+.5),n=Math.sin(b),e=Math.cos(b);
    const top=j===0?0:-w,bot=j===h-1?0:w;
    for(let i=0;i<w;i++){
      const p=i+j*w,r=radius+offset+step*samples[p];
      if(!(r>0&&Number.isFinite(r)))throw Error('Missing or out-of-range height.');
      const east=(samples[i===w-1?p-w+1:p+1]-samples[i===0?p+w-1:p-1])*step/(2*r*dx*e);
      const north=(samples[p+top]-samples[p+bot])*step/(r*dx*((bot-top)/w));
      const scale=127.5/Math.hypot(1,east,north);
      data[4*p]=Math.round(127.5+scale*((e+n*north)*s[i]-east*c[i]));
      data[4*p+1]=Math.round(127.5+scale*(n-e*north));
      data[4*p+2]=Math.round(127.5+scale*((e+n*north)*c[i]+east*s[i]));
      data[4*p+3]=255;
    }
  }
  return {width:w,height:h,data};
}

function camera({longitude,latitude,sun=[-.62,.38,.53],ambient=.028,exposure=1}={}){
  const a=axes(longitude,latitude);
  const [x,y,z]=sun,r=Math.hypot(x,y,z);
  if(![x,y,z,ambient,exposure,r].every(Number.isFinite)||r===0||ambient<0||ambient>1||exposure<0)
    throw Error('Use a light direction, ambient from 0 to 1 and positive exposure.');
  const at=i=>(x*a[i]+y*a[3+i]+z*a[6+i])/r;
  return {a,light:[at(0),at(1),at(2)],ambient,exposure};
}

const vertex='#version 300 es\n'+
  'out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(uv,0.,1.);}';
const fragment='#version 300 es\n'+
  'precision highp float; in vec2 uv; out vec4 color;\n'+
  'uniform mat3 turn; uniform vec3 light; uniform float ambient,exposure,size;\n'+
  'uniform sampler2D ink,map; uniform bool relief;\n'+
  'void main(){\n'+
  ' float d=1.-dot(uv,uv); if(d<0.){color=vec4(0.);return;}\n'+
  ' vec3 p=turn*vec3(uv,sqrt(d));\n'+
  ' vec2 st=vec2(atan(p.x,p.z)*.159154943+.5,.5-asin(clamp(p.y,-1.,1.))*.318309886);\n'+
  ' vec3 n=relief?normalize(textureLod(map,st,0.).rgb*2.-1.):p;\n'+
  ' float energy=mix(ambient,1.,max(0.,dot(n,light)));\n'+
  ' vec3 albedo=textureLod(ink,st,0.).rgb;\n'+
  ' color=vec4(albedo*sqrt(energy)*exposure,smoothstep(0.,3.2/size,d));\n'+
  '}';

function hardware(canvas,image,field) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,
    premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl)return;
  const program=gl.createProgram(),textures=[];
  function clear(){
    gl.useProgram(null);
    gl.deleteProgram(program);
    for(const texture of textures)gl.deleteTexture(texture);
  }
  try{
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Globe shader unavailable.');
    gl.useProgram(program);
    const u=name=>gl.getUniformLocation(program,name);
    function upload(i,source){
      const t=gl.createTexture(),m=gl.TEXTURE_2D;
      textures.push(t);
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(m,t);
      gl.texParameteri(m,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(m,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(m,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(m,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      if(source.data)gl.texImage2D(m,0,gl.RGBA,source.width,source.height,0,gl.RGBA,gl.UNSIGNED_BYTE,source.data);
      else gl.texImage2D(m,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    }
    upload(0,image);
    if(field)upload(1,field);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Check image size and origin.');
    gl.uniform1i(u('ink'),0);gl.uniform1i(u('map'),field?1:0);gl.uniform1i(u('relief'),field?1:0);
    const loc=['turn','light','ambient','exposure','size'].map(u);
    return {
      backend:'webgl2',clear,
      paint({a,light,ambient,exposure},size){
        gl.viewport(0,0,size,size);
        gl.uniformMatrix3fv(loc[0],false,a);
        gl.uniform3fv(loc[1],light);
        gl.uniform1f(loc[2],ambient);gl.uniform1f(loc[3],exposure);gl.uniform1f(loc[4],size);
        gl.drawArrays(gl.TRIANGLES,0,3);
        return !gl.isContextLost();
      }
    };
  }catch(error){clear();throw error}
}

function software(canvas,image,field) {
  const dst=canvas.getContext('2d');
  if(!dst)throw Error('Use an unbound canvas.');
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  const source=canvas.ownerDocument.createElement('canvas');
  source.width=w;source.height=h;
  const ctx=source.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,w,h);
  const bytes=ctx.getImageData(0,0,w,h).data;
  source.width=source.height=1;
  let frame;
  return {
    backend:'canvas',clear(){frame=undefined},
    paint({a,light,ambient,exposure},size){
      if(frame?.width!==size)frame=dst.createImageData(size,size);
      const out=frame.data;
      // The region outside the disk is constant at a given resolution.
      for(let j=0;j<size;j++){
        const y=1-(2*j+1)/size,horiz=1-y*y,r=Math.sqrt(horiz);
        for(let i=Math.floor((1-r)*size/2);i<Math.ceil((1+r)*size/2);i++){
          const x=(2*i+1)/size,dx=x-1,d=horiz-dx*dx;
          if(d<=0)continue;
          const z=Math.sqrt(d);
          const X=a[0]*dx+a[3]*y+a[6]*z,Y=a[1]*dx+a[4]*y+a[7]*z,Z=a[2]*dx+a[5]*y+a[8]*z;
          const u=wrap(.5+Math.atan2(X,Z)/(2*Math.PI));
          const v=clamp(.5-Math.asin(clamp(Y,-1,1))/Math.PI,0,1-1e-10);
          const pos=(Math.floor(v*h)*w+Math.floor(u*w))*4;
          let dot;
          if(field){
            const q=(Math.floor(v*field.height)*field.width+Math.floor(u*field.width))*4;
            const data=field.data;
            dot=((data[q]-127.5)*light[0]+(data[q+1]-127.5)*light[1]+(data[q+2]-127.5)*light[2])/127.5;
          }else dot=X*light[0]+Y*light[1]+Z*light[2];
          const energy=exposure*Math.sqrt(ambient+(1-ambient)*Math.max(0,dot));
          const p=(j*size+i)*4;
          out[p]=bytes[pos]*energy;out[p+1]=bytes[pos+1]*energy;out[p+2]=bytes[pos+2]*energy;
          out[p+3]=255*Math.min(1,d*size/3);
        }
      }
      dst.putImageData(frame,0,0);
      return true;
    }
  };
}

export function globe(canvas,image,{field,cpu=false}={}){
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  if(!w||h<2||Math.abs(w/h-2)>.01||w>8192)throw Error('Use a decoded 2:1 colour map up to 8192px wide.');
  if(field&&!(field.data instanceof Uint8Array&&field.width===2*field.height&&
    field.width<=4096&&field.data.length===field.width*field.height*4))throw Error('Use normals() to prepare relief.');
  let engine;
  if(!cpu)engine=hardware(canvas,image,field);
  engine??=software(canvas,image,field);
  return {
    backend:engine.backend,
    draw(view={},pixels=512){
      if(!engine)return false;
      if(!Number.isFinite(pixels))throw Error('Supply a finite rendering size.');
      const size=clamp(Math.round(pixels),16,engine.backend==='canvas'?1536:3072);
      const frame=camera(view);
      if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size;
      return engine.paint(frame,size);
    },
    destroy(){
      engine?.clear();
      engine=undefined;
    }
  };
}
