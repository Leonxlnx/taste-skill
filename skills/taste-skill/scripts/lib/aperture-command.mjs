// Command input and its inverse. Only the replay helper travels to the editor.
import './help.mjs';
import { parseArgs } from 'node:util';
import { picture } from './style-picture.mjs';

export function settings(args) {
  const keys=['box','mode','sample','level','min','fill','alt','name','paper'];
  const {values:v,positionals}=parseArgs({args,allowPositionals:true,options:{
    ...Object.fromEntries(keys.map(k=>[k,{type:'string'}])),
    omit:{type:'string',multiple:true},json:{type:'boolean'},largest:{type:'boolean'}
  }});
  const {name='light',alt='',fill='holes',mode}=v;
  if(positionals.length!==1)throw Error('Use one local photograph. See --help.');
  if(!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name)||/^(con|nul|aux|prn|com\d|lpt\d)$/i.test(name))
    throw Error('Use a short folder name.');
  if(alt.length>500||/[\0-\x1f\x7f]/.test(alt))throw Error('Use a short --alt on one line.');
  if(v.paper!==undefined&&!/^#?[\da-f]{6}$/i.test(v.paper))throw Error('Use six hex digits for --paper.');
  if(!['holes','none','hull'].includes(fill))throw Error('Use holes, none or hull for --fill.');
  if(mode!==undefined&&(!['light','dark','studio','bottle'].includes(mode)||v.sample!==undefined))throw Error('Use light, dark, studio, bottle or a sample.');
  if(v.level!==undefined&&(!/^\d+$/.test(v.level)||+v.level<1||+v.level>255))throw Error('Use a whole --level from 1 to 255.');
  const decimal=str=>/^(?:\d+|\d*\.\d+)$/.test(str)?Number(str):NaN;
  const min=decimal(v.min??'.07');
  if(!(min>=.01&&min<=40))throw Error('Use a --min from .01 to 40.');
  const numbers=(input,size)=>{
    const a=input.split(',').map(decimal);
    if(a.length!==size||!a.every(x=>x>=0&&x<=100))throw Error('Use coordinates in percent, separated by commas.');
    return a;
  };
  const box=numbers(v.box??'0,0,100,100',4);
  if(box[2]<=box[0]||box[3]<=box[1])throw Error('Give the left, top, right and bottom edges in that order.');
  const sample=v.sample===undefined?undefined:numbers(v.sample,2);
  if(v.omit?.length>64)throw Error('Use up to 64 points.');
  const omit=(v.omit||[]).map(x=>numbers(x,2));
  const options={mode,box,fill,sample,omit,level:v.level===undefined?undefined:+v.level,min,largest:!!v.largest};
  const source=picture(positionals[0]).file;
  return {options,source,alt,paper:v.paper?'#'+v.paper.replace('#','').toLowerCase():undefined,json:v.json,name};
}

export function flags({box,mode,fill,level,sample,min,largest,omit=[]},paper){
  return [
    '--box '+box.join(','),sample?'--sample '+sample.join(','):'--mode '+mode,
    '--fill '+fill,'--level '+level,'--min '+min,...(largest?['--largest']:[]),
    ...omit.map(pair=>'--omit '+pair.join(',')),'--paper '+paper.slice(1)
  ].join(' ');
}
