#!/usr/bin/env node
/*
  story-motion.mjs - the page's motion against its story (references/story.md, The turn; references/motion.md, The peak).

    node scripts/story-motion.mjs <page.html> [--json]

  Reads the page and the plan beside it (.taste-skill/plan.json) and WARNs:
    big-beat   the plan's big moment names no beat of the page's story (a plan from before the turn was dealt, or a
               big moment moved off the turn): the one big moment shows the story's turn, with the client's own content
    big-many   the page holds more than one big moment: two scenes, a scene and a big kit section, or two big kit
               sections (data-big-scene, data-pattern of a kit section that holds its stage)
  The gate runs the same checks (storyMotionChecks) and lists them with its WARNs.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storyMotionChecks } from './lib/story-motion.mjs';
export { bigMoments, storyMotionFindings, storyMotionChecks } from './lib/story-motion.mjs';

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (!file) { console.error('usage: node scripts/story-motion.mjs <page.html> [--json]'); process.exit(2); }
  const html = fs.readFileSync(file, 'utf8');
  let dot = null;
  for (let d = path.dirname(path.resolve(file)), i = 0; i < 3; i++, d = path.dirname(d)) { const t = path.join(d, '.taste-skill'); if (fs.existsSync(t)) { dot = t; break; } }
  const warns = storyMotionChecks(html, dot);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ warns }));
  else if (!warns.length) console.log('story-motion: the big moment names its beat; one big moment on the page');
  else for (const w of warns) console.log(`WARN ${w.check} ${w.where}: ${w.msg}\n  fix: ${w.fix}`);
}
