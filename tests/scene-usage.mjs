// Keep a real shot out of contact forms and existing chapters. A scene
// uses specific work, just once, without an extra title or transition.
import assert from 'node:assert/strict';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { pageFiles,patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { stageNote } from '../skills/taste-skill/assets/continuity/shots.mjs';
import { changes,series } from '../skills/taste-skill/scripts/lib/series.mjs';

const tests=[
  ['feature','ui','Coding agent editor, plan a site, check a mobile preview and accept edits','original, revision'],
  ['field','ui','Browser for research across open tabs. Trace answers to quoted passages','excerpt, otherExcerpt'],
  ['track','film','Research lab for AI sound effects. Match a silent film and check timing.','contact, release']
];
let n=0;
for(const [id,media,summary,art]of tests){
  let count=0;
  const paths=new Set();
  for(let seed=0;seed<64;seed++){
    const options={summary,pace:'showcase',media,seed};
    const book=plan('software',id,options);
    book.series=series(book,options);
    const page=pageFiles(book,patterns);
    const make=()=>({'Stage.tsx':'','sequence.txt':page.text,'body.html':page.html});
    const files=make();
    stageNote(files,book);
    assert.equal(files['sequence.txt'],page.text);
    files['Stage.tsx']='stage';
    for (const skip of [{custom:true},{still:true},{series:{show:false}},{kind:'dashboard'}]){
      stageNote(files,{...book,...skip});
      assert.equal(files['sequence.txt'],page.text);
    }
    const blocked={...files,'body.html':'<section class="piece-2">A form</section>'};
    stageNote(blocked,book);
    assert.equal(blocked['sequence.txt'],page.text);
    stageNote(files,book);
    const text=files['sequence.txt'];
    assert.equal(files['body.html'],page.html);
    if(text===page.text)continue;
    const matches=[...text.matchAll(/<Stage path="([a-z ]+)" art=\{\[([^\]]+)\]\} \/>/g)];
    assert.equal(matches.length,1);
    const [hit]=matches;
    assert.equal(hit[2],art);
    assert(hit[1].split(' ').every(k=>Object.hasOwn(changes,k)));
    const block=text.slice(0,hit.index).split('\n\n').at(-1);
    const i=+block.match(/\(piece-(\d+)\)/)[1]-1;
    assert(i>0&&i<book.steps.length-1&&!book.steps[i].linked);
    assert(page.html.includes('class="piece-'+(i+1)+'"'));
    assert(text.includes('stage-run.mjs'));
    stageNote(files,book);
    assert.equal(text,files['sequence.txt']);
    paths.add(hit[1]);
    count++;
  }
  assert(count>12,id+' only '+count);
  assert(paths.size>=3);
  n+=count;
}
console.log('ok - '+n+' specific shots across 192 books. Still, dashboard, custom and occupied slots left alone.');
