// node tests/field/lettering.mjs
// Test the headline settings users get. Includes upper and mixed case,
// German compounds, initials, accents, numbers and a few French phrases.
import assert from 'node:assert/strict';
import { measure } from './measure-type.mjs';
import { typeTrial } from '../../skills/taste-skill/scripts/lib/style-type.mjs';
import { displays, withDisplay } from '../../skills/taste-skill/scripts/lib/lettering.mjs';
import { fontFiles } from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';

const corpus=`Make a plan. Visit the edit room at noon. Photography, Designers, Designers at Work
from the studio with hand-painted plates. Motion and story in context. More available.
Choose your seats Sign up Welcome back A house in the sun at high tide. Back to work.
Summer in the courtyard. Request an appointment. Bring a friend.
Express shipping Calculate fare Book a room Ride together Read the sample. Open for commissions.
Drei Tage am See. Gästehaus Zimmer wählen. Über unser Haus. Das Werk von Maël.
Wien in Bewegung. Auf dem Wasser. Das Geschenk für Leser. Zurück zu den Arbeiten.
Buchen und bezahlen. Schön, dass du da bist. Zwei Häuser in Grün. Das Theater für Kinder und Eltern.
Süße Brötchen. Für die Hälfte des Preises. Ein Platz für mich. Bücher. Karten kaufen.
Öffnungszeiten, ein freier Platz. Weißes Licht am Ende des Tunnels. Maß, Wurzel, Nähe.
Forme en mouvement. Écrivez-nous. Café, hôtel, épicerie. Déjeuner à la maison. Fêtons.
Made this way. Signs of motion. Independent music and culture. The one you keep.
A great day for walking. Fly high. Sound and rhythm. First Press at Night. My Favorite Things.
Friday Evening. A film by Jan Heyden. The Loop. Alphabet. October. Morning. Saturday. Light.
Baumwolle. Verlag. Zeit für einen Tapetenwechsel. Mobile Karten. Fahren. Übung macht den Meister.
27. März 2027. 1234567890 112 2026 240 90000 €70 €82 125,00 39.95 01+02 160–170.
Woodland. A circular object sits at the center. Your next holiday. Explore your neighborhood.
Book the next flight. Shop in person. Textures in print. Live readings. Wool, sand and silk.
Nachbarschaftswerkstatt. Autovermietung. Premiere im Theater. Programm. Höhepunkt. Wörterbuch.
Adventures in London. View all events. Take a group tour. April to December. The guest house.
Fast pages, fast payments and a clear receipt. A walk through the city. Work together in real time.`;
const sample=corpus+' '+corpus.toUpperCase();
const groups=new Map();
for (const role of displays) {
  const variants=new Map();
  for(let i=0;i<12;i++){
    const type=withDisplay(typeTrial('site',undefined,'edition',i,true),role);
    const {family,weight,width,tracking}=type.display;
    const { 'font.css': css }=fontFiles(type);
    const file=css.matchAll(/base64,([^"]+)"/g);
    const [,base64]=Array.from(file).at(-1);
    variants.set(weight,{family,base64,size:[weight,tracking,width||100]});
  }
  assert.equal(variants.size,['serif','poster','contrast'].includes(role)?1:3);
  const {family,base64}=variants.values().next().value;
  groups.set(role,[family,base64,Array.from(variants.values(),v=>v.size),sample]);
}

const results=[];
await pictureLab(async tab=>{
  await tab.call('Runtime.evaluate',{expression:'globalThis.measure='+measure});
  for(const em of [62,112,184,224]){
    for(const [role,config] of groups){
      const rows=await tab.evaluate(data=>globalThis.measure(...data),[...config,em]);
      for(const row of rows)results.push({role,em,...row});
    }
  }
});
for(const role of groups.keys()) {
  const trials=results.filter(row=>row.role===role);
  console.log(role, trials.length, 'tests, minimum', Math.min(...trials.map(r=>r.pairs)), 'pair samples, maximum',
    Math.max(...trials.map(r=>r.proposed-r.native)), 'extra estimated contacts');
}
for (const row of results) {
  assert(row.pairs>600 && row.proposed<=row.native+2 && row.proposed<=row.tight,
    'Inspect the actual contours at this size. '+JSON.stringify(row));
}
console.log('ok -',results.length,'offline trials of display type');
