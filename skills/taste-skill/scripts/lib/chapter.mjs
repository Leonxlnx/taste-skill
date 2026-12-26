import './help.mjs';
import { visual } from './scene-plan.mjs';
import { hash, rotation } from './style-random.mjs';
import { chapterStyle, chapterScript } from './chapter-stage.mjs';
import { planesMatch, planesCue, planesFiles } from './planes.mjs';
import { transferFiles } from './transfer.mjs';
import { passageMatch, passageCue, passageScript, passageStyle } from './passage.mjs';
import { fieldMatch, fieldCue, fieldScript, fieldStyle } from './field.mjs';
import { arcMatch, arcCue, arcScript, arcStyle } from './arc.mjs';
import { intertitleMatch, intertitleCue, intertitleScript, intertitleStyle } from './intertitle.mjs';
import { dialCue, dialPair, dialFiles } from './dial.mjs';
import { drawerMatch, drawerCue, drawerFiles } from './drawer.mjs';
import { albumMatch, albumCue, albumScript, albumStyle } from './album.mjs';
import { illustrated, inkPair, drawingFiles } from './illustrated.mjs';
import { chapterSample } from './chapter-art.mjs';

const modes={
  ...illustrated,
  planes:planesCue,
  passage:passageCue,
  field:fieldCue,
  arc:arcCue,
  intertitle:intertitleCue,
  dial:dialCue,
  drawer:drawerCue,
  album:albumCue,
  transfer:'Mark the same short value with data-tc-key in the source and result. Show what it means in each.',
  reel:'Cut between full views on the same sight line. Leave room for the words in each crop.',
  prints:'Turn the work over like loose prints on one surface. Give each a different reason to look.',
  drift:'Let the next shot enter over the first. Keep both full frames legible in turn.',
  track:'Align the views. Mark the change with data-tc-focus.'
};

// --pool describes opening candidates. --views counts existing pictures
// across the page. A named gallery gets the set unless a chapter is explicit.
export function pairChapters(book,options={}){
  const {kind,scene,steps}=book;
  const {views,media}=options;
  if(!views||!['work','photo'].includes(media)||kind==='software'||kind==='dashboard')
    return pair(book,options);
  const lead=options.multiple?2:1;
  const min=scene?({wall:3,cut:2,pairing:2}[scene]??1):0;
  const gallery=['wall','cut','curtain'].includes(scene);
  const full=gallery&&!(options.autoScene||options.scene==='auto');
  // With two stills and no separate camera, take the opener into the pair.
  const space=views-lead;
  const left=full?0:min?space-min:Math.min(views,Math.max(2,space));
  const result={views,...pair(book,{...options,left})};
  if(gallery&&!full){
    const used=steps.filter(s=>s.linked).length;
    result.sceneViews=Math.max(min,Math.min(scene==='cut'?4:6,space-used));
  }
  return result;
}

// Start near the change of scale or a result. A choice, form or table
// still works as a separate unit. Only use media the brief can support.
function pair(book,options){
  const {kind,id,task,seed,steps}=book;
  const {chapter,media,notes}=options;
  const requested=chapter!==undefined&&chapter!=='auto';
  if(chapter==='off')return;
  if(requested&&(typeof chapter!=='string'||!Object.hasOwn(modes,chapter)))
    throw Error('Choose a chapter from --help.');
  if(kind==='dashboard'||steps.length<4){
    if(requested)throw Error('Use a chapter on a page with two body sections.');
    return;
  }
  if(!requested&&(notes||options.carry||options.scene==='off'))return;
  if(!requested&&options.left<2)return;
  // A pair shares one stop, including on pages without a camera.
  if(!requested&&(options.autoScene||options.scene==='auto'||!book.scene&&media)&&options.summary&&steps.length<=8)return;
  const scene=book.scene?book.target:-1;
  const runs=[];
  // When several real pairs compete, move to a different subject on
  // the next draw. A bonded pair always beats two unrelated sections.
  const join=s=>'join/'+s.label;
  const bag=!requested&&options.summary&&options.drawn;
  const last=bag&&[...bag].findLast(x=>typeof x==='string'&&x.startsWith('join/'));
  for(let i=1;i<steps.length-2;i++){
    for(let n=2;n<=3&&i+n<steps.length;n++){
      if(!requested&&options.left<n)continue;
      const group=steps.slice(i,i+n);
      // Venue and its actual entrance form one photographic pair in a programme.
      if(i<=scene&&scene<i+n||group.some(s=>!requested&&!visual(s)&&!(s.label==='Access'&&group[0].label==='Venue')||['rows','work','finish','shelf'].includes(s.part)))continue;
      // Prefer a free pair when a built-in carry already uses this stop.
      // Keep a competing cut possible and allow the only available pair.
      const conflict=!requested&&book.carry&&!media&&!group[0].bond&&group.includes(steps[book.target]);
      // A third shot must not take the first half of a separate pair.
      if(!requested&&n===3&&group[2].bond&&!group[1].bond)continue;
      const score=(group[0].bond?2:conflict?-.5:0)-(last===join(group[0])?1:0)+(requested?(n-2)*.5:0)+hash('pair/'+id+'/'+seed+'/'+i+'/'+n)/2**32;
      runs.push({group,score});
    }
  }
  let run=runs.sort((a,b)=>b.score-a.score)[0];
  if(!run){
    if(requested)throw Error('Keep two adjacent sections free of forms, tables and a separate scene.');
    return;
  }
  if(!requested||chapter==='dial'){
    const turn=dialPair(book,options,runs,requested);
    if(turn&&(requested||!options.drawn?.has('dial')&&hash('dial/'+seed)%4===0)){
      options.drawn?.add('dial');
      for(const s of turn.group)s.linked=true;
      return {chapter:'dial',thread:dialCue};
    }
    if(requested)throw Error('Keep two times together outside a separate scene.');
  }
  const drawing=inkPair(book,options,runs);
  if(drawing!==null)return drawing;
  const has=name=>steps.some(s=>s.label===name);
  const catalog=has('Record')&&has('Passage');
  const pages=has('Spread')&&has('Page');
  const picks=media==='model'||media==='film'&&kind==='software'?['reel','drift','track']:
    kind==='software'&&(!media||['ui','data','work'].includes(media))?['track','transfer']:
    kind==='software'||['ui','data','type'].includes(media)||!media&&options.autoScene?['track']:
    media==='film'||['audio','reel','listening','live-date'].includes(task)?['reel','drift']:
    ['publication','output','archive','specimen'].includes(task)?['prints','drift']:
    ['reel','prints','drift'];
  if((media==='model'||media==='data'&&kind!=='software')&&
    /\b(?:compare|measur\w*|settings?|distances?|presets?|extrusion|lighting|amounts?|totals?|vergleichen|mess\w*|entfernung\w*|werte|einstellungen)\b/i.test(options.summary))
    picks.push('transfer');
  if(kind!=='software'&&!picks.includes('track')&&(!media||['photo','work'].includes(media))&&
    (pages||albumMatch(options.summary)))
    picks.push('album');
  if(kind==='software'&&picks.includes('transfer')&&
    (catalog||drawerMatch(options.summary)))
    picks.push('drawer');
  if(!catalog&&picks.includes('transfer')&&planesMatch(options.summary))picks.push('planes');
  if(kind!=='software'&&picks.includes('reel')&&
    (media==='film'||arcMatch(options.summary)))
    picks.push('arc');
  if(!picks.includes('album')&&intertitleMatch(book,options))picks.push('intertitle');
  const count=options.views??options.pool;
  const photos=kind!=='software'&&['photo','work'].includes(media)&&!['wall','fold'].includes(book.scene)&&
    !picks.includes('album')&&!picks.includes('arc');
  const building=photos&&kind!=='product'&&!['arch','mapfold'].includes(book.scene)&&count>=2&&passageMatch(options.summary);
  if(building)picks.push('passage');
  const series=photos&&(options.left??count)>=4&&(kind!=='product'||fieldMatch(options.summary));
  if(series)picks.push('field');
  // Reserve loose prints for paper or occasional photo sets.
  if(options.views>=2&&photos&&picks.includes('prints')&&picks.includes('reel')&&
    ['Room','Day out','Kitchen','Method','Venue'].some(has)&&
    hash('paper/'+id+'/'+seed)%5!==0)picks.splice(picks.indexOf('prints'),1);
  const fits=rotation(picks,requested?null:options.drawn);
  // Prefer known tasks over keywords.
  const preferred=pages?'album':catalog?'drawer':building?'passage':series?'field':null;
  const flip=pages&&/\b(?:(?:turn(?:ing)?|flip(?:ping)?) (?:the )?pages?|page[ -]?turn\w*|blättern|durchblättern|umblättern)\b/i.test(options.summary);
  const chosen=fits.includes(preferred)&&(flip||hash('match/'+id+'/'+seed)%5<(series?1:3));
  const mode=requested?chapter:chosen?preferred:fits[hash([kind,task,id,seed].join('/'))%fits.length];
  if(mode==='passage')run=runs.find(r=>r.group.length===2&&
    r.group.some(s=>['Room','View','Outside','Venue'].includes(s.label)))??run;
  if(mode==='arc')run=runs.find(r=>r.group[0].label==='Highlight'&&r.group[1].label==='Moment')??run;
  // Keep the third shot for an actual third subject. A stray contribution
  // or price after a pair should keep its own space on a short page.
  const third=!book.scene&&(mode==='drawer'&&run.group.some(s=>['Fidelity','Trace'].includes(s.label))||
    mode==='arc'&&run.group[2]?.label==='Other title');
  const brief=!requested&&steps.length<10&&!third;
  if(run.group.length!==2&&(brief||pages||catalog||mode==='track'&&has('Use')&&has('Example')||mode==='planes'||mode==='transfer'))
    run=runs.find(r=>r.group.length===2);
  // A tracked comparison can also follow an exception into the fix.
  if(mode==='track'&&!notes&&has('Example')&&has('Use')&&has('Exception')){
    const pairs=runs.filter(r=>r.group.length===2&&['Use/Exception','Exception/Integration','Example/Use'].includes(r.group.map(x=>x.label).join('/')));
    const next=pairs.filter(r=>join(r.group[0])!==last);
    if(next.length)run=next[hash('fix/'+seed)%next.length];
  }
  if(bag){if(last)bag.delete(last);bag.add(join(run.group[0]))}
  options.drawn?.add(mode);
  for(const part of run.group)part.linked=true;
  return {chapter:mode,thread:modes[mode]};
}

function preview(mode,sample,content){
  return '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>Scroll study · '+mode+'</title><style>body{margin:0;background:Canvas;color:CanvasText;font:100%/1.5 system-ui}'+
      'main>p{margin:0;padding:10svh 6vw;font-size:clamp(1.2rem,2.4vw,2.5rem);max-width:28em}'+sample.style+'</style>\n'+
      '<link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>\n'+
      '<body><main><p>'+sample.intro+'</p>\n'+content+'<p>'+sample.close+'</p></main></body></html>\n';
}

export function chapterFiles(mode,kind,seed){
  if(typeof mode!=='string'||!Object.hasOwn(modes,mode))throw Error('Unknown chapter.');
  if(Object.hasOwn(illustrated,mode))return drawingFiles(mode,preview);
  if(mode==='dial')return dialFiles(preview,kind==='software');
  if(mode==='planes')return planesFiles();
  if(mode==='drawer')return drawerFiles();
  if(mode==='transfer')return transferFiles(seed);
  const item=(art,copy)=>
    '  <section>\n    <div class="tc-art">'+art+'</div>\n    <div class="tc-copy">'+copy+'</div>\n  </section>';
  const template=mode==='passage'?'<img alt="" fetchpriority="low"><!-- Add src. Set data-focal="55 40" at the subject’s x y % from top left. -->':['field','arc','intertitle'].includes(mode)?'<img alt="" fetchpriority="low"><!-- Add src, width, height and useful alt text -->':mode==='track'?'<!-- Art or result. Optional data-tc-focus on the change. -->':'<img alt="" loading="lazy"><!-- Add src, width, height and useful alt text -->';
  const lines=mode==='track'||mode==='intertitle'?'<h2><!-- Point --></h2><p><!-- One passage --></p>':'<p><!-- One passage --></p>';
  const group=rows=>'<div data-taste-chapter="'+mode+'">\n'+rows.map(row=>item(...row)).join('\n')+'\n</div>\n';
  const sample=chapterSample(mode);
  return {
    'chapter-template.html':'<!-- Outside .ts-flow. Link chapter.css and defer chapter.js.\n'+
      '  2–5 changes in order. Keep controls off the art. Skip captions.\n'+
      (mode==='passage'?'  One photo each. Match --tp-stone to the wall. Check the crop halfway.\n':'')+
      (mode==='field'?'  1–3 images each. First fills the screen. Set object-position. End on picture two of the last set.\n':'')+
      (mode==='arc'?'  One still each. Set object-position in %. Controls in a div after h2.\n':'')+
      (mode==='intertitle'?'  Use one photo per step. Short second h2 or data-title on one later h2. Contrast --tg-type with --tg-paper. Set object-position.\n':'')+
      (mode==='album'?'  Images only. Optional data-border on .tc-art. Set object-position in %. Localize data-prev and data-next on the group.\n':'')+
      '  Fixed header height in --tc-top. Send taste:detach before removal. -->\n'+
      group([[template,lines],[template,lines]]),
    'chapter.css':mode==='passage'?passageStyle:mode==='field'?fieldStyle:mode==='arc'?arcStyle:mode==='intertitle'?intertitleStyle:mode==='album'?albumStyle:chapterStyle(mode),
    'chapter.js':mode==='passage'?passageScript():mode==='field'?fieldScript():mode==='arc'?arcScript():mode==='intertitle'?intertitleScript():mode==='album'?albumScript():chapterScript(mode),
    'chapter.html':preview(mode,sample,group(sample.rows))
  };
}
