// Public projects have more than one way in. Let a reader, visitor or
// participant arrive through the work, the index or the place it leads to.
import './help.mjs';
import { membership } from './contexts.mjs';
import { arrange } from './journey.mjs';

export function publicStory(kind,s,seed,drawn){
  if(kind==='product')return membership(s,seed,drawn);
  if(!['place','site'].includes(kind))return;
  const has=re=>re.test(s);
  if(has(/ (?:software|platform|app|directory|listings|for hire|for rent|weddings?|photographers?|tickets? agency|design (?:agency|studio)|jobs?|store|shop|ticketing|verzeichnis|agentur|vermietung|jobsuche|hochzeit\w*) /))return;
  const choose=(key,lines)=>arrange(key,lines,seed,drawn);
  const local=kind==='place'||has(/ (?:visit\w*|admission|entrance|venue\w*|hours|open times|directions|museum|gallery|on display|in person|öffnungs\w*|besuch\w*|anreise\w*|eintritt\w*|galerie) /);
  if(kind==='site'&&has(/ (?:journals?|quarterly|magazines?|literary review|anthology|periodical|magazin\w*|zeitschrift\w*|anthologie\w*) /)&&
    has(/ (?:literary|fiction|poetry|writers?|short stories|essays?|photograph\w*|illustrat\w*|contributors?|publications?|read|issues|subscription|poems?|translat\w*|literatur\w*|texte?|erzählung\w*|beiträge|lesen|ausgaben?|gedichte?|geschichten|lyrik) /)&&
    !has(/ (?:personal journal|journaling|diary|impact factor|medical|academic|journaling app|scientific journal|tagebuch) /)){
    const printed=has(/ (?:print\w*|copies|paper|binding|gedruckt\w*|druck\w*|papier) /);
    const translated=has(/ (?:translat\w*|bilingual|übersetz\w*|zweisprachig\w*) /);
    const art=has(/ (?:illustrat\w*|photograph\w*|comics?|pictures?|zeichn\w*|bilder|fotos?\w*) /);
    return choose('issue',[
      'Open a piece, then give readers another way into the same issue.',
      ['1234567','3124567','4512367'],'12 45',
      'open|Publication|Name the publication and subject. Link straight to a piece.',
      'wide|Piece|Give a credited work enough room to read. Link to the whole.',
      translated?'detail|Translation|Credit the translator. Align both languages if supplied.':
        art?'detail|Plate|Show where the image sits in the piece. Credit the artist.':
        'detail|Passage|Read a passage at text size. Continue in the piece.',
      'rows|Contents|Group by title and author. Restore position on return.',
      printed?'spread|Issue|Show the cover and an actual spread to scale.':
        'spread|Issue|Connect two contributions. Keep both in reach.',
      'detail|Contributor|Follow a name to related work or a source.',
      'shelf|Selection|Group existing work by theme, maker or previous issue.',
      printed?'work|Copy|Keep paper, price and delivery with the edition.':
        'pair|Related|Show two takes on one subject.',
      has(/ (?:subscriptions?|subscribe|abonn\w*|abo) /)?
        'finish|Subscribe|Keep issue, format, cost and frequency at the decision.':
        'finish|Continue|Begin the next piece or resume reading.'
    ]);
  }
  if(has(/ (?:news|blog|reviews?|magazines?|journals?|coverage|merchandise|albums?|podcasts?|radio stations?|audio player|recordings?|nachrichten|magazin\w*|livealbum|konzertmitschnitt\w*) /))return;
  if(has(/ (?:festivals?|musikfestival\w*|kunstfestival\w*|design week|biennials?|biennale|festspiele\w*) /)){
    return choose('occasion',[
      'Follow one work into the programme.',
      ['1234567','3124567','4512367'],'12 45',
      'open|Event|Name the event, place and confirmed dates. Mark past editions.',
      'wide|Highlight|Give one work the screen. Include credits.',
      'detail|Moment|Hold one detail or excerpt. Play on request.',
      'shelf|Programme|Group by discipline. Keep dates and venue by the title.',
      'spread|Venue|Use the actual space or programme art. Locate the audience.',
      'detail|Connection|Trace one feature of the venue into a work shown there.',
      'rows|Times|Arrange confirmed entries by day and time.',
      'work|Plan|Trace a selection to its place, time or source.',
      'finish|Attend|Take the programme along. Check ticket status.'
    ]);
  }
  if(kind==='site'&&has(/ (?:residenc(?:y|ies)|resident program\w*|fellowships?|open call|residenz\w*|stipendi\w*) /)&&
    has(/ (?:eligib\w*|apply|applications?|deadlines?|bewerb\w*|einreich\w*) /))
    return choose('apply',[
      'Work back from the deadline.',
      ['1234567','3124567','4512367'],'12 45',
      'open|Opportunity|Name the programme, location and dates.',
      'wide|Setting|See the place at working scale.',
      'detail|Facilities|Connect a tool or resource to a project.',
      'rows|Eligibility|Check who can apply and when.',
      'spread|Example|Use a real project or the brief.',
      'detail|Selection|Use published criteria only.',
      'rows|Terms|Align commitments, costs and support.',
      'work|Requirements|Check what to send.',
      'finish|Apply|Keep date and official route together.'
    ]);
  if(kind==='site'&&has(/ (?:foundation|nonprofit|non profit|campaign\w*|charit\w*|community|conserv\w*|environment\w*|restoration|mutual aid|activism|stiftung\w*|gemeinnützig\w*|initiative\w*|verein\w*|naturschutz\w*) /)&&
    has(/ (?:volunteer\w*|activis\w*|join|take part|help|contribut\w*|participat\w*|mithelfen|helfen|mitmach\w*|unterstütz\w*|ehrenamt\w*|freiwillig\w*) /)){
    const history=has(/ (?:change\w*|years?|compar\w*|survey\w*|history|impact|wandel|jahre\w*|entwicklung\w*|vergleich\w*) /);
    return choose('participate',[
      'Follow a project to a job one person can do.',
      ['1234567','3124567','4512367'],'12 45',
      'open|Cause|Name the work, place and who can help.',
      'wide|Field|Locate one project. Use a real map or documentary material.',
      'detail|Task|Get close to the work. Name who does it.',
      'shelf|Roles|Match interests to actual needs. Offer single roles directly.',
      history?'pair|Change|Compare the same place or measure over time. Give dates and a source.':
        'spread|Method|Follow the task to the next person.',
      history?'detail|Reading|Open the record behind one change. Keep uncertainty visible.':
        'detail|Result|Show an outcome with its source or how to check it.',
      'rows|Requirements|Put time, costs, equipment and limits with the relevant role.',
      'work|Commitment|Find a shift or contact. Keep the role selected.',
      'finish|Join|Keep the details or prepare a message.'
    ]);
  }
  if(has(/ (?:hotels?|inn|lodge|guest ?house\w*|hostels?|unterkunft|hotel\w*|gästehaus|pension) /))return;
  if(has(/ (?:virtual|online only|(?:digital|online) exhibition|digital\w* ausstellung|virtuell\w*) /))return;
  const visit=has(/ (?:visits?|admission|opening (?:hours|times)|öffnungs\w*|besuch|eintritt\w*) /);
  if(!visit&&has(/ (?:archives?|archiv\w*) /))return;
  const exhibits=has(/ (?:exhibitions?|exhibits?|museums?|galleries|gallery|\w*ausstellung\w*|galerie\w*|museen) /);
  const market=has(/ (?:(?:street |farmers? |food |indoor |covered )markets?|market halls?|food halls?|independent kitchens|market stalls?|markthalle\w*|wochenmärkte|marktstände) /);
  if(market&&has(/ (?:finance|financial|stock|real estate|trading|analytics|research) /))return;
  const timed=visit||has(/ (?:dates?|hours|times?|season\w*|weekends?|monthly|weather|slots?|tickets?|zeiten|tage|wochenende\w*|jahreszeit\w*) /);
  if((!market&&!local)||!(exhibits||market||timed&&has(/ (?:baths?|swimming|pools?|gardens?|nursery|telescope\w*|parks?|observator\w*|stargazing|schwimmb(?:ad|äder)\w*|schwimmen|bäder|gärten|garten\w*|sternwarte\w*) /)))return;
  return choose('onsite',[
    'Plan a day around one reason to visit.',
    ['1234567','3124567','4512367'],'12 45',
    'open|Place|Show what is here, where and when.',
    exhibits?'wide|Work|Show one work at scale with its credit.':
      market?'wide|Counter|See what one person makes or sells. Locate their stall.':
      'wide|Activity|Let a visitor picture doing one specific thing here.',
    exhibits?'detail|Observation|Get close to a feature of that work. Show its scale.':
      market?'detail|Order|See an item and price at the counter.':
      'detail|Condition|Show when the activity is possible. Use real conditions or a dated example.',
    timed?'work|Day|Choose a day or time. Show what is open then, including exceptions.':
      'rows|Hours|Put opening days and exceptions by the relevant entrance or room.',
    'spread|Orientation|Match a view to its place.',
    'detail|Arrival|Give directions and known access details.',
    exhibits?'shelf|Collection|Locate other works. Mark what is on view.':
      market?'shelf|Stalls|Keep offerings, location and hours together.':
      'shelf|Choice|Compare another spot or time. Show restrictions.',
    has(/ (?:weather|rain|wetter\w*) /)?'rows|Conditions|Use the actual weather policy. Show what can change.':
      market?'rows|Route|Tour the chosen stalls during open hours.':
      'rows|Terms|Keep entry, duration, prices and exceptions together.',
    'finish|Visit|Keep the date, place and any fee.'
  ]);
}
