// Alternate entrances to the same body of evidence. Only move units
// whose meaning survives the move. Keep the final commitment at the end.
import './help.mjs';
import { arrange } from './journey.mjs';
import { route } from './story-routes.mjs';

// Positions count from the first body step. The second field names
// consecutive views that can share a camera. Controls stay independent.
const entrances={
  Object:[['123456','312546','512346'],'12',
    'See it work, then find the part that makes it possible.'],
  Edition:[['123456','312456','451236'],'45',
    'Judge the work in its final format.'],
  Range:[['123456','241356','412356'],'23 24',
    'Choose by a visible difference.'],
  Practice:[['123456','512346','231456'],'12 23',
    'Trace a decision across two projects. Credit the team.'],
  Selection:[['1234567','3124567','5123467'],'23 34',
    'Find one work, go in close and return to the set.'],
  Work:[['123456','312456','512346'],'45 56',
    'Replay a moment. Take it into the enquiry.'],
  Exhibition:[['1234567','5123467','3412567'],'12 34',
    'Follow a detail across works. Keep a way back.'],
  Stay:[['123456','412356','541236'],'45',
    'Go out and find the way back to the room.'],
  Place:[['123456','312456','512346'],'12',
    'Join a reason to visit to the right time and place.'],
  Offer:[['123456','451236','512346'],'12 23',
    'Trace a specific result to the work and terms it requires.'],
  Outcome:[['123456','612345','512346'],'12',
    'Work through one real exercise. Change one condition and try again.'],
  Making:[['123456','231456','612345'],'12 23',
    'Follow a material from the workshop into a finished piece and back.'],
  // A dash leaves the picture choice open. Never assume a drawing
  // is available for a subject we do not recognize.
  Purpose:[['123456','312456','451236'],'-',
    'Test one change. Keep the example in view.'],
  Subject:[['123456','231456','623145'],'23',
    'Inspect evidence at its true scale. Show gaps.'],
  Result:[['123456','612345','213456'],'56',
    'Connect an edit to the finished output. Keep just one working editor.'],
  Decision:[['123456','312456','612345'],'45 56',
    'Carry one change through to a decision. Check it against the original.'],
  Handoff:[['123456','213456','312456'],'45 56',
    'Keep one value in sight as it crosses into the next tool.']
};

// What changes when the reader enters through a different part of a story.
const leads={
  Assignment:'Start with the constraint. Reveal the solution.',
  Range:'Pick by sight. Keep a way back to the set.',
  Index:'Find a title or maker. Return to the same entry.',
  Crop:'Start inside the work. Locate the crop in the whole.',
  'Second work':'Contrast two works. Choose which to replay.',
  Structure:'Choose a moment. Play on request.',
  Collection:'Choose a work. Return to its place.',
  Counterpoint:'Open on a difference between two works. Look closer.',
  Construction:'Start with the detail that changes how the object works.',
  Material:'Begin at true scale. Let one finish lead to a complete item.',
  Setting:'Start in use. Show which difference between options matters here.',
  Context:'Show the object in a familiar setting before following the action.',
  Surroundings:'Come in from outside. Find the view from the room.',
  Arrival:'Follow a guest from the door to the view.',
  Timing:'Start with the day. Follow it through the visit.',
  Choice:'Choose an activity. Plan a visit around it.',
  Scope:'Start with what the client brings. Follow it through to delivery.',
  Method:'Show a decision at work. Trace it forward to the result.',
  Path:'Help people locate a starting point, then try it.',
  Variation:'Let an exercise explain two different results.',
  Evidence:'Start with one record. Trace it back to the claim.',
  Implication:'Start with the impact. Check the evidence.',
  'Real input':'Start in a complete example. Zoom in on the one change to make.',
  'First edit':'Start with a change anyone can try. Show the difference in place.',
  Consequence:'Begin with the decision. Trace it back to one input and test another.',
  Requirements:'Start with the available input. Check what will survive the move.',
  Trial:'Open an editable example. Follow the same value to its destination.'
};

export function approach(kind,s,seed,drawn,initial){
  if(!s.trim())return;
  const has=re=>re.test(s);
  let rows=initial;
  if(kind==='site'){
    if(has(/ (?:software|platform|listings|directory|franchise|reviews?|vermietung|verzeichnis) /))return;
    if(has(/ (?:exhibitions?|gallery of|virtual museum|ausstellung\w*|sammlung\w*) /)&&
      !has(/ (?:tickets?|design services?|commissions?|equipment|merchandise|consulting|messebau|beratung|shop) /))
      rows=route('site','scale');
    if(has(/ (?:delivery areas?|couriers?|pickup|collection service|repair\w*|reparatur\w*|kurier\w*|liefergebiet\w*) /)&&
      has(/ (?:services?|quote|cost\w*|book\w*|arrange|estimate|repair\w*|buch\w*|service|schätz\w*|kosten) /))
      rows=route('site','service');
    if(has(/ (?:letterpress|bookbind\w*|printing press|potters?|craft workshop|woodwork\w*|schriftsetzer\w*|buchdruck|buchbind\w*) /)&&
      !has(/ (?:learn\w*|lessons?|teach\w*|classes|courses?|school|practice|unterricht|schule|lernen|kurse?) /))
      rows=route('site','process-led');
  }
  const type=['product','portfolio'].includes(kind)&&has(/ (?:typefaces?|type (?:designers?|foundry|specimen)|font (?:family|licen\w*)|schrift(?:arten|familien?|gestaltung)) /);
  if(type)rows=kind==='product'?route(kind,'publication'):route(kind,'specimen');
  if(type&&kind==='product'){
    rows[1]={part:'work',label:'Specimen',proof:'Try a real line in each face. Keep the text when changing size or language.'};
    rows[4].proof='Show the same setting in context. Label demonstrations.';
    rows[6].proof='Compare supported formats and uses.';
  }
  if(kind==='software'){
    if(has(/ (?:migrat\w*|conversion|convert\w*|handoff|synchroni[zs]\w*|data transfer|transfer between|übertrag\w*|konvertier\w*|umwand\w*) /)&&
      has(/ (?:reports?|files?|documents?|formats?|systems?|import\w*|export\w*|changes?|labels?|preview|daten\w*|datei\w*|formate?) /))
      rows=route(kind,'handoff');
    else if(has(/ (?:tariffs?|trends?|forecasts?|changes over time|analytics|budget\w*|temperatures?|spending|revenues?|forecasting|cost planning|statistics|monats\w*|statistik\w*|kosten\w*|ausgaben) /)&&
      has(/ (?:by date|annual|monthly|year\w*|daily|compare|visuali[sz]\w*|trends?|across|jahre?\w*|vergleich\w*|monatlich\w*) /))
      rows=route(kind,'decision');
  }
  // A bare noun or style label should keep the selected direction.
  if(rows===initial&&s.trim().split(/\s+/).length<3)return;

  let entry=rows[0].label;
  if(entry==='Selection'&&kind==='site')entry='Exhibition';
  if(entry==='Result'&&kind==='site')entry='Making';
  const recipe=entrances[entry];
  if(!recipe)return;
  const [orders,pairs,turn]=recipe;
  const steps=rows.map(({part,label,proof})=>[part,label,proof].join('|'));
  const book=arrange(kind+'-'+entry,[turn,orders,pairs,...steps],seed,drawn);
  const first=book.steps[1];
  if(entry!=='Making'&&first.label!==rows[1].label&&leads[first.label])book.turn=leads[first.label];
  if(first.label==='Second work')first.proof='Contrast the opening piece with a different pace. Keep both titles.';
  if(first.label==='Variation')first.proof='Compare two uses. Try one next.';
  if(first.label==='Implication'||first.label==='Consequence')first.proof='Show what the result changes in practice. Link back to its evidence.';
  if(first.label==='First edit')first.proof='Try a reversible change. Keep the original value.';
  return book;
}
