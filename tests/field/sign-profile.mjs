// node tests/field/sign-profile.mjs
// Measure the rendered ink in a margin around the viewBox. A sample at
// the peak of an accent can fall outside even if the body is comfortable.
import assert from 'node:assert/strict';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { signMaker } from '../../skills/taste-skill/scripts/lib/sign-draw.mjs';
import { alphabet } from '../../skills/taste-skill/scripts/lib/sign-glyphs.mjs';

const maker=signMaker(alphabet);
const extra='ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝŸČĎĚŇŘŠŤŮŽ';
const ink=async items=>{
  const canvas=document.createElement('canvas'),s=2,pad=12;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const result=[];
  for(const [text,view,paths]of items){
    const [, ,w,h]=view.split(' ').map(Number);
    const W=canvas.width=Math.ceil((w+2*pad)*s),H=canvas.height=Math.ceil((h+2*pad)*s);
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="-12 -12 '+W/s+' '+H/s+'">'+paths+'</svg>');
    await img.decode();
    ctx.drawImage(img,0,0);
    const {data}=ctx.getImageData(0,0,W,H);
    let margin=Infinity;
    for(let i=3;i<data.length;i+=4){
      if(data[i]<60)continue;
      const n=(i-3)/4,x=n%W,y=(n-x)/W;
      margin=Math.min(margin,x,y,(w+2*pad)*s-x-1,(h+2*pad)*s-y-1);
    }
    result.push([text,margin===Infinity?null:margin/s-pad]);
  }
  return result;
};

await pictureLab(async({evaluate})=>{
  for(const id of ['arch','block','loop','stamp']){
    const face=maker.face(id);
    const labels=[...face.chars,...extra,...(id==='stamp'?[...extra.toLowerCase(),'Büro Größe','gyjp','loďka','déšť','ßẞ']:[]),'ØÎ','KÖLN','ÄU','AU','DÉJÀ','ÇØ','TŮŇ','FÜR','SÜD WEST','HALB ACHT'];
    let low=Infinity,pair,count=0;
    for(const profile of [[72,144],[144,72],[72,72],[144,144],[144,72,144,72],[76,117,131,117,76]]){
      const samples=labels.map(text=>{
        const {body,viewBox}=face.art(text.split(' '),{profile,space:-3});
        return [text,viewBox,body];
      });
      const marks=await evaluate(ink,samples);
      for(const [label,margin]of marks){
        assert(margin!=null,'empty glyph '+id+' '+label);
        if(margin<low){low=margin;pair=label}
        count++;
      }
    }
    console.log(id,count,'shaped drawings, smallest visible margin',low,'at',pair);
    assert(low>=0,'cropped '+id+' '+pair);
  }
});
