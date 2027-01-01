#!/usr/bin/env node
/*
  Find and export a local source adaptation. Node 22+, offline.
    node <skill>/scripts/parts.mjs --find "icon matrix"
    node <skill>/scripts/parts.mjs --find "letters" --type text --limit 4 --json
    node <skill>/scripts/parts.mjs --list [--type component|text|layout|all] [--group field] [--site Linear] [--preferred]
    node <skill>/scripts/parts.mjs --show N28
    node <skill>/scripts/parts.mjs --take N28 --out ./matrix
    node <skill>/scripts/parts.mjs --take T001 --text "Short title" --out ./title
    node <skill>/scripts/parts.mjs --brief place --file brief.json [--out ./studies]
    node <skill>/scripts/parts.mjs --board N28,C06,T052 --out ./choices
    node <skill>/scripts/parts.mjs --groups | --sources
  --brief uses the same kind and JSON as workbook.mjs. Its report is private.
  A new --out folder gives an offline comparison and full source packages.
  --board accepts up to 12 codes. Open index.html to compare and keep choices.
  --find defaults to components and eight results. --list returns all matches.
  --show includes the interaction, options and guide. --take requires a new
  directory. Open preview.html offline. Change the typed options or the HTML
  example in your project. The installed collection stays unchanged.
*/
import './lib/help.mjs'
import { parseArgs } from 'node:util'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { lockDir, writeNew } from './lib/files.mjs'
import { entries, entry, find, groups, sources } from './lib/collection.mjs'
import { filesFor, inspect } from './lib/part-files.mjs'

function save(dest,files) {
  if (!dest?.trim()) throw Error('Use --out with a new directory.')
  const target=path.resolve(dest)
  if (existsSync(target)) throw Error('Choose a new directory. That path already exists.')
  const names=new Set()
  for (const [file] of files) {
    if (!/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*$/.test(file) || file.includes('..') ||
        file.split('/').some(part=>part.startsWith('.')) || names.has(file.toLowerCase())) {
      throw Error('Invalid file in the bundle.')
    }
    names.add(file.toLowerCase())
  }
  lockDir(target)
  for (const [file,data] of files) writeNew(path.join(target,file),data)
  return target
}
async function run() {
  const s={type:'string'},b={type:'boolean'}
  const {values:a}=parseArgs({options:{
    brief:s,file:s,board:s,find:s,list:b,sources:b,groups:b,show:s,take:s,type:s,group:s,preferred:b,site:s,limit:s,out:s,text:s,json:b
  }})
  if (['list','find','show','take','sources','groups','brief','board'].filter(key=>a[key]!==undefined).length!==1)
    throw Error('Choose one of --find, --list, --groups, --show, --sources, --take, --brief or --board. See --help.')
  if (a.text!==undefined && !a.take) throw Error('--text requires --take.')
  if (a.file!==undefined && !a.brief) throw Error('--file requires --brief.')
  if (a.out!==undefined && !(a.take||a.board||a.brief)) throw Error('Use --out with --take, --board or --brief.')
  if ((a.out!==undefined||a.take!==undefined||a.board!==undefined)&&!a.out?.trim()) throw Error('Use --out with a new directory.')
  if (['type','group','site','preferred','limit'].some(key=>key in a) && !(a.list||a.find!==undefined))
    throw Error('Use filters with --find or --list.')
  const log=(data,display)=>console.log(a.json?JSON.stringify(data,null,2):display)
  if (a.brief!==undefined||a.board!==undefined) {
    const {fromFile,boardFor}=await import('./lib/board.mjs')
    const {formatStudies}=await import('./lib/section-studies.mjs')
    const plan=a.brief!==undefined?fromFile(a.brief,a.file):undefined
    const report=plan?formatStudies(plan):''
    if(plan&&(!a.out||!plan.board.length)){
      const message=plan.board.length?'':plan.workspace?'Use the workbook behavior directly. No visual board was written.':'No suitable study. Keep this brief direct. No board was written.'
      return log({...plan,...(message&&{message})},report+(message?'\n'+message:''))
    }
    const {codes,files}=await boardFor(plan?plan.board.join(','):a.board,plan)
    const folder=save(a.out,files)
    const preview=path.join(folder,'index.html')
    return log({...plan,codes,folder,preview},[report,codes.length+' local studies',preview].filter(Boolean).join('\n'))
  }
  if (a.groups) {
    const data=Object.entries(groups).map(([group,terms])=>({
      group,terms,count:entries.filter(e=>e.group===group).length
    }))
    return log(data,data.map(({group,terms,count})=>group+' ('+count+')  '+terms).join('\n'))
  }
  if (a.sources) {
    const all=sources()
    return log(all,all.map(row=>[row.site+'  '+(row.award||row.sourceLabel)+'  '+row.codes.join(' '),
      row.source,...row.links].join('\n  ')).join('\n\n'))
  }
  if (a.list || a.find!==undefined) {
    if (a.find!==undefined && !a.find.trim()) throw Error('Give --find some words or use --list.')
    if (a.limit!==undefined && !/^[1-9]\d*$/.test(a.limit)) throw Error('--limit needs a positive integer.')
    const result=find(a.find,{...a,limit:a.limit?Number(a.limit):a.list?entries.length:8})
    return log(result,result.map(r=>r.code+'  '+r.name+'  ·  '+r.group+'  ·  '+r.site+
      (r.preferred?'  ★':'')+(r.tier==='specific'?'  (specialized)':'')).join('\n')||'No match. Use fewer words or --groups.')
  }
  if (a.show!==undefined) {
    const info=inspect(a.show)
    const display=[info.code+'  '+info.name+'  ·  '+info.site,
      info.source+(info.award?'  '+info.award:''),info.recording,
      info.observation,info.adaptation,info.interaction,info.customize,info.reduced,
      info.guide,info.declarations||JSON.stringify(info.defaults,null,2)].filter(Boolean)
    return log(info,display.join('\n\n'))
  }
  const files=await filesFor(a.take,{phrase:a.text})
  const folder=save(a.out,files)
  const row=entry(a.take)
  const preview=path.join(folder,'preview.html')
  log({code:row.code,folder,preview,files:[...files.keys()]},row.name+'  ·  '+files.size+' files\n'+preview)
}
run().catch(error=>{
  console.error('parts: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the options with --help.':error.message))
  process.exitCode=2
})
