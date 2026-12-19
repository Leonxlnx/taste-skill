// A real gate with test-only browser substitutes. Production scripts never consult GATE_STUB.
// Keep imports and data in the scratch skill so the child-process guard works as in an install.
import fs from 'node:fs';
import path from 'node:path';

export function gateFixture(SCRIPTS, SKILL, gateSrc = fs.readFileSync(path.join(SCRIPTS, 'gate.mjs'), 'utf8')) {
  fs.mkdirSync(path.join(SKILL, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(SKILL, 'assets', 'layout'), { recursive: true });
  fs.writeFileSync(path.join(SKILL, 'SKILL.md'), '---\nname: design-taste-frontend\n---\n');
  const GATE = path.join(SKILL, 'scripts', 'gate.mjs');
  fs.writeFileSync(GATE, gateSrc);
  // the gate's own modules (processes, link-checked writes, the watchdog) and the close look (inspect.mjs) come with it
  fs.cpSync(path.join(SCRIPTS, 'lib'), path.join(SKILL, 'scripts', 'lib'), { recursive: true });
  // the idea check reads the generic forms, the studied moves and the blocks (section 15)
  fs.mkdirSync(path.join(SKILL, 'library'), { recursive: true });
  for (const f of ['generic.json', 'studied-moves.json', 'blocks.json']) fs.copyFileSync(path.join(SCRIPTS, '..', 'library', f), path.join(SKILL, 'library', f));
  fs.copyFileSync(path.join(SCRIPTS, 'inspect.mjs'), path.join(SKILL, 'scripts', 'inspect.mjs'));
  fs.copyFileSync(path.join(SCRIPTS, 'craft-checks.mjs'), path.join(SKILL, 'scripts', 'craft-checks.mjs'));   // inspect.mjs reads its frame share
  const STUB = "import fs from 'node:fs';\nconst s = JSON.parse(fs.readFileSync(process.env.GATE_STUB, 'utf8'));\nif (s.sleep) await new Promise((r) => setTimeout(r, s.sleep));\n";
  fs.writeFileSync(path.join(SKILL, 'scripts', 'consistency.mjs'), STUB +
    "if (s.consistency === 'crash') { console.error('Error: a stand-in crash'); process.exit(2); }\n" +
    "if (s.consistency === 'die') process.exit(1);\n" +
    "const f =s.consistency === 'fail' ? [{ check: 'contrast', sev: 'FAIL', sel: 'section#board h2', text: 'The keyboard', msg: 'a stand-in FAIL', fix: 'a stand-in fix' }] : [];\n" +
    "if (s.consistency === 'pair') for (const sel of ['picture.hero__bg','picture.hero__bg > img']) f.push({check:'container-edges',sev:'FAIL',sel,msg:'split photo',fix:'check the slot'});\n" +
    "console.log(JSON.stringify({ widths: [{ width: 1440, findings: f, frame:s.frame, previewEvidence:s.previewEvidence }, { width: 390, findings: [] }] }));\n");
  fs.writeFileSync(path.join(SKILL, 'scripts', 'copy-lint.mjs'), "console.log(JSON.stringify({ files: [{ findings: [] }] }));\n");
  // the layout check prints what the test sets (section 16: a report whose 1440 hero carries its signature), else none
  fs.writeFileSync(path.join(SKILL, 'assets', 'layout', 'check.mjs'), STUB + "console.log(JSON.stringify(s.layout || []));\n");
  // hero-match reads the dealt hero's signature from heroes.json (section 16)
  fs.copyFileSync(path.join(SCRIPTS, '..', 'assets', 'layout', 'heroes.json'), path.join(SKILL, 'assets', 'layout', 'heroes.json'));
  return GATE;
}
