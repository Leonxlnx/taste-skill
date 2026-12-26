// IDs only. Reading a draft or replaying a deal does not reserve anything.
// Concurrent agents share a very short lock in the skill's scratch directory.
import { lstatSync, readFileSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ensureDir, lockDir, writeJson } from '../../scripts/lib/files.mjs'
import { trace } from './record.mjs'

const uint=n=>Number.isSafeInteger(n)&&n>=0&&n<=0xffffffff
const stat=p=>lstatSync(p,{throwIfNoEntry:false})
const pause=()=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,15)

export function recentDraw(kind, save, choose) {
  if(process.env.TASTE_SKILL_RECENT==='off')return choose([])
  const uid=process.getuid?.()
  const folder=join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-book-'+(uid??'local'))
  const name=kind==='dashboard'?'desk':'site'
  const path=join(folder,name+'.json'), lock=join(folder,name+'.lock')
  let acquired=false, existing=[]
  try{
    try{
      if(save)ensureDir(folder)
      const dir=stat(folder)
      if(dir&&(!dir.isDirectory()||uid!==undefined&&dir.uid!==uid))throw Error()
      if(save){
        for(let i=0;i<80;i++){
          try{lockDir(lock);acquired=true;break}
          catch(e){
            if(e.code!=='EEXIST')throw e
            const prior=stat(lock)
            if(prior&&!prior.isDirectory())throw Error()
            if(prior&&Date.now()-prior.mtimeMs>60000){
              try{rmdirSync(lock)}catch{/* a sibling finished */}
            }
            pause()
          }
        }
        if(!acquired)throw Error()
      }
      const file=stat(path)
      if(file){
        if(!file.isFile()||file.size>16384||uid!==undefined&&file.uid!==uid)throw Error()
        const data=JSON.parse(readFileSync(path,'utf8'))
        if(data.version!==1||!Array.isArray(data.recent)||!data.recent.every(row=>Array.isArray(row)&&row.length<=96&&row.every(uint)))throw Error()
        existing=data.recent.slice(-10)
      }
    }catch{
      console.error('Workbook history unavailable. Repetition checks cover this run only.')
      return choose([])
    }
    const plan=choose(existing)
    if(save&&acquired) {
      try {writeJson(path,{version:1,recent:[...existing,trace(plan.entries,plan.type)].slice(-10)},0,{mode:0o600})}
      catch{console.error('Workbook history was read but could not be updated.')}
    }
    return plan
  }finally{if(acquired)try{rmdirSync(lock)}catch{/* stale lock expires */}}
}
