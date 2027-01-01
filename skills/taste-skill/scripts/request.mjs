#!/usr/bin/env node
/*
  Private starting point for an ordinary request, in English or German.
    node <skill>/scripts/request.mjs --file request.txt
    node <skill>/scripts/request.mjs "A site for a Berlin ice cream shop" --json
    --evidence facts.txt  Optional public facts already verified by the builder.
    --kind site|portfolio|place|product|software|dashboard  Override the suggestion.
    --media work|photo|film|ui|model|data|type  Declare verified materials.
    --no-imagegen  Include a material plan for a builder without image generation.
  Local, read-only. Use --file for pasted text to keep it out of shell syntax.
  Keep client secrets out. Results are suggestions for the builder. The CLI
  does not send the brief to websites, assert facts, or write a page for you.
*/
import './lib/help.mjs'
import { parseArgs } from 'node:util'
import { lstatSync, readFileSync } from 'node:fs'
import { fromRequest, formatPlan } from './lib/requests.mjs'

function plain(file) {
  let value
  try {
    const st=lstatSync(file)
    if (!st.isFile() || st.isSymbolicLink() || st.size>8192) throw Error()
    value=readFileSync(file,'utf8').replace(/^\uFEFF/,'').trim()
  } catch {
    throw Error('Choose a readable, regular text file up to 8 KiB.')
  }
  if (!value) throw Error('Supply a non-empty text file.')
  if (/[\0\uFFFD]/.test(value)) throw Error('Use UTF-8 plain text.')
  return value
}
try {
  const s={type:'string'}
  const {positionals,values}=parseArgs({options:{file:s,kind:s,media:s,'no-imagegen':{type:'boolean'},evidence:s,json:{type:'boolean'}},allowPositionals:true})
  if (positionals.length+Number(values.file!==undefined)!==1) throw Error('Use one quoted sentence or --file request.txt.')
  const evidence=values.evidence===undefined ? '' : plain(values.evidence)
  const result=fromRequest(values.file===undefined ? positionals[0] : plain(values.file),{...values,evidence,noImagegen:values['no-imagegen']})
  console.log(values.json?JSON.stringify(result,null,2):formatPlan(result))
} catch(error) {
  console.error('request: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the options with --help.':error.message))
  process.exitCode=2
}
