// Generate a reading face and, when chosen, one display face. Files are
// resolved from a closed list. Keep the actual data out of opening.css.
import './help.mjs';
import { readFileSync } from 'node:fs';
import { font } from './style-type.mjs';
import { displayFace } from './lettering.mjs';

const extra = {
  Anybody: ['poster/anybody','100 900','50% 150%'],
  'Bricolage Grotesque': ['lettering/bricolage-grotesque','200 800'],
  Anton: ['lettering/anton','400'],
  'Tenor Sans': ['lettering/tenor-sans','400'],
  Jost: ['lettering/jost','100 900'],
  Newsreader: ['lettering/newsreader','400']
};

function validate(type) {
  const {family,title,menu,tracking,folder,display} = type;
  const face=font(folder);
  if(!face || family!==face.family ||
    ![menu,title].every(n=>Number.isInteger(n)&&n>=face.min&&n<=face.max) ||
    !Number.isFinite(tracking) || tracking<-.04 || tracking>0)throw Error('Use a bundled type trial.');
  if (!display) return;
  const choice=displayFace(display.role,type);
  if(Object.keys(choice).some(k=>choice[k]!==display[k]))throw Error('Check the display font.');
  return choice;
}

function heading(type,gap,small=false) {
  const face=validate(type);
  const family=face?.family || type.family;
  const raw=face?.tracking ?? type.tracking;
  const tracking=small ? Math.max(-.01,raw) : raw;
  const fallback=face?.role==='serif'?'Georgia, serif':'system-ui, sans-serif';
  return [
    'font-family: "'+family+'", '+fallback+';',
    'font-weight: '+(face?.weight || type.title)+';',
    'letter-spacing: '+(gap?'var('+gap+')':tracking?tracking+'em':'normal')+';',
    ...(small?['line-height: 1.15;']:face?['line-height: '+face.leading+';']:[]),
    ...(face?.width?['font-stretch: '+(small?Math.min(110,Math.max(88,face.width)):face.width)+'%;']:[]),
    ...(face?.role==='condensed'?['word-spacing: .025em;']:[])
  ];
}

export function typeCSS(root,parts,type,block) {
  return [
    block(root,`font-family: "${type.family}", system-ui, sans-serif;`),
    block(root+' > .title',heading(type).join(' ')),
    block(root+' > .'+parts.N[0],`font-weight: ${type.menu}; letter-spacing: normal;`),
    ...(parts.N[0]==='menu'?[block(root+' > .menu > :is([rel~=home],[data-ts-home])',
      'font-size: clamp(1.375rem, 1rem + 1vw, 2.5rem); '+heading(type.display ? type : {...type,title:Math.max(type.title,680)},null,true).join(' '))]:[]),
    block(root+' :where(button, input, select, textarea)','font: inherit;')
  ];
}

export function fontFiles(type) {
  const display=validate(type);
  const { family,folder }=type;
  const {min,max}=font(folder);
  const gap='--taste-gap-'+(display?.family || family).toLowerCase().replace(/[^a-z]/g,'');
  const tracking=display?.tracking ?? type.tracking;
  const notices=[];
  function source(name,path,weight,width) {
    const read=file=>readFileSync(new URL('../../'+path+'/'+file,import.meta.url));
    notices.push(read('OFL.txt').toString('utf8'));
    return `@font-face {
  font-family: "${name}";
  font-weight: ${weight};
  font-style: normal;
  ${width?'font-stretch: '+width+';\n  ':''}font-display: swap;
  src: url("data:font/woff2;base64,${read('latin.woff2').toString('base64')}") format("woff2");
}
`;
  }
  let css=`/* Keep OFL.txt with this file. */
:root { ${gap}: ${tracking?tracking+'em':'normal'}; }
.ts-title {
  ${heading(type,gap).join('\n  ')}
}
.ts-subhead {
  ${heading(type,null,true).join('\n  ')}
  font-size: var(--ts-subhead-size, clamp(1.75rem, 1rem + 2.35vw, 4rem));
  text-wrap: balance;
}
.ts-reading {
  font-family: "${family}", system-ui, sans-serif;
  font-weight: 400;
  letter-spacing: normal;
  line-height: 1.5;
}
.ts-code {
  font-family: ui-monospace, Consolas, monospace;
  letter-spacing: normal;
  font-variant-ligatures: none;
}
`+source(family,folder,min+' '+max);
  if(display){
    const [path,weight,width]=extra[display.family];
    css+=source(display.family,'assets/'+path,weight,width);
  }
  return {'font.css':css,'OFL.txt':notices.join('\n\n')};
}
