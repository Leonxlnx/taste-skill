// node tests/field/sign.mjs
// Raster each path separately from the curve sampler used to place the letters.
// Work before the common shear, which preserves distances across each scan line.
import assert from 'node:assert/strict';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { signMaker } from '../../skills/taste-skill/scripts/lib/sign-draw.mjs';
import { alphabet } from '../../skills/taste-skill/scripts/lib/sign-glyphs.mjs';

const maker=signMaker(alphabet);
const extra='ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝŸČĎĚŇŘŠŤŮŽ';
const profiles=({id,chars,zoom})=>{
  const canvas=document.createElement('canvas'),s=180*zoom;
  canvas.width=canvas.height=s;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.scale(zoom,zoom);ctx.translate(30,50);
  const items={};
  for(const [ch,d,r,extra] of chars){
    ctx.clearRect(-30,-50,180,180);
    const p=new Path2D(d);
    if(r){
      ctx.lineJoin='round';ctx.lineCap=id==='loop'?'round':'butt';ctx.lineWidth=r;ctx.stroke(p);
    }else ctx.fill(p,'evenodd');
    if(extra){
      const offset=Number(extra.match(/translate\(([^ ]+)/)[1]);
      ctx.save();ctx.translate(offset,0);ctx.fill(new Path2D(extra.match(/ d="([^"]+)"/)[1]),'evenodd');ctx.restore();
    }
    const {data}=ctx.getImageData(0,0,s,s);
    let bounds={};
    for(let i=0;i<data.length;i+=4)if(data[i+3]>=64){
      const x=(i/4)%s,y=(i/4-x)/s;
      if(!bounds[y])bounds[y]=[x/zoom-30,0];
      bounds[y][1]=(x+1)/zoom-30;
    }
    items[ch]=bounds;
  }
  return items;
};

await pictureLab(async({evaluate})=>{
  for(const id of ['arch','block','loop','stamp']){
    const face=maker.face(id);
    const chars=[...face.chars,...extra,...(id==='stamp'?extra.toLowerCase().replace(/[ďť]/g,''):'')].map(c=>{
      const g=face.glyph(c);
      return [c,g.d,face.stroke,g.extra];
    });
    const data=await evaluate(profiles,{id,chars,zoom:3});
    let min=Infinity,pair,checks=0;
    for(const [a,rows]of Object.entries(data)){
      assert(Object.keys(rows).length>0,id+' missing '+a);
      for(const b of Object.keys(data)){
        const {run}=face.row(a+b,{space:-3,separate:true});
        const dx=run[1].x0;
        for(const y in rows){
          const next=data[b][y];
          if(!next)continue;
          const gap=next[0]+dx-rows[y][1];
          if(gap<min){min=gap;pair=a+b}
        }
        checks++;
      }
    }
    assert(min>=3,id+' narrowest '+pair+' '+min);
    console.log(id,checks,'pairs, minimum horizontal gap',min.toFixed(2),'out of 100 at',pair);
  }
});
