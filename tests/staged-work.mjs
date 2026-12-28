// A display case for the visitor's work, not repeated desktop scenery.
import assert from 'node:assert/strict';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { sampleFor } from '../skills/taste-skill/scripts/lib/samples.mjs';
import { annotate } from '../skills/taste-skill/scripts/lib/studies.mjs';
import { evidence } from '../skills/taste-skill/assets/identity/work.mjs';
const poses=new Set(), topics=new Set();
for (const kind of ['revision','sync','citation']) {
  for(let i=0;i<32;i++) {
    const sample=sampleFor('use/'+kind,i);
    assert(sample);
    const plans=new Set();
    for(let n=0;n<40;n++){
      const label=evidence(sample,n);
      assert.equal(label,evidence(sample,n));
      assert(label && label.length<130, label);
      assert(!/[<>;:\x00-\x1F]/.test(label), label);
      plans.add(label);
      poses.add(label);
    }
    assert.equal(plans.size,2);
    topics.add(sample);
  }
}
assert.equal(poses.size,192);
assert.equal(topics.size,96);
for(const value of [undefined,null,'__proto__','unlisted','toString']){
  assert(!evidence(value,1));
}
const cases=[
  ['Desktop coding app, agents collaborate on web design, preview responsive edits locally, approve individual changes, free beta download','ui'],
  ['AI browser, open tabs, cited answers, verifiable quotes, save sources and share collections','ui'],
  ['Research lab, match sound effects to a silent film','film']
];
for(const [summary,media] of cases){
  const flags={seed:3183141776,from:'auto',story:true,type:true,media};
  for(const sample of [false,true])for(const pace of ['showcase','still']){
    const output=style('software',summary,{...flags,sample,pace});
    const p=output.picks[0];
    annotate(p,{summary,media,pace});
    assert.equal(!!p.sample,sample);
    const m=printStyles(output);
    assert.equal(m.includes('One shot for the demo.'),sample&&pace==='showcase');
    assert.equal(m.includes('Adapt the shot to the available work.'),sample&&pace==='showcase');
    if(sample&&pace==='showcase'){
      assert(m.includes(evidence(p.sample,p.seed)));
      assert.equal(m.split('The brief wins.').length,2);
    }
  }
}
console.log('96 fictional briefs, 192 film directions, showcase only');
