// Small, dependency-free ZIP writer. Input names are controlled by the exporter.
const utf8=new TextEncoder()
const table=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)
  return c
})
function crc32(data) {
  let n=-1
  for(let i=0;i<data.length;i++)n=(n>>>8)^table[(n^data[i])&255]
  return (n^-1)>>>0
}
function header(signature,size){
  const block=new Uint8Array(size)
  const view=new DataView(block.buffer)
  view.setUint32(0,signature,true)
  return {block,u16:(i,n)=>view.setUint16(i,n,true),u32:(i,n)=>view.setUint32(i,n,true)}
}
async function encode(source){
  if(typeof source!=='string')return source
  return utf8.encode(source)
}
async function compress(bytes){
  if(bytes.length>800&&typeof CompressionStream!=='undefined'){
    try{
      const data=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))
      const smaller=new Uint8Array(await new Response(data).arrayBuffer())
      if(smaller.length<bytes.length)return smaller
    }catch{ /* Store without compression on older browsers. */ }
  }
  return bytes
}
export async function makeZip(id,files){
  if(!/^[a-z][a-z0-9-]*$/.test(id)||files.size>65534)throw Error('Invalid collection')
  let pos=0,bytes=0
  const body=[],directory=[]
  for(const [rel,value] of files){
    if(!/^[\w.-]+(?:\/[\w.-]+)*$/.test(rel)||rel.includes('..')||rel.length>2048)throw Error('Invalid archive path')
    const name=utf8.encode(id+'/'+rel)
    const original=await encode(value)
    if(!(original instanceof Uint8Array)||(bytes+=original.length)>400000000)throw Error('File package too large')
    const payload=typeof value==='string'?await compress(original):original
    const f=header(0x04034b50,30)
    f.u16(4,20)
    f.u16(6,0x0800)
    f.u16(8,payload===original?0:8)
    f.u16(12,33) // Fixed date, January 1, 1980.
    f.u32(14,crc32(original))
    f.u32(18,payload.length)
    f.u32(22,original.length)
    f.u16(26,name.length)
    const d=header(0x02014b50,46)
    d.u16(4,20)
    d.block.set(f.block.subarray(4),6)
    d.u32(42,pos)
    body.push(f.block,name,payload)
    directory.push(d.block,name)
    pos+=30+name.length+payload.length
  }
  const end=header(0x06054b50,22)
  end.u16(8,files.size)
  end.u16(10,files.size)
  end.u32(12,directory.reduce((n,buf)=>n+buf.length,0))
  end.u32(16,pos)
  return new Blob([...body,...directory,end.block],{type:'application/zip'})
}
