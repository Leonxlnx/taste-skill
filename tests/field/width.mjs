// node tests/field/width.mjs
// Scope includes deliberately mismatched headings to exercise the reading
// floor and the width axis. The other widths do not inform the fitted CSS.
import assert from 'node:assert/strict';
import { style } from '../../skills/taste-skill/scripts/style.mjs';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { fontFiles } from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { makeProof, widths } from '../../skills/taste-skill/scripts/lib/words-fit.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

const titles=['Fotografie','Wochenende','Ankommen','Wave travel','Regency','STEREO','Feldgarten',
  'Treibholz','Besucher','Zimmer','Kleinmachnow','Mediathek','Österreich','Nachbarschaftswerkstatt'];
const other=[331,341,350,367,410,470,512,570,688,732,767,782,862,915,960,1108,1377,1600];
assert(!widths.some(w=>other.includes(w)));
const rows=[];
await pictureLab(async tab=>{
  await tab.call('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof});
  for(const display of ['wide','condensed']){
    for(const from of ['broadside','portrait','feature','sentence','horizon']){
      const media=['portrait','horizon'].includes(from)?'photo':undefined;
      for(const seed of [7,420,710]){
        const {id,type,position}=style('site','Photography at the festival',{from,type:true,display,seed,media}).picks[0];
        const data={id,type,...frame(id,position,type),fontCSS:fontFiles(type)['font.css'],words:{title:titles[0]}};
        const results=await tab.evaluate(async ({data,titles,widths,other})=>{
          const p=await globalThis.makeProof(data);
          const results=[];
          for(const title of titles){
            p.supply({title});
            const {before,after,patch}=p.test(widths);
            const observed=after.concat(other.map(w=>p.review(w)));
            const errors=observed.filter(r=>r.broken||r.around.length||r.size<19.99);
            results.push({title,errors,started:before.some(r=>r.broken),adjusted:patch.includes('font-stretch')});
          }
          p.frame.remove();
          return results;
        },{data,titles,widths,other});
        rows.push(...results.map(row=>({id,display,seed,...row})));
      }
    }
  }
});
const adjusted=rows.filter(r=>r.adjusted);
assert(adjusted.length>20);
assert(adjusted.every(r=>r.started));
assert.deepEqual(rows.filter(r=>r.errors.length),[]);
console.log('ok -',rows.length,'heading trials,',adjusted.length,'width adjustments,',
  widths.length*rows.length,'fitted views and',other.length*rows.length,'held out views');
