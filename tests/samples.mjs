// Opt-in fictional assignments don't overwrite project facts or default content.
import assert from 'node:assert/strict';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { sampleFor } from '../skills/taste-skill/scripts/lib/samples.mjs';

const briefs = [
  ['revision','Developer environment, edit code, run tests, preview changes','Entwicklungsumgebung zum Ändern von Quellcode'],
  ['citation','Browser for researchers, collect and compare sources across tabs','Webbrowser, Fragen zu offenen Tabs mit Quellen prüfen'],
  ['sync','AI lab, generate sound effects for silent film','KI-Labor, Geräusche für Stummfilme erzeugen']
];
const samples=new Set();
for (const [cue,en,de] of briefs) {
  const keys=new Set();
  for(let i=0;i<64;i++){
    const s=sampleFor('use/'+cue,i);
    assert(typeof s==='string' && s.length>24 && s.length<=90 && /[?.]$/.test(s),s);
    assert(!/[<>;:\x00-\x1F]/.test(s));
    if(i<32) {
      assert(!keys.has(s));
      assert(!samples.has(s));
      keys.add(s);
      samples.add(s);
    }else assert(keys.has(s));
  }
  const opts={type:true,media:'ui',from:'auto',story:true};
  const topics=new Set();
  for(let seed=0;seed<140;seed++){
    const flags={...opts,sample:true,seed};
    const out=style('software',en,flags);
    const first=out.picks[0];
    assert(keys.has(first.sample));
    topics.add(first.sample);
    if(seed>=12)continue;
    assert(printStyles(out).includes(first.sample));
    assert(!style('software',en,{...opts,seed}).picks[0].sample);
    const replay=style('software',en,{...flags,seed:first.seed,from:first.id,at:first.position});
    assert.deepEqual(replay,out);
    assert(keys.has(style('software',de,flags).picks[0].sample));
    const batch=style('software',en,{...flags,count:5});
    assert.deepEqual(first,batch.picks[0]);
    assert.equal(new Set(batch.picks.map(x=>x.sample)).size,5);
  }
  assert(topics.size>=27);
  console.log(cue,topics.size,'different examples across 140 seeds');
}
assert.equal(samples.size,96);
// A lab can describe its work without calling itself an AI company.
for(const kind of ['site','software']){
  const opts={type:true,from:'auto',story:true,media:'film',seed:42};
  for(const text of [
    'Sound research, silent film, recover missing foley, local examples, edit a sound cue',
    'Klangforschung, Geräusche für einen Stummfilm'
  ]){
    const sample=style(kind,text,{...opts,sample:true}).picks[0].sample;
    assert(Array.from({length:32},(_,i)=>sampleFor('use/sync',i)).includes(sample),kind+' '+text);
    assert.equal(style(kind,text,opts).picks[0].sample,undefined);
  }
  for(const text of ['Sound research results on acoustics','Film festival with a foley session','Klangforschung zu Musikinstrumenten']){
    assert.equal(style(kind,text,{...opts,sample:true}).picks[0].sample,undefined,text);
  }
}
for(const [kind,facts] of [
  ['place','A hotel with a reading room'],
  ['software','New AI research lab'],
  ['dashboard','Review requests and latency'],
  ['software','A browser for checking private settings'],
  ['software','A site without coding agents, review photography']
]){
  const opts={story:true,type:true,seed:45,from:'auto'};
  assert.deepEqual(style(kind,facts,opts),style(kind,facts,{...opts,sample:true}));
}
for (const key of [null,undefined,'history','unused','use/toString','use/__proto__'])
  assert.equal(sampleFor(key,0),undefined);
console.log('ok - 96 optional cases, no unrelated sample, exact replay and five at a time');
