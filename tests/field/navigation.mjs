// Four real navigation labels at seven narrow widths. Compare the same
// links, font and grid before and after the optional disclosure is loaded.
// Expand to one through six destinations in three languages at two sizes.
// node tests/field/navigation.mjs
import assert from 'node:assert/strict';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { styles, canPlace, positions } from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { typeTrial } from '../../skills/taste-skill/scripts/lib/style-type.mjs';
import { fontFiles } from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { menuCSS, routes } from '../../skills/taste-skill/scripts/lib/navigation.mjs';

const pages=[
  ...styles.filter(s=>!s.kinds.includes('dashboard')&&!canPlace(s)).map(s=>[s.id]),
  ...Object.keys(positions).map(p=>['horizon',p])
];
const groups=[
  ['en','Visit'],['en','Work','Studio'],['de','Zimmer','Anreise','Kontakt'],
  ['de','Zimmer','Im Haus','Anreise','Preis & Anfrage'],
  ['fr','Le studio','Nos réalisations','Journal','À propos','Nous écrire'],
  ['en','Our work','Where to stay','What to expect','Getting here','Who we are','Contact'],
  ['de','Wochenprogramm','Veranstaltungsort']
];
const fonts=[0,1,2,3].map(i=>typeTrial('place','photo','Stay',i));
const views=pages.map(([id,pos],i)=>{
  const {css,fragment}=frame(id,pos,fonts[i%fonts.length]);
  return {css:css.replaceAll('.ts-'+id,'.t'+i),html:fragment.replace('class="ts-'+id+'"','class="t'+i+'"')};
});
const css=fonts.map(t=>fontFiles(t)['font.css']).join('\n')+menuCSS+views.map(v=>v.css).join('\n');

function measure({groups}) {
  const menus=[...document.querySelectorAll('nav')];
  const rect=e=>e.getBoundingClientRect();
  const results=[];
  function read(menu) {
    const visible=[...menu.querySelectorAll('button,.ts-routes > span,nav > span')].filter(e=>e.offsetWidth);
    const boxes=visible.map(rect);
    const box=rect(menu);
    return {
      rows:new Set(boxes.map(r=>Math.round(r.top-box.top))).size,
      height:Math.round(Math.max(...boxes.map(r=>r.bottom))-Math.min(...boxes.map(r=>r.top))),
      direct:visible.every(e=>e.tagName==='SPAN'),
      outside:boxes.some(r=>r.left<-.5||r.right>innerWidth+.5)
    };
  }
  for(const size of [16,32]){
    document.documentElement.style.fontSize=size+'px';
    for(const [j,[lang,...labels]] of groups.entries()){
      for(const menu of menus) {
        menu.lang=lang;
        menu.replaceChildren(...labels.map(t=>Object.assign(document.createElement('span'),{textContent:t})));
      }
      const before=menus.map(read);
      const fit=menus.map(menu=>window.attach(menu,true));
      for(const fn of fit)fn?.();
      menus.forEach((m,i)=>results.push({i,j,size,before:before[i],after:read(m)}));
    }
  }
  return results;
}

await pictureLab(async({call,evaluate})=>{
  const {frameTree}=await call('Page.getFrameTree');
  const track=process.argv.includes('--scrollbar')?'':'html{scrollbar-width:none}';
  const html='<!doctype html><style>'+track+'body{margin:0;font:1rem/1.35 system-ui}'+css+'</style><body>'+
    views.map(v=>v.html).join('')+'<script>window.attach='+routes+'</script></body>';
  await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  await evaluate(async families=>{
    for(const [key,text] of [['.title','Haus August'],['.context','Drei Gästezimmer in Bad Aussee'],['.action','Zimmer ansehen']])
      for(const node of document.querySelectorAll(key))node.textContent=text;
    for(const a of document.querySelectorAll('.work,.other'))a.append(new Image(1180,760));
    await Promise.all(families.map(f=>document.fonts.load('500 16px "'+f+'"')));
  },fonts.map(t=>t.family));
  const rows=[];
  for(const width of [320,360,390,430,540,650,760]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height:790,mobile:false,deviceScaleFactor:1});
    const result=await evaluate(measure,{groups});
    for(const r of result)rows.push({...r,width});
  }
  const guest=rows.filter(r=>r.width===390&&r.j===3&&r.size===16);
  const count=(set,field,test)=>set.filter(r=>test(r[field])).length;
  const lines=b=>b.rows>1, tall=b=>b.height>90;
  console.table(['before','after'].map(key=>({
    key,views:guest.length,wrapped:count(guest,key,lines),tall:count(guest,key,tall),
    total:rows.length,outside:count(rows,key,b=>b.outside),direct:count(rows,key,b=>b.direct)
  })));
  assert.equal(guest.length,pages.length);
  assert(count(guest,'before',lines)>0);
  assert.equal(count(guest,'after',lines),0);
  for(const r of rows){
    const who=[pages[r.i],groups[r.j],r.width,r.size].join(' ');
    assert(!r.after.outside,who);
    assert(r.after.rows>0,who);
    if(groups[r.j].length>=4)assert.equal(r.after.rows,1,who);
    if(r.before.rows===1&&r.before.height<=1.5*r.size&&!r.before.outside)assert(r.after.direct,who);
  }
  console.log('ok - compact several destinations when they need extra rows, preserve the short ones');
});
