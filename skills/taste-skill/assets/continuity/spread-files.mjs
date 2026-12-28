// Files for a plain page or a client component. Filenames are assigned by
// the reader. Captions are text. The executable part contains no captions.
export function spreadFiles(assets,{title,works},settings){
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const links=works.map(({src,name,alt,keep},index)=>{
    const area=keep?' data-spread-keep="'+keep.join(' ')+'"':'';
    return '<a data-spread-item="'+escape(name)+'" href="'+escape(src)+'">\n'+
      '  <img data-reframe="'+(index+1)+'" src="'+escape(src)+'" alt="'+escape(alt)+'"'+area+'>\n</a>';
  });
  const piece=[
    '<section class="album" aria-label="'+escape(title)+'">',
    '<div data-spread-frame>',...links,'</div>',
    '<div data-spread-controls>',
    '<button type="button" data-spread-step="back">Previous</button>',
    '<button type="button" data-spread-step="next">Next</button>',
    '<span data-spread-status aria-live="polite" aria-atomic="true"></span>',
    '<button type="button" data-spread-mode="spread">Mosaic</button>',
    '<button type="button" data-spread-mode="strip">Focus</button>',
    '<button type="button" data-spread-mode="single">Full photo</button>',
    '</div></section>'
  ].join('\n');
  const props=JSON.stringify(settings);
  const driver=(assets['reframe.mjs']+'\n'+assets['spread.mjs'].replace(/^import \{ reframe \}.*\n/,'')).replace(/^export /gm,'');
  const code='(function(){\n'+driver+'\nspread(document.querySelector(".album"),'+props+');\n})();';
  if(/<\/script/i.test(code))throw Error('Unexpected script text.');
  const html=[
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>'+escape(title)+'</title><link rel="stylesheet" href="spread.css">',
    '<style>body{margin:0;padding:2vw;font:1rem/1.35 system-ui;color:#222;background:#faf9f6}',
    'h1{font-size:clamp(2rem,4vw,5rem);line-height:1.04;letter-spacing:-.04em;margin:0 0 .4em;overflow-wrap:anywhere}',
    '[data-spread-controls]{margin-top:1rem}[data-spread-status]{padding-inline:1vw;overflow-wrap:anywhere}</style>',
    '</head><body><main><h1>'+escape(title)+'</h1>',piece,'</main><script>',code,'</script></body></html>'
  ].join('\n');
  const guide=[
    '# Photographs','',
    'Open index.html. Use the arrow keys on a picture. Choose it again to see the full frame.',
    'For a plain site copy the section, the CSS, reframe.mjs and spread.mjs. Use one driver per album.','',
    '    import { spread } from "./spread.mjs"',
    '    const album = spread(section, '+props+')',
    '    album.choose({ active: 1, mode: "single" })',
    '    album.destroy() // when removing the section','',
    'For React, copy the component, both modules, types, CSS and works.json. Put the images with public assets. Adjust src to the new URLs.','',
    '    import { SpreadView } from "./SpreadView"',
    '    import { title, works, settings } from "./works.json"',
    '    import type { View } from "./spread.mjs"',
    '    <SpreadView title={title} works={works} {...settings} mode={settings.mode as View} />','',
    'Give the frame a stable height. Leave text, links and controls outside the frame. Style the controls to match your site.',
    'Each optional keep box is [left, top, right, bottom] from 0 to 1. A point locks a detail. Mark a whole face with a rectangle.',
    'The originals retain any embedded metadata. Check permissions, credits, alt text and metadata before publishing.'
  ].join('\n');
  return {...assets,'index.html':html,'works.json':JSON.stringify({title,works,settings},null,2)+'\n','readme.md':guide+'\n'};
}
