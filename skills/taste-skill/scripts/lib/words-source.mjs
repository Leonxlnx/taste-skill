// Read only the text the caller supplies. Keep labels out of the style log.
import './help.mjs';
import { lstatSync, readFileSync } from 'node:fs';
import { expose } from './paint-contrast.mjs';
import { makeProof, openingWords, widths, checkWords } from './words-fit.mjs';
import { proofBoard } from './words-board.mjs';

export function readWords(file,title) {
  if(title!==undefined)return checkWords({title});
  let data;
  try {
    if(!file || !/\.json$/i.test(file) || file.includes('://') || /^[/\\]{2}/.test(file))throw Error();
    const st=lstatSync(file);
    if(!st.isFile() || st.size>8192)throw Error();
    data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file)));
  } catch {
    throw Error('Use a regular local UTF-8 JSON file up to 8 KiB for --words.');
  }
  return checkWords(data);
}

export async function proofStarts(picks,files,words,tab,images) {
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><body></body>'});
  await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof+';globalThis.expose='+expose});
  for (const [i,file] of files.entries()) {
    const {id,kind,type,position}=picks[i];
    const scene=position||(id==='sightline'?id:undefined);
    const data={id,position,scene,desk:kind==='dashboard',type,words,widths,
      css:file.css, fragment:file.fragment, fontCSS:file.assets['font.css']};
    const {patch,after,shade}=await tab.evaluate(async ({data,src})=>{
      const proof=await globalThis.makeProof(data);
      if(src)await proof.material(src);
      const result=proof.test(data.widths,src&&globalThis.expose);
      proof.frame.remove();
      return result;
    },{data,src:scene&&images?.[i].still});
    const issues=after.filter(r=>r.broken||r.around.length);
    const names=Array.from(new Set(issues.flatMap(r=>[...r.around,...(r.broken?['title']:[])])));
    const note=names.length?' Check '+names.join(', ')+' at '+issues.map(r=>r.width).join(', ')+'px.':'';
    file.cue+=' Inspect proof.html.'+note;
    if(!type)file.cue+=' System font preview. Check again with your own font.';
    if(shade)file.cue+=' Check the centered crop with your final labels.';
    file.assets['proof.html']=proofBoard({...data,shade},file.assets['OFL.txt']);
    file.css+=patch+shade;
    file.fragment=openingWords(data.fragment,words);
  }
}
