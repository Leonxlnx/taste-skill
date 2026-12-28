// Extra *named* local templates, never a crawl. No paths or page-provided
// names enter report keys or output paths. Share Chrome, not page storage.
import './help.mjs';
import { lstatSync, realpathSync } from 'node:fs';
import path from 'node:path';

export function pageFiles(file, names){
  if(names.length>5)throw Error('Use --also up to five times.');
  const used=new Set([realpathSync.native(file)]);
  return names.map(name=>{
    const reject=()=>{throw Error('Give --also a different local HTML file relative to the first page. No links or hidden paths.')};
    if(!/\.html?$/i.test(name)||name.length>512)reject();
    let next=path.dirname(file);
    const parts=name.split(/[\\/]/);
    for(const [i,part] of parts.entries()){
      if(!/^[\p{L}\p{N}_@+-][\p{L}\p{M}\p{N} ._@+-]*$/u.test(part)||/[ .]$/.test(part))reject();
      next=path.join(next,part);
      const info=lstatSync(next,{throwIfNoEntry:false});
      if(!info||info.isSymbolicLink()||(i+1===parts.length?!info.isFile():!info.isDirectory()))reject();
    }
    const real=realpathSync.native(next);
    if(used.has(real))reject();
    used.add(real);
    return next;
  });
}

export async function inspectPages(browser,open,measure,urls,clock,photos,{kind,wait}){
  const pages=[];
  for(const [i,url] of urls.entries()){
    const name='also-'+(i+1);
    clock.step(name);
    const context=(await browser.call('Target.createBrowserContext')).browserContextId;
    try{
      await browser.call('Browser.setDownloadBehavior',{behavior:'deny',browserContextId:context});
      const files={};
      const view=await measure(browser,await open(context),url,[320,720],
        {kind,wait,also:true},{name:'story',frames:[]},files,clock);
      const prefix=file=>file===view.image?name+'.jpg':name+'-'+file;
      for(const [key,data] of Object.entries(files))
        photos[prefix(key+'.jpg').slice(0,-4)]=data;
      const {width,height,elapsedMs,reflow,findings}=view;
      for(const f of findings)f.where=name+' '+f.where;
      for(const check of reflow)if(check.image){
        const file=prefix(check.image);
        for(const f of findings)f.what=f.what.replace(check.image,file);
        check.image=file;
      }
      pages.push({width,height,image:name+'.jpg',elapsedMs,reflow,findings});
    }finally{
      await browser.call('Target.disposeBrowserContext',{browserContextId:context});
    }
  }
  return pages;
}
