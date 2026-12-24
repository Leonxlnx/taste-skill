// Compile a single direction to ordinary CSS and semantic slots. No page
// content, project scan, external assets or runtime dependency.
import './help.mjs';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { writeNew } from './files.mjs';
import { reserve } from './style-folders.mjs';
import { index, positions, canPlace, menus } from './style-catalogue.mjs';
import { typeCSS, fontFiles } from './lettering-files.mjs';
import { menuCSS, menuJS } from './navigation.mjs';
import { actionCSS } from './button-layout.mjs';
import { buttonCSS,needsSpan } from './button-shapes.mjs';
import { colorCSS } from './paint-css.mjs';
import { siteFrames, scene } from './frame-sites.mjs';
import { deskFrames, deskSpace, deskParts, deskBase, tableFocus } from './frame-desk.mjs';

const siteParts = {
  T:['title','h1','Name the offer'],
  C:['context','p','Only if needed. One fact the title and work leave out.'],
  W:['work','div','The actual subject or result'],
  S:['other','div','Related material'],
  N:['menu','nav','Links only. If moved above, remove this nav. Link menu.css and defer menu.js. Home first with rel=home. Wire data-ts-keep as the last link.'],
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
  N: 'display: flex; flex-wrap: wrap; align-items: center; gap: .55rem 1.35rem; font-size: clamp(1rem, .8rem + .36vw, 1.325rem); line-height: 1.25; overflow-wrap: anywhere;',
  A: 'justify-self: start; min-inline-size: min-content; overflow-wrap: break-word;'
};

export function frame(id, position, type, button, layout, size) {
  const direction=index.get(id);
  if (!direction || (position && (!canPlace(direction)||!Object.hasOwn(positions,position))))
    throw Error('Unknown opening or title position.');
  const desk = direction.kinds.includes('dashboard');
  const parts = desk ? deskParts : siteParts, base = desk ? deskBase : siteBase;
  if (canPlace(direction)) position ||= 'low-left';
  let design = desk ? deskFrames[id] : position ? scene(position,id) : siteFrames[id];
  if (!design) throw Error('This direction has no starter.');
  if (layout) design=layout(id,design);
  else if (size && design.fitImage) design={...design,...design.fitImage(...size)};
  const { wide, narrow, short, roles = {}, rules = {}, small = {}, level = [], order, cue } = design;
  const root = '.ts-'+id, used = new Set((wide[1]+narrow[1]).replaceAll('/','').replaceAll('.',''));
  const keys = [...(order || 'NTCWSA')].filter(k => used.has(k));
  const target = key => key==='page' ? root : root+' > .'+parts[key[0]][0]+key.slice(1);
  const inline = (k,r) => r[k] || '';
  // A wide plan may need a second projection on a tall screen. Keep
  // both drawings optional, with a single set of controls outside them.
  const tall=design.tall;
  const span = needsSpan(button);
  const hint = button && used.has('A') ? (desk?' Use .ts-button on the main link or button.':' Use .ts-button here or .ts-main-'+button+' elsewhere. Keep the shape and label alone.')+(span?' Wrap the label in one span.':'') : '';
  const content = (k) => {
    const [cls,slot,note]=parts[k];
    const tag=id==='sampler'&&k==='W'?'taste-fan':slot;
    const pair=tall&&k==='W'?' For two views, mark sibling SVGs data-ts-wide and data-ts-tall. Share state and controls. Use unique IDs.':'';
    return `  <${tag} class="${cls}"${!desk&&k==='N'?' data-ts-menu':''}><!-- ${roles[k] || note}${pair}${k==='A'?hint:''} --></${tag}>`;
  };
  const nav = position ? positions[position][1] : direction.nav;
  const fragment = [
    ...(type?['<!-- Link font.css, keep OFL.txt. Keep the .title rules here. Use .ts-title for the base font elsewhere. -->']:[]),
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
    block(root,[grid(narrow,parts),desk?'min-block-size: auto;':'',inline('page',small)].filter(Boolean).join('\n  ')),
    ...keys.map(k=>[k,[
      wide[1].includes(k)!==narrow[1].includes(k)?layer(k,narrow):'',
      k==='T'&&!desk?head(level[1],true):k==='A'&&!desk?'box-sizing: border-box; min-inline-size: auto; max-inline-size: 100%;'+(small.A?.includes('justify-self: start')?' text-align: start;':''):'',inline(k,small)
    ].filter(Boolean).join(' ')]).filter(([,v])=>v).map(([k,v])=>block(target(k),v)),
    ...extra(small)
  ];
  const portrait='(max-width: 1024px) and (max-aspect-ratio: 4/5)';
  const narrowWidth='(max-width: '+(design.breakpoint || 760)+'px)';
  // Some grids distribute their spare height around several small items.
  // On a tall tablet give the lead the same priority it has on a phone.
  const phoneWidth=design.portrait?'('+narrowWidth+' or ('+portrait+'))':narrowWidth;
  const view=(hide,show)=>target('W')+':has(> svg[data-ts-'+show+']) > svg[data-ts-'+hide+']';
  // When the real navigation has moved to the header, give its slot to
  // the existing subject or title. Keep the original reading order,
  // phone rules, responsive rows and independent screenshot plans.
  const room=!desk&&!layout&&!position&&({
    instrument:'TTC/TTC/TTA/WWW',afterimage:'WTT/WCA/WSS',field:'TWW/TWW/SWW',
    library:'TW/TW/CW/AW',section:'WWW/TTT/CCA',pairing:'TT/CS/WS/.A',
    track:'TTC/TT./WWA/SSS',terrain:'TTT/CCA/WWW',mosaic:'WWW/TTT/CSS',
    panorama:'TTT/CCC/WWW/..A',register:'TTT/.CC/WWW/..A',broadside:'TT/CA/WW',
    measure:'TTTT/WWWW/.CA./....',light:'WWT/WWC/WWA',foldout:'TTT/CCC/AAA/WWW',
    'shelf-life':'TTT/CCC/WWW/..A'
  })[id];
  const css = [
    '/* '+cue+' */',
    // An external header can wrap to any height. Share the opening with
    // it in normal flow instead of guessing its height or clipping the lead.
    ...(desk?[]:[
      '/* Separate header? Wrap it and this section in one div with data-ts-start. */',
      block('[data-ts-start]','display: grid; grid-template-rows: auto 1fr; min-block-size: 100svh; --ts-opening: auto;')
    ]),
    block(root,['box-sizing: border-box; display: grid; isolation: isolate;',
      ...(desk ? deskSpace : ['--space: clamp(min(1.25rem, 6vw), 3.8vw, 6rem);',
      'min-block-size: var(--ts-opening, 100svh); padding: var(--space); gap: clamp(.85rem, 1.65vw, 2rem); align-items: center;']),
      grid(wide,parts),inline('page',rules)].filter(Boolean).join('\n  ')),
    block(root+' > *','margin: 0; min-inline-size: 0;'),
    ...(desk?[block(root+' :where(label, button, input, select, textarea)','min-inline-size: 0; max-inline-size: 100%; box-sizing: border-box;')]:[]),
    // A height attribute reserves space before load. Release it when the
    // column narrows, but let a photo-specific crop take precedence.
    block(':where('+root+' :is(img, video, svg, canvas))','display: block; max-inline-size: 100%; block-size: auto; object-fit: contain;'),
    ...main, ...extra(rules),
    ...(desk?[]:['@media not all and '+phoneWidth+' {\n  '+root+' > :is(.menu,.context) { min-inline-size: auto; overflow-wrap: break-word; }\n'+
      (room?block('[data-ts-start] > '+root+':not(:has(> .menu:not([hidden])))',grid([wide[0],room,wide[2]],parts))+'\n':'')+
      (design.fit?'  '+root+' > .title { min-inline-size: auto; max-inline-size: min('+design.fit+'em,68vw); overflow-wrap: break-word; }\n':'')+'}']),
    '@media '+phoneWidth+' {\n'+phone.join('\n').replace(/^/gm,'  ')+'\n}',
    ...(short?[
      '@media (min-width: 480px) and '+phoneWidth+' and (min-aspect-ratio: 3/2) {\n'+
      [block(root,grid(short,parts)+'\n  --space: .85rem; gap: .625rem;'),
        block('section'+target('T'),'font-size: clamp(1.25rem,3.8vw,2rem); min-inline-size: auto; overflow-wrap: break-word;'),
        block(target('C'),'font-size: 1rem;'),
        block(target('W :is(img,svg,video)'),'max-block-size: '+(design.shortArt||46)+'svh;')
      ].join('\n').replace(/^/gm,'  ')+'\n}'
    ]:[]),
    ...(tall?[
      '@media not all and '+portrait+' {\n  '+view('tall','wide')+' { display: none; }\n}',
      '@media '+portrait+' {\n  '+view('wide','tall')+' { display: none; }\n  '+
      view('tall','wide')+' { inline-size: 100%; block-size: auto; max-block-size: min('+tall+'svh,155vw); object-fit: contain; }\n}'
    ]:[]),
    ...(type?typeCSS(root,parts,type,block):[]),
    block(root+' [hidden]:not([hidden="until-found"])','display: none;'),''
  ].join('\n');
  if(hint) {
    const control=buttonCSS(button,{root:target('A')+' > .ts-button',dense:desk});
    return {css:css+control+(desk?'':actionCSS(target('A'),button,type?.family)), fragment, cue:cue+hint, ...(span?{span}:{})};
  }
  return { css, fragment, cue };
}

export async function startFrames(picks, refine, layout, images) {
  const files=picks.map(({id,position,type,palette,button,detail},i)=>{
    const base=join('.taste-skill','start',id+(position?'-'+position:''));
    const start=frame(id,position,type,button,layout,images?.[i]?.size);
    if(detail?.art)start.fragment='<!-- '+detail.art+' -->\n'+start.fragment;
    if(palette)start.css+=colorCSS(palette.colors,'.ts-'+id,index.get(id).shape==='cover');
    else if(detail?.color)start.css+=colorCSS(detail.color,'.ts-tone');
    const assets=type?fontFiles(type):{};
    if(start.fragment.includes(' data-ts-menu>'))Object.assign(assets,{'menu.css':menuCSS,'menu.js':menuJS});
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
