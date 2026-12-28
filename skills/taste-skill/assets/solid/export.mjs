import {pigment} from './booth.mjs'
// A reusable solid with a single editable PBR material. Studio light is
// deliberately separate. A scene can supply its own camera and reflections.
const finishes=[
  [[.90,.027,.006],.34,.21],
  [[.87,.91,.98],1,.18],
  [[1,.58,.14],1,.21],
  [[.019,.028,.05],.73,.24],
  [[.90,.91,.93],.17,.39],
  [[.35,.025,.91],.48,.21],
  [[.93,.79,.026],.14,.42],
  [[.54,.59,.79],.86,.13]
]
export function exportGLB(mesh,{depth=1,tint=0}={}){
  const custom=pigment(tint)
  if(!Number.isFinite(depth)||depth<=0||depth>5||(!custom&&(!Number.isInteger(tint)||!finishes[tint])))
    throw new RangeError('Check the finish and depth.')
  const [ink,metallicFactor,roughnessFactor]=custom?[custom,.3,.22]:finishes[tint]
  const {coord:q,normal:n,tri}=mesh
  const count=q.length/3,positions=new Float32Array(q.length),normals=new Float32Array(n.length)
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
  if(!Number.isInteger(count)||!count||n.length!==q.length||!tri.length||tri.length%3)throw new Error('Empty geometry.')
  for(let i=0;i<q.length;i+=3){
    // Downward screen coordinates become a right-handed Y-up scene.
    positions[i]=q[i]*.1
    positions[i+1]=-q[i+1]*.1
    positions[i+2]=q[i+2]*.1*depth
    for(let k=0;k<3;k++){
      const v=positions[i+k]
      if(!Number.isFinite(v))throw new Error('Invalid position.')
      if(v<min[k])min[k]=v
      if(v>max[k])max[k]=v
    }
    const a=n[i],b=-n[i+1],c=n[i+2]/depth
    const magnitude=Math.hypot(a,b,c)
    if(!Number.isFinite(magnitude))throw new Error('Invalid normal.')
    if(magnitude<1e-8)normals[i+2]=i%6?-1:1
    else{normals[i]=a/magnitude;normals[i+1]=b/magnitude;normals[i+2]=c/magnitude}
  }
  if(!(tri instanceof Uint32Array||tri instanceof Uint16Array))throw new Error('Use unsigned triangle indices.')
  const compact=count<65535
  const indices=compact?new Uint16Array(tri.length):new Uint32Array(tri.length)
  for(let i=0;i<tri.length;i+=3){
    if(Math.max(tri[i],tri[i+1],tri[i+2])>=count)throw new Error('Index does not belong to this mesh.')
    indices[i]=tri[i];indices[i+1]=tri[i+2];indices[i+2]=tri[i+1]
  }
  const p=positions.byteLength,dataSize=p*2+indices.byteLength
  const asset={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Lettering',mesh:0}],
    meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:0}]}],
    materials:[{pbrMetallicRoughness:{baseColorFactor:[...ink,1],metallicFactor,roughnessFactor}}],
    accessors:[
      {bufferView:0,componentType:5126,count,type:'VEC3',min,max},
      {bufferView:1,componentType:5126,count,type:'VEC3'},
      {bufferView:2,componentType:compact?5123:5125,count:indices.length,type:'SCALAR'}],
    bufferViews:[
      {buffer:0,byteOffset:0,byteLength:p,target:34962},
      {buffer:0,byteOffset:p,byteLength:p,target:34962},
      {buffer:0,byteOffset:p*2,byteLength:indices.byteLength,target:34963}],
    buffers:[{byteLength:dataSize}]}
  const align=n=>4*Math.ceil(n/4)
  const text=new TextEncoder().encode(JSON.stringify(asset))
  const header=align(text.length),bin=align(dataSize)
  const size=28+header+bin
  const out=new Uint8Array(size),view=new DataView(out.buffer)
  const u32=(place,n)=>view.setUint32(place,n,true)
  u32(0,0x46546c67);u32(4,2);u32(8,size)
  u32(12,header);u32(16,0x4e4f534a)
  out.set(text,20);out.fill(32,20+text.length,20+header)
  u32(20+header,bin);u32(24+header,0x004e4942)
  const base=28+header
  for(let i=0;i<positions.length;i++){
    view.setFloat32(base+4*i,positions[i],true)
    view.setFloat32(base+p+4*i,normals[i],true)
  }
  const offset=base+2*p
  for(let i=0;i<indices.length;i++){
    if(compact)view.setUint16(offset+2*i,indices[i],true)
    else u32(offset+4*i,indices[i])
  }
  return out
}
