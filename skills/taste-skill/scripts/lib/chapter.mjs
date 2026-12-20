import './help.mjs';
import { hash } from './style-random.mjs';
import { chapterStyle, chapterScript } from './chapter-stage.mjs';
import { planesMatch, planesCue, planesFiles } from './planes.mjs';
import { transferFiles } from './transfer.mjs';
import { passageMatch, passageCue, passageScript, passageStyle } from './passage.mjs';
import { fieldMatch, fieldCue, fieldScript, fieldStyle } from './field.mjs';
import { arcMatch, arcCue, arcScript, arcStyle } from './arc.mjs';
import { drawerMatch, drawerCue, drawerFiles } from './drawer.mjs';
import { albumMatch, albumCue, albumScript, albumStyle } from './album.mjs';
import { chapterSample } from './chapter-art.mjs';

const modes={
  planes:planesCue,
  passage:passageCue,
  field:fieldCue,
  arc:arcCue,
  drawer:drawerCue,
  album:albumCue,
  transfer:'Mark the same short value with data-tc-key in the source and result. Show what it means in each.',
  reel:'Cut between full views on the same sight line. Leave room for the words in each crop.',
  prints:'Turn the work over like loose prints on one surface. Give each a different reason to look.',
  drift:'Let a detail enter the margin of the wide shot. Follow its edge into the next view.',
  track:'Align changing results. Mark one changed value with data-tc-focus. Keep code in the working example.'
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
  const scene=book.scene?book.target:-1;
  const runs=[];
  for(let i=1;i<steps.length-2;i++){
    for(let n=2;n<=3&&i+n<steps.length;n++){
      if(!requested&&options.left<n)continue;
      const group=steps.slice(i,i+n);
      if(i<=scene&&scene<i+n||group.some(s=>['rows','work','finish','shelf'].includes(s.part)))continue;
      const score=(group[0].bond?2:0)+(requested?(n-2)*.5:0)+hash('pair/'+id+'/'+seed+'/'+i+'/'+n)/2**32;
      runs.push({group,score});
    }
  }
  let run=runs.sort((a,b)=>b.score-a.score)[0];
  if(!run){
    if(requested)throw Error('Keep two adjacent sections free of forms, tables and a separate scene.');
    return;
  }
  const has=name=>steps.some(s=>s.label===name);
  const catalog=has('Record')&&has('Passage');
  const pages=has('Spread')&&has('Page');
  const picks=kind==='software'&&(!media||['ui','data','work'].includes(media))?['track','transfer']:
    kind==='software'||['ui','data','model','type'].includes(media)||!media&&options.autoScene?['track']:
    media==='film'||['audio','reel','listening','live-date'].includes(task)?['reel','drift']:
    ['publication','output','archive','specimen'].includes(task)?['prints','drift']:
    ['reel','prints','drift'];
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
  const fresh=picks.filter(k=>!options.drawn?.has(k));
  const fits=fresh.length?fresh:picks;
  // Prefer known tasks over keywords.
  const preferred=pages?'album':catalog?'drawer':building?'passage':series?'field':null;
  const flip=pages&&/\b(?:(?:turn(?:ing)?|flip(?:ping)?) (?:the )?pages?|page[ -]?turn\w*|blättern|durchblättern|umblättern)\b/i.test(options.summary);
  const chosen=fits.includes(preferred)&&(flip||hash('match/'+id+'/'+seed)%5<(series?1:3));
  const mode=requested?chapter:chosen?preferred:fits[hash([kind,task,id,seed].join('/'))%fits.length];
  if(mode==='passage')run=runs.find(r=>r.group.length===2&&
    r.group.some(s=>['Room','View','Outside','Venue'].includes(s.label)))??run;
  if(mode==='arc')run=runs.find(r=>r.group[0].label==='Highlight'&&r.group[1].label==='Moment')??run;
  const brief=!requested&&steps.length<10&&mode!=='drawer'&&mode!=='arc';
  if(brief||pages||catalog||mode==='track'&&has('Use')&&has('Example')||mode==='planes'||mode==='transfer')run=runs.find(r=>r.group.length===2);
  options.drawn?.add(mode);
  for(const part of run.group)part.linked=true;
  const thread=mode==='track'&&kind!=='software'&&media!=='data'&&media!=='ui'?
    'Hold the subject in place. Change one detail between views.':modes[mode];
  return {chapter:mode,thread};
}

export function chapterFiles(mode){
  if(typeof mode!=='string'||!Object.hasOwn(modes,mode))throw Error('Unknown chapter.');
  if(mode==='planes')return planesFiles();
  if(mode==='drawer')return drawerFiles();
  if(mode==='transfer')return transferFiles();
  const item=(art,copy)=>
    '  <section>\n    <div class="tc-art">'+art+'</div>\n    <div class="tc-copy">'+copy+'</div>\n  </section>';
  const template=mode==='passage'?'<img alt="" fetchpriority="low"><!-- Set src. Add data-focal="55 40" with the subject’s x y percentages from top left. -->':mode==='field'||mode==='arc'?'<img alt="" fetchpriority="low"><!-- Add src and useful alt text -->':mode==='track'?'<!-- Art or result. Optional data-tc-focus on the change. -->':'<img alt="" loading="lazy"><!-- Add src and useful alt text -->';
  const lines=mode==='track'?'<h2><!-- Point --></h2><p><!-- One passage --></p>':'<p><!-- One passage --></p>';
  const group=rows=>'<div data-taste-chapter="'+mode+'">\n'+rows.map(row=>item(...row)).join('\n')+'\n</div>\n';
  const sample=chapterSample(mode);
  return {
    'chapter-template.html':'<!-- Use on its own outside .ts-flow. Link chapter.css and defer chapter.js once.\n'+
      '  Keep 2–5 sections in reading order. Give each a real change. Keep controls off the art. Omit obvious captions.\n'+
      (mode==='passage'?'  Use one photo per section. Set --tp-stone to the wall color. Check the crop halfway through.\n':'')+
      (mode==='field'?'  Use 1–3 images per section. The first fills the screen. Set object-position. In the last set the second picture closes the sequence.\n':'')+
      (mode==='arc'?'  Use one still per section. Set object-position in %. Put extra copy and controls in a div after h2.\n':'')+
      (mode==='album'?'  Images only. Optional data-border on .tc-art. Set object-position in %. Localize data-prev and data-next on the group.\n':'')+
      '  Set --tc-top to the fixed header height. Dispatch taste:detach on the group before removing. -->\n'+
      group([[template,lines],[template,lines]]),
    'chapter.css':mode==='passage'?passageStyle:mode==='field'?fieldStyle:mode==='arc'?arcStyle:mode==='album'?albumStyle:chapterStyle(mode),
    'chapter.js':mode==='passage'?passageScript():mode==='field'?fieldScript():mode==='arc'?arcScript():mode==='album'?albumScript():chapterScript(mode),
    'chapter.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>Scroll study · '+mode+'</title><style>body{margin:0;background:#f6f4ec;color:#162c32;font:100%/1.5 system-ui}'+
      'main>p{margin:0;padding:10svh 6vw;font-size:clamp(1.2rem,2.4vw,2.5rem);max-width:28em}'+sample.style+'</style>\n'+
      '<link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>\n'+
      '<body><main><p>'+sample.intro+'</p>\n'+group(sample.rows)+'<p>'+sample.close+'</p></main></body></html>\n'
  };
}
