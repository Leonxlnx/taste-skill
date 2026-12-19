// An opening can be chosen by shape. The rest depends on the decision.
// Match only the summary supplied for the draw. Emit library text alone.
import './help.mjs';
import { hash } from './style-random.mjs';

export function subject(kind,text){
  if(!text||kind==='dashboard'||kind==='portfolio')return;
  const s=' '+text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ')+' ';
  if(kind==='software'){
    if(/ (apis?|webhooks?|sdk|rest api|schnittstellen?) /.test(s)&&
      / (developers?|requests?|responses?|send|returns?|events?|extract\w*|convert\w*|json|http|code|integrat\w*|endpoint\w*|payloads?|documents?|daten|anfragen?|antworten?|entwickler\w*) /.test(s))return 'exchange';
    if(/ (search\w*|look ?up|find\w*|suchen?|durchsuchen|finden) /.test(s)&&
      / (records?|documents?|archives?|articles?|pdfs?|help pages?|knowledge base|manuals?|dokument\w*|artikel\w*|archiv\w*|handbücher) /.test(s))return 'lookup';
    return;
  }
  if(['product','site'].includes(kind)&&/ (photo ?books?|picture books?|printed zines?|photo ?albums?|fotobücher|fotobuch|fotoalben|bildband|bildbände) /.test(s)&&
    / (buy\w*|order\w*|sell\w*|shop|checkout|copies|editions?|spreads?|binding|clothbound|bestell\w*|kauf\w*|verkauf\w*|ausgabe\w*|doppelseiten?) /.test(s)&&
    !/ (print shop|design service|printing service|custom|personalised|personalized|templates?|erstellen|gestalten|personalisier\w*) /.test(s))return 'edition';
  if(kind==='product'){
    if(/ (coffee makers?|tea makers?|espresso makers?|machines?|cookware|cups?|glasses|mugs?|pots?|kettles?|grinders?|extractors?|tools?|dispensers?|books?|cookbooks?|tableware|lamps?|french press|coffee presses|flasks?|tumblers?|porcelain|appliances?|maschinen?|tassen?|mühlen?|pressen?|kochbuch|kaffeemaschine\w*|weingläser|tablets?) /.test(s))return;
    if(/ (pantry|roasters?|roastery|roasteries|roasts?|coffee|teas?|olive oils?|chocolates?|spices?|sauces?|wines?|winery|beers?|brewery|brews?|spirits|sodas?|beverages?|juices?|snacks?|honey|granola|pasta|biscuits?|condiments?|cheeses?|vinegar|canned fish|jams?|smoothies?|bakery|kaffee(?:s|bohnen|rösterei|sorten)?|tee|olivenöl\w*|gewürze?|schokolade|honig|getränke?|weine?|weingut|biere?|brot|bäckerei|käse) /.test(s))return 'taste';
    return;
  }
  if(!['place','site'].includes(kind))return;
  if(/ (software|directory|platform|job listings|lessons?|magazines?|blog|reviews?|hire|rental|weddings?|merchandise|tutorials?|design studio|training|verleih|vermietung|verzeichnis|hochzeit|magazin|kurse?) /.test(s))return;
  if(/ (cinemas?|movie theat\w*|playhouse|concert hall|film screenings?|film festivals?|kinos?|kino\w*programm|filmfest\w*|aufführungen?) /.test(s)||
    / (theatres?|theaters?|concerts?|plays|performances?|screenings?|live music|konzert\w*|bühne) /.test(s)&&/ (tickets?|showtimes?|showings?|dates?|schedule|season|book|seats?|programme?|spielplan|karten|programm) /.test(s))return 'programme';
  if(/ (hikes?|hiking|walking holidays?|trek(?:s|king)?|guided (walks?|tours?|rides?)|expeditions?|adventure travel|safaris?|bike tours?|reisen|radreisen|wander\w*|bergführung\w*|radtour\w*|stadtführung\w*) /.test(s)&&
    / (guided|book\w*|itinerar\w*|compare|choose|reserve|reservations?|departures?|dates?|trips?|tour\w*|groups?|join|days?|geführte\w*|termin\w*|tage\w*|buchen|reservieren|gruppen\w*) /.test(s))return 'journey';
  if(/ (hotel\w*|guesthouse\w*|lodge|rooms?|cottages?|cabins?|hostels?|apartments?|gasthof|pension|ferien\w*|zimmer\w*) /.test(s)&&
    / (overnight|stay\w*|book\w*|reserve|reservations?|buchen|accommodation|availability|sleep\w*|nights?|nightly|check in|übernacht\w*|nacht|nächte|verfügbarkeit|aufenthalt) /.test(s))return 'room';
  if(/ (restaurants?|bistros?|bakery|bakeries|cafés?|cafes?|pizzeria|dining|noodle bar|coffee shop|bar and grill|bäckerei|gasthaus|kaffeehaus|speisekarte) /.test(s))return 'table';
  if(/ (barber\w*|haircut\w*|salons?|hairdressers?|tattoo studios?|repair shops?|massages?|friseur\w*|werkstatt|beratung) /.test(s)&&
    / (appointments?|book\w*|reserve|visit|slots?|consultation|termin\w*|buchen|reservieren) /.test(s))return 'slot';
}

// Keep dependencies intact. Vary where people enter a choice, its story
// and its supporting evidence, including across comparison sheets.
const paths={
  edition:[
    'Open the book at a spread that makes sense of the next one. Return to the object in the shop.',
    ['123456','312456','451236'], '12',
    'open|Edition|Show the publication. Name the maker and give the price per copy.',
    'wide|Spread|Start at a real opening. Keep subjects clear of the fold.',
    'detail|Page|Turn to the next view. Connect it to a detail on the previous page.',
    'aside|Project|Locate the work. Credit the people who made it.',
    'spread|Object|Show the closed book at scale. Keep size and page count together.',
    'pair|Binding|Come close to the material. Distinguish the editions if they differ.',
    'work|Copies|Keep cover, quantity and delivery in the running total.',
    'finish|Order|Show the selected edition and full cost. Keep a way to edit.'
  ],
  lookup:[
    'Follow a question back to a source. Carry the passage and its address to the person who needs it.',
    ['123456','312456','451236'], '12',
    'open|Question|Say who can search what. Let people try a known question.',
    'wide|Record|Choose a source by name. Keep the date or version when available.',
    'detail|Passage|Bring the words that answer the question out of the original. Keep a link back.',
    'work|Query|Change the question. Distinguish a match from a related result.',
    'pair|Coverage|Show which material is in scope. Check permissions before sharing.',
    'aside|Missing|Show what to do when no passage supports the answer.',
    'rows|Usage|Calculate the cost for one team. Show the unit and limits.',
    'finish|Workspace|Start with the first source. Explain what happens to the example.'
  ],
  taste:[
    'Bring the product from its source to the table. Follow one ingredient through the choice.',
    ['123456','345126','512346'], '12 34',
    'open|Offer|Name the food or drink. Show the unit and buying action.',
    'wide|Serving|Show what someone would actually serve.',
    'pair|Flavour|Describe a familiar taste. Connect the difference to when to use it.',
    'spread|Source|Find the place or person behind one ingredient.',
    'detail|Method|Show a decision the maker takes. Use evidence for any effect on flavour.',
    'work|Pack|Compare amounts and prices in the same unit. Update the selection.',
    'rows|Contents|Keep ingredients, delivery and known limits easy to check.',
    'finish|Bag|Carry the chosen pack and total into the bag. Show how to change it.'
  ],
  programme:[
    'Follow a single performance from choosing a time to getting to the right seat.',
    ['123456','234516','452316'], '23 45',
    'open|Bill|Name the venue, place and run. Make the schedule easy to reach.',
    'rows|Times|Group showings by day. Expose relevant access options with the time.',
    'wide|Highlight|Give one title the screen. Say what makes this showing different.',
    'detail|Moment|Find a scene, sound or credit that gives someone a reason to go.',
    'spread|Venue|Walk from the door to the audience view.',
    'aside|Access|Describe the route and conditions for this showing.',
    'work|Tickets|Change time, seats or count. Keep running price, fees and end time clear.',
    'finish|Visit|Keep the selected title, time and location through review or return.'
  ],
  journey:[
    'Follow one real route. Show its reward and what it takes to get there.',
    ['123456','341256','134256'], '34',
    'open|Trip|Name the destination, activity and who leads it.',
    'wide|Destination|Show a point on the route visitors can recognise when they get there.',
    'rows|Options|Compare duration, effort and price in the same units.',
    'spread|Day out|Trace one day from departure to return.',
    'detail|Terrain|Show the hardest part. With local heights try relief.mjs area.json for 2–4 places. Replace competing sticky scenes.',
    'aside|Preparation|Distinguish what the host supplies from what visitors need to bring.',
    'work|Places|Check departure, party and price together.',
    'finish|Departure|Keep trip, date, meeting point and next step together.'
  ],
  room:[
    'Show what the room looks out on, then take the guest there. Keep their dates.',
    ['123456','345126','512346'], '12 34',
    'open|Stay|Name the accommodation and location. Give a direct way to check dates.',
    'wide|View|Find the view from a guest’s position.',
    'edge|Outside|Step into it. Give one reason to go and the way back.',
    'spread|Room|Show the layout from the door. Give bed and capacity together.',
    'detail|Difference|Inspect what matters when choosing a room, including access.',
    'rows|Rate|Compare inclusions on the same basis. Locate extras and cancellation terms.',
    'work|Dates|Check party, nights, availability and total. Preserve edits.',
    'finish|Arrival|Keep the selected stay, next action and arrival instructions together.'
  ],
  table:[
    'Follow a dish to a seat. Keep the menu and the way to visit within reach.',
    ['123456','451236','312456'], '23 45',
    'open|House|Name the place, food and neighbourhood. Give a way in.',
    'rows|Menu|Group dishes by how people order. Keep prices and dietary details close.',
    'wide|Dish|Show one dish at table scale. Describe something you cannot see.',
    'detail|Kitchen|Follow an ingredient through one choice the cook makes.',
    'spread|Room|Show where people sit and who serves them.',
    'aside|Service|Explain when to come or what to ask for.',
    'work|Plan|Check hours and party size. State the actual walk-in or booking policy.',
    'finish|Visit|Keep the address and time with the next step.'
  ],
  slot:[
    'Show what the appointment involves. Carry one service through to the visit.',
    ['123456','412356','341256'], '23 34',
    'open|Service|Say what people can book and where.',
    'rows|Prices|Compare services by result, duration and price. Identify estimates.',
    'wide|Example|Show someone’s actual request and result with permission.',
    'detail|Work|Explain one choice that changes the result.',
    'spread|People|Put the person doing the work next to an example.',
    'rows|Beforehand|Separate what to bring from what you can decide in person.',
    'work|Time|Keep service and person through a date change. Show remaining choices.',
    'finish|Visit|Review time, cost and address. Distinguish a request from confirmation.'
  ],
  exchange:[
    'Follow one request through to the person who uses the result. Show the cost.',
    ['132456','213456','451326'], '13',
    'open|Result|Name the job and who uses the result. Give a way to try it.',
    'pair|Example|Show what goes in and what comes back.',
    'work|Trial|Change the input and rerun. Label samples. Show valid and failed states.',
    'wide|Use|Leave the code view. Show the result where someone uses it. Change one input and update both views.',
    'detail|Exception|Find a missing value in the same example. Fix it in place.',
    'aside|Integration|Place setup by the working request. State what real access requires. Use verified syntax only. Skip the pitch.',
    'rows|Usage|Calculate one run at the stated unit. Keep limits and extras by the cost.',
    'finish|Start|Keep the selected result.'
  ]
};

export function reading(kind,summary,seed,drawn){
  const key=subject(kind,summary);
  if(!key)return;
  const [turn,orders,pairs,opening,...body]=paths[key];
  const rest=orders.filter(order=>!drawn?.has(key+'/'+order));
  const options=rest.length?rest:orders;
  const order=options[hash(key+'/'+seed)%options.length];
  drawn?.add(key+'/'+order);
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
  if(key==='exchange')steps.at(-1).proof=[
    'Price the chosen volume. Keep the next action by the amount.',
    'Offer the example in its selected format. Let the control name it. Omit the heading.',
    'Show where the result will appear. Preserve the selection.'
  ][orders.indexOf(order)];
  return {steps,turn};
}
