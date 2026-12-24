#!/usr/bin/env node
/*
  node <skill>/scripts/glyph.mjs
    List the local Heroicons 24px outlines. Use --find book to filter.
  node <skill>/scripts/glyph.mjs play pause speaker-wave speaker-x-mark
    Give all names in one call. Rewrites three files in .taste-skill/glyphs/.
    Use one output. Keep its notice. Name the control around the icon.
    inline.html works in local HTML, Glyph.tsx in React. Serve glyphs.svg
    from the same origin for a sprite. Inherit color from the button.
*/
import './lib/help.mjs';
import { fileURLToPath } from 'node:url';
import { existsSync, realpathSync, readFileSync } from 'node:fs';
import { writeFile } from './lib/files.mjs';

const source = name => readFileSync(new URL('../assets/glyphs/' + name, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const groups = JSON.parse(source('heroicons.json'));
if (existsSync(new URL('../assets/glyphs/extra.json', import.meta.url)))
  groups.More = JSON.parse(source('extra.json'));
const icons = Object.fromEntries(Object.values(groups).flatMap(group => Object.entries(group)));
export function heroicons(names) {
  const bad = names.flatMap((n,i) => /^[a-z][a-z0-9-]*$/.test(n) && Object.hasOwn(icons,n) ? [] : [i+1]);
  if (bad.length) throw Error('Unknown icon at ' + bad.join(', ') + '. Run glyph.mjs --find word or --list.');
  const selected = Object.fromEntries(names.map(name => [name, icons[name]]));
  for (const shapes of Object.values(selected)) {
    if (!Array.isArray(shapes) || !shapes.length ||
        shapes.some(d => typeof d !== 'string' || !/^[Mm][AaCcHhLlMmQqSsTtVvZz0-9., -]+$/.test(d)))
      throw Error('Check the local path data.');
  }
  const notice = source('LICENSE.txt').trim();
  if (/--|\*\//.test(notice)) throw Error('Check the icon notice.');
  const headers = '<!--\n' + notice + '\n-->\n';
  const box = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  const attrs = 'aria-hidden="true" focusable="false" width="24" height="24"';
  const paths = name => selected[name].map(d => '<path d="' + d + '"/>').join('');
  const icon = name => '<svg data-glyph="' + name + '" ' + attrs + ' ' + box + '>' + paths(name) + '</svg>';
  return { selected, notice, headers, attrs, box, paths, icon };
}

function exportIcons(names) {
  const { selected, notice, headers, attrs, box, paths, icon } = heroicons(names);
  const join = format => names.map(format).join('\n') + '\n';
  const folder = '.taste-skill/glyphs/';
  writeFile(folder + 'inline.html', headers +
    join(icon));
  writeFile(folder + 'glyphs.svg', headers + '<svg xmlns="http://www.w3.org/2000/svg">\n' +
    join(name => '<symbol id="' + name + '" ' + box + '>' + paths(name) + '</symbol>') + '</svg>\n');
  writeFile(folder + 'Glyph.tsx', '/*!\n' + notice + '\n*/\n' +
    'const paths = ' + JSON.stringify(selected, null, 2) + ' as const;\n\n' +
    'type Props = { name: keyof typeof paths; size?: number; className?: string };\n' +
    'export function Glyph({ name, size = 24, className }: Props) {\n' +
    '  return <svg aria-hidden="true" focusable="false" className={className} width={size} height={size}\n' +
    '    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">\n' +
    '    {paths[name].map((d, i) => <path key={i} d={d} />)}\n' +
    '  </svg>;\n}\n');
  console.log(folder + 'inline.html, Glyph.tsx, glyphs.svg. Keep the notice and label the surrounding control.');
  console.log('<Glyph name="' + names[0] + '" /> or <svg ' + attrs + '><use href="glyphs.svg#' + names[0] + '"/></svg>');
}

if (import.meta.main ?? (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  const names = [...new Set(process.argv.slice(2))];
  if (names.length === 2 && names[0] === '--find' && /^[a-z0-9-]+$/.test(names[1])) {
    console.log(Object.keys(icons).filter(n => n.includes(names[1])).join(' ') || 'No match. See --list.');
  } else if (!names.length || names.length === 1 && names[0] === '--list') {
    for (const [group,set] of Object.entries(groups))
      console.log(group,group === 'More' && !names.length ? '--list or --find word' : Object.keys(set).join(' '));
  } else {
    try { exportIcons(names); }
    catch (error) { console.error(error.message); process.exitCode = 2; }
  }
}
