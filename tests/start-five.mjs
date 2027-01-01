// Run with Node 22+ and Git. Only makes a small, isolated, local fixture.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,dirname,join,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const temp=realpathSync(tmpdir())
const root=mkdtempSync(join(temp,'taste-five-'))
const src=resolve(dirname(fileURLToPath(import.meta.url)),'../tools/start-five.mjs')
const env={...Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^GIT_/i.test(k))),
  GIT_CONFIG_GLOBAL:join(root,'empty'),GIT_CONFIG_NOSYSTEM:'1',GIT_TERMINAL_PROMPT:'0'}
const file=(dir,rel,content)=>{
  const path=join(dir,rel)
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,content,{flag:'wx'})
}
const git=(cwd,...args)=>execFileSync('git',['-c','user.name=Test','-c','user.email=test@example.invalid',
  '-c','commit.gpgsign=false',...args],{cwd,env,encoding:'utf8',windowsHide:true}).trim()
const fixture=(path)=>{
  const dir=join(root,path)
  file(dir,'skills/taste-skill/SKILL.md','---\nname: design-taste-frontend\n---\n')
  for(const name of ['request','workbook','parts','review'])
    file(dir,'skills/taste-skill/scripts/'+name+'.mjs','// Fixture\n')
  mkdirSync(join(dir,'tools'))
  copyFileSync(src,join(dir,'tools/start-five.mjs'))
  return dir
}
const run=(cwd,dir,args=[],extra={})=>spawnSync(process.execPath,[join(dir,'tools/start-five.mjs'),...args],{
  cwd,env:{...env,...extra},encoding:'utf8',windowsHide:true,timeout:30000
})
function test(name,dir,commit,modified,extra={}) {
  const cwd=join(root,name)
  mkdirSync(cwd)
  const result=run(cwd,dir,[],extra)
  assert.equal(result.status,0,result.stderr)
  const out=join(cwd,'taste-trial')
  const copy=readFileSync(join(out,'checkpoint.json'),'utf8')
  assert.deepEqual(JSON.parse(copy),{format:'taste-trial/1',commit,modified,node:process.versions.node})
  assert.ok(!copy.includes('taste-five-'))
  const tasks=readdirSync(out).filter(name=>name!=='checkpoint.json').sort()
  assert.deepEqual(tasks,['01-cinema','02-portfolio','03-podcast','04-ceramics','05-cycling'])
  for(const slug of tasks){
    const target=join(out,slug)
    assert.equal(readFileSync(join(target,'checkpoint.json'),'utf8'),copy)
    const prompt=readFileSync(join(target,'request.txt'),'utf8').trim()
    assert.ok(prompt.length>45&&!prompt.includes('\n'))
    const text=readFileSync(join(target,'TASK.md'),'utf8')
    assert.match(text,/--no-imagegen/)
    assert.equal(tasks.some(t=>text.includes(t)),false)
    assert.equal(resolve(target,text.match(/node "([^"]+)" --file/)[1]),join(dir,'skills/taste-skill/scripts/request.mjs'))
  }
  file(out,'sentinel','keep')
  assert.equal(run(cwd,dir).status,1)
  assert.equal(readFileSync(join(out,'sentinel'),'utf8'),'keep')
  assert.equal(readFileSync(join(out,'checkpoint.json'),'utf8'),copy)
}
try{
  const clone=fixture('checkout')
  git(clone,'init','--quiet')
  git(clone,'add','.')
  git(clone,'commit','--quiet','-m','First')
  const first=git(clone,'rev-parse','HEAD')
  assert.equal(run(clone,clone,['--help']).status,0)
  assert.notEqual(run(clone,clone).status,0)
  assert.equal(existsSync(join(clone,'taste-trial')),false)
  test('clean',clone,first,false,{GIT_DIR:join(root,'wrong'),GIT_WORK_TREE:root})
  const linked=join(root,'other checkout')
  git(clone,'worktree','add','--quiet','--detach',linked,first)
  file(clone,'skills/taste-skill/scripts/new-file.mjs','// Test\n')
  test('extra-skill-file',clone,first,true)
  git(clone,'add','skills')
  git(clone,'commit','--quiet','-m','Second')
  test('worktree',linked,first,false)
  file(clone,'other.txt','leave')
  const second=git(clone,'rev-parse','HEAD')
  test('adjacent',clone,second,false)
  writeFileSync(join(clone,'skills/taste-skill/SKILL.md'),'name: design-taste-frontend\n')
  test('changed',clone,second,true)
  const archive=fixture('checkout/archive')
  test('offline',archive,null,null)
  console.log('PASS five separate prompts, checkout, worktree, edits, archive and existing output')
}finally{
  if(dirname(root)!==temp||!basename(root).startsWith('taste-five-')||realpathSync(root)!==root)
    throw Error('Refusing to remove an unexpected fixture path.')
  rmSync(root,{recursive:true,force:true,maxRetries:4})
}
