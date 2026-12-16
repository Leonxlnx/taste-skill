// Compile a single direction to ordinary CSS and semantic slots. No page
// content, project scan, external assets or runtime dependency.
import './help.mjs';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { writeNew } from './files.mjs';
import { reserve } from './style-folders.mjs';
import { index, positions, canPlace, menus } from './style-catalogue.mjs';
import { font } from './style-type.mjs';
import { colorCSS } from './paint-css.mjs';
import { siteFrames, scene } from './frame-sites.mjs';
import { deskFrames, deskSpace, deskParts, deskBase, tableFocus } from './frame-desk.mjs';

const siteParts = {
  T:['title','h1','Name the offer'],
  C:['context','p','Optional paragraph by the title'],
  W:['work','div','The actual subject or result'],
  S:['other','div','Related material'],
  N:['menu','nav','Key destinations'],
  A:['action','div','One next step']
};

// Each character is a grid area. A dot leaves the space open. The output
// uses full names. A left and right example of the same size need different
// arrangements on narrow screens, so supply a second explicit map.
function grid([columns,rows,sizes],parts) {
  const names = rows.split('/').map(row => [...row].map(c=>c==='.'?c:parts[c][0]).join(' '));
  return 'grid-template-columns: '+columns+';\n  grid-template-rows: '+sizes+';\n  grid-template-areas:\n    "'+
    names.join('"\n    "')+'";';
}

function block(selector, text) {
  return selector+' {\n  '+text.trim().replace(/; *(?=[a-z-]+:)/g,';\n  ')+'\n}';
}

const siteBase = {
  T: 'overflow-wrap: anywhere; text-wrap: balance;',
  C: 'font-size: clamp(1.125rem, 1.56vw, 2rem); max-inline-size: 41ch; line-height: 1.4; overflow-wrap: anywhere;',
  W: '', S:'',
  N: 'display: flex; flex-wrap: wrap; align-items: center; gap: .55rem 1.3rem; line-height: 1.25; overflow-wrap: anywhere;',
  A: 'justify-self: start; min-inline-size: min-content; overflow-wrap: break-word;'
};

// The same weights drive the printed suggestion and the working CSS.
// Keep binary data out of the small source file the agent actually reads.
function typeCSS(root,parts,{family,title,menu,tracking,folder}) {
  const face=font(folder);
  if(!face||family!==face.family||
    ![menu,title].every(n=>Number.isInteger(n)&&n>=face.min&&n<=face.max)||
    !Number.isFinite(tracking)||tracking<-.04||tracking>0)throw Error('Use a bundled type trial.');
  return [
    block(root,`font-family: "${family}", system-ui, sans-serif;`),
    block(root+' > .title',`font-weight: ${title}; letter-spacing: ${tracking?tracking+'em':'normal'};`),
    block(root+' > .'+parts.N[0],`font-weight: ${menu}; letter-spacing: normal;`),
    block(root+' :where(button, input, select, textarea)','font: inherit;')
  ];
}

function fontFiles({folder,family,title,tracking}) {
  const {min,max}=font(folder);
  const local=file=>new URL('../../'+folder+'/'+file,import.meta.url);
  const bytes=readFileSync(local('latin.woff2')).toString('base64');
  const gap='--taste-gap-'+family.toLowerCase().replace(/[^a-z]/g,'');
  const css=`/* Keep OFL.txt with this file. */
:root { ${gap}: ${tracking?tracking+'em':'normal'}; }
.ts-title {
  font-family: "${family}", system-ui, sans-serif;
  font-weight: ${title};
  letter-spacing: var(${gap});
}
@font-face {
  font-family: "${family}";
  font-weight: ${min} ${max};
  font-style: normal;
  font-display: swap;
  src: url("data:font/woff2;base64,${bytes}") format("woff2");
}
`;
  return {'font.css':css,'OFL.txt':readFileSync(local('OFL.txt'),'utf8')};
}

export function frame(id, position, type) {
  const direction=index.get(id);
  if (!direction || (position && (!canPlace(direction)||!Object.hasOwn(positions,position))))
    throw Error('Unknown opening or title position.');
  const desk = direction.kinds.includes('dashboard');
  const parts = desk ? deskParts : siteParts, base = desk ? deskBase : siteBase;
  if (canPlace(direction)) position ||= 'low-left';
  const design = desk ? deskFrames[id] : position ? scene(position,id) : siteFrames[id];
  if (!design) throw Error('This direction has no starter.');
  const { wide, narrow, short, roles = {}, rules = {}, small = {}, level = [], order, cue } = design;
  const root = '.ts-'+id, used = new Set((wide[1]+narrow[1]).replaceAll('/','').replaceAll('.',''));
  const keys = [...(order || 'NTCWSA')].filter(k => used.has(k));
  const target = key => key==='page' ? root : root+' > .'+parts[key[0]][0]+key.slice(1);
  const inline = (k,r) => r[k] || '';
  // A wide plan may need a second projection on a tall screen. Keep
  // both drawings optional, with a single set of controls outside them.
  const tall=design.tall;
  const content = (k) => {
    const [cls,slot,note]=parts[k];
    const tag=id==='sampler'&&k==='W'?'taste-fan':slot;
    const pair=tall&&k==='W'?' For two views, mark sibling SVGs data-ts-wide and data-ts-tall. Share state and controls. Use unique IDs.':'';
    return `  <${tag} class="${cls}"><!-- ${roles[k] || note}${pair} --></${tag}>`;
  };
  const nav = position ? positions[position][1] : direction.nav;
  const fragment = [
    ...(type?['<!-- Link font.css, keep OFL.txt. Use .ts-title for the same lettering in your own layout. -->']:[]),
    '<!-- '+cue+' -->',
    '<!-- '+menus[nav]+' -->',
    '<section class="'+root.slice(1)+'">',
    ...keys.map(content),'</section>',''
  ].join('\n');

  const layer = (k,g) => g[1].includes(k) ? 'grid-area: '+parts[k][0]+';' : 'grid-area: 1 / 1 / -1 / -1;';
  const fluid = size => design.heightLimit ? 'min('+size+'vw, '+design.heightLimit+'svh)' : size+'vw';
  const head = (size,narrow) => desk ? 'font-size: clamp(1.25rem, 1rem + .65vw, 1.8rem);' : `font-size: clamp(${narrow?'1.65':'1.9'}rem, ${fluid(size)}, ${Math.max(3,Math.round(size*1.35))}rem);`;
  const main = keys.map(k=>block(target(k),[layer(k,wide),base[k],k==='T'?head(level[0],false):'',
    inline(k,rules)].filter(Boolean).join(' ')));
  const extra = map => Object.entries(map).filter(([k])=>k!=='page'&&k.length>1).map(([k,v])=>block(target(k),v));
  const phone = [
    block(root,[grid(narrow,parts),'min-block-size: auto;',inline('page',small)].filter(Boolean).join('\n  ')),
    ...keys.map(k=>[k,[
      wide[1].includes(k)!==narrow[1].includes(k)?layer(k,narrow):'',
      k==='T'&&!desk?head(level[1],true):'',inline(k,small)
    ].filter(Boolean).join(' ')]).filter(([,v])=>v).map(([k,v])=>block(target(k),v)),
    ...extra(small)
  ];
  const phoneWidth = '(max-width: '+(design.breakpoint || 760)+'px)';
  const portrait='(max-width: 1024px) and (max-aspect-ratio: 4/5)';
  const view=(hide,show)=>target('W')+':has(> svg[data-ts-'+show+']) > svg[data-ts-'+hide+']';
  const css = [
    '/* '+cue+' */',
    block(root,['box-sizing: border-box; display: grid; isolation: isolate;',
      ...(desk ? deskSpace : ['--space: clamp(1.25rem, 3.8vw, 6rem);',
      'min-block-size: min(96svh, 78vw); padding: var(--space); gap: clamp(.85rem, 1.65vw, 2rem); align-items: center;']),
      grid(wide,parts),inline('page',rules)].filter(Boolean).join('\n  ')),
    block(root+' > *','margin: 0; min-inline-size: 0;'),
    ...(desk?[block(root+' :where(label, button, input, select, textarea)','min-inline-size: 0; max-inline-size: 100%; box-sizing: border-box;')]:[]),
    // A height attribute reserves space before load. Release it when the
    // column narrows, but let a photo-specific crop take precedence.
    block(':where('+root+' :is(img, video, svg, canvas))','display: block; max-inline-size: 100%; block-size: auto; object-fit: contain;'),
    ...main, ...extra(rules),
    ...(desk?[]:['@media not all and '+phoneWidth+' {\n  '+root+' > :is(.menu,.context) { min-inline-size: auto; overflow-wrap: break-word; }\n'+
      (design.fit?'  '+root+' > .title { min-inline-size: auto; max-inline-size: min('+design.fit+'em,68vw); overflow-wrap: break-word; }\n':'')+'}']),
    '@media '+phoneWidth+' {\n'+phone.join('\n').replace(/^/gm,'  ')+'\n}',
    ...(short?[
      '@media (min-width: 480px) and '+phoneWidth+' and (min-aspect-ratio: 3/2) {\n'+
      [block(root,grid(short,parts)+'\n  --space: .85rem; gap: .625rem; min-block-size: 94svh;'),
        block('section'+target('T'),'font-size: clamp(1.25rem,3.8vw,2rem); min-inline-size: auto; overflow-wrap: break-word;'),
        block(target('C'),'font-size: 1rem;'),
        block(target('W :is(img,svg,video)'),'max-block-size: '+(design.shortArt||46)+'svh;')
      ].join('\n').replace(/^/gm,'  ')+'\n}'
    ]:[]),
    ...(tall?[
      '@media not all and '+portrait+' {\n  '+view('tall','wide')+' { display: none; }\n}',
      '@media '+portrait+' {\n  '+view('wide','tall')+' { display: none; }\n  '+
      view('tall','wide')+' { inline-size: 100%; block-size: min('+tall+'svh,155vw); max-block-size: none; object-fit: contain; }\n}',
      '@media (min-width: 761px) and '+portrait+' {\n  '+root+':has(> .work > svg[data-ts-tall]):has(> .work > svg[data-ts-wide]) { min-block-size: min(94svh,118vw); }\n}'
    ]:[]),
    ...(type?typeCSS(root,parts,type):[]),
    block(root+' [hidden]:not([hidden="until-found"])','display: none;'),''
  ].join('\n');
  return { css, fragment, cue };
}

export async function startFrames(picks, refine) {
  const files=picks.map(({id,position,type,palette})=>{
    const base=join('.taste-skill','start',id+(position?'-'+position:''));
    const start=frame(id,position,type);
    if(palette)start.css+=colorCSS(palette.colors,'.ts-'+id,index.get(id).shape==='cover');
    const assets=type?fontFiles(type):{};
    if(id==='ledger-room')assets['table.js']=tableFocus;
    const files=id==='foldout'?['paper.css','paper.js']:id==='sampler'?['fan.js']:[];
    for(const name of files){
      const path='../../assets/'+name.split('.')[0]+'/'+name;
      assets[name]=readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r\n/g,'\n');
    }
    return {base,...start,assets};
  });
  if(refine)await refine(picks,files);
  return files.map(({base,css,fragment,cue,assets})=>{
    const folder=reserve(base);
    writeNew(join(folder,'opening.css'),css);
    writeNew(join(folder,'opening.html'),fragment);
    for(const [name,value] of Object.entries(assets))writeNew(join(folder,name),value);
    return {folder:folder.replaceAll('\\','/'),cue};
  });
}
