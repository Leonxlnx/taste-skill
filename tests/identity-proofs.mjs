// Real variable fonts, real words, three distances and two grounds.
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { readWords, makeIdentity } from '../skills/taste-skill/assets/identity/build.mjs';
import { trials, sizeAt } from '../skills/taste-skill/assets/identity/fit.mjs';
import { readAdvances } from '../skills/taste-skill/assets/identity/advances.mjs';

const actual={brand:'Lichte', title:'Wohin geht das Licht?', heading:'Glas und Schatten',
  body:'Verschiebe die Leuchte. Die Schale lenkt das Licht auf den Tisch.', action:'Leuchte drehen',
  lang:'de-AT',ink:'#191A1E',paper:'#F8F9F9',accent:'#3Df',alt:'#233239'};
const input=readWords(actual);
assert.equal(input.accent,'#33ddff');
for(const [field,value] of [
  ['title',' \t  '], ['body',8], ['heading','x'.repeat(135)], ['body','bad\u0000line'],
  ['seed',-1],['seed',2.4],['seed','2'],['seed',false],['seed',Number.MAX_SAFE_INTEGER+1],
  ['voice','forward'],['family','";color:red;'],['lang','"<>'],['lang',2],['face','#abcdef'],
  ['accent','var(--hot)'],['focus',[.2,null]],['focus',[5,-1]],['focus',[5,101]],['focus',{}],
  ['family','a\nb'],['ink','#112233ff'],['lang','auto'],['action','\u202eOpen'],['constructor',1]
]) assert.throws(()=>readWords({...actual,[field]:value}),Error,field);
assert.throws(()=>readWords(JSON.parse('{"__proto__":{},"lang":"en"}')));
for(const bad of [false,null,[],1,{},'title'])assert.throws(()=>readWords(bad));
assert.deepEqual(input,readWords(input));

const variable=readAdvances(readFileSync(new URL('../skills/taste-skill/assets/poster/anybody/latin.woff2',import.meta.url)));
const narrow=variable({weight:610,stretch:78}),wide=variable({weight:610,stretch:120});
assert.ok(wide('Heute')>narrow('Heute')*1.12);
assert.equal(wide('a\u0308'),wide('ä'));
assert.equal(wide('🌊'),null);
assert.throws(()=>readAdvances(Buffer.alloc(9)));
assert(sizeAt(9,.88,true)>sizeAt(45,.88,true));
assert(sizeAt(28,.45,false)<sizeAt(28,.75,false));
assert(sizeAt(17,.7,true)<sizeAt(17,.7,false));
for(const [title,voice] of [
  ['Build the new page together','technical'],
  ['Räume für Bücher','quiet'],
  ['Saturday at half past six','printed'],
  ['Drei Tage. Zwei Bühnen.','sharp'],
  ['Make it ring','open']
]) {
  const copy=readWords({...actual,title,voice});
  const pages=trials(copy,false);
  assert.deepEqual(pages.map(p=>p.layout).sort(),['cover','imprint','spread']);
  assert.equal(new Set(pages.map(t=>t.roles.title.family+' '+t.roles.title.weight+' '+t.roles.title.stretch)).size,3);
  for(const p of pages){
    for(const trial of [p.fit.desktop,p.fit.phone])for(const [part,line] of Object.entries(trial)){
      assert(line.lines?.length&&!line.overflow,part+': '+JSON.stringify(line));
      assert(line.lines.every(l=>l.px<=line.width+.1));
      assert.equal(line.lines.map(l=>l.text).join(' '),copy[part==='paragraph'?'body':part]);
    }
    assert(p.roles.action.sizes[1]>=15&&p.roles.paragraph.sizes[1]>=16);
    assert(p.roles.title.tracking>=-.04);
  }
}
const sets=new Set(),families=new Set();
for(let i=0;i<48;i++){
  const settings=readWords({...actual,brand:'Lab '+i,voice:'technical',title:'Review a change and share your work',seed:i});
  const pages=trials(settings,true);
  const faces=pages.map(x=>x.roles.title.family);
  assert.equal(new Set(faces).size,3);
  assert(pages.some(x=>x.roles.title.weight<550));
  assert(pages.some(x=>x.roles.title.weight>=650));
  sets.add(pages.map(x=>x.key).sort().join(' '));
  for (const name of faces)families.add(name);
}
assert(sets.size>=12);
assert(families.size>=6);
const cut=input=>trials(readWords({...actual,voice:'technical',...input}),true).map(p=>[p.key,p.layout]);
assert.deepEqual(cut({}),cut({seed:0,body:'Ändere den Winkel des Lichts.'}));
assert(new Set(Array.from({length:6},(_,seed)=>JSON.stringify(cut({seed})))).size>=4);
for(const context of ['quiet','open','sharp','printed','technical','clinic','festival','book','hotel','bakery','unknown']){
  for(const label of ['Wow','Die Zukunft ist nicht vorhersehbar.']){
    const pages=trials(readWords({...actual,brand:context,title:label}),false);
    assert.equal(new Set(pages.map(p=>p.roles.title.family)).size,3);
  }
}
const proof=makeIdentity(input);
const html=proof.files['proof.html'];
assert(JSON.stringify(proof)===JSON.stringify(makeIdentity(input)),'Replay changed');
assert(!/<script|https?:|@import/i.test(html));
assert(html.includes('id="plain"') && html.includes('Type only'));
assert(html.includes('Content-Security-Policy')&&html.includes("default-src 'none'"));
assert.equal(html.split(actual.title).length,4);
for(const {key,paper,accent,ink} of proof.settings) {
  assert.deepEqual([paper,accent,ink],[input.paper,input.accent,input.ink]);
  const font=proof.files[key+'/font.css'];
  assert(font.includes('font/woff2') && font.includes('.ts-title') && font.includes('.ts-reading'));
  assert(font.includes('.ts-subhead') && font.includes('.ts-action'));
  assert(!font.includes(input.title));
  assert(proof.files[key+'/OFL.txt'].includes('OPEN FONT LICENSE'));
  assert(proof.files[key+'/pigment.css'].includes('--ts-paper: '+input.alt));
}
const odd=readWords({...actual,title:'<i>Übung</i> & "Field"</style>',brand:'</title><script>1</script>',
  body:'東京の午後',family:'Haus Grotesk'});
const ext=makeIdentity(odd);
assert(!/<script|<i>|Wohin|font\/woff2/i.test(ext.files['proof.html']));
assert(ext.files['proof.html'].includes('&#60;i&#62;'));
assert(ext.settings.every(t=>t.body==='Haus Grotesk'&&t.head.startsWith('Haus Grotesk ')));
assert(ext.settings.every(t=>t.lines.every(n=>n===null)));
assert(ext.notes.some(n=>n.includes('project font')));
assert(!Object.keys(ext.files).some(p=>p.endsWith('OFL.txt')));
const missing=makeIdentity(readWords({...actual,body:'東京の午後'}));
assert(missing.notes.some(n=>n.includes('coverage')));

const script=fileURLToPath(new URL('../skills/taste-skill/scripts/identity.mjs',import.meta.url));
const dir=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-identity-'));
try{
  const args=[script,'public copy.json','--json'];
  const file=join(dir,args[1]);
  writeFileSync(file,JSON.stringify(actual));
  const help=await runCheck([script,'--help'],dir,70000);
  assert.equal(help.status,0,help.error||help.stderr);
  assert(help.stdout.includes('words.json'));
  assert.deepEqual(readdirSync(dir),['public copy.json']);
  for(const suffix of ['','-2']) {
    const run=await runCheck(args,dir,70000);
    assert.equal(run.status,0,run.error||run.stderr);
    const result=JSON.parse(run.stdout);
    assert.equal(result.folder,'.taste-skill/identity/trial'+suffix);
    assert.deepEqual(result.settings,proof.settings);
    assert(!run.stdout.includes(actual.title));
    for(const [path,value]of Object.entries(proof.files))
      assert(readFileSync(join(dir,result.folder,path),'utf8')===value,path);
  }
  writeFileSync(file,'{"error":"private text"}');
  const err=await runCheck(args,dir,70000);
  assert.equal(err.status,1);
  assert(!err.stderr.includes('private text'));
  assert.equal(readdirSync(join(dir,'.taste-skill/identity')).length,2);
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('ok - identity trials, real font widths, copy, colors, offline files and replay');
