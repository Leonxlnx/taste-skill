// Make the same draw with different work and the same work in two languages.
import assert from 'node:assert/strict';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { direct, intent } from '../skills/taste-skill/scripts/direct.mjs';
import { develop } from '../skills/taste-skill/scripts/lib/evidence.mjs';
import { situation } from '../skills/taste-skill/scripts/lib/situation.mjs';
const proofs=[
  ['revision','history','Developer environment, edit code, run tests, preview changes','Entwicklungsumgebung zum Ändern von Quellcode'],
  ['citation','search','A browser for researchers, collect and compare sources across tabs','Webbrowser, Fragen zu offenen Tabs mit Quellen prüfen'],
  ['finding','first-result','New AI research lab','Ein KI-Labor für räumliche Modelle'],
  ['sync','before-after','AI lab, generating sound effects for silent film','KI-Labor, Geräusche für Stummfilme erzeugen'],
  ['session','focus','An AI browser','Webbrowser zum Lesen'],
  ['authority','handoff','AI assistant, ask permission before sending','Assistent mit Freigabe für Aufgaben']
];
// Distinguish everyday words in a demo from a tracer or a publishing command.
for (const [summary,cue] of [
  ['A browser to trace a story across open tabs and compare sources','citation'],
  ['Silent short films, audible effects, motion and sound, research','sync'],
  ['Desktop coding agents, review changes in local preview','revision'],
  ['Desktop coding app, agents collaborate on web design, preview responsive edits locally, approve individual changes, free beta download','revision'],
  ['Coding-App für Agenten mit Vorschau','revision'],
  ['A code workspace for developers','revision']
]) assert.deepEqual(direct('software',summary).cues,['use/'+cue]);
const samples=new Map();
const flags={media:'ui',story:true,type:true,from:'auto'};
const N=96;
for(const [role,id,...inputs] of proofs){
  const map=new Map(),types=new Set(),nav=new Set(),changes=new Set();
  const sampled=[];
  for(const [j,text] of inputs.entries()){
    const raw=direct('software',text,{seed:77,media:'ui'});
    assert.equal(raw.id,id,text);
    assert.deepEqual(raw.cues,['use/'+role]);
    const order=new Set();
    for(let i=0;i<N;i++){
      const structure=develop('software',text,i);
      assert.equal(structure.key,role,text);
      const {steps}=structure;
      assert.equal(steps.length,9,role);
      assert(steps.every(s=>s.proof&&s.label&&s.part));
      assert.equal(new Set(steps.map(s=>s.label)).size,9);
      assert.equal(steps[0].part,'open');
      assert.equal(steps.at(-1).part,'finish');
      order.add(structure.order);
      if(j)continue;
      const result=style('software',text,{...flags,seed:i});
      const p=result.picks[0];
      assert.equal(p.task,id);
      assert(p.aim&&p.test&&p.pageAction);
      assert(!p.detail?.color&&!p.example);
      assert(!printStyles(result).includes('use/'));
      nav.add(p.nav);
      changes.add(p.motion);
      sampled.push(p.id);
      map.set(p.id,(map.get(p.id)||0)+1);
      types.add(p.pageAction);
      if(i<10) {
        const replay=style('software',text,{...flags,from:p.id,seed:p.seed,at:p.position});
        assert.deepEqual(replay,result);
      }
    }
    assert(order.size>=3);
  }
  assert(map.size>=5&&nav.size>=2&&changes.size>=2,role);
  assert(Math.max(...map.values())<.46*N,role+' overuses a single opening');
  assert(types.size>=6,role);
  samples.set(role,sampled);
  console.log(role, [...map].sort((a,b)=>b[1]-a[1]).map(p=>p.join(' ')).join(', '));
}
const bySeed=Array.from({length:N},(_,i)=>new Set([...samples.values()].map(s=>s[i])).size);
const mean=bySeed.reduce((a,b)=>a+b)/N;
assert(mean>=3.5,'Same seed cannot eclipse the work: '+mean);
console.log('ok -',N,'seeds,',mean,'different openings in six tech jobs');
for(const raw of [
  'Compare revisions and track edits with diffs', 'Web browser testing on real devices','AI dashboard for CPU monitoring',
  'API to send a request and look up sources','A booking tool built with a coding environment',
  'A new AI company','Open reports in browser','Without coding agents, review photographs',
  'A search engine for music, no browsers or citations','Fix bugs but no code editor',
  'Desktop editor to write notes, not an IDE', 'A physics laboratory',
  'Medical coding app for clinical invoices', 'A coding app for teens learning arithmetic',
  'Built with a coding app, portfolio of handmade books',
  'Browser game for cats', 'Monitoring for coding agents'
]){
  const facts=' '+intent(raw).toLowerCase().replace(/[^a-z]+/g,' ').trim()+' ';
  assert.equal(situation('software',facts),undefined,raw);
}
for(const kind of ['place','dashboard','product','portfolio']){
  for(const sample of proofs)assert.equal(situation(kind,' '+sample[2].toLowerCase()+' '),undefined);
}
const page = 'AI research lab';
assert.equal(direct('site',page).id,'research');
assert.equal(develop('site',page,17).key,'finding');
for(const text of ['hotel by the sea, book a room','Hotel, Zimmer buchen','Guest house, book your stay']){
  const p=style('place',text,{...flags,media:'photo',seed:7}).picks[0];
  assert.match(p.detail.id,/^visit-/);
}
assert.match(style('product','A book of illustrations',{...flags,media:'work',seed:9}).picks[0].detail.id,/^print-/);
console.log('ok - restrained inference, original public text only and booking vs print');
