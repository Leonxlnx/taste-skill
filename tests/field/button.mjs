// node tests/field/button.mjs
// Check the space a real label needs on both grids, including intermediate widths.
import assert from 'node:assert/strict';
import { pictureLab, printCount } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import {styles,canPlace,positions} from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import {frame} from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import {makeProof,widths} from '../../skills/taste-skill/scripts/lib/words-fit.mjs';
import {typeTrial} from '../../skills/taste-skill/scripts/lib/style-type.mjs';
import {fontFiles} from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import {buttonFit,buttonNames} from '../../skills/taste-skill/scripts/lib/button-fit.mjs';
const groups=styles.flatMap(r=>(canPlace(r)?Object.keys(positions):[undefined]).map(position=>({...r,position}))).filter(r=>frame(r.id,r.position).fragment.includes('class="action'));
const other=[331,350,380,415,512,717,767,891,916,1170,1350,1600];
const records=[];
const trials=[
 ['Bilder ansehen','Alle Bilder','Fotos und Preise ansehen','View the photographs'],
 ['Anhören','Play the recording','Folge anhören','Listen to a sample'],
 ['Karten kaufen','Karten reservieren','Tickets für Samstag kaufen','Book a ticket'],
 ['Add to bag','In den Warenkorb','In die Tasche','Add to cart'],
 ['Nachricht senden','Kontakt aufnehmen','E-Mail schreiben','Send a message'],
 ['Zimmer ansehen','Explore rooms','Zimmer und Preise','See available rooms'],
 ['Termin buchen','Verfügbarkeit prüfen','Book a call','Choose a date'],
 ['PDF herunterladen','Download a PDF','Download files','Fotos herunterladen'],
 ['Artikel lesen','Read an article','Interview lesen','Leseprobe'],
 ['Compare runs','Preise vergleichen','Compare rooms','Zimmer vergleichen'],
 ['Anreise planen','Get directions','Route planen','How to get here'],
 ['Mehr erfahren','See the work','Details ansehen','Read the story'],
 ['Buchen','Anreise planen','Zum nächsten Termin','View available rooms'],
 ['Jetzt beginnen','Zum Wochenprogramm','Zur Sammelanmeldung','Alle Öffnungszeiten ansehen']
];
const work=[
 ['Übernehmen','Alle Änderungen speichern','Anfrage zurückziehen','CSV exportieren'],
 ['Freigeben','Auswahl bestätigen','Nächste Woche','Bearbeitung beenden'],
 ['Neue Buchung','Update table','Daten herunterladen','Zum Wochenplan']
];
await pictureLab(async ({call:c,evaluate:ev})=>{
 await c('Runtime.evaluate',{expression:'globalThis.makeProof='+makeProof});
 for(const [j,row] of groups.entries()){
  const {id,kinds,position}=row;
  const kind=kinds[0],desk=kind==='dashboard';
  const pool=desk?work:trials;
  for(let i=0;i<pool.length;i++){
    const labels=pool[i];
    const type=typeTrial(kind,'','road',i+j,true);
    const choices=buttonFit(kind,'',labels[0])(row);
    const button=!desk&&i<11?choices.at(-1):choices[(j+i)%choices.length];
    const words={title:desk?'Wocheneinkauf':'Am Wochenende',context:desk?'12. April bis 18. April':'Die letzte Fähre legt um 18 Uhr ab.',lang:'de',menu:desk?['Suche','Filter']:['Über uns','Termine','Anreise'],action:labels[0]};
    const data={id,type,desk,words,prints:printCount(id),...frame(id,position,type,button),fontCSS:fontFiles(type)['font.css']};
    const results=await ev(async({data,labels,widths,other})=>{
      const proof=await globalThis.makeProof(data),rows=[];
      for(const action of labels){
        proof.supply({...data.words,action});
        const {after,patch}=proof.test(widths);
        const box=proof.root.querySelector('.ts-button');
        if(box.textContent!==action||box.getBoundingClientRect().height<43.9)throw Error('Control missing or too short.');
        const extra=other.map(w=>proof.review(w));
        const none=rows=>rows.filter(r=>r.broken||r.around.length).map(r=>[r.width,...r.around,...(r.broken?['title']:[])]);
        const faults=none(after),more=none(extra);
        rows.push({action,faults,more,fixed:Boolean(patch)});
      }
      proof.frame.remove();
      return rows
    },{data,labels,widths,other});
    records.push(...results.map(row=>({id,position,button,family:type.family,...row})))
  }
 }
});
const issues=records.filter(r=>r.faults.length||r.more.length);
assert.equal(groups.length,88);
assert.deepEqual(new Set(records.map(r=>r.button)),new Set(buttonNames));
if(issues.length)console.log(JSON.stringify(issues.slice(0,8)));
assert.equal(issues.length,0);
console.log('ok -',groups.length,'openings,',records.length,'action trials at',widths.length,'fitted widths and',other.length,'further widths');
