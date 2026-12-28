#!/usr/bin/env node
/*
  Show where timed steps overlap. Use public values from the same clock.
    node <skill>/scripts/intervals.mjs --example
    node <skill>/scripts/intervals.mjs spans.json [--recorder] [--json]
  Local UTF-8 JSON, 16 KiB max, lang en or de. Give a title and one unit
  (ms, s, min, h). Each span has a short name, start and end. Use 2–10
  spans and whole offsets from zero up to 9999. Highlight one name if useful.
  {"lang":"en","title":"Opening cue","unit":"s","highlight":"Piano",
   "spans":[["Curtain",0,6],["Piano",3,24],["Voice",12,24]]}
  The scale runs to the latest end. Overlap alone cannot tell you what caused a wait.
  Open index.html. Copy intervals.html with its notice, link intervals.css and
  defer intervals.js. --recorder adds a mechanical case. --json prints paths.
*/
import './lib/help.mjs';
import {parseArgs} from 'node:util';
import {lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {reserve} from './lib/style-folders.mjs';
import {writeNew} from './lib/files.mjs';

const read = file => readFileSync(new URL('../assets/'+file,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const escape = s => s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function input(file) {
  try {
    if (!/\.json$/i.test(file) || file.includes('://') || /^[/\\]{2}/.test(file)) throw Error();
    const st = lstatSync(file);
    if (!st.isFile() || st.size>16384) throw Error();
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(file)));
  } catch {
    throw Error('Use a local UTF-8 JSON file up to 16 KiB.');
  }
}

function check(data) {
  const clean = (s,max) => typeof s==='string' && s.length && s.length<=max && s.trim()===s && /[^\p{Cf}\p{Z}]/u.test(s) &&
    !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Bidi_Control}]/u.test(s);
  if (!data || !['en','de'].includes(data.lang) || !clean(data.title,90) ||
      !['ms','s','min','h'].includes(data.unit) || !Array.isArray(data.spans) ||
      data.spans.length<2 || data.spans.length>10 ||
      Object.keys(data).some(k=>!['title','lang','unit','spans','highlight'].includes(k)))
    throw Error('Check the title, language, unit and 2–10 spans. See --help.');
  const used = new Set();
  for (const row of data.spans) {
    if (!Array.isArray(row) || row.length!==3) throw Error('Use [name, start, end] for each span.');
    const [label,a,b] = row;
    if (!clean(label,48) || used.has(label)) throw Error('Use distinct labels up to 48 characters.');
    if (!Number.isInteger(a) || !Number.isInteger(b) || a<0 || b<=a || b>9999)
      throw Error('Use whole offsets, 0 <= start < end <= 9999.');
    used.add(label);
  }
  if ('highlight' in data && !used.has(data.highlight)) throw Error('Highlight an exact span name.');
  return data;
}

function view({lang,title,unit,spans,highlight},machine) {
  const names = Object.values(JSON.parse(read('glyphs/heroicons.json')));
  const shapes = Object.assign({},...names);
  const icon = key => '<svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round">'+
    shapes[key].map(d=>'<path d="'+escape(d)+'"/>').join('')+'</svg>';
  const terms = read('glyphs/LICENSE.txt').trim();
  if (terms.includes('--')) throw Error('Check the icon notice.');
  const de = lang==='de', words = de?'Start|Pause|Weiter|Weiter|Anfang':'Replay|Pause|Play|Next|Start';
  const max = Math.max(...spans.map(s=>s[2]));
  const fmt = new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
  const pct = n => +(n*100/max).toFixed(6)+'%';
  const rows = spans.map(([label,a,b])=>{
    const from = de?'von':'from', to = de?'bis':'to';
    return '        <li data-start="'+a+'" data-end="'+b+'"'+(label===highlight?' data-mark':'')+
      ' style="--tsi-start:'+pct(a)+';--tsi-end:'+pct(b)+'"><span>'+escape(label)+'</span>'+
      '<i aria-hidden="true"><b></b></i><span>'+fmt(b-a)+' '+unit+
      '<span class="tsi-hide">, '+from+' '+fmt(a)+' '+unit+' '+to+' '+fmt(b)+' '+unit+'</span></span></li>';
  }).join('\n');
  const ticks = Array.from({length:5},(_,i)=>'<span>'+fmt(i*max/4)+'</span>').join('');
  const attr = ' aria-hidden="true"';
  const part = name => '<div class="tsi-'+name+'"'+attr+'></div>';
  const digits = '<span class="tsi-digits">'+('<i>'+'<b></b>'.repeat(7)+'</i>').repeat(4)+'</span>';
  const play = words.split('|')[0];
  const body = [
    '<!--\n'+terms+'\n-->',
    '<taste-intervals'+(machine?' class="tsi-case"':'')+
      (spans.some(([label])=>/\S{14}/u.test(label))?' data-wide':'')+' role="figure" dir="ltr" lang="'+lang+
      '" data-unit="'+unit+'" aria-label="'+escape(title)+', 0–'+fmt(max)+' '+unit+'">',
    '  <div class="tsi-body">',
    '    <div class="tsi-panel" role="group" aria-label="'+(de?'Wiedergabe':'Playback')+'">',
    '      '+(machine?part('slots'):'')+'<div class="tsi-clock"'+attr+'><span class="tsi-digit">'+max+'</span>'+
        (machine?digits:'')+'<span class="tsi-unit">'+unit+'</span></div>',
    '      <div class="tsi-keys">',
    '        <button type="button" class="tsi-play" disabled data-words="'+words+'">'+icon('play')+icon('pause')+'<span>'+play+'</span></button>',
    '        <button type="button" class="tsi-rewind" disabled aria-label="'+(de?'Zum Anfang':'Go to the start')+'">'+icon('backward')+'</button>',
    '      </div>'+(machine?part('handle')+part('screw')+part('screw tsi-end'):''),
    '    </div>',
    '    <div class="tsi-bed">',
    '      '+(machine?part('roller'):'')+'<div class="tsi-paper">'+(machine?part('holes'):''),
    '        <ol class="tsi-rows" role="list">',
    rows,
    '        </ol>',
    '        <div class="tsi-scale"'+attr+'>'+ticks+'</div>',
    '        <div class="tsi-axis"><div class="tsi-line">',
    '          <div class="tsi-carriage"'+attr+'><i></i><b></b></div>'+part('needle'),
    '          <input type="range" min="0" max="'+max+'" value="'+max+'" step="1" aria-label="'+(de?'Zeitpunkt':'Elapsed time')+'" disabled>',
    '        </div></div>',
    '      </div>'+(machine?part('roller'):''),
    '    </div>',
    '  </div>',
    '</taste-intervals>\n'
  ].join('\n');
  return {
    'intervals.html':body,
    'intervals.css':read('intervals/plot.css')+(machine?read('intervals/case.css'):''),
    'intervals.js':read('intervals/play.js'),
    'index.html':'<!doctype html>\n<html lang="'+lang+'"><head><meta charset="utf-8">'+
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title>'+
      '<link rel="stylesheet" href="intervals.css"><script src="intervals.js" defer></script>'+
      '<style>body{width:min(92%,76rem);margin:7vh auto;font:500 1rem/1.35 system-ui;color:#222527;background:#f7f7f5}h1{font-size:clamp(1.7rem,4vw,3rem);letter-spacing:-.04em;margin:0 0 1em;overflow-wrap:anywhere}</style>'+
      '</head>\n<body><h1>'+escape(title)+'</h1>\n'+body+'</body></html>\n'
  };
}

try {
  const flag = {type:'boolean'};
  const {values,positionals} = parseArgs({allowPositionals:true,options:{example:flag,recorder:flag,json:flag}});
  if (positionals.length!==(values.example?0:1)) throw Error('Use spans.json or --example. See --help.');
  const example = {lang:'en',title:'Opening cue',unit:'s',highlight:'Piano',
    spans:[['Curtain',0,6],['Piano',3,24],['Voice',12,24]]};
  const files = view(check(values.example?example:input(positionals[0])),values.recorder);
  const dir = reserve(join('.taste-skill','intervals'));
  for (const [file,body] of Object.entries(files)) writeNew(join(dir,file),body);
  const folder = dir.replaceAll('\\','/');
  console.log(values.json?JSON.stringify({folder,files:Object.keys(files)}):'Follow the steps in '+folder+'/index.html');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
