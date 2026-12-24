// Local download for the editors. Small UTF-8 files and WebP, JPEG or PNG artwork with fixed names.
// This is the stored method of ZIP. No external runtime or upload.
import './help.mjs';

export function bundle(files) {
  const local=[],central=[];
  const encode=s=>new TextEncoder().encode(s);
  function header(size,pairs) {
    const data=new Uint8Array(size);
    const v=new DataView(data.buffer);
    for(const [at,n,bits=16] of pairs) v['setUint'+bits](at,n,true);
    return data;
  }
  const lookup=Array.from({length:256},(_,c)=>{
    for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;
    return c;
  });
  let offset=0,len=0,count=0;
  for(const [key,value] of Object.entries(files)){
    if((!['OFL.txt','Stage.tsx','stage-run.d.mts','PanelGrid.tsx','panel-run.d.mts','SolidMark.tsx','solid.d.mts','decal.d.mts','Projection.tsx','ExhibitView.tsx','exhibit.d.mts','TypesetView.tsx','typeset.d.mts','UnitView.tsx','units.d.mts','SpreadView.tsx','spread.d.mts','reframe.d.mts'].includes(key)&&!/^[a-z0-9-]{1,60}\.[a-z0-9]{1,8}$/.test(key))||
       (typeof value!=='string'&&!(value instanceof Uint8Array&&/\.(webp|png|jpg)$/.test(key)))||value.length>8000000||count>=100)
      throw Error('Unsupported file in export.');
    const name=encode(key),bytes=typeof value==='string'?encode(value):value;
    let crc=-1;
    for(const b of bytes)crc=(crc>>>8)^lookup[(crc^b)&255];
    const fields=[[4,20],[6,2048],[12,33],[14,~crc,32],[18,bytes.length,32],[22,bytes.length,32],[26,name.length]];
    local.push(header(30,[[0,0x04034b50,32],...fields]),name,bytes);
    central.push(header(46,[
      [0,0x02014b50,32],[4,20],...fields.map(([at,...rest])=>[at+2,...rest]),[42,offset,32]
    ]),name);
    offset+=30+name.length+bytes.length;
    len+=46+name.length;
    count++;
  }
  const end=header(22,[[0,0x06054b50,32],[8,count],[10,count],[12,len,32],[16,offset,32]]);
  return new Blob([...local,...central,end],{type:'application/zip'});
}
