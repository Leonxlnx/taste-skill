import './help.mjs';

export const widths = [320,360,390,430,540,650,760,761,820,900,901,1024,1280,1440,1920];

// The heading is literal text in the project fragment. Leave destinations
// and controls to the builder, even when the editor has preview labels.
export function openingWords(fragment,words) {
  const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const [first,second]=words.title.split('\n').map(escape);
  const title=first+(second?' <span class="line">'+second+'</span>':'');
  let result=fragment.replace(/(<h1 class="title">)<!--.*?-->/,(_,start)=>start+title);
  if(words.context)result=result.replace(/(<(?:p class="context"|div class="scope")>)<!--.*?-->/,
    (_,start)=>start+escape(words.context));
  if(words.lang && /^[a-z\d-]+$/i.test(words.lang))result=result.replace(/(<section class="ts-[a-z-]+")>/,(_,start)=>start+' lang="'+words.lang+'">');
  return result;
}

export function checkWords(input) {
  function text(value,n,multi=false) {
    if(typeof value==='string' && value.trim() && value.length<=n &&
      !/[\p{Cc}\p{Cs}]/u.test(multi?value.replace('\n',''):value) &&
      value.split('\n').every(v=>v.trim())) return value;
    throw Error('Use plain labels. Give the title up to 140 characters with one optional line break.');
  }
  if(!input || typeof input!=='object' || Array.isArray(input) ||
    Object.keys(input).some(k=>!['title','context','action','menu','lang'].includes(k)))
    throw Error('Use a title and optional context, menu, action and lang in --words.');
  const result={title:text(input.title,140,true)};
  if(input.lang!==undefined){
    if(typeof input.lang!=='string'||!/^[a-z]{2,3}(?:-[a-z\d]{2,8}){0,3}$/i.test(input.lang))
      throw Error('Use a short language tag such as de, en or en-GB.');
    result.lang=input.lang;
  }
  if(input.menu!==undefined) {
    if(!Array.isArray(input.menu)||input.menu.length>7)
      throw Error('Use an array of up to seven short menu labels.');
    result.menu=input.menu.map(v=>text(v,64));
  }
  if(input.context!==undefined)result.context=text(input.context,240);
  if(input.action!==undefined)result.action=text(input.action,80);
  return result;
}

// Runs in a blank local frame, both in the editor and in a headless check.
// The only markup and styles here come from frame-engine, never the copy file.
export async function makeProof(source, view) {
  const {id, desk, css, fontCSS, fragment} = source;
  const frame = view || document.createElement('iframe');
  await new Promise(resolve=>{
    frame.onload=()=>{frame.onload=null;resolve()};
    frame.srcdoc='<!doctype html><meta charset="utf-8"><body></body>';
    if(!view) document.body.append(frame);
  });
  const win = frame.contentWindow, doc = frame.contentDocument;
  doc.body.style = 'margin:0;font:16px/1.35 system-ui;color:#222';
  const style = text => {
    const s = doc.createElement('style');
    s.textContent = text;
    doc.head.append(s);
    return s;
  };
  style('html{scrollbar-width:none}.title>.line{display:block}img{height:auto}.action span,.actions span{display:inline-block;max-width:100%;padding:.75rem 1rem;border:1px solid;box-sizing:border-box}');
  if(fontCSS)style(fontCSS);
  const base = style(css), change = style('');
  doc.body.innerHTML = fragment;
  const root = doc.querySelector('section'), title = root.querySelector('.title');
  const menu = root.querySelector('.menu,.tools'), info = root.querySelector('.context,.scope');
  const action = root.querySelector('.action,.actions');
  const add = (to, text) => {
    const span = doc.createElement('span');
    span.textContent = text;
    to.append(span);
    return span;
  };
  function supply({title:name, lang, context, menu:labels, action:next}) {
    doc.documentElement.lang = lang || '';
    const [a,b] = name.split('\n');
    title.textContent = a;
    if (b) {
      title.append(' ');
      add(title,b).className='line';
    }
    if (menu) {
      menu.replaceChildren();
      for (const label of labels || []) add(menu,label);
    }
    if (info) info.textContent = context || '';
    if (action) {
      action.replaceChildren();
      if (next) add(action,next);
    }
  }
  async function material(url) {
    const images = [], [w,h]=source.size||[1160,780];
    const blank='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#ccd6d9"/></svg>');
    for (const node of root.querySelectorAll('.work,.other,.detail')) {
      const work = node.className === 'work';
      const prints=source.prints||1;
      const count=work?Math.min(prints,source.photos?.length||prints):1;
      const group=work&&prints>1&&!['sampler','foldout'].includes(id);
      const current=id==='sampler'&&work?count-1:Number(group&&count>1);
      node.replaceChildren();
      if(id==='sampler'&&!work){
        for(const img of root.querySelectorAll('.work img')){
          const thumb=img.cloneNode();
          thumb.style='width:2.5rem;height:2.5rem;object-fit:contain';
          if(img===img.parentElement.lastElementChild)thumb.ariaCurrent='true';
          node.append(thumb);
          images.push(thumb.decode());
        }
        continue;
      }
      for (let i=0;i<count;i++) {
        const img = doc.createElement('img');
        img.alt = '';
        // The large print sits opposite the linked index in library.
        const n=id==='library'?Number(work):!work?prints:i===current?0:i<current?i+1:i;
        img.src=(n===0?url:source.photos?.[n])||blank;
        if(group) {
          const piece=add(node,'');
          if (i===current) piece.ariaCurrent='true';
          piece.append(img);
        } else node.append(img);
        images.push(img.decode());
      }
    }
    await Promise.all(images);
  }
  const selector='.'+root.className+' > .title';
  let edge, large, small, wide, map;
  for (const rule of base.sheet.cssRules) {
    if (rule.selectorText===selector && rule.style.fontSize) large=rule;
    // Fit the two base grids. Ignore a second drawing or a compact tool
    // layout with its own heading size on short landscape screens.
    const bp=/^(not all and )?\(max-width:\s*(\d+)px\)$/.exec(rule.conditionText);
    if(!bp)continue;
    const rules=Array.from(rule.cssRules);
    if(bp[1])wide=rules.find(item=>item.selectorText===selector);
    else {
      map=rules.find(item=>item.selectorText==='.'+root.className).style;
      edge=Number(bp[2]);
      small=rules.find(item=>item.selectorText===selector&&item.style.fontSize);
    }
  }
  const resize = (width,height) => {
    frame.style.width=width+'px';
    frame.style.height=(height || (width<761?811:900))+'px';
    frame.offsetWidth;
  };
  function inspect(el=title) {
    const vertical=win.getComputedStyle(el).writingMode.startsWith('vertical');
    const words=doc.createTreeWalker(el,4);
    const range=doc.createRange(),lines=new Set();
    let node,broken=false;
    const rects=(n,i,l)=>{
      range.setStart(n,i);range.setEnd(n,i+l);
      return Array.from(range.getClientRects()).filter(r=>r.height && r.width);
    };
    while ((node=words.nextNode())) {
      for (const {0:word,index:i} of node.data.matchAll(/[\p{Letter}\p{Mark}\p{Number}’']+/gu)) {
        const cluster=new Set();
        for(const box of rects(node,i,word.length)) {
          const pos=Math.round(vertical?box.left:box.top);
          cluster.add(pos);
          lines.add(pos);
          if(box.left<-.5 || box.right>win.innerWidth+.5) broken=true;
        }
        if(cluster.size>1 && /[a-z\u00c0-\u024f\u0370-\u052f\d]/i.test(word))broken=true;
      }
    }
    return {broken,lines:lines.size,size:parseFloat(win.getComputedStyle(el).fontSize)};
  }
  function review(width,height) {
    resize(width,height);
    const report=inspect();
    const boxes=[title.getBoundingClientRect()];
    const around=[];
    for(const node of [menu,action,info]){
      if(!node?.textContent)continue;
      const r=node.getBoundingClientRect();
      if(inspect(node).broken||boxes.some(b=>Math.max(b.top,r.top)+1<Math.min(b.bottom,r.bottom)&&
        Math.max(b.left,r.left)+1<Math.min(b.right,r.right)))around.push(node.className);
      boxes.push(r);
    }
    if(root.scrollWidth>width+1 || doc.body.scrollWidth>width+1)around.push('width');
    return {width,...report,around};
  }
  const stop = desk ? 18 : 20;
  const screen = narrow => narrow ? '(max-width: '+edge+'px)' : 'not all and (max-width: '+edge+'px)';
  function solve(narrow, data) {
    const original = narrow && small || large;
    const size = original.style.fontSize;
    const parts = /min\(([\d.]+)em,\s*([\d.]+vw)\)/.exec((narrow?small:wide)?.style.maxInlineSize || '');
    const sizeVW=Number(size.match(/([\d.]+)vw/)?.[1]);
    const limit=parts&&(narrow?parts[2]:'min('+parts[2]+',max(16rem,'+Math.round(Number(parts[1])*sizeVW)+'vw))');
    let room=false, cap=Infinity;
    for(const {width,broken} of data) {
      if(!broken) continue;
      resize(width);
      if(limit) title.style.maxInlineSize=limit;
      const check=inspect();
      if(limit) room=true;
      if(check.broken && check.size>stop) {
        let lo=stop, hi=check.size;
        title.style.fontSize=stop+'px';
        if(!inspect().broken) {
          while(hi-lo>.25){
            const mid=(lo+hi)/2;
            title.style.fontSize=mid+'px';
            if(inspect().broken)hi=mid;
            else lo=mid;
          }
          cap=Math.min(cap, Math.floor(lo*98/width*100)/100);
        }
        title.style.removeProperty('font-size');
      }
      title.style.removeProperty('max-inline-size');
    }
    const rules=[];
    if(room)rules.push('max-inline-size: '+limit+';');
    if(Number.isFinite(cap))rules.push(`font-size: min(${size}, max(${stop/16}rem, ${cap}vw));`);
    return !rules.length?'':`@media ${screen(narrow)} {\n  ${selector} {\n    ${rules.join('\n    ')}\n  }\n}\n`;
  }
  // A compound word can be longer than the entire column at the reading
  // floor. Give it its own line without dropping or covering a neighbour.
  function openRow() {
    const rows=Array.from(map.gridTemplateAreas.matchAll(/"([^"]+)"/g),m=>m[1].split(' '));
    const i=rows.findIndex(r=>r.includes('title'));
    if(i<0||rows.filter(r=>r.includes('title')).length>1)return;
    const adjacent=rows[i].filter(x=>x!=='.'&&x!=='title');
    const lost=adjacent.filter(x=>!rows.some((r,j)=>i!==j&&r.includes(x)));
    const pair=rows[i], full=x=>Array(pair.length).fill(x);
    const rules=['grid-template-areas: '];
    rows[i]=full('title');
    const below=lost.length===1 && lost[0]==='work' && map.gridTemplateRows.split(' ').every(v=>v==='auto');
    if(below){
      rows.splice(i+1,0,pair.map(k=>k==='work'?k:'.'));
      rules.push('grid-template-rows: auto '+map.gridTemplateRows+';');
    }else if(lost.length){
      if(lost.some(x=>x!=='menu') || i!==0)return;
      rows.unshift(full('menu'));
      rules.push('grid-template-rows: auto '+map.gridTemplateRows+';');
    }
    const areas=rows.map(row=>'"'+row.join(' ')+'"').join(' ');
    if(!CSS.supports('grid-template-areas',areas))return;
    rules[0]+=areas+';';
    const part='.'+root.className;
    return [
      '  '+part+' { '+rules.join(' ')+' }',
      ...(lost.includes('menu')?['  '+part+' > .menu { flex-direction: row; max-inline-size: 100%; }']:[]),
      '  '+selector+' { max-inline-size: 100%; inline-size: auto; box-sizing: border-box; }'
    ].join('\n');
  }
  // A full-width label only needs to move the tracks that touch it.
  // Keep the picture and unrelated rows in their original places.
  function separate(trouble) {
    const rows=Array.from(map.gridTemplateAreas.matchAll(/"([^"]+)"/g),m=>m[1].split(' '));
    const sizes=map.gridTemplateRows.match(/\w+\([^)]*\)|\S+/g);
    if(!sizes||rows.length!==sizes.length)return;
    const touched=new Set(trouble.flatMap(r=>r.around));
    if(touched.has('width')) touched.add('menu');
    if(trouble.some(r=>r.broken))touched.add('title');
    const order=Array.from(root.children,e=>e.className);
    const grid=[], tracks=[], rules=[];
    const sel='  .'+root.className;
    for(let i=0;i<rows.length;){
      const start=i, group=new Set(rows[i++]);
      while(i<rows.length && rows[i].some(k=>k!=='.'&&group.has(k))){
        for(const k of rows[i++])group.add(k);
      }
      if(![...group].some(k=>touched.has(k))){
        grid.push(...rows.slice(start,i));
        tracks.push(...sizes.slice(start,i));
        continue;
      }
      for(const k of order) if(group.has(k)){
        grid.push(rows[start].map(()=>k));
        tracks.push(k==='work'?sizes[rows.findIndex(r=>r.includes(k))]:'auto');
        if(['menu','title','context'].includes(k))
          rules.push(sel+' > .'+k+' { max-inline-size: 100%; box-sizing: border-box; '+(k==='menu'?'flex-direction: row; ':'')+'}');
      }
    }
    const a=grid.map(r=>'"'+r.join(' ')+'"').join(' ');
    if(!CSS.supports('grid-template-areas',a))return;
    return [sel+' { grid-template-areas: '+a+'; grid-template-rows: '+tracks.join(' ')+'; }',...rules].join('\n');
  }
  function fitTight(narrow,data) {
    const trouble=data.filter(r=>r.broken||narrow&&r.around.length);
    if(!trouble.length||desk)return '';
    const from=Math.max(...trouble.map(r=>r.width));
    const until=Math.min(...data.filter(r=>r.width>from).map(r=>r.width),narrow?edge:1200);
    if(!narrow && from>1100)return '';
    const rule=narrow?(trouble.some(r=>r.around.length)?separate(trouble):openRow()):'  '+selector+' { min-inline-size: min(16rem, 38vw); }';
    if(!rule)return '';
    const media=(narrow?'':'(width > '+edge+'px) and ')+'(max-width: '+until+'px)';
    const candidate='@media '+media+' {\n'+rule+'\n}\n';
    const patch=change.textContent;
    change.textContent+=candidate;
    let count=0;
    for(const row of data){
      if(row.width>until)continue;
      const next=review(row.width);
      if(next.around.some(key=>!row.around.includes(key)) || next.broken&&!row.broken){count=0;break}
      if(row.broken&&!next.broken || row.around.length>next.around.length)count++;
    }
    change.textContent=patch;
    return count?candidate:'';
  }
  function horizontal(data) {
    if(id!=='threshold'||!data.some(r=>r.lines>1 || r.broken))return '';
    return [
      '.ts-threshold {',
      '  grid-template-columns: 2fr 1fr;',
      '  grid-template-areas: "title title" "work context" "work action" "menu menu";',
      '  grid-template-rows: auto 1fr 1fr auto;',
      '}',
      selector+' { writing-mode: horizontal-tb; transform: none; max-inline-size: 100%; }',
      '@media '+screen(true)+' {',
      '  .ts-threshold {',
      '    grid-template-columns: 1fr;',
      '    grid-template-areas: "title" "work" "context" "action" "menu";',
      '    grid-template-rows: repeat(5, auto);',
      '  }',
      '  '+selector+' { padding-inline-end: var(--space); }',
      '}',''
    ].join('\n');
  }
  function test(widths,expose) {
    change.textContent='';
    const before=widths.map(w=>review(w));
    const turn=horizontal(before);
    change.textContent=turn;
    const initial=turn?widths.map(w=>review(w)):before;
    let patch=turn+solve(true,initial.filter(r=>r.width<=edge))+solve(false,initial.filter(r=>r.width>edge));
    change.textContent=patch;
    let after=patch?widths.map(w=>review(w)):before;
    const extra=fitTight(true,after.filter(r=>r.width<=edge))+fitTight(false,after.filter(r=>r.width>edge));
    if(extra){
      patch+=extra;
      change.textContent=patch;
      after=widths.map(w=>review(w));
    }
    if(title.querySelector('.line'))patch+=selector+' > .line { display: block; }\n';
    const shade=expose&&source.scene?expose({root,resize},source.scene):'';
    if(shade) {
      change.textContent=patch+shade;
      after=widths.map(w=>review(w));
    }
    return {before,after,patch,shade};
  }
  supply(source.words);
  await material(source.photos?.[0]);
  const face=win.getComputedStyle(title);
  if(fontCSS)await doc.fonts.load(face.fontWeight+' 52px '+face.fontFamily);
  await doc.fonts.ready;
  return {frame,root,change,resize,test,review,supply,material,edge};
}
