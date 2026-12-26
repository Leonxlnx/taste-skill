// Read only the text the caller supplies. Keep labels out of the style log.
import './help.mjs';
import { lstatSync, readFileSync as readWordsFile } from 'node:fs';
import { printCount } from './style-picture.mjs';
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
    data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readWordsFile(file)));
  } catch {
    throw Error('Use local UTF-8 JSON up to 8 KiB for --words.');
  }
  return checkWords(data);
}

export async function proofStarts(picks,files,labels,tab,images,photos,take) {
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><body></body>'});
  await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof+';globalThis.expose='+expose});
  for (const [i,file] of files.entries()) {
    const {id,kind,type,position,button}=picks[i];
    const words=checkWords(labels,type);
    const scene=position||(id==='sightline'?id:undefined);
    const data={id,position,scene,art:file.art,span:file.span,desk:kind==='dashboard',type,words,widths,
      prints:printCount(id),size:images?.[i].size,photos:await photos?.(picks[i],file.fragment),
      navigation:file.assets['menu.css'],css:file.css, fragment:file.fragment, fontCSS:file.assets['font.css']};
    const {patch,after,shade}=await tab.evaluate(async ({data,src})=>{
      const proof=await globalThis.makeProof(data);
      if(src)await proof.material(src);
      const result=proof.test(data.widths,(src||data.art||data.photos)&&globalThis.expose);
      proof.frame.remove();
      return result;
    },{data,src:!photos&&scene&&images?.[i].still});
    const issues=after.filter(r=>r.broken||r.around.length);
    const names=[...new Set(issues.flatMap(r=>r.broken?[...r.around,'title']:r.around))];
    file.cue+=' See proof.html.';
    if(issues.length)file.cue+=' Check '+names.join(', ')+' at '+issues.map(r=>r.width).join(', ')+'px.';
    if(images&&file.fragment.includes('class="work"'))file.cue+=data.photos?' Photos inside. Keep private.':' Use --embed to see photos.';
    if(!type)file.cue+=' System font preview.';
    if(shade)file.cue+=' Check final crop.';
    file.assets['proof.html']=proofBoard({...data,shade,button,plot:file.plot},file.assets['OFL.txt'],file.preview);
    await take?.(tab,data,patch+shade);
    file.css+=patch+shade;
    file.fragment=openingWords(data.fragment,words);
  }
}
