// Optional browser study. Offline Chrome or Edge, one tab. Allow a few minutes.
// node tests/field/words.mjs [--check]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pictureLab, printCount } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { positions, canPlace, styles } from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { makeProof, widths } from '../../skills/taste-skill/scripts/lib/words-fit.mjs';

const openings=styles.flatMap(row=>(canPlace(row)?Object.keys(positions):[undefined])
  .map(position=>({id:row.id,position,desk:row.kinds.includes('dashboard')})));
const families=[
  ['Familjen Grotesk','familjen-grotesk',500,460,-.02],
  ['Figtree','figtree',815,480,-.01],
  ['Instrument Sans','instrument-sans',400,470,-.025],
  ['Public Sans','public-sans',630,500,-.025]
];
const cases=[
  ['Ausstellungseröffnung am Freitag','Bildredakteurin in Innsbruck','Arbeiten|Über mich|Kontakt','Probe anhören'],
  ['Nachbarschaftswerkstatt','Drei freie Fotostrecken aus der Umgebung von Innsbruck.','Projekte|Über Leni|Bildauswahl','Bild herunterladen'],
  ['An independent cinematographer','Eight views by Utagawa Hiroshige','All work|Compare|Visit','Play example','en'],
  ['Leni Auer','Fotografin in Innsbruck','Arbeiten|Über mich|Kontakt','Bilder aussuchen'],
  ['Hinter dem Hotel','Fotografien aus Innsbruck','Arbeiten|Über mich|Kontakt','Bilder aussuchen'],
  ['Sing your own postcard','Put a tune on a card for a friend.','Cards|Songs|Questions','Choose a picture','en'],
  ['Alma Auer','Bildredaktion für Landschaftsfotografie','Zur Serie|Bildnachweise','Sechs Fotos ansehen'],
  ['Klein und groß','Workshops für Nachbarschaftsprojekte','Kurse|Termine|Veranstaltungsort','Alle Kurse'],
  ['Sommerkonzerte','Im Hof der alten Baumwollspinnerei.','Programm|Haus|Besuchszeiten','Karten reservieren'],
  ['Rückenwind','In der Jugendherberge am Hafen.','Wassersport|Über uns|Anfahrt','Zur Sammelanmeldung']
].map(([title,context,labels,action,lang='de'])=>({title,context,menu:labels.split('|'),action,lang}));
const other=[331,341,350,367,410,470,512,570,688,732,767,782,862,915,960,1108,1377,1600];
assert.ok(!other.some(w=>widths.includes(w)));

async function compare({items,fontCSS,cases,widths,other}) {
  const results=[];
  for(const item of items) {
    const proof=await globalThis.makeProof({...item,words:cases[0],fontCSS});
    for(const words of cases) {
      proof.supply(words);
      const {before,after,patch}=proof.test(widths);
      const extra=other.map(w=>proof.review(w));
      const failures=rows=>rows.filter(r=>r.broken).map(r=>r.width);
      results.push({name:[item.id,item.position].filter(Boolean).join('/'),title:words.title,
        labels:before.filter(r=>r.around.length).length,before:failures(before).length,fit:failures(after),extra:failures(extra),changed:!!patch,
        around:after.concat(extra).filter(r=>r.around.length).map(r=>[r.width,r.around])});
    }
    proof.frame.remove();
  }
  return results;
}

const rows=[];
await pictureLab(async tab=>{
  const {frameTree}=await tab.call('Page.getFrameTree');
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><meta charset="utf-8"><body></body>'});
  await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof.toString()});
  for(const [family,slug,title,menu,tracking] of families) {
    const type={family,title,menu,tracking,folder:'assets/fonts/'+slug};
    const base=new URL('../../skills/taste-skill/'+type.folder+'/',import.meta.url);
    const fontCSS=readFileSync(new URL('font.css',base),'utf8').replace('./latin.woff2',
      'data:font/woff2;base64,'+readFileSync(new URL('latin.woff2',base)).toString('base64'));
    for(let i=0;i<openings.length;i+=4) {
      const items=openings.slice(i,i+4).map(r=>({...r,type,prints:printCount(r.id),...frame(r.id,r.position,type)}));
      const result=await tab.evaluate(compare,{items,fontCSS,cases,widths,other});
      rows.push(...result.map(row=>({family,...row})));
    }
    console.log(family,title);
  }
});
const sum=(list,fn)=>list.reduce((n,x)=>n+fn(x),0);
for(const {title} of cases) {
  const set=rows.filter(r=>r.title===title);
  assert.equal(set.length,openings.length*families.length);
  console.log(title,{
    starts:set.length,changed:sum(set,r=>Number(r.changed)),
    views:set.length*widths.length,before:sum(set,r=>r.before),after:sum(set,r=>r.fit.length),
    heldOut:set.length*other.length,other:sum(set,r=>r.extra.length),beforeLabels:sum(set,r=>r.labels),labels:sum(set,r=>r.around.length)
  });
}
const misses=rows.filter(r=>r.fit.length||r.extra.length||r.around.length);
if(misses.length)console.log(misses.slice(0,20));
if(process.argv.includes('--check'))assert.equal(misses.length,0);
