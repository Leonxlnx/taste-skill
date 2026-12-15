// Compile a single direction to ordinary CSS and semantic slots. No page
// content, project scan, external assets or runtime dependency.
import './help.mjs';
import { join } from 'node:path';
import { ensureDir, lockDir, writeNew } from './files.mjs';
import { index, positions, canPlace, menus } from './style-catalogue.mjs';
import { siteFrames, scene } from './frame-sites.mjs';
import { deskFrames, deskSpace, deskParts, deskBase } from './frame-desk.mjs';

const siteParts = {
  T:['title','h1','Name the offer'],
  C:['context','p','One necessary fact, condition or credit'],
  W:['work','div','The actual subject or result'],
  S:['other','div','Related material'],
  N:['menu','nav','Only the useful destinations'],
  A:['action','div','The next link or control']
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
  C: 'max-inline-size: 41ch; line-height: 1.4; overflow-wrap: anywhere;',
  W: '', S:'',
  N: 'display: flex; flex-wrap: wrap; align-items: center; gap: .55rem 1.3rem; line-height: 1.25; overflow-wrap: anywhere;',
  A: 'justify-self: start; overflow-wrap: anywhere;'
};

export function frame(id, position) {
  const direction=index.get(id);
  if (!direction || (position && (!canPlace(direction)||!Object.hasOwn(positions,position))))
    throw Error('Unknown opening or title position.');
  const desk = direction.kinds.includes('dashboard');
  const parts = desk ? deskParts : siteParts, base = desk ? deskBase : siteBase;
  if (canPlace(direction)) position ||= 'low-left';
  const design = desk ? deskFrames[id] : position ? scene(position,id) : siteFrames[id];
  if (!design) throw Error('This direction has no starter.');
  const { wide, narrow, roles = {}, rules = {}, small = {}, level = [], order, cue } = design;
  const root = '.ts-'+id, used = new Set((wide[1]+narrow[1]).replaceAll('/','').replaceAll('.',''));
  const keys = [...(order || 'NTCWSA')].filter(k => used.has(k));
  const target = key => key==='page' ? root : root+' > .'+parts[key[0]][0]+key.slice(1);
  const inline = (k,r) => r[k] || '';
  const content = (k) => {
    const [cls,tag,note]=parts[k];
    return `  <${tag} class="${cls}"><!-- ${roles[k] || note} --></${tag}>`;
  };
  const nav = position ? positions[position][1] : direction.nav;
  const fragment = [
    '<!-- '+cue+' -->',
    '<!-- '+menus[nav]+' -->',
    '<section class="'+root.slice(1)+'">',
    ...keys.map(content),'</section>',''
  ].join('\n');

  const layer = (k,g) => g[1].includes(k) ? 'grid-area: '+parts[k][0]+';' : 'grid-area: 1 / 1 / -1 / -1;';
  const head = (size,narrow) => desk ? 'font-size: clamp(1.25rem, 1rem + .65vw, 1.8rem);' : `font-size: clamp(${narrow?'1.65':'1.9'}rem, ${size}vw, ${Math.max(3,Math.round(size*1.35))}rem);`;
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
  const css = [
    '/* '+cue+' */',
    block(root,['box-sizing: border-box; display: grid; isolation: isolate;',
      ...(desk ? deskSpace : ['--space: clamp(1.25rem, 3.8vw, 6rem);',
      'min-block-size: min(96svh, 78vw); padding: var(--space); gap: clamp(.85rem, 1.65vw, 2rem); align-items: center;']),
      grid(wide,parts),inline('page',rules)].filter(Boolean).join('\n  ')),
    block(root+' > *','margin: 0; min-inline-size: 0;'),
    block(root+' :where(img, video, svg, canvas)','display: block; max-inline-size: 100%;'),
    ...main, ...extra(rules),
    '@media (max-width: '+(design.breakpoint || 760)+'px) {\n'+phone.join('\n').replace(/^/gm,'  ')+'\n}',
    block(root+' [hidden]:not([hidden="until-found"])','display: none;'),''
  ].join('\n');
  return { css, fragment, cue };
}

// Reserve the whole folder before either write. Repeating a draw never
// replaces a user's changes to a previous starting point.
function reserve(base) {
  for (let n=1;n<=1000;n++) {
    const folder=n===1 ? base : base+'-'+n;
    try {
      lockDir(folder);
      return folder;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      ensureDir(folder);
    }
  }
  throw Error('Too many previous starts for this direction.');
}

export function startFrames(picks) {
  const files=picks.map(({id,position})=>{
    const base=join('.taste-skill','start',id+(position?'-'+position:''));
    return {base,...frame(id,position)};
  });
  return files.map(({base,css,fragment,cue})=>{
    const folder=reserve(base);
    writeNew(join(folder,'opening.css'),css);
    writeNew(join(folder,'opening.html'),fragment);
    return {folder:folder.replaceAll('\\','/'),cue};
  });
}
