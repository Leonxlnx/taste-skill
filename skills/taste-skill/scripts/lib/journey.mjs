// An opening can be chosen by shape. The rest depends on the decision.
// Match only the summary supplied for the draw. Emit library text alone.
import './help.mjs';
import { hash } from './style-random.mjs';
import { rotation } from './style-random.mjs';
import { timedSubject, timedPages } from './timed-work.mjs';
import { purpose } from './purpose.mjs';

// Distinguish paying for a job from learning to do it.
export function workshop(s){
  if(/ (?:software|apps?|directory|rental|hire|tours?|studio|\w*verleih) /.test(s)||
    !/ (?:bikes?|(?:bi)?cycles?|car|auto|garage|rad|räder|fahrrad\w*|kfz|repairs?|\w*reparatur\w*|uhrenservice) /.test(s))return;
  if(/ (?:diy|hands on workshops?|class(?:es)?|lessons?|courses?|learn to|lernen|\w*kurse?) /.test(s))return 'class';
  if(!/ repairs? /.test(s))
    return s.match(/ ((?:safety|bicycle|bike|car) checks?|tune ups?|servicing|maintenance|mechanics?|\w+reparatur(?:en)?|(?:bike|bicycle|car|annual) service|inspektion|wartung|uhrenservice) /)?.[1];
}

export const prepares=/ (?:brew(?:ing)?|grind\w*|steeping|mahlgrad|zubereitung) /;
export const storyWords=text=>' '+text.normalize('NFKC').toLowerCase()
  .replace(/(\d)\s*[€$£]|[€$£]\s*(?=\d)/g,'$1 fee ').replace(/[^\p{L}\d]+/gu,' ')+' ';

// Plans may be drawings, prices may be data. Look for an offer.
export const billed=s=>
  / (?:pricing|subscriptions?|tiers?|credits?|fees?|guthaben|(?:team|basis|abo)?tarife?|preis(?:liste|übersicht)|(?:monats|jahres)?abo|\d+ (?:euros?|eur|usd|gbp)) /.test(s)||
  / (?:(?:free|paid|team|pro|compare|choose|two|three) plans?|(?:include|our) prices?|(?:costs?|prices?|preis|kosten) (?:per|pro|je)) /.test(s);

export function subject(kind,text){
  if(!text||kind==='dashboard'||kind==='portfolio')return;
  const s=storyWords(text);
  if(purpose(kind,s))return;
  if(kind==='software'){
    const timed=timedSubject(s);
    if(timed)return timed;
    if(/ (apis?|webhooks?|sdk|rest api|schnittstellen?) /.test(s)&&
      / (developers?|requests?|responses?|send|returns?|events?|extract\w*|convert\w*|scrap\w*|json|csv|markdown|http|code|integrat\w*|endpoint\w*|payloads?|documents?|data sources?|daten(?:quellen?)?|anfragen?|antworten?|entwickler\w*) /.test(s))return 'exchange';
    if(/ (search\w*|look ?up|find\w*|suchen?|durchsuchen|finden) /.test(s)&&
      / (records?|documents?|archives?|articles?|pdfs?|help pages?|knowledge base|manuals?|dokument\w*|artikel\w*|archiv\w*|handbücher) /.test(s))return 'lookup';
    return;
  }
  if(['product','site'].includes(kind)&&/ (photo ?books?|books? of (?:\w+ ){0,2}photographs|picture books?|printed zines?|photo ?albums?|fotobücher|fotobuch|fotoalben|bildband|bildbände) /.test(s)&&
    / (buy\w*|order\w*|sell\w*|shop|checkout|copies|editions?|spreads?|binding|clothbound|bestell\w*|kauf\w*|verkauf\w*|ausgabe\w*|doppelseiten?) /.test(s)&&
    !/ (print shop|design service|printing service|custom|personalised|personalized|templates?|erstellen|gestalten|personalisier\w*) /.test(s))return 'edition';
  if(kind==='product'){
    if(/ (coffee makers?|tea makers?|espresso makers?|machines?|cookware|cups?|glasses|mugs?|pots?|kettles?|grinders?|extractors?|tools?|dispensers?|books?|cookbooks?|tableware|lamps?|french press|coffee presses|flasks?|tumblers?|porcelain|appliances?|maschinen?|tassen?|mühlen?|pressen?|kochbuch|kaffeemaschine\w*|weingläser|tablets?) /.test(s))return;
    if(/ (pantry|roasters?|roastery|roasteries|roasts?|coffees?|teas?|olive oils?|chocolates?|spices?|sauces?|wines?|winery|beers?|brewery|brews?|spirits|sodas?|beverages?|juices?|snacks?|honeys?|granola|pasta|biscuits?|condiments?|cheeses?|vinegar|canned fish|jams?|smoothies?|bakery|kaffee(?:s|bohnen|rösterei|sorten)?|tee|olivenöl\w*|gewürze?|schokolade|honig|getränke?|weine?|weingut|biere?|brot|bäckerei|käse) /.test(s))return 'taste';
    return;
  }
  if(!['place','site'].includes(kind))return;
  if(/ (software|directory|platform|job listings|lessons?|magazines?|blog|reviews|review (?:of|site|column)|hire|rental|weddings?|merchandise|tutorials?|design studio|training|verleih|vermietung|verzeichnis|hochzeit|magazin|kurse?) /.test(s))return;
  if(/ (cinemas?|movie theat\w*|playhouse|concert hall|film screenings?|film festivals?|(?:stadtteil|programm|freiluft|sommer|openair|kommunal|kinder|auto|lichtspiel)?kinos?|kino\w*programm|lichtspielhaus|filmfest\w*|aufführungen?) /.test(s)||
    / (theatres?|theaters?|concerts?|plays|performances?|screenings?|live music|konzert\w*|bühne) /.test(s)&&/ (tickets?|passes|showtimes?|showings?|dates?|schedule|season|book|seats?|programme?|spielplan|karten|programm|wochenende|am selben tag|same day) /.test(s))return 'programme';
  const stay=/ (?:book (?:a |the )?(?:stay|rooms?)|nightly|overnight stay|zimmer buchen|übernachten) /.test(s);
  if(!stay&&/ (hikes?|hiking|walking (?:holidays?|days?|trips?|tours?)|guided (?:\w+ )?walks?|trek(?:s|king)?|guided (tours?|rides?)|expeditions?|adventure travel|safaris?|bike tours?|reisen|radreisen|wander\w*|bergführung\w*|radtour\w*|stadtführung\w*) /.test(s)&&
    / (guided|book\w*|itinerar\w*|compare|choose|reserve|reservations?|departures?|dates?|trips?|tour\w*|groups?|join|days?|geführte\w*|termin\w*|tage\w*|buchen|reservieren|gruppen\w*) /.test(s))return 'journey';
  // Check a stay before treating breakfast as a restaurant cue.
  if(/ (rooms|(?:doppel|gäste)?zimmern?) /.test(s)&&/ (breakfast|frühstück) /.test(s)&&
     !/ (meeting|conference|dining|seminar|tagung) /.test(s))return 'room';
  if(/ (hotel\w*|guest ?houses?|gästehaus|lodge|rooms?|suite[sn]?|cottages?|cabins?|hostels?|apartments?|gasthof|pension|ferien\w*|zimmer\w*) /.test(s)&&
    / (overnight|stay\w*|book\w*|reserve|reservations?|buchen|accommodation|availability|sleep\w*|nights?|nightly|check in|übernacht\w*|nacht|nächte|verfügbarkeit|aufenthalt) /.test(s))return 'room';
  const job=workshop(s);
  if(job==='class')return;
  if((job||/ (barber\w*|haircut\w*|salons?|hairdressers?|tattoo studios?|repairs?|massages?|friseur\w*|reparaturcaf[ée]\w*|(?:fahrrad|kfz|auto)?werkstatt|beratung) /.test(s))&&
    / (appointments?|book\w*|reserve|visit|slots?|(?:pick|choose|select) (?:a )?time|time selector|consultation|zeitfenster|termin\w*|buchen|reservieren) /.test(s))return 'slot';
  if(/ (museums?|museen) /.test(s)&&/ (visit|admission|besuch|eintritt) /.test(s))return;
  if(!/ (?:repair|reparatur) /.test(s)&&/ (restaurants?|bistros?|bakery|bakeries|cafés?|cafes?|pizzeria|dining|noodle bar|(?:coffee|espresso) (?:bar|shop)|bar and grill|bäckerei|gasthaus|kaffeehaus|speisekarte) /.test(s))return 'table';
}

// Keep dependencies intact. Vary where people enter a choice, its story
// and its supporting evidence, including across comparison sheets.
const paths={
  ...timedPages,
  edition:[
    'Return to the book in the shop. For one cover opening onto one photo see assets/spread/README.md. For a sequence use the album chapter.',
    ['123456','312456','451236'], '12',
    'open|Edition|Show book, maker and price per copy.',
    'wide|Spread|Keep the subject clear of the fold.',
    'detail|Page|Carry a detail onto the next page.',
    'spread|Project|Locate and credit the work.',
    'spread|Object|Show the book at scale with size and page count.',
    'pair|Binding|Examine the material. Compare editions.',
    'work|Copies|Keep cover, quantity and delivery in the running total.',
    'finish|Order|Review edition and total. Allow edits.'
  ],
  lookup:[
    'Carry the answer with its source link.',
    ['123456','312456','451236'], '12',
    'open|Question|Name audience and scope. Try one question.',
    'wide|Record|Name the source. Keep any date or version.',
    'detail|Passage|Quote the answer. Link to its source.',
    'work|Query|Edit the question. Separate matches from suggestions.',
    'pair|Coverage|Check scope and sharing rights.',
    'pair|Missing|Help with unanswered questions.',
    'rows|Usage|Show team cost, units and limits.',
    'finish|Workspace|Add one source. Mark samples.'
  ],
  taste:[
    'Follow one ingredient from source to table.',
    ['123456','345126','512346'], '12 34',
    'open|Offer|Show the product and unit price. Test headline against label.',
    'wide|Serving|Show texture at serving scale. Skip recipe filler.',
    'pair|Flavour|Show what distinguishes the stated taste.',
    'spread|Source|Show verified origin or producer.',
    'detail|Method|Show a verified step. Support flavour claims.',
    'work|Pack|Compare unit prices. Update the selection.',
    'rows|Contents|Explain what arrives. Keep short conditions with the price.',
    'finish|Bag|Keep one editable bag and total.'
  ],
  programme:[
    'Follow one performance from time to seat.',
    ['123456','234516','452316'], '23 45',
    'open|Bill|Venue, location and dates. Link to times.',
    'rows|Times|One schedule. Group by day. Pair each time with title and access.',
    'wide|Highlight|Give this showing the screen.',
    'detail|Moment|Show a key scene or sound.',
    'spread|Venue|Show the view from the audience.',
    'spread|Access|Show the entrance. Verify step-free routes.',
    'work|Tickets|Keep quantities, fees and total together.',
    'finish|Visit|Keep title, time and location through review and return.'
  ],
  journey:[
    'Show the effort of one route.',
    ['123456','341256','213456'], '34',
    'open|Trip|Name destination, activity and guide.',
    'wide|Destination|Show a local landmark. With clear sky, try skyline.mjs to pass the name behind a ridge.',
    'rows|Options|Align duration, effort and price by route.',
    'spread|Day out|Trace one day from departure to return.',
    'detail|Terrain|Show the hardest part. With local heights try relief.mjs area.json for 2–4 places. Replace competing sticky scenes.',
    'pair|Preparation|Show what to bring and what’s supplied.',
    'work|Places|Check departure, party and price together.',
    'finish|Departure|Keep trip, date, meeting point and next step.'
  ],
  room:[
    'Go from room to view. Keep dates.',
    ['123456','345126','512346'], '12 34',
    'open|Stay|Name the place and town. Offer dates.',
    'wide|View|Use a guest’s viewpoint.',
    'edge|Outside|Continue into the grounds. Skip captions.',
    'spread|Room|Match room, view, bed and capacity.',
    'detail|Difference|Compare rooms. Keep features with each one.',
    'rows|Rate|Align rates, extras and terms.',
    'work|Dates|Check party, nights, availability and total. Preserve edits.',
    'finish|Arrival|Join stay, arrival and next step.'
  ],
  table:[
    'Follow a dish to a seat. Keep the menu handy.',
    ['123456','451236','312456'], '23 45',
    'open|House|Name the food and location. Show the entrance.',
    'rows|Menu|Group dishes with prices and dietary notes.',
    'wide|Dish|What does it taste like?',
    'detail|Kitchen|Show how the cook uses one ingredient.',
    'spread|Room|Show seating and staff.',
    'detail|Service|Show a meal in progress.',
    'work|Plan|Give hours and booking rules.',
    'finish|Visit|Keep address and time with the action.'
  ],
  slot:[
    'Follow one service into the visit.',
    ['123456','412356','341256'], '23 34',
    'open|Service|Name service and place.',
    'rows|Prices|Align time, result and price. Mark estimates.',
    'wide|Example|Pair a request and result with permission.',
    'detail|Work|Show a choice that changes the result.',
    'spread|People|Pair each person with their work.',
    'rows|Beforehand|Show what to bring.',
    'work|Time|Keep service and person. Fit the full slot.',
    'finish|Visit|Review time, cost and address. State booking status.'
  ],
  exchange:[
    'Follow a result into use. Show its cost.',
    // The animation needs a source followed by its use. Vary the opening
    // (source, trial, scope) without feeding errors into the result.
    ['132465','213456','625134'], '13',
    'open|Result|Show the answer. Link to the trial.',
    'pair|Example|Enlarge one source field.',
    'work|Trial|Run a labeled sample. Edit and retry.',
    'wide|Use|Show the result at work. Link to input.',
    'detail|Exception|Fix a failed item in place. Keep good results.',
    'spread|Integration|Use that result in the app. Setup code once.',
    'rows|Usage|Compare usage with allowance and cost.',
    'finish|Start|Keep the selected result.'
  ]
};

export function reading(kind,summary,seed,drawn){
  const key=subject(kind,summary);
  if(!key)return;
  const path=arrange(key,paths[key],seed,drawn);
  if(key==='exchange'&&!billed(storyWords(summary))){
    path.turn='Follow the result to the next task.';
    path.steps.find(p=>p.label==='Usage').proof='Show what the sample covers and where it stops.';
  }
  if(key!=='taste')return path;
  // A label alone cannot establish provenance.
  const s=storyWords(summary);
  if(/ (?:sources?|origins?|farms?|groves?|producers?|growers?|harvest\w*|mills?|roasters?|vineyards?|herkunft|anbau|ernte\w*|hof|mühle\w*|röst\w*) /.test(s))return path;
  path.turn='Follow the same pack from label to bag.';
  const get=label=>path.steps.find(p=>p.label===label);
  const item=get('Source');
  [item.label,item.proof,get('Method').proof]=
    / (?:ingredients?|zutaten) /.test(s)?
      ['Ingredients','Show one ingredient up close.','Locate that ingredient on the full label.']:
    prepares.test(s)?
      ['Preparation','Show the tools at work.','Match verified settings to the product.']:
      ['Tasting','Demonstrate how to judge aroma or texture. Invent no notes.','Find the chosen variant by its label. Keep the pack legible.'];
  return path;
}

export function arrange(key,lines,seed,drawn){
  const [turn,orders,pairs,opening,...body]=lines;
  const options=rotation(orders.map(o=>key+'/'+o),drawn);
  const pick=options[hash(key+'/'+seed)%options.length];
  drawn?.add(pick);
  const order=pick.slice(key.length+1);
  const steps=[opening,...[...order].map(i=>body[i-1]),body.at(-1)].map(line=>{
    const [part,label,proof]=line.split('|');
    return {part,label,proof};
  });
  // Links use the original order. Give the first pair priority when
  // finding room for a separate camera.
  for(const pair of pairs.split(' ')){
    const i=order.indexOf(pair)+1;
    if(i)steps[i].bond=pairs.startsWith(pair)?2:1;
  }
  if(key==='exchange'){
    const n=orders.indexOf(order);
    steps[order.indexOf('4')+1].part=['aside','detail','edge'][n];
    steps[order.indexOf('5')+1].part=['wide','spread','detail'][n];
    steps.at(-1).proof=['Keep result and source.','Offer the chosen format by name.','Use the selection in the next task.'][n];
  }
  return {steps,turn,key,order,pairs};
}
