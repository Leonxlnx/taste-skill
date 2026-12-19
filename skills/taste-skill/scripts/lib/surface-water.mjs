// Refract an even sheet of light onto a wall. Compute a displacement grid,
// then distribute the rays continuously into the four nearest samples.
// This runs once in Node. Sites receive a neutral alpha texture.
import './help.mjs';
import { crc32, deflateSync } from 'node:zlib';

export function water(seed){
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const W=608,H=380,buffer=new Float32Array(W*H);
  const waves=[];
  const base=76;
  for(let i=0;i<10;i++){
    const a=3.14*(r()+i)/10,k=6.28/(base*(.53+r()*.96));
    waves.push([Math.cos(a),Math.sin(a),k,r()*6.28,(.46+r()*.28)/k]);
  }
  function line(y){
    const row=[];
    for(let x=-96;x<=W+96;x+=4){
      let u=x,v=y;
      for(const [dx,dy,k,phase,amp] of waves){
        const dist=amp*Math.sin(k*(dx*x+dy*y)+phase);
        u+=dist*dx;v+=dist*dy;
      }
      row.push([u,v*.64]);
    }
    return row;
  }
  let prev=line(-96);
  const step=1/10;
  for(let y=-92;y<=H/.64+96;y+=4){
    const row=line(y);
    for(let i=1;i<row.length;i++){
      const a=prev[i-1],b=prev[i],c=row[i-1],d=row[i];
      for(let j=0;j<10;j++){
        const s=(j+.5)*step,t=1-s;
        let x=t*a[0]+s*c[0],z=t*a[1]+s*c[1];
        const sx=step*(t*b[0]+s*d[0]-x),sy=step*(t*b[1]+s*d[1]-z);
        for(let l=0;l<10;l++,x+=sx,z+=sy){
          if(x<0||x>=W-1||z<0||z>=H-1)continue;
          const xi=x|0,yi=z|0,f=x-xi,h=z-yi,o=xi+W*yi;
          buffer[o]+=(1-f)*(1-h);
          buffer[o+1]+=f*(1-h);
          buffer[o+W]+=(1-f)*h;
          buffer[o+W+1]+=f*h;
        }
      }
    }
    prev=row;
  }
  const pixels=Buffer.alloc((W+1)*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const v=Math.max(0,buffer[y*W+x]-4)/39;
    pixels[(W+1)*y+x+1]=Math.min(31,Math.round(31*v**.86));
  }
  return indexedAlpha(W,H,pixels);
}

// 32 entries. The water uses white at 32 opacities. A landscape has 31 opaque inks.
export function indexedAlpha(W,H,pixels,inks){
  if(pixels.length!==(W+1)*H)throw Error('Check alpha size.');
  const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
  const chunk=(type,body)=>{
    const data=Buffer.concat([Buffer.from(type),body]);
    return Buffer.concat([u32(body.length),data,u32(crc32(data))]);
  };
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(W),u32(H),Buffer.from([8,3,0,0,0])])),
    chunk('PLTE',inks?Buffer.from(inks.flat()):Buffer.alloc(32*3,255)),
    chunk('tRNS',Buffer.from(Array.from({length:32},(_,i)=>inks&&i?255:Math.round(i*255/31)))),
    chunk('IDAT',deflateSync(pixels)),
    chunk('IEND',Buffer.alloc(0))
  ]);
}
