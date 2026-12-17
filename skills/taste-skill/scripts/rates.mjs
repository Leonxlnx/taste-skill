#!/usr/bin/env node
/*
  Compare rates for two periods. Offline. Public counts only. Node 22+.
    node <skill>/scripts/rates.mjs --example
    node <skill>/scripts/rates.mjs counts.json
  Local UTF-8 JSON, 16 KiB max, lang en or de. Give short labels in that language.
  {
    "lang":"en","title":"Open day","source":"Sample bookings",
    "part":"Checked in","whole":"Tickets","rate":"Attendance",
    "periods":["May","June"],"group":"Venue",
    "rows":[["East hall",41,42,37,41],["West hall",72,96,59,80]]
  }
  Each row has a name, earlier part and total, later part and total. Use whole
  counts up to 999999999. Use 0,0 for a known zero total. Omit no measurements.
  Use 2–40 disjoint groups covering the same population in both periods.
  Open index.html. Copy rates.html into the app. Link rates.css and defer
  rates.js. All labels and values remain visible in the files. --json prints paths.
*/
import './lib/help.mjs';
import {parseArgs} from 'node:util';
import {lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {reserve} from './lib/style-folders.mjs';
import {writeNew} from './lib/files.mjs';
import {checkRates} from './lib/rates-model.mjs';
import {rateFiles} from './lib/rates-view.mjs';

function read(file){
  try{
    if(!/\.json$/i.test(file)||file.includes('://')||/^[/\\]{2}/.test(file))throw Error();
    const st=lstatSync(file);
    if(!st.isFile()||st.size>16384)throw Error();
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file)));
  }catch{throw Error('Use a local UTF-8 JSON file up to 16 KiB.');}
}

try{
  const {values,positionals}=parseArgs({allowPositionals:true,options:{example:{type:'boolean'},json:{type:'boolean'}}});
  if(positionals.length!==(values.example?0:1))throw Error('Use counts.json or --example. See --help.');
  const sample={
    lang:'en',title:'Audience',source:'Sample bookings',periods:['September','October'],
    part:'Checked in',whole:'Tickets',rate:'Attendance',group:'Venue',
    rows:[['East hall',341,421,376,410],['Open air',128,157,273,476],['West hall',72,96,59,80],['Basement',0,0,66,79]]
  };
  const files=rateFiles(checkRates(values.example?sample:read(positionals[0])));
  const dir=reserve(join('.taste-skill','rates'));
  for(const [name,value] of Object.entries(files))writeNew(join(dir,name),value);
  const folder=dir.replaceAll('\\','/');
  console.log(values.json?JSON.stringify({folder,files:Object.keys(files)}):'Compare in '+folder+'/index.html');
}catch(error){
  console.error(error.message);
  process.exitCode=1;
}
