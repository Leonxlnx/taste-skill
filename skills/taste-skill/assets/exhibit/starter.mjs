// Visible labels are ordinary text. No filenames or material are accepted
// as markup. The local editor and the command produce the same starter.
export function starter(assets, collection, setting) {
  const {works,title}=collection;
  const {ratio,layout,seed,fit}=setting;
  const text=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const controls=['previous','next','flip','close'];
  const action=(n,label)=>'<button type="button" data-exhibit-do="'+controls[n]+'">'+label+'</button>';
  const items=works.map(({src,name,alt,second})=>[
    '<a href="'+text(src)+'" data-exhibit-piece data-exhibit-name="'+text(name)+'"'+
      (second?' data-exhibit-reverse="'+text(second.name)+'"':'')+'>',
    '  <span data-exhibit-sheet>',
    '    <img data-exhibit-front loading="lazy" decoding="async" src="'+text(src)+'" alt="'+text(alt)+'">',
    ...(second?['    <img data-exhibit-back loading="lazy" decoding="async" src="'+text(second.src)+'" alt="'+text(second.alt)+'">']:[]),
    '  </span>',
    '</a>'
  ].join('\n')).join('\n');
  const fragment='<section aria-label="'+text(title)+'" class="collection">\n'+
    '<div data-exhibit-view>\n<div data-exhibit-title aria-hidden="true"><b>'+text(title)+'</b></div>\n'+items+
    '\n</div>\n<div data-exhibit-tools>'+action(0,'Previous')+
    '<span data-exhibit-status aria-live="polite" aria-atomic="true"></span>'+
    action(1,'Next')+action(2,'Turn over')+action(3,'Show all')+'</div>\n</section>';
  const props=JSON.stringify({layout,ratio,seed});
  // Embed the known driver for direct file previews. Copy only the ESM
  // driver or the client component into the destination project.
  const source=assets['exhibit.mjs'].replace(/^export /gm,'')+'\nexhibit(document.querySelector(".collection"),'+props+');';
  const skin='body{margin:0;padding:2vw;font:1rem/1.35 system-ui;color:#222;background:#f6f6f4}h1{font-size:clamp(1.75rem,4vw,4rem);line-height:1.09;padding-bottom:.14em;margin:0 0 1rem;overflow-wrap:anywhere}'+
    '.collection{--te-size:65svh;--te-fit:'+fit+'} [data-exhibit-title] b{font-size:min(9cqw,10svh);line-height:1.04;letter-spacing:-.04em}';
  const index='<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>'+text(title)+'</title>'+
    '<link rel="stylesheet" href="exhibit.css"><style>'+skin+'</style></head>\n<body><main><h1>'+text(title)+'</h1>\n'+fragment+
    '\n</main><script>\n'+source+'\n</script></body></html>';
  const guide=[
    '# '+title.replace(/[^ \p{L}\d'-]/gu,''),
    '',
    'Open index.html. Copy its section and exhibit.css. Use one driver per collection.',
    '',
    '    import { exhibit } from "./exhibit.mjs"',
    '    const view = exhibit(section, '+props+')',
    '    view.show(1, "front")',
    '    view.close()',
    '    view.destroy() // on removal',
    '',
    'For React, copy the component, driver, styles, types and data. Put the pictures with your public assets. Adjust src in works.json to their URLs.',
    '',
    '    import { Exhibit } from "./ExhibitView"',
    '    import collection from "./works.json"',
    '    <Exhibit {...collection} layout="'+layout+'" ratio={'+ratio+'} seed={'+seed+'} />',
    '',
    'Set --te-fit to '+fit+' on the section. Choose contain to keep every edge. Use cover when the crop can change.',
    'Use onChange to take the chosen work into another section. Pass selection={{index, side}} to move to it again.',
    'Use real names, alt text and credits. Localize the control labels. Check every crop and the fallback image links before shipping.',
    'Selected photos are unmodified. Keep permissions, notices and private metadata in mind before sharing.'
  ];
  return {...assets,'index.html':index,'works.json':JSON.stringify(collection,null,2)+'\n','use.md':guide.join('\n')+'\n'};
}

// Original graphic studies to try framing with no local photos on hand.
// No source file, image model or request is needed to draw the samples.
export function samples() {
  const sets=[
    ['#f24822','#361749','Interlock'],['#e3ff70','#154036','Fold'],
    ['#1237e6','#fffde8','Swing'],['#ffb8d7','#dc202c','Splice'],
    ['#151618','#faf6ee','Radius'],['#c8d7fa','#07353d','Return'],
    ['#e13224','#ffd0b6','Mirror'],['#36313f','#e2f85c','Current'],
    ['#fff0d7','#ef3a1c','Coil'],['#be7cea','#342496','Pressure'],
    ['#f7b50b','#11140b','Orbit'],['#edf0da','#175c43','Tide']
  ];
  const files={},works=[];
  for (const [j,[ground,ink,name]] of sets.entries()) {
    function art(b) {
      const positive=b?ground:ink,negative=b?ink:ground;
      const paint=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
      const forms=[
        ()=>paint(8,i=>'<path d="M'+(-390+i*98)+' -390q250 195 0 390t0 390" fill="none" stroke="'+positive+'" stroke-width="57"/>'),
        ()=>paint(8,i=>'<path d="M-490 '+(i*87-325)+' l530 -113 460 99v50l-460 -44 -530 100Z"/>'),
        ()=>paint(9,i=>'<ellipse rx="465" ry="81" fill="none" stroke="'+positive+'" stroke-width="19" transform="rotate('+(i*20)+')"/>'),
        ()=>paint(6,i=>'<rect x="'+(i*154-456)+'" y="-336" width="100" height="672" rx="50" transform="translate(0 '+(Math.sin(i*1.52)*81)+')"/>'),
        ()=>paint(17,i=>'<path d="M-32 -430H52L8 -44H-11Z" transform="rotate('+(360*i/17)+')"/>'),
        ()=>paint(12,i=>'<circle cx="'+(i*56-300)+'" cy="'+(Math.sin(i*.68)*110)+'" r="152" fill="'+negative+'" stroke="'+positive+'" stroke-width="27"/>'),
        ()=>paint(5,i=>'<rect x="'+(i*75-414)+'" y="'+(i*56-346)+'" width="'+(828-i*150)+'" height="'+(692-i*112)+'" rx="40" fill="'+(i%2?negative:positive)+'" transform="rotate('+(i*9)+')"/>'),
        ()=>paint(18,i=>'<ellipse cx="'+(i*44-390)+'" rx="21" ry="'+(230+140*Math.sin(i*.39))+'" transform="rotate('+(i-8)*2+')"/>'),
        ()=>paint(18,i=>'<ellipse cx="70" rx="397" ry="247" stroke-width="12" fill="none" stroke="'+positive+'" transform="rotate('+(i*20)+')"/>'),
        ()=>paint(10,i=>'<path d="M-480 -37Q0 '+(i*45-170)+' 480 -37v42Q0 '+(i*45-120)+' -480 5Z" transform="translate(0 '+(i*62-285)+')"/>'),
        ()=>paint(24,i=>'<ellipse cx="254" rx="174" ry="36" transform="rotate('+(15*i)+')"/>'),
        ()=>paint(11,i=>'<path d="M-490 0Q-223 -218 0 0T490 0" fill="none" stroke="'+positive+'" stroke-width="36" transform="translate(0 '+(i*60-300)+')"/>')
      ];
      const file='work-'+(j+1)+(b?'-back':'')+'.svg';
      files[file]='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960" viewBox="-480 -480 960 960">'+
        '<rect x="-480" y="-480" width="960" height="960" fill="'+negative+'"/>'+
        '<g fill="'+positive+'" transform="rotate('+(b?-24:0)+') scale(.89)">'+forms[j]()+'</g></svg>';
      return {name:b?name+' reversed':name,alt:'Geometric print in two inks, '+name+(b?' reversed':''),src:file};
    }
    works.push({...art(false),second:art(true)});
  }
  return {collection:{title:'Counterform',works},files};
}
