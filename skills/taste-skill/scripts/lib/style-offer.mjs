import './help.mjs';
import { subject } from './journey.mjs';

// A specific request still has to fit the task and available media.
const names={
  foldout:/\b(fold ?outs?|concertina|accordion (book|print)|facing pages|leporellos?|falt(buch|blatt|bogen))\b/,
  proofs:/\b(contact sheet|kontaktbogen)\b/,diptych:/\b(diptych(on)?)\b/,
  panorama:/\b(panoram(a(bild)?|ic))\b/,
  exploded:/\b(exploded view|explosionszeichnung)\b/,
  sampler:/\b(swatch(es)?|farbfächer|stoffmuster)\b/,
  section:/\b(cutaway|cross section|querschnitt)\b/,
  register:/ (overprint(ing)?|überdruck|riso(graph(y|ie)?|grafie)?|siebdruck) /,
  track:/\b(playhead|waveform|wellenform)\b/,
  handover:/\bkanban\b/
};
function requested(facts) {
  const wants=facts.split(/[.!?;,\n]/)
    .map(x=>' '+x.replace(/[^\p{L}\d]+/gu,' ').trim()+' ').join('|');
  return r=>names[r.id]?.test(wants)||wants.includes(' layout '+r.id.replaceAll('-',' ')+' ');
}

// An event layout needs an event. A real pivot needs a joint. Treat an
// absent clue as weak evidence, never as a veto on an explicit layout.
const stage=/\b(screening|concert|festival|konzert|gala\b|theat|event|programm(e|s)?\b|spielplan|lineup|gigs?\b|recital|workshop|seminar|vernissage|ausstellung|premiere|konferenz|showtime|performance)/;
// A site map is not geography. The same holds for a "tour" of a
// typeface. Require the material, or let a named layout override.
const evidence={
  terrain:/\b(geogr|terrain|hiking|trails?|route map|topogr|cartogr|satellite|gps|mapbox|landkarte|gelände|wander|höhenprofil|relief map)/,
  spectrum:/\b(gradient|colou?r (grad|mix|pick|edit|swatch)|lighting|spectrum|mus(ic|ik)|audio|farbverlauf|licht|spektrum)/,
  exploded:/\b(assembly|mechanic|exploded|hardware|robot|3d|cad\b|bauteil|montage|explosion|take apart|zerleg)/,
  'model-table':/\b(spatial|city|town|3d|urban|stadt|raumplan|floor ?plan|modellbau|grundriss)/
};
const visible={
  balance:s=>/\b(pivot|hinge|handle|moving|joint|lever|folding|klapp|hebel|gelenk|scharnier|griff|dreh|wippe)/.test(s),
  portrait:s=>/\b(portrait|face|people|person|headshot|team|staff|model|maker|gesicht|porträt|menschen|mitarbeit|gründer)/.test(s),
  calendar:(s,live)=>live||/\b(availab|timetable|bookings|calendar|agenda|schedule|dates|events|hotel|season|spielplan|kalender|termin|verfüg|saison)/.test(s),
  playbill:(s,live)=>live,
  // A number only counts here with a unit or decision.
  measure:s=>/([$€£]|\b(eur|usd|gbp))\s*\d|\d\s*([%$€£]|(ms|s|h|mins?|[cmk]?m|m[l2]|k?g|lbs?|gb|mb|seats?|plätzen?|euros?|usd|gbp|eur)\b)|\b(costs?|measure|mins?|seconds?|hours?|prices?|fees?|distance|length|weight|speed|hourly|meters?|metres?|maße|preise?|höhe|dauer|gewicht|kosten|strecke|stunden?|minuten?|sekunden?)\b/.test(s),
  foldout:s=>/\b(books|booklet|zine|print|paper|pages?|spread|album|edition|fold|leaflet|magazine|buch\b|heft|druck|papier|katalog|seite|falt)/.test(s),
  dispatch:s=>/\b(news|journal|press|article|blog|magazin|zeitung|nachricht|redaktion|release notes|changelog|publishing)/.test(s),
  track:s=>/\b(reel|film|music|sound|audio|podcast|time|voice|playhead|clip\b|trace|video|latency|stimme|musik|spur|ton|klang|schnitt|zeit)/.test(s)
};
// Give the visitor’s goal some weight alongside the first recognized
// task word. These are qualities of the work, never fixed sets of IDs.
const second={
  heartbeat:['trigger','time-cost','decision'],
  latency:['time-cost','first-result','decision'],
  exchange:['first-result','before-after','command','output'],
  programme:['live-date','venue','reel','calendar'],
  table:['menu','threshold','venue'],
  taste:['finish','pair','process','collection'],
  journey:['human-scale','environment','route','distance'],
  room:['stay','threshold','built']
};
export function relevance(pool,facts,task,media){
  const words=facts.normalize('NFKC').toLowerCase();
  const named=new Set(pool.filter(requested(words)));
  const desk=task.kind==='dashboard';
  const topic=subject(task.kind,words);
  const also=second[topic];
  const live=topic==='programme'||stage.test(words)||
    (task.kind==='place'||task.kind==='site')&&/\b(tickets?|tours?|museums?|venues?)\b/.test(words);
  const character=/\b(character|mascot|puppet|figur|illustrat|cartoon|playful|kinder|maskottchen|puppe|verspielt)/.test(words);
  const picture=['photo','work','film'].includes(media);
  const place=task.kind==='place'||['built','wayfinding'].includes(task.id);
  const matches=r=>!!(r.tasks||(task.cues.length && r.when?.includes(task.id)));
  const score=new Map();
  for(const r of pool){
    const related=task.link && r.when?.includes(task.link.id);
    // One word can dominate the task detector. Give a suitable medium
    // and another cue a chance too, even on a fresh machine.
    const real=visible[r.id];
    const prop=r.family==='character'?(character?4:-16):real?(real(words,live)?1:-16):0;
    const material=r.media&&media?(r.media.includes('none')?2:3):0;
    const native=picture&&r.media?.includes('photo')||media==='ui'&&r.when?.some(w=>['canvas','output','command','first-result','before-after','search'].includes(w));
    const fit=also?.some(key=>r.when?.includes(key));
    // On a tool page, a different menu or motion alone must not qualify
    // a news layout, playhead or mascot. Explicit requests still win.
    const unlikely=media!=='model'&&(evidence[r.id]?.test(words)===false||
      prop<0&&(task.kind==='software'||place&&r.family==='character'));
    score.set(r,unlikely?-72:(matches(r)?(desk?12:5):fit?4:related?3:0)+material+(native?1:0)+prop);
  }
  return {named,score,matches,desk};
}
