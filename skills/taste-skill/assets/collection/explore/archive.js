// Stored and deflated entries, with UTF-8 filenames and no external dependencies.
const unicode=new TextEncoder()
const data=v=>typeof v==='string'?unicode.encode(v):v instanceof Uint8Array?v:new Uint8Array(v)
function w16(b,i,n){b[i]=n;b[i+1]=n>>>8}
function w32(b,i,n){w16(b,i,n);w16(b,i+2,n>>>16)}
const lookup=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1
  return c>>>0
})
function crc(raw){
  let n=-1
  for(const x of raw)n=(n>>>8)^lookup[(n^x)&255]
  return (n^-1)>>>0
}
function filename(name){
  if(typeof name!=='string'||/[\x00-\x1f\\:*?"<>|]/.test(name)||name.split('/').some(s=>!s||s.startsWith('.')||/[. ]$/.test(s)))throw Error('Unsupported filename '+name)
  if(unicode.encode(name).length>65534)throw Error('Filename too long')
  return name
}
export function archive(prefix=''){
  const seen=new Set(),records=[]
  let total=0
  function item(name,bytes,method,size,checksum){
    name=filename(prefix+name)
    const key=name.toLocaleLowerCase('en')
    if(seen.has(key))throw Error('Repeated filename '+name)
    if(seen.size>=65534||total+bytes.length>0xffffff00)throw Error('Split these files into two downloads.')
    seen.add(key)
    const tag=unicode.encode(name),local=new Uint8Array(30+tag.length),central=new Uint8Array(46+tag.length)
    w32(local,0,0x04034b50);w16(local,4,20);w16(local,6,0x800);w16(local,8,method)
    w16(local,12,0x5c21)
    w32(local,14,checksum);w32(local,18,bytes.length);w32(local,22,size);w16(local,26,tag.length)
    local.set(tag,30)
    w32(central,0,0x02014b50);w16(central,4,20)
    central.set(local.subarray(4,30),6)
    w32(central,42,total);central.set(tag,46)
    records.push({local,bytes,central})
    total+=local.length+bytes.length
  }
  function put(name,input,deflate=null){
    const raw=data(input)
    const candidate=deflate&&raw.length>192?deflate(raw):null
    if(candidate&&candidate.length<raw.length)item(name,candidate,8,raw.length,crc(raw))
    else item(name,raw,0,raw.length,crc(raw))
  }
  function parts(){
    const end=new Uint8Array(22)
    const n=records.length,central=records.map(t=>t.central)
    const size=central.reduce((n,r)=>n+r.length,0)
    if(size+total+22>0xffffffff)throw Error('Split these files into two downloads.')
    w32(end,0,0x06054b50);w16(end,8,n);w16(end,10,n);w32(end,12,size);w32(end,16,total)
    return [...records.flatMap(r=>[r.local,r.bytes]),...central,end]
  }
  return {put,parts,count:()=>records.length}
}
