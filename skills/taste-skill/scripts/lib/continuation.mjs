// A visual direction can suit several different jobs. The verbs and materials
// in the brief can call for a different route through the same opening.
import './help.mjs';
import { setting, context } from './contexts.mjs';
import { route } from './story-routes.mjs';
import { billed } from './journey.mjs';
import { hash } from './style-random.mjs';

export function redirect(kind,s,draft){
  if(kind==='portfolio'&&/ (?:audio|voice|sound|radio|podcasts?|stimme\w*|hörbuch\w*) /.test(s)&&
    / (?:listen\w*|play\w*|reels?|mixes|hören|abspielen|hörprobe\w*) /.test(s))return route(kind,'listening');
  if(kind==='site'&&/ (?:archives?|collections?|journal|catalogue|sammlung\w*|archiv\w*) /.test(s)&&
    / (?:brows\w*|explore|search|read|exhibitions?|issues?|durchsuchen|lesen|stöbern) /.test(s)){
    const steps=route(kind,'collection-index');
    steps[0]={part:'open',label:'Selection',proof:'Show what the collection contains. Open one entry directly.'};
    return steps;
  }
  return setting(kind,s,draft);
}

// A new section earns space with a different visitor question and its
// material. Same control in two states? Keep those together.
export function extend(kind,s,seed,steps,add,views){
  if(steps.length>=10)return;
  const has=re=>re.test(s);
  const known=name=>steps.some(p=>p.label===name);
  const options=[];
  const last=steps.at(-2).label;
  const offer=(after,part,label,proof)=>{
    if(known(label))return;
    const at=after.split('/').find(known);
    if(at)options.push({at,part,label,proof,rank:hash('follow/'+seed+'/'+label)});
  };
  if(kind==='software'){
    if(has(/ (?:proofing|client gallery|fotoauswahl|bildauswahl|kundengalerie) /))
      offer('Source/First edit','work','Selection','Compare two frames. Keep the chosen filename.');
    if(billed(s)&&!known('Usage'))
      offer(last,'rows','Plan','Cost for the example with units, allowance and limit.');
    if(has(/ (?:import\w*|migrat\w*|convert\w*|transfer\w*|umzug|umsteigen|konvertier\w*) /))
      offer('Problem/Source/Scope','pair','Mapping','Follow an original value through the change. Show what stays compatible.');
    if(has(/ (?:download\w*|export\w*|print\w*|pdf|csv|herunterladen|druck\w*) /))
      offer(['Real input','Consequence'].includes(steps[1].label)?last:'Real input/Transfer/Consequence','spread','File','Open the saved file at reading size. Check units or formatting.');
    if(has(/ (?:collabor\w*|shar(?:es?|ing)|invit\w*|team ?mates?|co ?workers?|colleague\w*|teilen|einlad\w*) /))
      offer('Coverage/Alternative/Requirements','pair','Recipient','Show the same work from the receiving side. Use only supported permissions.');
    if(has(/ (?:version\w*|history|changes?|undo|revisions?|restore|verlauf|änderung\w*) /))
      offer('Coverage/Transfer/Alternative','work','Recovery','Revisit an earlier state of the sample. Show exactly what a return would change.');
    if(has(/ (?:timing|duration|transition\w*|playback|dauer|abspielen) /))
      offer('Precision','wide','Playback','Replay the same moment at real speed. Give an equivalent still.');
    if(has(/ (?:reports?|analys\w*|planning|forecasts?|simulat\w*|estimat\w*|planer|bericht\w*|planung\w*) /))
      offer('Evidence/Precision','wide','Scenario','Keep a baseline visible. Recompute the consequence of a single assumption.');
  }else if(kind==='portfolio'){
    if(!known('Shortlist')&&has(/ (?:commissions?|hire|clients?|contact|enquir\w*|licen[cs]\w*|collabor\w*|anfragen?|zusammenarbeit|kontakt) /))
      offer(last,'work','Reference','Take a title or time into the enquiry.');
    if(has(/ (?:trailers?|film\w*|(?:kurz|dokumentar)filme|footage|documentar\w*|cinema|motion|animation|video\w*|schnitt\w*) /))
      offer('Second work/Second project/New context','spread','Cut','Match frame to sequence. Credit the cut. Play on request.');
    if(has(/ (?:kits?|downloads?|sources?|data|research|studies|studien|quellen?|daten) /))
      offer('Decision/Choice/Revision','wide','Source','Pair source and work to show the contribution.');
    if(has(/ (?:prints?|editions?|printmaking|physical|installations?|locations?|plakate?|ausstellungen?) /))
      offer('New context/Second project','wide','Installed','Show real scale in the intended setting.');
    if(views>=5&&!known('Index')&&has(/ (?:series|works|collection|projects?|pieces|arbeiten|projekte|kollektion) /))
      offer('First project','shelf','Study','Compare works from one project. Link enlarged views to their source.');
  }else if(kind==='product'){
    if(has(/ (?:licen[cs]\w*|lizenzen?|permissions?|rights) /))
      offer('Use/Selection/Surface','rows','Rights','Compare real uses and permissions. Keep license terms by the choice.');
    if(has(/ (?:sizes?|fit|dimensions?|compatib\w*|matching|passform|größe\w*|kompatib\w*) /)&&!known('Scale')&&!known('Amount'))
      offer('Setting/Context','pair','Compatibility','Test the closest fitting options against one known measure. Show the limit.');
    if(has(/ (?:colors?|colours?|finish(?:es)?|materials?|fabrics?|variations?|farben?|oberflächen|materialien) /))
      offer('Setting/Construction','shelf','Samples','Compare the available finishes in the same light. Update the object in view.');
    if(has(/ (?:kits?|starter sets?|parts?|components?|pockets?|assembly|accessories|teile|bausatz|zubehör) /)&&!has(/ (?:replacement|spare|ersatz) (?:parts?|teile) /))
      offer('Comparison/Construction','wide','Assembly','Lay out the real parts around the assembled object. Show how they fit.');
    if(has(/ (?:subscriptions?|weekly|monthly|intervals?|deliveries|monatlich\w*|abos?|liefertermine?) /))
      offer('Contents/Configuration','work','Delivery','Show when the order arrives. Use the real schedule and costs.');
    if(has(/ (?:listen|record\w*|audio|play|sound|samples?|hör\w*|klang\w*) /)&&has(/ (?:speakers?|microphones?|audio|sound|earphones?|headphones?|instruments?|ton|musik) /))
      offer('Comparison/Use','work','Audition','Play a real sample on request. Keep level, source and limitations close.');
  }else if(kind==='place'){
    if(has(/ (?:dates?|open\w*|hours?|times?|weekends?|sessions?|termine?|zeiten|öffnungs\w*) /))
      offer('Choice/Activity','work','Day','Start with a day. Show what visitors can actually do then. Preserve the selected option.');
    if(has(/ (?:route|directions?|nearby|access|getting there|map|lageskizze|anfahrt|lage|anreise\w*) /))
      offer('Timing/Arrival','wide','Orientation','Use a real plan or a route diagram with named landmarks. Keep a text alternative.');
    if(has(/ (?:tickets?|admission|passes|fees?|rates?|eintritt|preise?|tarife?) /))
      offer('Timing','work','Admission','Show one visit total by group and fee.');
    if(has(/ (?:guest ?houses?|hotels?|inns?|gästehaus|pension) /)&&known('Rates'))
      offer('Surroundings/Room','wide','Approach','Frame the arrival from outside. Let one landmark lead to the door.');
    if(has(/ (?:program\w*|galleries|exhibitions?|gardens?|nursery|menus?|collections?|ausstellung\w*|garten\w*) /))
      offer('Activity','wide','Highlight','Walk up to one real highlight. Let its material or scale change the view.');
  }
  if(kind==='site'||kind==='place'){
    if(has(/ (?:volunteer\w*|participat\w*|contribute|join|donate|memberships?|apply|applications? (?:due|open|close|accepted)|enrol\w*|mitmachen|bewerb\w*|anmeld\w*|helfen) /))
      offer('Implication/Connections/Scope/Range/Choice/Path/Timing/Selection','work','Take part','Match an actual way to participate with the time and requirements it needs.');
    if(!known('Triage')&&has(/ (?:classes|courses|lessons|curriculum|\w*kurse|unterricht|seminare) /)&&
      !has(/ (?:directory|platform|listings|software|apps?|verzeichnis|jobs) /))
      offer('Variation/Materials/Delivery','shelf','Next session','Group dates for this class. Keep level and duration close.');
    if(has(/ (?:estimate|pricing|prices|quote|request|repair\w*|reparatur\w*|kosten|angebot|anfrage\w*) /)&&!known('Triage'))
      offer('Method/Choice/Check','work','Estimate','Use confirmed rates or prepare the details needed for a quote. Keep the request editable.');
    if(has(/ (?:ink|letterpress|paper|binding|buchdruck|papier) /))
      offer('Trace/Check','detail','Impression','Compare proof and final print at actual size.');
    if(has(/ (?:years?|calendar|history|change\w*|dates?|seasons?|wandel|jahre\w*|entwicklung) /))
      offer('Reading/Observation/Experience','wide','Timeline','Put real events on a common scale. Move between dates and their evidence.');
  }
  const picked=new Set();
  for(const {at,part,label,proof} of options.sort((a,b)=>a.rank-b.rank)){
    if(steps.length>=10)break;
    if(picked.has(at))continue;
    picked.add(at);
    add(at,part,label,proof);
  }
  if(steps.length===8)context(kind,s,steps,add);
}
