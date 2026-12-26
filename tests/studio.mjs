// node tests/studio.mjs
import assert from 'node:assert/strict';
import { readWords, makeIdentity } from '../skills/taste-skill/assets/identity/build.mjs';
import { assign } from '../skills/taste-skill/assets/identity/direction.mjs';
import { pair, studio, firstProof } from '../skills/taste-skill/assets/identity/studio.mjs';
import { annotate, light as prepare } from '../skills/taste-skill/scripts/lib/studies.mjs';
import { printStyles, style } from '../skills/taste-skill/scripts/style.mjs';

const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const light=c=>[.2126,.7152,.0722].reduce((a,t,i)=>a+t*linear(parseInt(c.slice(1+i*2,3+i*2),16)/255),0);
const ratio=(a,b)=>(Math.max(light(a),light(b))+.05)/(Math.min(light(a),light(b))+.05);
const sample={brand:'Loom',title:'Keep moments in sync',heading:'Play one take',body:'Choose the sound that matches the picture.',action:'Listen'};
const words=readWords(sample);
const kinds=['software','image','type','product','sync','citation','revision'];
const distributions=new Set();
let total=0;
for(const kind of kinds) {
  const covers=new Set(),styles=new Set(), starts=new Set(), profiles=new Set();
  for(let n=0;n<40;n++) {
    const key=kind+'-'+n;
    const proofs=studio(key);
    const start=firstProof(key);
    starts.add(start);
    profiles.add(proofs[start].frame);
    assert.deepEqual(studio(key),proofs);
    assert.deepEqual(Object.keys(proofs),['spread','cover','imprint']);
    assert.equal(new Set(Object.values(proofs).map(p=>p.frame)).size,3);
    covers.add(proofs.spread.frame);
    for(const spec of Object.values(proofs)) {
      distributions.add(spec.frame);
      styles.add([spec.ink,spec.paper,spec.accent,spec.alt].join());
      assert(['inside','close'].includes(spec.turn));
      if(spec.frame===1)assert.equal(spec.turn,'close');
      if([4,7].includes(spec.frame))assert.equal(spec.turn,'inside');
      const p=pair(spec);
      for(const row of [p.base,p.alternate]) {
        for(const [a,b] of [['ink','paper'],['muted','paper'],['link','paper'],['label','action'],['label','active'],['label','hover']]){
          assert(ratio(row[a],row[b])>=4.5,[key,a,b,row[a],row[b]].join(' '));
        }
        assert(ratio(row.focus,row.paper)>=3);
        assert(p.css.includes(row.paper));
        total++;
      }
    }
  }
  assert.equal(starts.size,3);
  assert(profiles.size>=5,kind+' starts too similarly');
  assert([...profiles].some(x=>[0,1,4].includes(x))&&[...profiles].some(x=>![0,1,4].includes(x)));
  assert(covers.size>=5,kind+' lacks distinct openings');
  assert(styles.size>=100,kind+' repeats its palette');
}
assert.equal(distributions.size,8);
for(const value of [0,null,'','prototype-1','software-','software--2','__proto__-4','sync-01','type-7.5','software-4294967296','x-2','citation-123456789012345','../page-3','product-3\n']){
  assert.throws(()=>studio(value),/--studio/);
}
const work=makeIdentity(words,{study:'sync-123'});
assert(work.settings.every(s=>s.direction&&s.inverse));
assert.equal(new Set(work.settings.map(t=>t.direction)).size,3);
assert.equal((work.files['proof.html'].match(/class="(?:inside|close) ts-inverse"/g)||[]).length,3);
const manual=readWords({...sample,accent:'#9724ff',paper:'#f1f1f1',ink:'#000'});
const fixed=makeIdentity(manual);
for(const [input,settings] of [[manual,fixed], [words,makeIdentity(words)]]){
 const proof=makeIdentity(input,input===words?{}:{study:'image-3'});
 assert(!proof.start&&!proof.files['start.css']);
 assert.deepEqual(proof.settings,settings.settings);
 assert.deepEqual(proof.files,settings.files);
}
const opts={summary:'A coding agent for reviewing edits to a local site',media:'ui',pace:'showcase'};
const app={kind:'software',seed:219,id:'steps'};
for(const extra of [{summary:'retain brand'},{summary:'Redesign the existing site'},{summary:'Use indigo'},{summary:'Blaue Überschrift'},{summary:'Keep #229933'},{image:['product.png']},{pool:5},{media:'work'},{media:'photo'}]){
  assert.equal(assign(app,{...opts,...extra})?.studio,undefined);
}
for(const extra of [{pace:'calm'},{pace:'still'},{scene:'off'}])assert(!assign(app,{...opts,...extra}));
assert(!assign({...app,kind:'dashboard'},opts));
for(const [kind,text,rx] of [
 ['software','A browser for researchers, collect and compare sources across tabs',/^citation-/],
 ['software','AI research lab reconstructing sound effects for silent film',/^sync-/],
 ['software','Desktop coding agents, review changes to local sites at three sizes, keep individual edits',/^revision-/],
 ['product','A small recorder for location sound',/^product-/]
]){
 const lines=new Set(),vars=new Set();
 for(let seed=0;seed<64;seed++){
    const p={...app,kind,seed};
    const plan=assign(p,{...opts,summary:text});
    assert.match(plan.studio,rx);
    lines.add(plan.move);
    vars.add(plan.studio);
 }
 assert.equal(lines.size,8);
 assert.equal(vars.size,64);
}
const output=style('software',opts.summary,{from:'auto',seed:19});
const selected=output.picks[0];
annotate(selected,{...opts,summary:opts.summary+' privateWordX'});
assert(!printStyles(output).includes('privateWordX'));
assert(printStyles(output).includes('identity.mjs words.json --studio'));
console.log('studio:',total,'surfaces,',distributions.size,'light sequences, 7 subjects, brand overrides and replay');

// Keep one palette from the layout through the proof and the reading page.
for(const [kind,text,media] of [
  ['software','Inference provider serving open models priced by input tokens and length, compare performance and control cost','ui'],
  ['site','A three-day print festival, workshops and exhibitions, studio visits, posters, book a talk','type']
]) {
  const plans=new Set();
  for(let seed=14;seed<26;seed++) {
    const flags={seed,media,pace:'showcase',from:'auto',story:true,type:true};
    const out=style(kind,text,flags), p=out.picks[0], args={...flags,summary:text};
    assert(p.detail.color);
    for(const override of [{summary:'Use mauve'+' #302048'},{pace:'still'},{media:'work'},{image:['original.jpg']},{pool:5},{artSet:true},{scene:'off'}]) {
      const idle=structuredClone(p);
      prepare(idle,{...args,...override});
      assert.deepEqual(idle,p);
    }
    const original=p.detail;
    prepare(p,args);
    assert.notEqual(p.detail,original);
    const chosen=p.detail;
    prepare(p,args);
    assert.equal(p.detail,chosen);
    const plan=assign(p,args);
    const {paper,ink,mark}=chosen.color;
    const result=makeIdentity(words,{study:plan.studio});
    assert.equal(result.start,chosen.proof);
    const sample=result.settings.find(x=>x.key===chosen.proof);
    const targets=result.files['start.css'].trim().split('\n').map(l=>/^@import "\.\/([a-z]+\/[a-z]+\.css)";$/.exec(l)[1]);
    assert.deepEqual(targets.map(t=>t.split('/')[1]),['font.css','pigment.css']);
    assert(targets.every(t=>t.startsWith(result.start+'/')&&result.files[t].length>0));
    assert.deepEqual([sample.paper,sample.ink,sample.accent],[paper,ink,mark]);
    plans.add(chosen.proof);
    annotate(p,args);
    const msg=printStyles(out);
    assert(msg.includes('--studio '+plan.studio));
    assert(msg.includes('match '+chosen.proof+'.'));
    assert(!msg.includes('If unbranded, start with'));
  }
  assert(plans.size>1);
}
console.log('studio: scaffold and identity agree on 24 graphic briefs');
