// Public product demonstrations. Each needs a visible change, a way to
// check it, and enough room for both. Never quote a supplied brief.
import './help.mjs';

// A capability can stand on its own or be one part of a named product.
// Negations have been removed. Ignore tools that only build or host the site.
function activity(kind, s) {
  s=s.replace(/ (?:but|please|with) no code (?:editor|review|example|changes?) /g,' ')
    .replace(/ (?:built|made|implemented) (?:with|using|in) (?:an? )?(?:(?:coding|development) environment|coding app) /g,' ');
  const match = re => re.test(s);
  const study = match(/ (?:(?:ai|ki|ml|model|research|machine learning) labs?|ai research|(?:sound|audio|foley) research|(?:klang|audio|ton)forschung|research (?:groups?|institut\w*)|forschungs(?:gruppe|labor\w*|institut\w*)|ki labor\w*) /);
  if (kind === 'site' && !study) return;
  if (match(/ (?:apis?|sdk|webhooks?|uptime|monitors?|monitoring|observability|cron\w*|profiling|(?:distributed|request) trac(?:e[rs]?|ing)|latency|staging|hosting|überwach\w*) /) && !study) return;
  if (match(/ (?:foley|sound effects?|soundtracks?|silent (?:short )?(?:films?|clips?|video\w*)|audio generation|geräusch\w*|verton\w*|stummfilm\w*) /) &&
      (study || match(/ (?:ai|ki|generat\w*|audible effects?|sound (?:effects?|tracks?) (?:for|from)|add\w*|reconstruct\w*|erzeug\w*|verton\w*) /))) return 'sync';
  if (study) return 'finding';
  const dev = match(/ (?:ade for (?:coding|software)|agentic development|coding (?:assistants?|agents?|tools?|environments?)|code (?:editors?|agents?|review|changes?)|ides?|pull requests?|dev(?:eloper|elopment) environments?|entwicklungsumgebung\w*|codeeditor\w*|programmierassistent\w*) /);
  const change = match(/ (?:diffs?|patch(?:es)?|tests?|builds?|repos?|branches|commits?|code review|run code|source code|quellcode|tests? ausführen) /);
  const apply = match(/ (?:edit\w*|approv\w*|accept\w*|changes?|preview\w*|fix\w*|rewrit\w*|cod(?:e|ing)|implement\w*|übernehmen|freig\w*|ändern|änderungen|vorschau) /);
  const app = match(/ (?:coding (?:apps?|studio|workspace)|code workspace|programmierapp\w*) /) &&
    match(/ (?:agent\w*|cli|ide|programming|developer\w*|code|diffs?|web design|vorschau\w*|quellcode) /);
  if (dev || app || (apply && change && match(/ (?:code|repository|git|coding|branches|quellcode) /))) return 'revision';
  const web = match(/ (?:ai browser|web ?browsers?|internetbrowser|browser (?:for|that|app|with|für)|open tabs?|across tabs?|browser tabs?|browser extension|lesezeichen|browsertabs?) /);
  const cite = match(/ (?:citat\w*|quellen\w*|zit\w*|quotes?|footnotes?|references?|sources?|passages?) /);
  const ask = match(/ (?:find\w*|search\w*|questions?|answer\w*|ask\w*|compare\w*|vergleichen|check\w*|summari[sz]\w*|fragen?|antworten?|suchen?|prüfen|recherch\w*) /);
  if ((cite && (ask || web)) || (web && ask && match(/ (?:tabs?|pages?|websites?|seiten|lesen) /))) return 'citation';
  if ((web || match(/^ (?:a |an )?(?:ai |ki )?browser (?:app )?$/)) && !match(/ (?:browser game|compatibility|cross browser|test\w*|privacy|private|tracking|ad block\w*|spiele?) /)) return 'session';
  if (match(/ (?:ai agents?|ki agent\w*|assistants?|assistent\w*) /) &&
      match(/ (?:approv\w*|permissio\w*|confir\w*|authori\w*|human review|before sending|freigab\w*|berechtigung\w*|bestätig\w*) /)) return 'authority';
}

// The same question can be entered through its source, its result or the
// moment of doubt. Keep dependent actions together in each reading.
const scenes = {
  revision:[
    'history', 'Take one real request all the way to a reviewed change.',
    'Reject one edit. Check the preview and final diff agree.',
    '1234567 3124567 4512367','45 12',
    'open|Change|Show a finished difference at useful scale. Keep the original close.',
    'wide|Request|Start in the actual work. Name the one thing that should change.',
    'detail|Scope|Isolate the affected object. Keep an untouched neighbour for scale.',
    'work|Proposal|Fit the edited line to the visible result. Reveal dependencies only where relevant.',
    'pair|Decision|Accept or reject one change. Hold the corresponding detail still.',
    'wide|Preview|Open the result at real size. Preserve the edit at phone width.',
    'edge|Checks|Show what was checked, with one way to spot a mistake.',
    'spread|Control|Show exactly which changes stay local or need permission.',
    'finish|Try it|Keep a way back to the edit beside the real next step.'
  ],
  citation:[
    'search', 'Let the reader check one sentence against the original.',
    'Open the passage. Return to the same word and confirm the source.',
    '1234567 3124567 4512367','34 12',
    'open|Answer|Give a short answer room to read. Let one phrase open its evidence.',
    'wide|Question|Start from something the reader cannot tell at a glance.',
    'work|Scope|Show which material is in play. Keep excluded material out.',
    'detail|Claim|Bring one precise phrase forward. Keep its exact source attached.',
    'wide|Passage|Set the original at reading size. Match the phrase across the cut.',
    'spread|Context|Zoom out to the paragraph or the tab. Retain the reader’s place.',
    'pair|Conflict|Show what a second source changes or leaves uncertain.',
    'aside|Record|Keep the selected source with the answer wherever it goes.',
    'finish|Return|Restore the answer and place the next action within reach.'
  ],
  sync:[
    'before-after', 'Build the page around one recognisable event in a clip.',
    'Seek and switch tracks while paused. Keep the exact frame.',
    '1234567 3124567 4512367','12 45',
    'open|Moment|Open on the moment of contact. The visitor starts the sound.',
    'wide|Scene|Run enough of the original to predict the sound.',
    'detail|Impact|Hold the exact frame that gave it away.',
    'pair|Take|Switch the track at that frame. Keep levels comparable.',
    'work|Layer|Isolate a small sound worth hearing. Keep its source in the frame.',
    'wide|Room|Add back the space around it. Give the sound time to decay.',
    'spread|Method|Connect a real research decision to the difference heard.',
    'edge|Limits|Let a difficult example test the claim. Credit recordings.',
    'finish|Listen again|Return to the saved instant. Offer the work or a contact.'
  ],
  finding:[
    'first-result', 'Put one research question in front of evidence a visitor can inspect.',
    'Follow a result back to its method and limitations. Verify attribution.',
    '1234567 3124567 3412567','12 34',
    'open|Work|Give one research object the frame. State what the group studies.',
    'wide|Question|Show what was hard to see in the original material.',
    'detail|Condition|Isolate the part that makes this case difficult.',
    'spread|Observation|Open the finding at its native scale. Label simulations.',
    'pair|Control|Keep the same sample and scale for a fair comparison.',
    'work|Method|Tie a method to one observable difference.',
    'edge|Boundary|Show where the claim stops. Avoid imaginary numbers.',
    'aside|Publication|Keep real sources, dates and authors with the result.',
    'finish|People|Return to the work through the people behind it and how to reach them.'
  ],
  session:[
    'focus', 'Carry one live page through a browsing session.',
    'Switch away, then recover the selected page and reading position.',
    '1234567 3124567 4512367','12 45',
    'open|Page|Lead with actual content inside the browser. Show its specific advantage.',
    'wide|Start|Open a familiar task. Show only the controls it needs.',
    'detail|Place|Keep one line of real content readable.',
    'pair|Choice|Show why the user would change views.',
    'work|Switch|Change context while keeping the original recognizable.',
    'wide|Focus|Clear the working area for the chosen page.',
    'spread|History|Expose how much of the task is preserved and where.',
    'edge|Restore|Return to the exact place the visitor left.',
    'finish|Start here|Offer the right path for this device.'
  ],
  authority:[
    'handoff', 'Show the exact boundary between a proposal and an action.',
    'Decline a step. Check that the demonstration leaves the original intact.',
    '1234567 3124567 3412567','12 34',
    'open|Proposal|Begin one decision before a change. Label the demo.',
    'wide|Intent|Show one concrete request and its scope.',
    'detail|Access|Identify what the assistant needs to see.',
    'work|Preview|Examine a realistic draft, with the destination visible.',
    'pair|Consent|Make the consequences of accepting and declining equally clear.',
    'wide|Outcome|Reflect the choice on the actual object. Keep this local.',
    'spread|Review|Show who approved what or where the assistant stopped.',
    'edge|Recovery|Expose the real recovery path or say what cannot be undone.',
    'finish|Proceed|Keep the final state. Offer a reset and the real next action.'
  ]
};

// Prefer a composition with space for the actual evidence. Reward
// neighbouring states, a long reading line or timed media independently.
// Let explicit requests win. Never override media and task constraints.
const formats = {
  revision:['history','canvas','command'],
  citation:['search','output','evidence'],
  sync:['listening','audio','time','reel'],
  finding:['research','publication','evidence'],
  session:['focus','reading','search'],
  authority:['handoff','decision','command']
};
export function evidenceFit(row, value) {
  const cue = value?.split('use/')[1];
  if (!Object.hasOwn(formats,cue)) return 0;
  const subjects = formats[cue];
  const wide = ['spread','cap','caption'].includes(row.shape);
  const close = ['side','island','inset'].includes(row.shape);
  const compare = row.shape==='spread' || row.id==='steps' || row.id==='instrument';
  if (row.id==='script' && cue!=='finding' || row.id==='field' && cue!=='citation') return -16;
  if (row.id==='manifest' || row.id==='sentence' && !['authority','citation'].includes(cue)) return -21;
  const readable = ['type','index'].includes(row.shape);
  const timed = row.id==='track' || row.id==='cinema';
  const suited = (
    cue==='sync' ? timed || wide :
    cue==='revision' ? compare || close :
    cue==='finding' ? wide || row.shape==='offset' :
    cue==='authority' ? close || readable :
    cue==='citation' ? readable || close :
    wide || ['center','index'].includes(row.shape)
  );
  if (cue==='sync' && readable || ['authority','revision'].includes(cue) && row.id==='library') return -14;
  const when = row.when || [];
  const relevant = subjects.some(key=>when.includes(key));
  return (relevant ? 11 : 0) + (suited ? 10 : 0) +
    (compare && cue==='revision' ? 7 : 0);
}

export function situation(kind, facts) {
  if (kind!=='software' && kind!=='site') return;
  const key=activity(kind, facts);
  if (!key) return;
  const [id,idea,test,orders,pairs,...beats]=scenes[key];
  return {id:kind==='site'?'research':id, hits:['use/'+key], key, idea, test,
    path:[idea,orders.split(' '),pairs,...beats]};
}

// Show one move that can be judged and the state to carry through.
export function makeExample(item, value) {
  const cue=value?.split('use/')[1];
  if (!Object.hasOwn(formats,cue)) return;
  const parts=scenes[cue];
  const i=item.seed % 7;
  item.pageAction=parts[i+6].split('|')[2]+' '+parts.at(-1).split('|')[2];
}
