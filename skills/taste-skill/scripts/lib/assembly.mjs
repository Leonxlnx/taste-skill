// Join the actual fragments. Kept self-contained for local editor export.
// Only library HTML can enter the template. Names and notes stay in text.
import './help.mjs';
import { pageFiles } from './story-sequence.mjs';

export function assemble(book,patterns,layout={}){
  const {kind,steps,target}=book;
  if(kind==='dashboard')return pageFiles(book,patterns);
  const links=steps.flatMap((step,i)=>step.linked?[i]:[]);
  const chapter=layout['chapter-template.html'],scene=layout['scene-template.html'];
  const surface=layout['surface-template.html'];
  const hasScene=scene&&target>0;
  const group=chapter&&links.length>=2&&links.at(-1)-links[0]===links.length-1&&
    links.every(i=>!(hasScene&&i===target)&&!['work','rows','shelf','finish','bento'].includes(steps[i].part));
  if(!group&&!hasScene&&!surface)return pageFiles(book,patterns);
  const use={},parts={},markers=i=>'<!-- piece-'+(i+1)+' -->';
  // A chapter can lose a step when the reader edits the running order.
  // Never move another step to make room for an old link.
  const updated={};
  if(group){
    const stack=chapter.match(/  <section>[\s\S]*?<\/section>/g);
    const rows=links.map((_,k)=>stack[k]||stack[0]);
    const wire=chapter.replace(stack.join('\n'),()=>rows.join('\n'));
    updated['chapter-template.html']=wire;
    parts[links[0]]=wire.replace(rows.join('\n'),()=>rows.map((s,k)=>'  '+markers(links[k])+'\n'+s).join('\n'));
    for(const i of links)use[i]=i===links[0]?'Open the chapter.':i===links.at(-1)?'Finish the chapter.':'Stay in the chapter.';
  }
  const whole=book.closing&&target===steps.length-1&&steps[target].part==='finish'?book.closing:
    book.inset&&!['work','rows','finish','bento'].includes(steps[target].part)?book.inset:null;
  // A regular scene occupies the artwork slot. A complete scene includes
  // its own words and controls and must stay outside the grid.
  if(hasScene&&whole){
    use[target]=whole;
    parts[target]=markers(target)+'\n<!-- scene-template.html -->\n'+scene;
  }
  const connected=new Set(Object.keys(use).map(Number));
  const free=i=>i>0&&steps[i]?.part!=='bento'&&!connected.has(i)&&(!hasScene||i!==target);
  let light=-1,to=-1;
  const seam=book.seam&&surface;
  if(surface&&!seam){
    // Keep a single patch of light on a decision and its terms. Avoid
    // drawing it across an unrelated full image or behind another stage.
    const options=steps.flatMap((s,i)=>free(i)?[i]:[]);
    for(const part of ['work','rows','finish','aside','detail',null]){
      light=options.findLast(i=>!part||steps[i].part===part)??-1;
      if(light>0)break;
    }
    to=light;
    const joins=i=>free(i)&&['rows','work','aside','finish'].includes(steps[i]?.part);
    if(light>0){
      if(joins(light+1))to++;
      else if(joins(light-1))light--;
    }
  }
  const picked=['body',...(group?['chapter']:[]),...(hasScene?['scene']:[]),...(light>0||seam?['surface']:[])];
  const head='Link '+picked.map(k=>k+'.css').join(', ')+'.'+
    (group||hasScene?' Defer '+picked.filter(k=>layout[k+'.js']).map(k=>k+'.js').join(', ')+'.':'');
  const body=pageFiles(book,patterns,{use,head,light,to,group});
  const html=['<!-- After the opening. '+head+' Fill real content, src, width, height and alt. Remove unused slots. -->'];
  const clip=s=>s.replace(/ src="(?:art|view|dish)-\d+\.(?:jpg|webp)"/g,'');
  const patch=surface?.split('<!-- Content -->');
  let open=false;
  const close=()=>{if(open)html.push('</div>');open=false;};
  for(let i=1;i<steps.length;i++){
    if(connected.has(i)){
      close();
      if(parts[i])html.push(clip(parts[i]).trim());
      continue;
    }
    if(i===light){close();html.push(patch[0].trim())}
    if(!open){html.push('<div class="ts-flow">');open=true}
    let grid=body.pieces[i];
    if(hasScene&&i===target){
      const insert='<!-- Insert scene-template.html -->';
      if(grid.includes(insert)){
        const art=clip(scene).trim().replaceAll('\n','\n      ');
        grid=grid.replace(insert,()=>'\n      <!-- scene-template.html -->\n      '+art+'\n    ');
      }
      else {close();html.push(clip(scene).trim(),'<div class="ts-flow">');open=true}
    }
    html.push(grid);
    if(i===to){close();html.push(patch[1].trim())}
  }
  close();
  if(seam)html.push(patch.join(''));
  return {...body,html:html.join('\n')+'\n'+(body.tail||''),updated};
}
