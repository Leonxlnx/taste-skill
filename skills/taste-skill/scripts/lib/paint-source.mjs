// Keep images out of a generated start. Only the optional paint editor
// retains a re-encoded preview. Nothing requests an external URL.
import './help.mjs';
import { pictureLab } from './style-picture.mjs';
import { paintTools } from './paint-engine.mjs';
import { roles } from './paint-roles.mjs';

export async function measure(src) {
  const img = new Image();
  img.src=src;
  await img.decode();
  const canvas=document.createElement('canvas');
  const w=canvas.width=112,h=canvas.height=112;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,0,0,w,h);
  return {pixels:Array.from(ctx.getImageData(0,0,w,h).data),w,h};
}

export async function inspectPaint(tab,read,file) {
  const still=await read(file);
  const {pixels,w,h}=await tab.evaluate(measure,still.src);
  return {still,samples:paintTools().collect(pixels,w,h)};
}

export function paintDraws(picks,files) {
  if(!Array.isArray(files)||files.length<1||files.length>24)throw Error('Use one to 24 local pictures.');
  return pictureLab(async(tab,read)=>{
    const seen=new Map(),swatches=[];
    const {palette}=paintTools();
    for(const {lead,paint} of picks) {
      const file=files[(lead||1)-1];
      if(!file||!Object.hasOwn(roles,paint))throw Error('Check the media, lead choice and picture count.');
      if(!seen.has(file))seen.set(file,(await inspectPaint(tab,read,file)).samples);
      swatches.push(palette(seen.get(file),paint));
    }
    return swatches;
  });
}
