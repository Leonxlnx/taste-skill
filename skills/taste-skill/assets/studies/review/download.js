import {bundle} from './bundle.mjs'

// A store-only ZIP. Media and WOFF2 are already compressed.
function checksum(bytes){
  let crc=-1
  for(const n of bytes){
    crc^=n
    for(let i=0;i<8;i++)crc=(crc>>>1)^(crc&1?0xedb88320:0)
  }
  return ~crc>>>0
}

function zip(folder,files){
  const local=[],central=[],encoder=new TextEncoder()
  let offset=0,dir=0
  for(const [path,data] of files){
    const name=encoder.encode(folder+'/'+path)
    const file=new Uint8Array(30),view=new DataView(file.buffer)
    view.setUint32(0,0x04034b50,true)
    view.setUint16(4,20,true)
    view.setUint16(6,0x800,true)
    view.setUint16(12,33,true)
    view.setUint32(14,checksum(data),true)
    view.setUint32(18,data.length,true)
    view.setUint32(22,data.length,true)
    view.setUint16(26,name.length,true)
    local.push(file,name,data)
    const info=new Uint8Array(46),entry=new DataView(info.buffer)
    entry.setUint32(0,0x02014b50,true)
    entry.setUint16(4,20,true)
    info.set(file.subarray(4),6)
    entry.setUint32(42,offset,true)
    central.push(info,name)
    dir+=46+name.length
    offset+=file.length+name.length+data.length
    if(offset+dir>0xffffffff)throw Error('Use smaller images for this download.')
  }
  const end=new Uint8Array(22),view=new DataView(end.buffer)
  view.setUint32(0,0x06054b50,true)
  view.setUint16(8,files.size,true);view.setUint16(10,files.size,true)
  view.setUint32(12,dir,true);view.setUint32(16,offset,true)
  return new Blob([...local,...central,end],{type:'application/zip'})
}

export async function collect(id,options){
  const files=await bundle(id,options,async file=>{
    if(!/^(designs|fonts|media|review)\/[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..'))throw Error('Unsupported asset path')
    const r=await fetch('/'+file,{mode:'same-origin',redirect:'error'})
    if(!r.ok)throw Error('Missing local asset '+file)
    return new Uint8Array(await r.arrayBuffer())
  })
  return zip(id,files)
}
