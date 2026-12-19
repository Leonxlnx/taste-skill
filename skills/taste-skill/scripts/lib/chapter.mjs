// Link related evidence across two or three sections. Leave transactions in flow.
import './help.mjs';
import { hash } from './style-random.mjs';
import { chapterStyle, chapterScript } from './chapter-stage.mjs';
import { transferFiles } from './transfer.mjs';
import { arcScript, arcStyle } from './arc.mjs';
import { drawerFiles } from './drawer.mjs';
import { albumScript, albumStyle } from './album.mjs';
import { chapterSample } from './chapter-art.mjs';

const modes={
  arc:'Project the stills along one curved wall. Keep faces in view on both sizes.',
  drawer:'Select one record. Lift its excerpt from the index. Show the resulting data. Use brand colors on the drawer.',
  album:'Turn a spread. Use one landscape or two portraits per step. Keep faces clear of the seam.',
  transfer:'Mark the same short value with data-tc-key in the source and result. Show what it means in each.',
  reel:'Cut between full views on the same sight line. Leave room for the words in each crop.',
  prints:'Turn the work over like loose prints on one surface. Give each a different reason to look.',
  drift:'Let a detail enter the margin of the wide shot. Follow its edge into the next view.',
  track:'Keep one example in place as it changes. Align the part people need to compare.'
};

// Start near the change of scale or a result. A choice, form or table
// still works as a separate unit. Only use media the brief can support.
export function pairChapters(book,options={}){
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
  const scene=book.scene?book.target:-1;
  const runs=[];
  for(let i=1;i<steps.length-2;i++){
    for(let n=2;n<=3&&i+n<steps.length;n++){
      const group=steps.slice(i,i+n);
      if(i<=scene&&scene<i+n||group.some(s=>['rows','work','finish'].includes(s.part)))continue;
      const score=(n-2)*.5+hash('pair/'+id+'/'+seed+'/'+i+'/'+n)/2**32;
      runs.push({group,score});
    }
  }
  let run=runs.sort((a,b)=>b.score-a.score)[0];
  if(!run){
    if(requested)throw Error('Keep two adjacent sections free of forms, tables and a separate scene.');
    return;
  }
  const catalog=steps.some(s=>s.label==='Record')&&steps.some(s=>s.label==='Passage');
  const pages=steps.some(s=>s.label==='Spread')&&steps.some(s=>s.label==='Page');
  const picks=kind==='software'&&(!media||['ui','data','work'].includes(media))?['track','transfer']:
    kind==='software'||['ui','data','model','type'].includes(media)?['track']:
    media==='film'||['audio','reel','listening','live-date'].includes(task)?['reel','drift']:
    ['publication','output','archive','specimen'].includes(task)?['prints','drift']:
    ['reel','prints','drift'];
  if(kind!=='software'&&(!media||['photo','work'].includes(media))&&
    (pages||/\b(?:photo[ -]?(?:book|album)|picture book|printed (?:zine|publication)|look[ -]?book|scrapbook|travel journal|artist(?:['’]s)? book|fotoalbum|fotobuch|bilderbuch|bildband|reisealbum|reisetagebuch|druckausgabe)s?\b/i.test(options.summary)))
    picks.push('album');
  if(kind==='software'&&picks.includes('transfer')&&
    (catalog||/\b(?:archives?|records?|documents?|help (?:pages?|cent(?:er|re))|web pages|sites|web data|indexing|knowledge base|search|catalog(?:ue)?s?|dokumente?|webseiten?|suche|einträge?|kataloge?)\b/i.test(options.summary)))
    picks.push('drawer');
  if(kind!=='software'&&picks.includes('reel')&&
    (media==='film'||/\b(?:film|cinema|screenings?|movie|theatre|stage|trailer|reel|sound design|composer|exhibition|photograph(?:y|er)|gallery|museum|kino|filme?|galerie|ausstellung|fotograf\w*)s?\b/i.test(options.summary)))
    picks.push('arc');
  const fresh=picks.filter(k=>!options.drawn?.has(k));
  const fits=fresh.length?fresh:picks;
  // A concrete task is stronger evidence than a word in the summary.
  // Reserve some seeds for another treatment. Never override an explicit draw.
  const preferred=pages?'album':catalog?'drawer':null;
  const flip=pages&&/\b(?:(?:turn(?:ing)?|flip(?:ping)?) (?:the )?pages?|page[ -]?turn\w*|blättern|durchblättern|umblättern)\b/i.test(options.summary);
  const chosen=fits.includes(preferred)&&(flip||hash('match/'+id+'/'+seed)%5<3);
  const mode=requested?chapter:chosen?preferred:fits[hash([kind,task,id,seed].join('/'))%fits.length];
  const anchor=catalog?'Record':pages?'Spread':mode==='drawer'?'Example':mode==='arc'?'Highlight':null;
  if(anchor){
    const paired={Record:'Passage',Example:'Use',Spread:'Page',Highlight:'Moment'};
    run=runs.find(r=>r.group[0].label===anchor&&r.group[1].label===paired[anchor]&&
      (['Example','Highlight'].includes(anchor)||r.group.length===2))??run;
  }
  if(mode==='transfer'&&!catalog){
    // Prefer a concrete pair, including the receiving app when available.
    const pairs=runs.filter(r=>r.group.length===2);
    run=pairs.find(r=>r.group[0].label==='Example'&&r.group[1].label==='Use')??pairs[0];
  }
  options.drawn?.add(mode);
  for(const part of run.group)part.linked=true;
  return {chapter:mode,thread:modes[mode]};
}

export function chapterFiles(mode){
  if(typeof mode!=='string'||!Object.hasOwn(modes,mode))throw Error('Unknown chapter.');
  if(mode==='drawer')return drawerFiles();
  if(mode==='transfer')return transferFiles();
  const item=(art,copy)=>
    '  <section>\n    <div class="tc-art">'+art+'</div>\n    <div class="tc-copy">'+copy+'</div>\n  </section>';
  const template=mode==='arc'?'<img alt="" fetchpriority="low"><!-- Add src and useful alt text -->':mode==='track'?'<!-- A non-interactive result or screenshot -->':'<img alt="" loading="lazy"><!-- Add src and useful alt text -->';
  const lines='<h2><!-- Point --></h2><p><!-- One passage --></p>';
  const group=rows=>'<div data-taste-chapter="'+mode+'">\n'+rows.map(row=>item(...row)).join('\n')+'\n</div>\n';
  const sample=chapterSample(mode);
  return {
    'chapter-template.html':'<!-- Use on its own outside .ts-flow. Link chapter.css and defer chapter.js once.\n'+
      '  Keep 2–5 sections in reading order. Give each a real view. Keep controls in the text, off the art.\n'+
      (mode==='arc'?'  Use one still per section. Set object-position in %. Put extra copy and controls in a div after h2.\n':'')+
      (mode==='album'?'  Images only. Optional data-border on .tc-art. Set object-position in %. Localize data-prev and data-next on the group.\n':'')+
      '  Set --tc-top to the fixed header height. Dispatch taste:detach on the group before removing. -->\n'+
      group([[template,lines],[template,lines]]),
    'chapter.css':mode==='arc'?arcStyle:mode==='album'?albumStyle:chapterStyle(mode),
    'chapter.js':mode==='arc'?arcScript():mode==='album'?albumScript():chapterScript(mode),
    'chapter.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>Scroll study · '+mode+'</title><style>body{margin:0;background:#f6f4ec;color:#162c32;font:100%/1.5 system-ui}'+
      'main>p{margin:0;padding:10svh 6vw;font-size:clamp(1.2rem,2.4vw,2.5rem);max-width:28em}'+sample.style+'</style>\n'+
      '<link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>\n'+
      '<body><main><p>'+sample.intro+'</p>\n'+group(sample.rows)+'<p>'+sample.close+'</p></main></body></html>\n'
  };
}
