#!/usr/bin/env node
// Prepare five separate project folders. Never install globally or launch an agent.
import {lstatSync, mkdirSync, realpathSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, isAbsolute, relative, resolve, sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const jobs = [
  [
    "01-cinema",
    "Build a website for an independent cinema in Berlin where I can pick a screening and add it to my calendar."
  ],
  [
    "02-portfolio",
    "Make me a photography portfolio for the street basketball games I shoot after dark in New York."
  ],
  [
    "03-podcast",
    "Build a landing page for a podcast editor where I can hear how it trims long pauses."
  ],
  [
    "04-ceramics",
    "Make an online shop for a small Kyoto pottery studio that sells handmade tableware."
  ],
  [
    "05-cycling",
    "Build a guide to day trips by bike from Copenhagen where I can pick a route that fits my afternoon."
  ]
]
const help = 'From outside the checkout, run node taste-v3/tools/start-five.mjs. Creates a new taste-trial folder here. Requires Node 22+.'
if (process.argv.length > 2) {
  console.log(help)
  process.exit(['-h', '--help'].includes(process.argv[2]) ? 0 : 2)
}
if (Number(process.versions.node.split('.')[0]) < 22) throw Error(help)

const repo = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
const cwd = realpathSync(process.cwd())
const output = resolve(cwd, 'taste-trial')
const skill = resolve(repo, 'skills/taste-skill')
const child = relative(repo, cwd)
if (!isAbsolute(child) && child !== '..' && !child.startsWith('..' + sep)) {
  throw Error('Run this from a fresh workspace outside the skill repository. ' + help)
}
const script = readFileSync(resolve(skill, 'SKILL.md'), 'utf8')
if (!script.includes('name: design-taste-frontend')) throw Error('Missing Taste Skill entry point')
for (const name of ['request','workbook','parts','review']) readFileSync(resolve(skill, 'scripts', name+'.mjs'))
// Read the checkout we are actually using. A downloaded source archive may
// sit in another project, and a worktree may have a .git file. Neither case
// should attribute the trial to an enclosing repository or the caller's index.
function checkpoint() {
  let commit = null, modified = null
  const marker = lstatSync(resolve(repo,'.git'), {throwIfNoEntry:false})
  if (marker?.isFile() || marker?.isDirectory()) {
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)))
    const git = (...args) => execFileSync('git', ['--no-optional-locks','-c','core.fsmonitor=false',...args], {
      cwd:repo, env:{...env,GIT_TERMINAL_PROMPT:'0'}, shell:false, windowsHide:true,
      encoding:'utf8', stdio:['ignore','pipe','ignore'], timeout:8000, maxBuffer:4*1024*1024
    }).trim()
    try {
      const top = realpathSync(git('rev-parse','--show-toplevel'))
      const head = git('rev-parse','--verify','HEAD^{commit}')
      if (!relative(repo,top) && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(head)) {
        commit = head
        modified = !!git('status','--porcelain=v1','--untracked-files=normal','--ignore-submodules=all',
          '--','skills/taste-skill','tools/start-five.mjs')
      }
    } catch { /* Leave unavailable measurements null. Never guess a branch tip. */ }
  }
  return JSON.stringify({format:'taste-trial/1', commit, modified, node:process.versions.node},null,2)+'\n'
}
const version = checkpoint()
const folders = jobs.map(([name, request]) => {
  const dir = resolve(output, name)
  const ref = relative(dir, skill)
  if (isAbsolute(ref)) throw Error('Choose a workspace on the same drive as the checkout.')
  const base = ref.split(sep).join('/')
  if (!/^[\w.\-/ ]+$/.test(base)) throw Error('Place the checkout under a simple folder name such as taste-v3 next to the projects.')
  const task = [
    'Use this folder as your working directory. Read only the brief in request.txt and the shared Taste V3 skill at `'+base+'/SKILL.md` with its dependencies and public references.',
    'Work independently in a fresh context. Leave the shared skill unchanged. Do not read sibling projects, prior chats or other finished websites in this checkout.',
    'Build the actual site here. Follow the skill workflow, including the workbook, component selection and browser review. Choose the name and visual direction yourself. Use no image generator.',
    'Start from this directory with the original wording.',
    '```sh\nnode "' + base + '/scripts/request.mjs" --file request.txt --no-imagegen\n```',
    'Check the main action on desktop and mobile, inspect the screenshots, then refine the weakest part. Keep review notes outside the visitor experience. Leave a README with local preview instructions, sources and an honest summary of what you tested. Do not deploy or make external transactions.'
  ].join('\n\n')+'\n'
  return {dir, name, request, task}
})
try {
  mkdirSync(output)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
  console.error('taste-trial already exists. It was left untouched. Start in a different workspace.')
  process.exit(1)
}
writeFileSync(resolve(output,'checkpoint.json'), version, {flag:'wx'})
for (const {dir,name,request,task} of folders) {
  mkdirSync(dir)
  writeFileSync(resolve(dir,'checkpoint.json'), version, {flag:'wx'})
  writeFileSync(resolve(dir,'request.txt'), request+'\n', {flag:'wx'})
  writeFileSync(resolve(dir,'TASK.md'), task, {flag:'wx'})
  console.log('taste-trial/' + name + '/TASK.md')
}
console.log('Keep checkpoint.json with your test results.')
console.log('Prepared five folders. Open one fresh agent session per folder and ask it to follow TASK.md.')
