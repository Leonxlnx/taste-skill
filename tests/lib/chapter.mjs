// Offline editor fixtures for image chapters.
import assert from 'node:assert/strict';
import { plan } from '../../skills/taste-skill/scripts/story.mjs';
import { chapterFiles } from '../../skills/taste-skill/scripts/lib/chapter.mjs';
import { openTab } from '../../skills/taste-skill/scripts/lib/browser.mjs';
import { storyboard } from '../../skills/taste-skill/scripts/lib/story-board.mjs';
import { unpack } from '../stored-zip.mjs';

export const dimensions=width=>({width,height:800,mobile:width<600,deviceScaleFactor:1});
export async function display(b,html,width){
  const tab=await openTab(b);
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  return tab;
}

export async function download(b,mode){
  const files=chapterFiles(mode);
  const book=plan('portfolio','horizon',{chapter:mode,seed:353});
  const tab=await display(b,storyboard(book,files),1270);
  const data=await tab.evaluate(async()=>{
    let file;
    URL.createObjectURL=f=>{file=f;return 'blob:null/test'};
    HTMLAnchorElement.prototype.click=()=>{};
    document.getElementById('download').click();
    const reader=new FileReader();
    return new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(file)});
  });
  const result=unpack(Buffer.from(data,'base64'));
  for(const name of Object.keys(files))assert.equal(result[name],files[name]);
  await tab.close();
}
