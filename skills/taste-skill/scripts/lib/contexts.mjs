// An opening can fit the style but suggest the wrong kind of visit.
// Prefer a recognisable medium or task over that guess.
import './help.mjs';
import { route } from './story-routes.mjs';
import { arrange } from './journey.mjs';

export function membership(s,seed,drawn){
  if(/ (?:membership|annual pass|season ticket|mitgliedschaft|jahreskarte|dauerkarte) /.test(s)&&
    / (?:entry|visit\w*|admission|screenings?|museums?|shows?|exhibitions?|eintritt|besuch\w*|kino|theater|ausstellung\w*) /.test(s)&&
    !/ (?:streaming|online only|virtu\w*|fan club) /.test(s))
    return arrange('member',[
      'Try one visit.',
      ['1234567','4512367','3124567'],'12 45',
      'open|Pass|Name and price the pass.',
      'wide|Programme|Choose a covered visit.',
      'detail|Entry|Show how to enter.',
      'rows|Guests|Show guest fees and limits.',
      'spread|Plan|Check opening hours.',
      'detail|Limits|Show an exclusion.',
      'rows|Terms|Group dates and renewal.',
      'work|Holder|Separate holder and buyer.',
      'finish|Join|Review term and total.'
    ],seed,drawn);
}

const pickup=/ (?:hand ?over|pick ?up|collect (?:\w+ ){0,3}orders?|collection (?:time|slot)s?|übergabe|(?:selbst)?abhol\w*) /;

export function setting(kind,s,draft){
  const has=re=>re.test(s);
  if(kind==='place'&&has(pickup)&&['Place','Occasion'].includes(draft[0].label)&&
     !has(/ (?:festival\w*|concerts?|ticket\w*|events?|shows?|exhibition\w*|ausstellung\w*|konzert\w*) /)){
    const visit=route(kind,'local');
    Object.assign(visit.find(p=>p.label==='Timing'),{part:'work',label:'Pickup',proof:'Separate pickup and shop hours. Confirm status.'});
    return visit;
  }
  if(kind==='product'){
    // Prefer the item sold over the accompanying leaflet or source of a pattern.
    const main=s.replace(/ (?:with|includes?|from|and(?= (?:\w+ ){1,4}included )|mit|inklusive|aus) (?:an? |einem )?(?:printed )?(?:handbooks?|manuals?|field guide|magazines?|handbuch|magazin) /g,' ');
    if(draft[0].label==='Edition'&&(main!==s||has(/ (?:headphones?|speakers?|earbuds?|kopfhörer|lautsprecher|instruments?|appliances?|kameras?|cameras?) /))&&
      !/ (?:books?|magazines?|photographs?|manuals?|prints?|guide|buch|bücher|handbuch) /.test(main))
      return route(kind,'fit');
    if(/ (?:printed manuals?|handbooks?|magazines?|field guide|guidebooks?|comics?|graphic novels?|novels?|cookbooks?|zines?|handbuch|romane?|reiseführer) /.test(main)&&
       has(/ (?:pages?|read|editions?|buy|bindings?|copies|order|pay|sample|spreads?|kaufen|ausgabe\w*|lesen|leseprobe\w*|bestell\w*) /))
      return route(kind,'publication');
  }
  if(kind==='portfolio'&&has(/ (?:trailers?|documentaries|films|radio|podcasts?|sound|instruments?|filme|kurzfilme|hörspiel\w*) /)&&
     has(/ (?:hear|watch|listen|play|audio|clips?|episodes?|reel|edits|ansehen|hören|ton|interview) /)&&
     !has(/ (?:posters?|typography|stills|photography|packaging|plakate?|fotos?) /))return route(kind,'reel');
  if(kind==='site'&&has(/ (?:commut\w*|statistics|distances|zeiten|pendel\w*|statistik\w*|messwerte) /)&&
     has(/ (?:vs|compare|comparison|data|stud\w*|zahlen|daten|vergleich\w*) /))return route(kind,'research');
  if(kind==='software'&&has(/ (?:minutes|meeting notes|transcript\w*|summari[sz]\w*|meetingnotizen|protokolle?|transkript\w*) /)&&
    has(/ (?:notes|transcri\w*|recordings?|conversation\w*|audio|gespräch\w*|\w*gespräch|aufnahmen?) /))return route(kind,'handoff');
  return draft;
}

// Before stretching one example across a whole chapter, check whether
// the brief supports another question. No generic fallback or new claims.
export function context(kind,s,steps,add){
  const has=re=>re.test(s);
  const show=(anchors,part,name,proof)=>{
    const at=anchors.split('/').find(k=>steps.some(p=>p.label===k));
    if(at)add(at,part,name,proof);
  };
  if(kind==='portfolio'){
    if(has(/ (?:trailers?|clips?|reels?|podcasts?|interviews?|radio|sound|listen|hear|hören|hörspiel\w*) /))
      show('Structure/First project/Choice','wide','Excerpt','Play the excerpt on request.');
    else if(has(/ (?:sketch\w*|drawings?|drafts?|studies|skizzen|entwürfe|proben?|anprobe) /))
      show('Decision/Choice','pair','Study','Match sketch to finished detail.');
    else if(has(/ (?:prior|before|redesign\w*|renovat\w*|restor\w*|vorher|umbau\w*|sanierung\w*) /))
      show('Decision/Choice','pair','Earlier state','Match camera angles. Label proposals.');
  }
  if(kind==='product'){
    if(has(/ (?:spares?|spare parts|replac\w*|repairs?|ersatz\w*|reparatur\w*) /))
      show('Construction/Material','wide','Replacement','Link matching parts.');
    else if(has(/ (?:sample|excerpt|read|browse|preview|lesen|leseprobe\w*) /))
      show('Inside','work','Sample','Open a page. Keep position.');
    else if(has(/ (?:pay what you want|name your price|price of your choice|preis selbst) /))
      show('Format/Contents','work','Amount','Show minimum and total.');
  }
  if(kind==='place'){
    if(has(/ (?:coworking|co working|workspaces?|desks?|meeting rooms?|büros?|arbeitsplätze) /))
      show('Activity/Timing','work','Space','Show seats and rate.');
    else if(has(/ (?:portfolio|pieces|projects|gallery|referenzen|arbeiten|galerie) /))
      show('Example','shelf','Work samples','Group by technique. Credit makers.');
    else if(has(/ (?:retreats?|courses?|programme|classes|kurse?|programm\w*) /))
      show('Room/Surroundings','spread','A day','Show one activity.');
  }
  if(kind==='site'){
    if(steps[0].label==='Purpose'&&has(pickup)&&has(/ (?:orders?|bestell\w*) /))
      show('Try','work','Pickup','Keep order, time and place together.');
    else if(has(/ (?:feedback|comments?|consultation|responses?|beteiligung|kommentar\w*) /))
      show('Try/Implication/Delivery','work','Feedback','Address a draft to the recipient.');
    else if(has(/ (?:times?|distances?|durations?|pendel\w*|messwerte|dauer) /))
      show('Evidence/Proof','pair','Range','Compare extremes on one scale. Keep units.');
    else if(has(/ (?:casts?|actors?|roles?|crew|team|besetzung|rollen|mitwirkende) /))
      show('Experience/Proof/Example','shelf','People','Match each person to verified work.');
    else if(has(/ (?:public|private|offices?|parks?|communal|öffentliche\w*|privat\w*) /)&&has(/ (?:design|landscap\w*|architect\w*|gestaltung\w*|landschaft\w*) /))
      show('Example/Delivery','wide','Site','Follow someone into the space.');
  }
  if(kind==='software'){
    if(has(/ (?:install\w*|cli|terminal|git|shell|command line|kommando\w*) /))
      show('Trial/Coverage/Evidence','wide','Check','Show the effect. Skip code.');
    else if(has(/ (?:notes|transcri\w*|meetingnotizen|transkript\w*|protokolle?) /))
      show('Destination/Coverage/Evidence','pair','Attribution','Verify speaker and time.');
    else if(has(/ (?:reduc\w*|smaller|compress\w*|quality|resolution|auflösung|qualität|komprimier\w*) /))
      show('Use/Coverage/Transfer','pair','Fidelity','Compare size and quality at native scale.');
    else if(has(/ (?:histor\w*|daily|past|verlauf|rückblick|täglich\w*) /))
      show('Use/Evidence/Real input','wide','Period','Plot dates. Keep gaps.');
    else if(has(/ (?:budgets?|budgeting|ausgaben|budgetplan\w*) /))
      show('Evidence/Coverage','work','Allocation','Update total and balance.');
    else if(has(/ (?:schedul\w*|availability|reminders?|einladungen?|verfügbarkeit\w*) /))
      show('Coverage/Evidence/Destination','pair','Invitation','Pair dates, times and zones.');
    else if(has(/ (?:templates?|examples?|vorlagen?|beispiele?) /))
      show('Coverage/Real input','wide','Starting point','Compare to original.');
  }
}
