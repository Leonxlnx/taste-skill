// No source files, page code, file names or original metadata in a web export.
import './help.mjs';

export function inkSource(){
  const color=value=>{
    if(typeof value!=='string'||!/^#?[\da-f]{6}$/i.test(value))throw Error('Use six hex digits per color.');
    return '#'+value.replace('#','').toLowerCase();
  };
  function options({inks='193da0,ff4c34',paper='fffbef',pitch='8',grain='24',screen='dots',size='1280',seed='1',alt='',motion=false}={}){
    const pair=typeof inks==='string'?inks.split(','):inks;
    if(!Array.isArray(pair)||pair.length!==2)throw Error('Give two inks separated by a comma.');
    if(typeof alt!=='string'||alt.length>500||/[\x00-\x1f\x7f]/.test(alt))
      throw Error('Use a description on one line up to 500 characters.');
    if(!['dots','lines','grain','flat'].includes(screen))throw Error('Choose dots, lines, grain or flat.');
    const number=(n,name,lo,hi)=>{
      if(!/^\d+$/.test(n)||+n<lo||+n>hi)throw Error('Use a whole --'+name+' between '+lo+' and '+hi+'.');
      return +n;
    };
    return {inks:pair.map(color),paper:color(paper),screen,grain:number(grain,'grain',0,100),
      size:number(size,'size',160,2000),pitch:number(pitch,'pitch',4,28),seed:number(seed,'seed',0,4294967295),alt:alt.trim(),motion:!!motion};
  }
  function binary(s){
    const match=/^data:image\/(webp|png);base64,/.exec(s);
    if(!match)throw Error('This browser could not save the image.');
    const bytes=atob(s.slice(match[0].length));
    if(bytes.length>8000000)throw Error('Use a smaller image.');
    const data=new Uint8Array(bytes.length);
    for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
    return {ext:match[1],data};
  }
  const styles=`.ts-ink {
  display: grid;
  position: relative;
  isolation: isolate;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  background: var(--ts-stock, var(--ts-print-paper));
  print-color-adjust: exact;
  forced-color-adjust: none;
}
.ts-ink > span {
  grid-area: 1 / 1;
  display: block;
  min-width: 0;
  background: var(--ts-ink-a, var(--ts-print-a));
  mix-blend-mode: multiply;
}
.ts-ink > span + span { background: var(--ts-ink-b, var(--ts-print-b)) }
.ts-ink > span > img {
  display: block;
  width: 100%;
  height: auto;
  mix-blend-mode: screen;
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .ts-ink-pull > span { transition: transform 390ms cubic-bezier(.15,.83,.2,1.13) }
  .ts-ink-pull:hover > span:first-child,
  :is(a,button):focus-visible .ts-ink-pull > span:first-child,
  section:has(> .action > .ts-button:is(:hover,:focus-visible)) > .work > .ts-ink-pull > span:first-child {
    transform: translate(-1.25%, .3%) rotate(-.8deg);
  }
  .ts-ink-pull:hover > span + span,
  :is(a,button):focus-visible .ts-ink-pull > span + span,
  section:has(> .action > .ts-button:is(:hover,:focus-visible)) > .work > .ts-ink-pull > span + span {
    transform: translate(1.25%, -.3%) rotate(.8deg);
  }
}
`;
  function files({w,h,layers,print},raw){
    const {inks,paper,alt,motion}=options(raw);
    const text=alt.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const label=text?'role="img" aria-label="'+text+'"':'aria-hidden="true"';
    const result={};
    const save=(id,uri)=>{
      const {ext,data}=binary(uri);
      const filename='ink-'+id+'.'+ext;
      result[filename]=data;
      return filename;
    };
    const merged=save('print',print);
    const names=layers.map((src,i)=>save(i?'b':'a',src));
    const colors='--ts-print-a:'+inks[0]+';--ts-print-b:'+inks[1]+';--ts-print-paper:'+paper+';--ts-print-ratio:'+(w/h).toFixed(6);
    const figure='<span class="ts-ink'+(motion?' ts-ink-pull':'')+'" '+label+' style="'+colors+'">\n'+
      names.map(n=>'  <span><img src="'+n+'" alt="" width="'+w+'" height="'+h+'"></span>\n').join('')+'</span>\n';
    result['ink.css']=styles;
    result['ink.html']=figure;
    result['example.html']='<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'+
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Two inks</title>\n'+
      '<link rel="stylesheet" href="ink.css"><style>body{margin:0;background:#292929}main{width:min(100%,'+
      w+'px,'+(100*w/h).toFixed(4)+'svh);margin:auto}</style></head>\n<body><main>\n'+figure+'</main></body></html>\n';
    result['use.txt']='Open example.html. For a fixed print use '+merged+' alone and describe the image.\n'+
      'For layers paste ink.html. Link ink.css once. Keep '+names.join(' and ')+' beside the page.\n'+
      'Recolor from the parent with --ts-ink-a, --ts-ink-b and --ts-stock. Keep live text outside the print.\n'+
      (text?'Check the description in context.':'Decorative. For meaningful work, replace aria-hidden with role="img" and a useful aria-label.')+
      '\nThis is a web effect. Check real proofs for print work.\n';
    return result;
  }
  return {options,files,binary,styles};
}
