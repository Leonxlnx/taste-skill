// Extend a story when the brief supplies material for another decision.
// Only fixed library text leaves this file. Never copy words from the query.
import './help.mjs';
import { hash } from './style-random.mjs';
import { timetable } from './art-brief.mjs';
import { redirect, extend } from './continuation.mjs';
import { arrange, reading, workshop, storyWords, prepares } from './journey.mjs';
import { publicStory } from './subjects.mjs';
import { approach } from './approach.mjs';

function series(s,seed,drawn){
  if(/ (?:directory|platform|listings|merchandise|reviews|software|job|hire|blog|verzeichnis|vermietung|jobs) /.test(s))return;
  const bill=timetable(s);
  if(!bill&&(workshop(s)==='class'||/ (?:cooking|baking|pottery|ceramics|printing|weaving|painting|drawing|photography|woodworking) (?:schools?|classes|class|lessons?|courses?|workshops?) | (?:hands on workshops?|kochkurse?|kochschule\w*|töpferkurse?|backkurse?|\w*druckkurse?|malkurse?|fotokurse?) /.test(s)||
    / workshops? /.test(s)&&/ (?:techniques?|materials?) /.test(s)&&/ (?:class|classes) /.test(s))&&
    / (?:dates?|book(?:ing\w*)?|seats?|tickets?|availability|reserve|enrol\w*|choose|join|termin\w*|plätze?|platz|wählen|buchen|anmeld\w*) /.test(s)){
    return arrange('class',[
      'Follow a finished piece to the class and its dates.',
      ['123456','312456','451236'],'12 45',
      'open|Class|Name the activity, place and next date if known.',
      'wide|Outcome|Let the finished piece show what people learn.',
      'detail|Technique|Look closely at one step that changes the result.',
      'shelf|Lessons|Compare actual classes by outcome, level and price.',
      'spread|Session|Show a participant at work.',
      'detail|Materials|Show tools or ingredients in use. Mark what is supplied.',
      'work|Places|Keep the group size when switching dates.',
      'finish|Join|Review date, group size, price, location and next step.'
    ],seed,drawn);
  }
  if(bill){
    return arrange('lineup',[
      'Follow a name on the bill into the visitor’s own day.',
      ['123456','312456','451236'],'12 45',
      'open|Event|Name the event, place and dates. Link to times.',
      'wide|Bill|Feature one performer or speaker.',
      'detail|Set|Show an actual extract or topic.',
      'rows|Timetable|Align start and end times. Show overlaps if any.',
      'spread|Venue|Map the named stages or rooms.',
      'detail|Crossing|Trace a move between slots. Include any known gap.',
      'work|Choices|Choose sets or talks. Keep alternatives close.',
      'finish|Day|Include dates and places on the take-home plan.'
    ],seed,drawn);
  }
}

export function develop(kind,summary,seed,drawn,draft,views){
  if(kind==='dashboard')return;
  const s=storyWords(summary);
  let path=(['place','site'].includes(kind)&&series(s,seed,drawn))||reading(kind,summary,seed,drawn)||
    publicStory(kind,s,seed,drawn);
  if(!path){
    const rows=redirect(kind,s,draft);
    path=approach(kind,s,seed,drawn,rows)||{steps:rows};
  }
  const {key,steps}=path;
  const find=name=>steps.find(step=>step.label===name);
  const change=(name,proof,part)=>{
    const step=find(name);
    if(step)Object.assign(step,{proof,...(part&&{part})});
  };
  // Insert after a complete idea. Never split the two sides of a comparison.
  function add(after,part,label,proof){
    const at=find(after);
    if(!at||steps.length>=11||find(label))return;
    let i=steps.indexOf(at);
    while(steps[i]?.bond)i++;
    if(i<steps.length-1)steps.splice(i+1,0,{part,label,proof});
  }
  const flip=k=>hash('evidence/'+k+'/'+seed)%2;
  const multiple=/ (?:two|three|four|five|several|multiple|zwei|drei|vier|mehrere|verschiedene|[2-9]) /.test(s);
  const choice=/ (?:compare|comparison|alternatives?|before and after|versus|vs|different|vergleichen|vergleich\w*|vorher|unterscheid\w*) /.test(s);
  switch(key){
  case 'room':
    if(/ (?:architect\w*|plans?|layout|bauweise|architekt\w*|grundriss\w*) /.test(s))
      add('Room','wide','Building','Place the room in the building. Match a real detail to the whole.');
    if(multiple&&/ (?:rooms|suite[sn]|cabins|zimmer\w*|cottages) /.test(s)){
      change('Room','Show one room at a human scale. Keep access and capacity by the room.');
      change('Difference','Compare two views from one angle or inspect a detail of the actual room. Skip amenity headings.');
      change('Rate','Show how totals change with the length of stay. Reuse dates.');
      if(flip('room'))add('Stay','shelf','Find a room','Connect a party size to rooms that fit. Open each real option from here.');
      else add('Difference','work','Capacity','Match beds to guests. Show which rooms fit this party.');
    }
    if(/ (?:breakfast|brunch|frühstück\w*) /.test(s))
      add('Outside','wide','Morning','Come back to the breakfast table. Use verified details. If all you know is inclusion, keep it by the rate.');
    if(/ (?:hiking|walks?|paths?|trails?|ferry|walking|fähre\w*|wander\w*|wege?) /.test(s))
      add('Outside','wide','Outing','Trace one real outing from the door. Use only supplied distances or directions.');
    if(/ (?:enquir\w*|inquir\w*|anfrag\w*) /.test(s)){
      change('Dates','Price the stay from dates, nights and guests. Never imply live availability.');
      change('Arrival','Show the actual draft with room, dates and total. Let the guest edit it.');
    }
    break;
  case 'edition':
    if(/ (?:prints?|printed|ink|paper|stock|druck\w*|papier\w*|farben?) /.test(s))
      add('Binding','wide','Impression','Show the print at reading distance, then resolve one color or texture at actual size.');
    if(/ (?:samples?|preview|contents|browse|lesen|leseprobe\w*|inhalt\w*) /.test(s))
      add('Page','shelf','Preview','Let a reader enter a sample by sight and return to the same position.');
    break;
  case 'taste':
    if(prepares.test(s)&&!find('Preparation'))change('Serving','Match the preparation to the choice. Use verified settings.');
    if(/ (?:gift (?:sets?|box(?:es)?|packs?)|geschenk(?:e|set\w*|box\w*)?) /.test(s))
      add('Method','wide','Gift','Open a real set. Show contents and price.');
    if(/ (?:recipes?|rezepte?) /.test(s))
      add('Flavour','spread','Recipe','Show one step and quantity. Link to the recipe.');
    if(choice||multiple&&/ (?:bottles|flavours?|flavors?|choices|oils|sorten|flaschen|weine|öle) /.test(s)){
      change('Flavour','Compare stated flavours. Skip quizzes.');
      if(find('Recipe')||flip('taste'))add('Method','pair','Value','Compare known prices for equal amounts.');
      else add('Flavour','spread','In use','Pair each choice with a different meal.');
      change('Pack','Price the chosen items together. Keep units.');
    }
    if(/ (?:quantit\w*|sizes|packs|bottles|cases|bag size|menge\w*|größen|flaschen|packungen|\d*\s?(?:ml|g|grams?|kg)) /.test(s))
      add('Serving','work','Amount','Divide real pack size by the chosen portion. Show full uses and remainder.');
    if(/ (?:shipping|postage|delivery|versand\w*|lieferkosten) /.test(s))
      change('Contents','Compare totals across a known delivery threshold. Keep flat rates by the total.');
    break;
  case 'programme':
    if(/ (?:workshops?|masterclasses|werkstätten) /.test(s))
      add('Times','shelf','Workshop','Connect a showing to the session. Keep participation and timing clear.');
    if(/ (?:passes|festival pass|pässe|festivalpässe) /.test(s))
      add('Access','pair','Pass','Check which events the pass covers. Use the same day for comparison.');
    if(/ (?:seats?|seating|sitz\w*|plätze\w*) /.test(s))
      add('Access','work','Seat','Locate available seats. Pair any seat plan with a list.');
    if(/ (?:days|tonight|tomorrow|weekend|tage\w*|heute|morgen|wochenende) /.test(s))
      add('Moment','shelf','Another showing','Give the other titles a different scale. Retain the day when changing title.');
    break;
  case 'journey':
    if(/ (?:departures|dates|termine|abfahrten) /.test(s)&&(choice||multiple)){
      change('Options','Group the actual departures by route. Keep duration and cost in view.');
      add('Terrain','work','Departure choice','Check which departures fit the party. Keep the route when changing the date.');
    }else if(choice||multiple&&/ (?:routes|hikes|trips|walks|tours|wege|touren) /.test(s)){
      if(flip('route'))add('Terrain','wide','Route comparison','Put both trips on one diagram. Use the same scale. Name the tradeoff.');
      else add('Terrain','pair','Commitment','Compare the hardest moments side by side. Show where they come in the day.');
    }
    if(/ (?:guides|leaders?|führerin|reiseleiter\w*) /.test(s))
      add('Preparation','spread','Guide','Pair the named guide with the route they actually lead.');
    if(/ (?:meeting|train|ferry|transport|arrival|anreise\w*|treffpunkt\w*) /.test(s))
      add('Places','edge','Getting there','Trace a verified connection to the meeting point for that departure.');
    break;
  case 'slot':
    if(workshop(s)||/ (?:repairs?|service checks?|wartung\w*|reparatur\w*|\w*werkstatt) /.test(s)){
      change('Example','Locate each concern on one drawing. Show the whole object.');
      change('Work','Move in on a part. Show the work it needs.');
      change('People','Show the tool in action. Credit known people.');
      change('Beforehand','Separate intake from pickup. State only known times.');
      change('Time','Show the full slot. Recheck the end time on a service change.');
      add('Work','work','Triage','Match symptoms to a service. Leave diagnosis to the shop.');
    }else if(/ (?:portraits?|porträts?|barbers|team|artists|friseure) /.test(s)){
      change('People','Match a specific technique to the hands doing the work.');
      add('People','shelf','Practitioner','Connect the service to real work or an available practitioner.');
    }
    break;
  case 'table':
    if(/ (?:pick ?up|take ?away|collection|to go|abhol\w*|mitnehmen) /.test(s)){
      path.turn='Follow the order from the counter to collection.';
      change('Room','Show the collection point. Keep the route to it clear.');
      change('Service','Use actual collection windows and cutoffs. Keep the chosen time in view.','detail');
      change('Plan','Change quantities. Keep the running order, total and time together.');
      change('Visit','Return to the collection point with the chosen order and time.');
      add('Kitchen','pair','Pairing','Build a real selection from the menu. Show its combined price.');
    }
    if(/ (?:breakfast|brunch|lunch|dinner|seasonal|frühstück\w*|mittag\w*|abendessen) /.test(s))
      add('Service','wide','Table','Assemble one meal from the menu. Change from a close view to the whole setting.');
    break;
  case 'exchange':
    if(/ (?:formats?|markdown|csv|pdf|documents?|articles?|dokument\w*|artikel\w*) /.test(s)){
      if(flip('document'))add('Use','pair','Fidelity','Follow an exact link or value into its new use. Show what survives. Skip code and commentary.');
      else add('Use','wide','Trace','Follow a heading, field or link from source to output and back. Keep the source position.');
    }
    if(/ (?:events?|webhooks?|callbacks?|ereignisse) /.test(s))
      add('Trial','rows','Delivery','Follow a single event through the recorded delivery attempts. Show the final status.');
    break;
  case 'lookup':
    if(!/ (?:pricing|plans?|subscriptions?|tiers?|preise?|tarife?|kosten\w*) /.test(s))
      change('Usage','Describe which records the sample covers and when the source was updated.');
    if(/ (?:filters?|filter\w*|dates?|range|zeitraum|jahr\w*) /.test(s))
      add('Query','work','Scope','Narrow the actual result set. Keep a way back to all records.');
    if(/ (?:copy|share|cite|teilen|kopier\w*|zitier\w*) /.test(s))
      add('Passage','spread','Citation','Use the answer in a real destination. Carry the exact address into the citation.');
    break;
  case 'class':
    if(/ (?:galler(?:y|ies)|galerien?) /.test(s))
      add('Technique','shelf','Gallery','Compare work made with this technique. Credit the makers.');
    if(/ (?:ingredients?|diet\w*|vegetarian|allerg\w*|zutaten|vegan\w*|vegetar\w*) /.test(s)){
      change('Materials','Trace one technique through the tools participants handle.');
      add('Lessons','rows','Ingredients','Check ingredients by course. Mark unknowns. Never infer safety.');
    }
    break;
  case 'lineup':
    if(/ (?:acts|bands|artists|musiker|künstler) /.test(s)&&/ (?:stages|bühnen|line ?up|spielplan) /.test(s))
      add('Set','pair','Discovery','Follow an instrument or a contrasting sound to another act. Link both.');
    if(/ (?:save|personal|planner|clash\w*|speicher\w*|persönlich\w*|merkliste) /.test(s)){
      change('Choices','Edit a personal schedule beside the full timetable.');
      if(/ (?:overlap\w*|parallel|conflicts?|clash\w*|überschneid\w*|gleichzeitig) /.test(s))
        add('Choices','pair','Conflict','If times clash, compare on one axis. Keep alternatives.');
    }
    break;
  default:
    if(kind==='portfolio'&&find('First project')){
      if(/ (?:plans?|sections?|layouts?|grundrisse?|schnitte?) /.test(s)){
        add('Decision','pair','Plan','Compare verified plans on one axis. Follow a point from the plan to the built view.');
      }else if(choice){
        add('Decision','pair','Proof','Compare one intervention from the same viewpoint. Mark reconstructions.');
      }
      if(/ (?:wayfinding|signage|orientation|leitsystem\w*|wegweisung) /.test(s))
        add('Second project','wide','Distance','Take a visitor past a real decision point. Check the sign at reading distance.');
    }else if(kind==='portfolio'&&find('Playback')){
      if(/ (?:audio|sound|mixes|scores?|music|klang\w*|ton\w*|musik\w*) /.test(s))
        add('Moment','wide','Listening','Locate the change on the real recording. Let listeners replay a short passage.');
    }else if(kind==='product'&&find('Fit')){
      if(/ (?:configur\w*|customi[sz]\w*|anpassen|konfig\w*) /.test(s)){
        change('Fit','Show how the selected object fits its intended setting. Use real dimensions.','pair');
        add('Context','work','Build','Test a combination. Keep dependent options and their costs in sync.');
      }
      if(/ (?:measurements?|lengths?|dimensions?|scale|maße|maßstab|länge\w*) /.test(s))
        add('Construction','wide','Scale','Compare alternatives against a shared, measured reference. Keep the units.');
    }else if(kind==='site'&&find('Observation')){
      if(/ (?:notebook\w*|notes|fieldwork|observations|records|notiz\w*|protokoll\w*) /.test(s))
        add('Context','spread','Notebook','Open a source entry at the detail on view. Keep the way back to that spot.');
    }else if(kind==='site'&&find('Practice')){
      if(/ (?:projects?|assignment\w*|coursework|portfolio|projekt\w*|aufgabe\w*) /.test(s))
        add('Variation','wide','Project','Use that move in a complete task. Show what a finished attempt looks like.');
    }
  }
  if(!['participate','issue','occasion','onsite','apply'].includes(key))extend(kind,s,seed,steps,add,views);
  return path;
}
