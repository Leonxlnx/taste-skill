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
      'Try the pass on one visit.',
      ['1234567','4512367','3124567'],'12 45',
      'open|Pass|Name the pass and price.',
      'wide|Programme|Pick a visit the pass covers.',
      'detail|Entry|Follow one entry.',
      'rows|Guests|Who can come at what cost?',
      'spread|Plan|Fit a visit to opening times.',
      'detail|Limits|Locate a real restriction.',
      'rows|Terms|Keep start, expiry and renewal together.',
      'work|Holder|Name the holder. Account for gifts.',
      'finish|Join|Review term and full cost.'
    ],seed,drawn);
}

export function setting(kind,s,draft){
  const has=re=>re.test(s);
  if(kind==='product'){
    if(draft[0].label==='Edition'&&has(/ (?:headphones?|speakers?|earbuds?|kopfhörer|lautsprecher|instruments?|appliances?|kameras?|cameras?) /)&&
       !has(/ (?:books?|magazines?|photographs?|manuals?|prints?|guide|buch|bücher|handbuch) /))
      return route(kind,'fit');
    if(has(/ (?:field guide|comics?|graphic novels?|novels?|cookbooks?|zines?|handbuch|romane?|reiseführer) /)&&
       has(/ (?:pages?|read|editions?|buy|bindings?|copies|order|pay|sample|kaufen|ausgabe\w*|lesen|bestellen) /))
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
      show('Structure/First project/Choice','wide','Excerpt','Play from this line or still on request.');
    else if(has(/ (?:sketch\w*|drawings?|drafts?|studies|skizzen|entwürfe|proben?|anprobe) /))
      show('Decision/Choice','pair','Study','Match one mark to the finished detail.');
    else if(has(/ (?:prior|before|redesign\w*|renovat\w*|restor\w*|vorher|umbau\w*|sanierung\w*) /))
      show('Decision/Choice','pair','Earlier state','Match viewpoints before and after. Mark proposals.');
  }
  if(kind==='product'){
    if(has(/ (?:spares?|spare parts|replac\w*|repairs?|ersatz\w*|reparatur\w*) /))
      show('Construction/Material','wide','Replacement','Locate the part. Link compatible options.');
    else if(has(/ (?:sample|excerpt|read|browse|preview|lesen|leseprobe\w*) /))
      show('Inside','work','Sample','Open a page by sight. Keep position.');
    else if(has(/ (?:pay what you want|name your price|price of your choice|preis selbst) /))
      show('Format/Contents','work','Amount','Keep minimum and total by the amount.');
  }
  if(kind==='place'){
    if(has(/ (?:coworking|co working|workspaces?|desks?|meeting rooms?|büros?|arbeitsplätze) /))
      show('Activity/Timing','work','Space','Match party and time to capacity and rate.');
    else if(has(/ (?:portfolio|pieces|projects|gallery|referenzen|arbeiten|galerie) /))
      show('Example','shelf','Work samples','Choose by technique. Credit the maker.');
    else if(has(/ (?:retreats?|courses?|programme|classes|kurse?|programm\w*) /))
      show('Room/Surroundings','spread','A day','Fit a real activity into a guest’s day.');
  }
  if(kind==='site'){
    if(has(/ (?:feedback|comments?|consultation|responses?|beteiligung|kommentar\w*) /))
      show('Try/Implication/Delivery','work','Feedback','Draft a reply on one detail. Name the recipient.');
    else if(has(/ (?:times?|distances?|durations?|pendel\w*|messwerte|dauer) /))
      show('Evidence/Proof','pair','Range','Place both extremes on one scale with units.');
    else if(has(/ (?:casts?|actors?|roles?|crew|team|besetzung|rollen|mitwirkende) /))
      show('Experience/Proof/Example','shelf','People','Match people to their work. Verify credits.');
    else if(has(/ (?:public|private|offices?|parks?|communal|öffentliche\w*|privat\w*) /)&&has(/ (?:design|landscap\w*|architect\w*|gestaltung\w*|landschaft\w*) /))
      show('Example/Delivery','wide','Site','Follow someone into the space.');
  }
  if(kind==='software'){
    if(has(/ (?:install\w*|cli|terminal|git|shell|command line|kommando\w*) /))
      show('Trial/Coverage/Evidence','wide','Check','Show the change in place. Keep code in the trial.');
    else if(has(/ (?:notes|transcri\w*|meetingnotizen|transkript\w*|protokolle?) /))
      show('Destination/Coverage/Evidence','pair','Attribution','Open one note at its source. Verify speaker and time.');
    else if(has(/ (?:reduc\w*|smaller|compress\w*|quality|resolution|auflösung|qualität|komprimier\w*) /))
      show('Use/Coverage/Transfer','pair','Fidelity','Compare size and quality at native scale.');
    else if(has(/ (?:histor\w*|daily|past|verlauf|rückblick|täglich\w*) /))
      show('Use/Evidence/Real input','wide','Period','Locate one result in time. Keep gaps.');
    else if(has(/ (?:budgets?|budgeting|ausgaben|budgetplan\w*) /))
      show('Evidence/Coverage','work','Allocation','Shift one amount. Keep total and balance visible.');
    else if(has(/ (?:schedul\w*|availability|reminders?|einladungen?|verfügbarkeit\w*) /))
      show('Coverage/Evidence/Destination','pair','Invitation','Show both dates, times and zones.');
    else if(has(/ (?:templates?|examples?|vorlagen?|beispiele?) /))
      show('Coverage/Real input','wide','Starting point','Compare original and edit. Keep changes.');
  }
}
