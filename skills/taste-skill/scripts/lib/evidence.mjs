// Extend a story when the brief supplies material for another decision.
// Only fixed library text leaves this file. Never copy words from the query.
import './help.mjs';
import { hash } from './style-random.mjs';
import { timetable } from './art-brief.mjs';
import { redirect, extend } from './continuation.mjs';
import { arrange } from './journey.mjs';
import { billed } from './journey.mjs';
import { reading, workshop, storyWords, prepares } from './journey.mjs';
import { publicStory } from './subjects.mjs';
import { approach } from './approach.mjs';
import { wallPrints } from './story-routes.mjs';
import { departures } from './departures.mjs';
import { question } from './question.mjs';
import { outline } from './purpose.mjs';

function series(s,seed,drawn){
  if(/ (?:directory|platform|listings|merchandise|reviews|software|job|hire|blog|verzeichnis|vermietung|jobs) /.test(s))return;
  const bill=timetable(s);
  if(!bill&&(workshop(s)==='class'||/ (?:cooking|baking|pottery|ceramics|printing|weaving|painting|drawing|photography|woodworking) (?:schools?|classes|class|lessons?|courses?|workshops?) | (?:hands on workshops?|kochkurse?|kochschule\w*|töpferkurse?|backkurse?|\w*druckkurse?|malkurse?|fotokurse?) /.test(s)||
    / workshops? /.test(s)&&/ (?:techniques?|materials?) /.test(s)&&/ (?:class|classes) /.test(s))&&
    / (?:dates?|book(?:ing\w*)?|seats?|tickets?|availability|reserve|enrol\w*|choose|join|termin\w*|plätze?|platz|wählen|buchen|anmeld\w*) /.test(s)){
    return arrange('class',[
      'Follow a piece back to the class.',
      ['123456','312456','451236'],'12 45',
      'open|Class|Name the activity, place and next date if known.',
      'wide|Outcome|Let the finished piece show what people learn.',
      'detail|Technique|Isolate the deciding step.',
      'shelf|Lessons|Compare outcomes, levels and prices.',
      'spread|Session|Show a student at work.',
      'detail|Materials|Show what to bring and what is supplied.',
      'work|Places|Keep the group size when switching dates.',
      'finish|Join|Review date, group size, price, location and next step.'
    ],seed,drawn);
  }
  if(bill){
    const plan=/ (?:save|bookmark|personal|planner|plan your|speicher\w*|eigen\w* zeitplan|persönlich\w*|merkliste) /.test(s);
    return arrange('lineup',[
      'Build an evening around one name.',
      ['123456','312456','451236'],'12 45',
      'open|Event|Lead with one name. Group date and place. Link to times.',
      'wide|Bill|Feature a performer or speaker.',
      'detail|Set|Open one extract or topic.',
      (plan?'work':'rows')+'|Timetable|Align starts and ends. Mark any clashes here.'+
        (plan?' Choose, save and edit on this one timeline. If separate, link directly to it.':''),
      'spread|Venue|Place the stages or rooms in one view.',
      'detail|Crossing|Trace the way in. Give travel times only if known.',
      'shelf|Choices|Browse names by sound or subject. Link to their work.',
      'finish|Day|End at the entrance. Keep date and place on any saved plan.'
    ],seed,drawn);
  }
}

export function develop(kind,summary,seed,drawn,draft,views,task,edit=x=>x){
  if(kind==='dashboard')return;
  const s=storyWords(summary);
  const lead=outline(kind,s,seed,drawn,arrange);
  if(lead)return edit(lead);
  const prints=wallPrints(kind,s);
  let path=(prints&&arrange('prints',prints,seed,drawn))||
    (['place','site'].includes(kind)&&(series(s,seed,drawn)||departures(s,seed,drawn)))||reading(kind,summary,seed,drawn)||
    publicStory(kind,s,seed,drawn);
  if(!path){
    const rows=redirect(kind,s,draft);
    path=approach(kind,s,seed,drawn,rows)||{steps:rows};
  }
  path=edit(path);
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
    if(multiple&&/ (?:rooms|dorms|suite[sn]|cabins|zimmer\w*|cottages) /.test(s)){
      change('Room','Show one room at a human scale. Keep access and capacity by the room.');
      change('Difference','Match two angles or inspect a room detail. Skip amenity headings.');
      change('Rate','Show how totals change with the length of stay. Reuse dates.');
      if(flip('room'))add('Stay','shelf','Find a room','Connect a party size to rooms that fit. Open each real option from here.');
      else add('Difference','work','Capacity','Match beds to guests. Show which rooms fit this party.');
    }
    if(/ (?:breakfast|brunch|frühstück\w*) /.test(s))
      add('Outside','wide','Morning','Show the real breakfast. If only inclusion is known, keep it by the rate.');
    if(/ (?:hiking|walks?|paths?|trails?|ferry|walking|fähre\w*|wander\w*|wege?) /.test(s))
      add('Outside','wide','Outing','Trace a verified outing from the door.');
    if(/ (?:enquir\w*|inquir\w*|anfrag\w*) /.test(s)){
      change('Dates','Stay total from dates, nights and guests. No live availability claims.');
      change('Arrival','Review room, dates and total. Edit the request here.');
    }
    break;
  case 'edition':
    if(/ (?:prints?|printed|ink|paper|stock|druck\w*|papier\w*|farben?) /.test(s))
      add('Binding','wide','Impression','Go from reading distance to a texture at actual size.');
    if(/ (?:samples?|preview|contents|browse|lesen|leseprobe\w*|inhalt\w*) /.test(s))
      add('Page','shelf','Preview','Open the sample on a chosen page. Keep position.');
    break;
  case 'taste':
    if(prepares.test(s)&&!find('Preparation'))change('Serving','Match the preparation to the choice. Use verified settings.');
    if(/ (?:gift (?:sets?|box(?:es)?|packs?)|geschenk(?:e|set\w*|box\w*)?) /.test(s))
      add('Method','wide','Gift','Open a real set. Show contents and price.');
    if(/ (?:recipes?|rezepte?) /.test(s))
      add('Flavour','spread','Recipe','Link one measured step to its recipe.');
    if(choice||multiple&&/ (?:bottles|flavours?|flavors?|choices|oils|sorten|flaschen|weine|öle) /.test(s)){
      change('Flavour','Put the actual taste difference by the choice.');
      if(find('Recipe')||flip('taste'))add('Method','pair','Value','Compare prices for equal amounts.');
      else add('Flavour','spread','In use','Show one use where the choice matters.');
      change('Pack','Show unit prices and a total.');
    }
    if(/ (?:quantit\w*|sizes|packs|bottles|cases?|cans|dosen|bag size|menge\w*|größen|flaschen|packungen|\d*\s?(?:ml|g|grams?|kg)) /.test(s))
      add('Serving','work','Amount','Show total weight or volume. For portions show uses and remainder.');
    if(/ (?:shipping|postage|delivery|versand\w*|lieferkosten) /.test(s))
      change('Contents','Include delivery in totals. Check any threshold on both sides.');
    break;
  case 'programme':
    if(/ (?:workshops?|masterclasses|werkstätten) /.test(s))
      add('Times','shelf','Workshop','Pair session and showing. Give times and who can join.');
    if(/ (?:passes|festival pass|pässe|festivalpässe) /.test(s))
      add('Access','pair','Pass','Compare which events the pass covers on one day.');
    // The bill can open with the house or the film. Hold seat selection
    // until the last view before pricing, whichever order was drawn.
    if(/ (?:seats?|seating|sitzpl[aä]tz\w*|plätzen?|platzwahl|sitze?|saalplan) /.test(s))
      add(steps.at(-3).label,'work','Seat','Locate seats for the chosen time. Pair plan with list.');
    if(/ (?:days|tonight|tomorrow|weekend|(?:spiel)?tage\w*|heute|morgen|wochenende) /.test(s))
      add('Moment','shelf','Another showing','Link a related title. Keep the day.');
    else if(views!==1&&/ (?:screenings|films|double bill|filmen?|vorstellungen|doppelprogramm) /.test(s)&&
      !/ (?:one|single|same|ein\w*) (?:film|title|movie|titel) /.test(s))
      add('Moment','spread','Other title','Match a gesture between two films if possible. Link both.');
    break;
  case 'journey':
    if(/ (?:departures|dates|termine|abfahrten) /.test(s)&&(choice||multiple)){
      change('Options','Group by route. Include duration and cost.');
      add('Terrain','work','Departure choice','Find departures for this group. Keep route on date change.');
    }else if(choice||multiple&&/ (?:routes|hikes|trips|walks|tours|wege|touren) /.test(s)){
      if(flip('route'))add('Terrain','wide','Route comparison','Put both trips on one diagram. Use the same scale. Name the tradeoff.');
      else add('Terrain','pair','Commitment','Compare the hardest parts by time of day.');
    }
    if(/ (?:guides|leaders?|führerin|reiseleiter\w*) /.test(s))
      add('Preparation','spread','Guide','Match guides to verified routes.');
    if(/ (?:meeting|train|ferry|transport|arrival|anreise\w*|treffpunkt\w*) /.test(s))
      add('Places','edge','Getting there','Map a verified connection to this departure.');
    break;
  case 'slot':
    if(workshop(s)||/ (?:repairs?|service checks?|wartung\w*|reparatur\w*|\w*werkstatt) /.test(s)){
      change('Example','Locate each concern on one full drawing.');
      change('Work','Inspect a part and the work it needs.');
      change('People','Show the tool in use. Credit known people.');
      change('Beforehand','Separate intake from pickup. State only known times.');
      change('Time','Show the full slot. Recheck the end time on a service change.');
      add('Work','work','Triage','Match symptoms to a service. Leave diagnosis to the shop.');
    }else if(/ (?:portraits?|porträts?|barbers|team|artists|friseure) /.test(s)){
      change('People','Show a practitioner using one technique.');
      add('People','shelf','Practitioner','Link to real work or available people.');
    }
    break;
  case 'table':
    if(/ (?:pick ?up|take ?away|collection|to go|abhol\w*|mitnehmen) /.test(s)){
      path.turn='Follow the order from the counter to collection.';
      change('Room','Map the way to collection.');
      change('Service','Show pickup times, cutoff and selection.','detail');
      change('Plan','Edit the order. Update the total and keep the pickup time.');
      change('Visit','Return to the collection point with the chosen order and time.');
      add('Kitchen','pair','Pairing','Total for one menu selection.');
    }
    if(/ (?:breakfast|brunch|lunch|dinner|seasonal|frühstück\w*|mittag\w*|abendessen) /.test(s))
      add('Service','wide','Table','Pull back from a dish to a meal from the menu.');
    break;
  case 'exchange':
    if(/ (?:formats?|markdown|csv|pdf|documents?|articles?|dokument\w*|artikel\w*) /.test(s)){
      if(flip('document'))add('Use','pair','Fidelity','Pair the source and final line. Skip code.');
      else add('Use','wide','Trace','Follow one link back to its source. Skip code.');
    }
    if(/ (json|markdown|csv) (?:and|or|und|oder) (?!\1 )(?:json|markdown|csv) /.test(s))
      add('Trial','pair','Formats','Use each format for a different task. Sync edits.');
    if(/ (?:events?|webhooks?|callbacks?|ereignisse) /.test(s))
      add('Trial','rows','Delivery','Show attempts and final status for one real event.');
    break;
  case 'lookup':
    if(!billed(s))
      change('Usage','Describe which records the sample covers and when the source was updated.');
    if(/ (?:filters?|filter\w*|dates?|range|zeitraum|jahr\w*) /.test(s))
      add('Query','work','Scope','Narrow results. Make it easy to restore all records.');
    if(/ (?:copy|share|cite|teilen|kopier\w*|zitier\w*) /.test(s))
      add('Passage','spread','Citation','Use the answer elsewhere. Cite its exact address.');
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
      add('Set','pair','Discovery','Connect two acts through a shared sound. Link both.');
    break;
  default:
    if(kind==='portfolio'&&find('First project')){
      if(/ (?:plans?|sections?|layouts?|grundrisse?|schnitte?) /.test(s)){
        add('Decision','pair','Plan','Align verified plans. Find one point in the built view.');
      }else if(choice){
        add('Decision','pair','Proof','Compare one intervention from the same viewpoint. Mark reconstructions.');
      }
      if(task==='wayfinding')
        add('Second project','wide','Distance','Show the turn at eye level. For a proposal try mount.mjs on a real wall.');
    }else if(kind==='portfolio'&&find('Playback')){
      if(/ (?:[3-9]|three|four|five|drei|vier|fünf) (?:short )?(?:documentary )?(?:films|trailers|documentaries|(?:kurz|dokumentar)?filme) /.test(s))
        add('Contribution','shelf','Films','Match or contrast frames. Link each to its moment in the film.');
      if(/ (?:audio|sound|mixes|scores?|music|klang\w*|ton\w*|musik\w*) /.test(s))
        add('Moment','wide','Listening','Locate the change on the real recording. Let listeners replay a short passage.');
    }else if(kind==='product'&&find('Fit')){
      if(/ (?:configur\w*|customi[sz]\w*|anpassen|konfig\w*) /.test(s)){
        change('Fit','Test the fit in context with real dimensions.','pair');
        add('Context','work','Build','Test a combination. Keep dependent options and their costs in sync.');
      }
      if(/ (?:measurements?|lengths?|dimensions?|scale|maße|maßstab|länge\w*) /.test(s))
        add('Construction','wide','Scale','Compare alternatives against a shared, measured reference. Keep the units.');
    }else if(kind==='site'&&find('Observation')){
      if(/ (?:notebook\w*|notes|fieldwork|observations|records|notiz\w*|protokoll\w*) /.test(s))
        add('Context','spread','Notebook','Open the source at this detail. Keep a way back.');
    }else if(kind==='site'&&find('Practice')){
      if(/ (?:projects?|assignment\w*|coursework|portfolio|projekt\w*|aufgabe\w*) /.test(s))
        add('Variation','wide','Project','Apply it in a finished project.');
    }
  }
  if(!['participate','issue','occasion','onsite','apply'].includes(key))extend(kind,s,seed,steps,add,views);
  if(steps.length===8&&summary)question(s,steps,add);
  return path;
}
