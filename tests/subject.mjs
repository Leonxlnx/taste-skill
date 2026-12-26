// Real CLI handoff, replay, scope, handoff order and negative controls.
import assert from 'node:assert/strict';
import { productionCase } from '../skills/taste-skill/assets/identity/subject.mjs';
import { annotate } from '../skills/taste-skill/scripts/lib/studies.mjs';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
const web='Public web pages, structured records, link traversal within a project, field selection, copy Markdown or JSON, retry failed job, local developer playground';
const email='AI email for small product teams, a customer thread becomes a draft, check each line against its source and edit before sending';
const tasks=[
  ['software',web,'ui',12,true],
  ['software',email,'ui',12,true],
  ['site','Courtyard concerts in late summer, six choir and electronic duets, interactive sound prints, listen and plan an evening with a friend','work',10,false],
  ['software','Architecture review, a renovation plan on tracing paper, compare the proposed opening with existing walls, place notes and export a client report','ui',6,false],
  ['site','robotics lab, knitted cotton and grippers, sort clothes then fold them, no damage to fabric, test a grasp','model',6,false]
];
const seen=new Set(),samplers=new Set();
for (const [kind,summary,media,count,fiction] of tasks) {
  const request={kind,id:'wall'};
  const opts={media,summary,pace:'showcase'};
  const shots=new Set();
  for(let seed=0;seed<144;seed++){
    const p={...request,seed};
    const item=productionCase(p,opts,true);
    assert.deepEqual(item,productionCase(p,opts,true));
    assert(item?.shot&&item.shot.length<=280,summary);
    assert.equal(!!item.sample,fiction);
    if(fiction)samplers.add(item.sample);
    assert(!/[<>;:\x00-\x1F]|https?\b/i.test(item.shot+(item.sample||'')));
    shots.add(item.shot);
    seen.add(item.shot);
  }
  assert.equal(shots.size,count);
  for (const pace of ['calm','showcase','still']){
    const flags={seed:609,from:'auto',type:true,media,pace,story:true};
    const r=style(kind,summary,flags), p=r.picks[0];
    const shot=productionCase(p,{...opts,pace},true)?.shot;
    annotate(p,{...opts,pace},true);
    const out=printStyles(r);
    assert.equal(!!p.sample,fiction);
    assert.equal(out.includes(shot),pace==='showcase'&&kind!=='software',summary+' '+pace);
    if(pace==='showcase'&&kind==='software')assert(p.direction && !/Adapt the shot/.test(p.direction));
    if(fiction)assert(out.includes(p.sample));
    if(pace!=='showcase')assert(!p.direction);
    assert(!out.includes('secret.user@'));
  }
  for(const stop of [{scene:'off'},{image:'input.jpg'},{pool:5},{artSet:true}])
    assert(!productionCase(request,{...opts,...stop},true));
  assert(!productionCase({...request,kind:'dashboard'},opts,true));
  if(fiction){
    assert(!productionCase(request,opts));
    assert(!productionCase({...request,sample:'given'},opts,true));
    for (const suffix of ['No sample','supplied files','provided source','Eigene Daten','without a demo']) {
      assert(!productionCase(request,{...opts,summary:summary+'. '+suffix},true));
    }
  }
}
assert.equal(seen.size,46);
assert.equal(samplers.size,24);
const app={kind:'software',seed:123,id:'field'};
for(const summary of ['A documentation website for an email tool','Schedule a cron job','Software architecture for JSON APIs','No web scraping. Show a lunch menu.']){
  assert(!productionCase(app,{summary},true),summary);
}
for (const summary of ['Postfach mit Antwort und Entwurf','Webseiten auslesen und als JSON speichern']){
  assert(productionCase(app,{summary},true)?.sample,summary);
}
console.log('46 subjects, 24 open cases, 720 draws and 15 page handoffs');
