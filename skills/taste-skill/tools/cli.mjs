import path from 'node:path';
import {encode} from './png.mjs';
import fs from 'node:fs';
import {writeFile} from '../scripts/lib/files.mjs';
import {parseArgs} from 'node:util';

const palettes = JSON.parse(fs.readFileSync(new URL('../library/palettes.json', import.meta.url), 'utf8'));
const roles = ['bg', 'ink', 'accent', 'muted'];
const switches = {share:['name','headline','mark','panel','icons'],object:['motion'],scribble:['draw'],frame:['edge','label'],chart:['values','labels','unit','title','domain','data'],device:['theme','address'], palette:['brand','second','temperature','paper'], gradient: ['zone','rich','hues','tier','placement'], pattern: ['fade'], divider: ['next']};
const extraFormats = {share:['html','icon','png'],typescale:['metrics'],object:['html'],grade:['defs'],device:['html'], palette:['json'], gradient: ['settings','png'], grain: ['uri'], shape: ['path']};

const usageNotes={
  palette:'Use --brand "#rrggbb" and optional --second for the tint. JSON exports one dealer entry; CSS includes inverse roles.',
  device:'Export --format html for the CSS wrapper. In SVG, put artwork in the nested data-device-screen element.',
  grade:'Cool and duotone require the inline fragment from --format defs. Exposure is measured in stops.',
  chart:'Supply --values "12,18,9" or --data readings.json. Use --labels, --unit and --title for direct labels. Progress uses used,capacity; range accepts --domain low,high.',
  frame:'Choose an edge for ruler or measure. Supply the actual measurement with --label.',
  scribble:'For the kit draw helper, inline the SVG from --draw on inside the interactive media frame.',
  object:'The SVG is a still. For optional 56-second drift export HTML and CSS and load kit motion.',
  typescale:'--format metrics returns endpoint sizes, leading, tracking and estimated character counts by column.',
  share:'Use --name and --headline. --mark takes a dealt mark name or a 24 × 24 SVG path. --icons folder writes 16, 32 and 180 px assets.',
};
function colour(value) {
  const token = value.trim();
  if (/^#[a-f\d]{6}$/i.test(token)) return token.toLowerCase();
  if (/^#[a-f\d]{3}$/i.test(token)) return '#' + [...token.slice(1)].map(c => c+c).join('');
  const rgb = token.match(/^rgb\(\s*([\d.]+)(%?)[,\s]+([\d.]+)(%?)[,\s]+([\d.]+)(%?)\s*\)$/i);
  if (rgb) {
    const channels = [1, 3, 5].map(i => +rgb[i] * (rgb[i+1] ? 2.55 : 1));
    if (channels.every(v => v <= 255)) return '#' + channels.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  }
  throw Error('Expected an opaque hex or rgb() colour, received '+token);
}

function readPage(filename) {
  const source = fs.readFileSync(filename, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = new Map();
  for (const [, key, value] of source.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) {
    if (!tokens.has(key)) tokens.set(key, value.trim());
  }
  const palette = {};
  // the page's action pairs (optional): a gradient band's button takes the first that holds against the band
  for (const [role, name] of [['action','--p-action'],['actionInk','--p-action-ink'],['invAction','--p-inv-action'],['invActionInk','--p-inv-action-ink']]) {
    let key = name; const seen = new Set();
    while (tokens.has(key) && !seen.has(key)) {
      seen.add(key);
      const value = tokens.get(key), alias = value.match(/^var\(\s*(--[\w-]+)\s*\)$/);
      if (alias) { key = alias[1]; continue; }
      try { palette[role] = colour(value); } catch { /* not an opaque colour: left out */ }
      break;
    }
  }
  for (const role of roles) {
    let key = tokens.has('--p-'+role) ? '--p-'+role : '--'+role;
    if (!tokens.has(key) && role === 'muted') continue;
    const seen = new Set();
    while (true) {
      if (seen.has(key)) throw Error('Cyclic colour token '+key);
      seen.add(key);
      const value = tokens.get(key);
      if (!value) throw Error('Missing colour token '+key);
      const alias = value.match(/^var\(\s*(--[\w-]+)\s*\)$/);
      if (alias) { key = alias[1]; continue; }
      palette[role] = colour(value);
      break;
    }
  }
  return palette;
}

export function readPalette(options) {
  if ([options.from, options.colours, options.palette].filter(Boolean).length > 1)
    throw Error('Choose one palette source.');
  if (options.from) return readPage(options.from);
  if (options.colours) {
    const values = options.colours.trim().split(/[ ,]+/);
    if (values.length < 3 || values.length > 4) throw Error('Expected ground, ink, accent and optional muted.');
    return Object.fromEntries(values.map((value, i) => [roles[i], colour(value)]));
  }
  const palette = palettes.find(p => p.id === (options.palette ?? 'white-link-blue'));
  if (!palette) throw Error('Unknown palette '+options.palette);
  return palette;
}

export function run(name, tool) {
  try {
    const keys = ['preset','seed','palette','from','colours','format','out', ...(switches[name] ?? []), ...Object.keys(tool.knobs)];
    const flags = Object.fromEntries(keys.map(key => [key, {type:'string'}]));
    const {values: options} = parseArgs({options: {...flags, help:{type:'boolean'}}});
    const formats = ['css', 'svg', ...(extraFormats[name] ?? [])];
    if (options.help) {
      const ranges = Object.entries(tool.knobs).map(([key,[min,max,value]]) => '  --'+key+' '+(key==='exponent'?'positive finite number':min+'..'+max)+' (default '+value+')');
      console.log([
        name+' — '+tool.uses.join(', '),
        ...(tool.showPresets?['Quiet presets: '+tool.presets.join(', '),'Show presets: '+tool.showPresets.join(', ')]:['Presets: '+tool.presets.join(', ')]),
        'Options: '+keys.map(k => '--'+k).join(' '),
        ...ranges,
        ...(usageNotes[name]?[usageNotes[name]]:[]),
        ...Object.entries(tool.choices??{}).map(([key,values])=>'  --'+key+' '+values.join('|')),
        ...(name==='gradient'?['Show: --tier show --rich 0..1 --hues "#rrggbb,#rrggbb,#rrggbb,#rrggbb" --placement panel|ground','Raster CSS and SVG require the adjacent PNG. Use --out hero.css to write both.']:[]),
        'Formats: '+formats.join(', '),
        'Colours: ground,ink,accent[,muted] in hex.',
      ].join('\n'));
      return;
    }
    if(options.tier && !['quiet','show'].includes(options.tier))throw Error('Choose quiet or show.');
    if(name==='chart'&&options.data){
      const input=JSON.parse(fs.readFileSync(options.data,'utf8'));
      const data=Array.isArray(input)?{values:input}:input;
      if(!data||typeof data!=='object'||!Array.isArray(data.values))throw Error('Chart JSON needs a values array.');
      for(const key of ['values','labels','unit','title','domain','preset'])if(options[key]===undefined&&data[key]!==undefined)options[key]=data[key];
    }
    options.preset ??= options.tier==='show'?tool.showPresets[0]:tool.presets[0];
    if(options.tier && (options.tier==='show')!==tool.showPresets.includes(options.preset))throw Error('Preset belongs to the other tier.');
    if (![...tool.presets,...(tool.showPresets??[])].includes(options.preset)) throw Error('Unknown preset '+options.preset);
    for (const [key,[min,max]] of Object.entries(tool.knobs)) {
      if (options[key] === undefined) continue;
      const n = Number(options[key]);
      if (!Number.isFinite(n) || (key==='exponent' ? n<=0 : n<min || n>max)) throw Error(key+' outside '+min+'..'+max);
      options[key] = n;
    }
    if (options.zone && !['left','centre','top','none'].includes(options.zone)) throw Error('Unknown text zone');
    if (options.fade && !['radial','linear','none'].includes(options.fade)) throw Error('Unknown fade');
    if (options.next) options.next = colour(options.next);
    const format = options.format ?? (options.out?.toLowerCase().endsWith('.html') && formats.includes('html') ? 'html' : options.out?.toLowerCase().endsWith('.json') ? 'json' : options.out?.toLowerCase().endsWith('.png') ? 'png' : options.out?.toLowerCase().endsWith('.svg') ? 'svg' : ['object','chart','share'].includes(name)&&!options.out ? 'svg' : 'css');
    if (!formats.includes(format)) throw Error('Unavailable format '+format);
    if (options.out?.toLowerCase().endsWith('.png') && format !== 'png') throw Error('Cannot write '+format+' output to a .png path');
    const picture=options.out?path.parse(options.out).name+'.png':options.preset+'.png';
    const input={...options,picture:encodeURIComponent(picture),palette:readPalette(options)};
    const result=tool.generate(input);
    if(name==='share'){
      if(format==='png')Object.assign(result,tool.rasterize(input));
      if(options.icons){
        writeFile(path.join(options.icons,'favicon.svg'),result.icon);
        for(const size of [16,32,180]){
          writeFile(path.join(options.icons,'icon-'+size+'.svg'),tool.icon(input,size));
          if(['ring','dots'].includes(input.mark??'ring'))writeFile(path.join(options.icons,'icon-'+size+'.png'),encode(tool.rasterize(input,size)));
        }
      }
      if(options.preset!=='mark'||!['ring','dots'].includes(input.mark??'ring'))console.error('For PNG, export --format html --out share.html, then run node scripts/shoot.mjs --url share.html --w 1200 --h 630 --out share.png --no-tiles');
    }
    if(result.pixels && options.out && ['css','svg'].includes(format)) writeFile(path.join(path.dirname(options.out),picture),encode(result));
    if(format==='png'&&!result.pixels)throw Error('PNG export requires a raster preset.');
    const output = format==='png'?encode(result):typeof result[format] === 'string' ? result[format] : JSON.stringify(result[format], null, 2);
    if (options.out) writeFile(options.out, output);
    else process.stdout.write(output);
    if(result.metrics){
      console.error('Estimated characters per line (average glyph 0.52 em plus tracking).');
      console.error('Role · 390 full · 1440 third / half / full');
      for(const r of result.metrics)console.error(r.role+' · '+r.cpl.phone+' · '+[r.cpl.third,r.cpl.half,r.cpl.full].join(' / '));
      for(const warning of result.warnings)console.error('Measure: '+warning);
    }
    if(result.ratios) console.error(Object.entries(result.ratios).map(([key,value])=>key+' '+value.toFixed(2)+':1').join(' · '));
    if (result.ratio) console.error((result.zone?'Text zone '+result.zone+' · ':'')+'Contrast '+result.ratio.toFixed(2)+':1');
    if (result.button) console.error('Button on the band '+result.button.fill+' with '+result.button.label+' · '+result.button.ratio.toFixed(2)+':1 against the text zone'+(result.button.ratio<3?' (under 3:1: set an outline in the band\'s ink)':''));
    if (result.secondary) console.error('Secondary on the band: no fill, label and outline '+result.secondary.label+' · '+result.secondary.ratio.toFixed(2)+':1 against the text zone'+(result.secondary.ratio<4.5?' (under 4.5:1: choose an ink further from the band)':''));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
