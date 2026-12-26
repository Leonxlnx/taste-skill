#!/usr/bin/env node
/*
  Turn one authorised excerpt into a section that moves to the music.
    node <skill>/scripts/score.mjs media/cue.mp3 --title "Underwater" --image sea.jpg --tint ef8956
  Node 22+, Chrome, Edge or Chromium. Trusted MP3 or WAV in this project, mono
  or stereo, 0.25–90 seconds, up to 12 MiB. Never plays during analysis.
  --shape shell or ridge (random if omitted)   --tint six hex digits   --de German controls
  --image optional decorative still   --text a short listening note
  --json prints the output folder, shape and timing. Keep it private.
  Preview index.html in .taste-skill/score. Adapt section.html at project root.
  Keep a text alternative and credits. See use.txt. No audio or photo copied.
*/
import './lib/help.mjs';
import { randomInt } from 'node:crypto';
import { parseArgs } from 'node:util';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { pictureLab, picture, isStill } from './lib/style-picture.mjs';
import { spectrum } from './lib/score-read.mjs';
import { scoreFiles } from './lib/score-player.mjs';

function asset(path){
  const local=p=>p&&p!=='..'&&!p.startsWith('..'+sep)&&!isAbsolute(p);
  const check=()=>Error('Use a regular file inside this project.');
  if(!path||/^[/\\]{2}/.test(path)||path.includes('://')||/[\0-\x1f\x7f]/.test(path))throw check();
  const file=resolve(path),rel=relative('.',file);
  if(!local(rel)||/[:\\]/.test(rel.split(sep).join('/')))throw check();
  const st=lstatSync(file,{throwIfNoEntry:false});
  if(!st?.isFile()||!st.size||!local(relative(realpathSync('.'),realpathSync(file))))throw check();
  if(st.size>12*2**20)throw Error('Use a clip or picture up to 12 MiB.');
  return {file,url:rel.split(sep).map(encodeURIComponent).join('/')};
}

async function run(){
  const {values:v,positionals}=parseArgs({allowPositionals:true,options:{
    ...Object.fromEntries(['title','shape','tint','image','text'].map(k=>[k,{type:'string'}])),
    de:{type:'boolean'},json:{type:'boolean'}
  }});
  const {title='',shape,tint='f6b55a',text=''}=v;
  if(positionals.length!==1||!title.trim()||title.length>100||text.length>500||/[\0-\x1f\x7f]/.test(title+text))
    throw Error('Use one clip, a short --title and an optional --text on one line each.');
  if(shape!==undefined&&!['shell','ridge'].includes(shape)||!/^#?[\da-f]{6}$/i.test(tint))
    throw Error('Use --shape shell or ridge and six hex digits for --tint.');
  const audio=asset(positionals[0]),ext=extname(audio.file).toLowerCase();
  const bytes=readFileSync(audio.file);
  const header=(i,s)=>bytes.toString('latin1',i,i+s.length)===s;
  const type=ext==='.wav'&&header(0,'RIFF')&&header(8,'WAVE')?'audio/wav':
    ext==='.mp3'&&(header(0,'ID3')||bytes[0]===255&&(bytes[1]&224)===224)?'audio/mpeg':null;
  if(!type)throw Error('Use a local MP3 or WAV excerpt.');
  const still=v.image===undefined?null:asset(v.image);
  if(still&&!isStill(readFileSync(still.file),picture(still.file).mime))
    throw Error('Check the still image format.');
  const info=await pictureLab(tab=>tab.evaluate(spectrum,{type,bytes:bytes.toString('base64')}));
  if(!info||info.silent)throw Error(info?'This clip is silent.':'Use a readable mono or stereo excerpt between 0.25 and 90 seconds.');
  const mode=shape??(randomInt(2)?'shell':'ridge');
  const files=scoreFiles({info,title:title.trim(),text:text.trim(),de:v.de,src:audio.url,
    photo:still?.url,shape:mode,color:'#'+tint.replace('#','')});
  const folder=reserve('.taste-skill/score');
  for(const [key,value] of Object.entries(files))writeNew(folder+'/'+key,value);
  if(v.json)return console.log(JSON.stringify({format:'taste-score/1',folder,shape:mode,duration:info.duration,frames:info.frames}));
  console.log(mode+' · '+info.duration+'s. Preview '+folder+'/index.html.');
  console.log('Adapt section.html at project root. Link score.css and defer score.js. See use.txt.');
}

run().catch(error=>{
  console.error('score: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':error.message));
  process.exitCode=1;
});
