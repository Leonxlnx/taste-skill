import './help.mjs';
import { latin, typeVoice, weightBand } from './style-type.mjs';

const designs = {
  // Tracking in thousandths. Widths require real variation axes.
  condensed: ['Anybody', [490,610,720], [-10,-5,0], 1.04, [75,78,79]],
  stacked: ['Anybody', [480,595,730], [-18,-15,-12], 1.04],
  wide: ['Anybody', [390,515,700], [-40,-40,-30], 1.04, [129,123,116]],
  rounded: ['Bricolage Grotesque', [420,575,740], [-35,-30,-25], 1.02],
  poster: ['Anton', [400], [0], 1.1],
  contrast: ['Tenor Sans', [400], [-20], 1.08],
  geometric: ['Jost', [385,480,640], [0,0,0], 1.02],
  serif: ['Newsreader', [400], [0], 1.07]
};

export const displays = Object.keys(designs);
export function displayFace(role, type) {
  if (!displays.includes(role)) throw Error('Unknown headline style.');
  const [family,weights,gaps,leading,widths] = designs[role];
  const i = weights.length === 1 ? 0 : (weightBand(type) || 2) - 1;
  return { role, family, weight:weights[i], tracking:gaps[i]/1000, leading,
    ...(widths && { width:widths[i] }) };
}

export function withDisplay(type, role) {
  if (!role) return type;
  const display = displayFace(role, type);
  const { family, weight, tracking, width } = display;
  const trial=role==='stacked'?' base. Fit two words with --title or two lines with --words. Keep the fitted CSS.':
    (width?', width '+width+'%':'')+(tracking?', '+tracking+'em':', native spacing')+'.';
  const note=family+' '+weight+trial+' Menu '+type.family+' '+type.menu+'.';
  return { ...type, display, note };
}

export function headingKey(role,font,weight) {
  return (role || font)+'/'+(designs[role]?.[1].length===1 ? 0 : weight || 2);
}

export function lettering(kind, facts, options) {
  const { type, media, display, title }=options;
  const voice=typeVoice(kind,facts,options);
  const skip = !type || media === 'type' || kind === 'dashboard';
  if (display !== undefined && (skip || !['same',...displays].includes(display)))
    throw Error('Use --display same, '+displays.join(', ')+' with --type on public pages without supplied type.');
  if (skip || display === 'same') return;
  const fractions=/[¹²³¼½¾−]/u.test(title);
  if (title && (!latin(title) || (display==='contrast' && fractions))) {
    if (display) throw Error('This Latin display font lacks a character. Omit --display and check your own font.');
    return;
  }
  if (display) return () => [display];

  const subject = facts.normalize('NFC').toLowerCase();
  const urgent = /\b(?:race|racing|sport\w*|football|soccer|basketball|baseball|rugby|tennis|hockey|fu(?:ß|ss)ball\w*|cycle|cycling|bikes?|running|marathon|skate\w*|streetwear|sneakers?|shoes?|footwear|festival\w*|posters?|concerts?|gig|band|album|tour dates|theatre|theater|konzert\w*|lauf|plakat\w*|radrennen|fahrrad\w*|schuhe?)\b/u.test(subject);
  const friendly = /\b(?:toys?|playful|bakery|bread|coffee|cooking|kitchen|recipes?|children|kids|games?|illustrat\w*|friendly|cartoon\w*|pastry|cafe|lernen|schule|kaffee|brot|spiel\w*|kinder\w*|kochen|rezepte?)\b/u.test(subject);
  const formal = /\b(?:formal|lawyer\w*|legal|medical|insurance|hospital|clinic|clinical|accounting|praxis|klinik|kanzlei)\b/u.test(subject);
  const precise = /\b(?:precise|precision|technical|engineering|architect\w*|plans?|präzise\w*|technisch\w*|architekt\w*|grundriss\w*)\b/u.test(subject);
  const quiet = /\b(?:quiet|calm|restrained|ruhig\w*|schlicht\w*)\b/u.test(subject);
  const place = (kind==='place' && /\b(?:rooms?|zimmer)\b/u.test(subject)) || /\b(?:guest\s?house\w*|lodg(?:e|ing)s?|hotels?|inn|chalets?|cabins?|retreats?|gardens?|guest rooms?|g[äa]ste(?:haus|zimmer)|hütte\w*|unterkunft|garten|ferien(?:haus|wohnung|zimmer))\b/u.test(subject);
  const detail = /\b(?:perfume|weddings?|jewell?ery|ceramics?|florist\w*|flowers?|textiles?|interiors?|furniture|wines?|fine art|schmuck|keramik|möbel\w*|blumen\w*|hochzeit\w*)\b/u.test(subject);
  const studio = kind!=='software' && /\b(?:architect\w*|photograph(?:y|ers?)|photo(?:journal\w*| essay| studio| editor)|(?:art|design|type|dance) studio|art galler\w*|editorial|magazines?|exhibition\w*|fashion|museum\w*|dance|rhythm|architekt\w*|fotograf\w*|fotostudio|bildredaktion|galerie\w*|ausstellung\w*|modedesign|tanz\w*)\b/u.test(subject);
  const length = title?.trim().length;
  const longest = title ? Math.max(...title.split(/\s+/).map(w=>w.length)) : 0;
  const short = length ? length <= 22 && longest <= 10 : false;
  const pair=length && length<=26 && /^(?:[\p{Letter}\p{Number}’-]{3,10} [\p{Letter}\p{Number}’-]{3,10}|.{3,14}\n.{3,14})$/u.test(title.normalize('NFC'));
  const long = length > 52;
  const dense = media === 'ui' || media === 'data';

  return ({ family, shape, id }) => {
    if (id === 'threshold' || long || formal || (dense && !voice)) return [];
    const small = !length || length <= 34;
    const broad = ['cover','cap','caption','center','type','spread'].includes(shape);
    if (voice) {
      const pool=[null];
      if (voice==='technical' || voice==='sharp') pool.push('condensed');
      if (voice==='open') pool.push('rounded');
      if (voice==='printed' && small && !fractions) pool.push('contrast');
      if (voice==='quiet' || voice==='printed' || (voice==='technical' && longest<11)) pool.push('geometric');
      if (short && broad && (voice==='sharp' || voice==='open')) pool.push('wide');
      if (short && broad && voice==='sharp' && !dense) pool.push('poster');
      return pool;
    }
    const portrait = family === 'photographic' || family === 'space';
    const refined = small && !urgent && !fractions && (place || detail || (studio && portrait));
    const geometric = studio && !urgent;
    if (quiet && !refined && !geometric) return [];
    const playful = friendly || family === 'character';
    const print = family === 'print' || family === 'type';
    const narrow = ['bracket','axis','side','column','inset','offset'].includes(shape);
    const pool = [null];
    if (refined) pool.push('contrast');
    if (geometric) pool.push('geometric');
    if (quiet) return pool;
    if (urgent || print || (narrow && !refined) || longest >= 10) pool.push('condensed');
    if (short && broad && !(place && refined)) pool.push('wide');
    if (pair && kind!=='software' && (['broadside','playbill','manifest'].includes(id) ||
        ((urgent || studio) && ['cutout','register','stencil'].includes(id)))) pool.push('stacked');
    if (urgent || id === 'broadside' || id === 'playbill') pool.push('poster');
    if (friendly || !precise && (playful || ['objects','index','signal'].includes(family))) pool.push('rounded');
    return pool.some(Boolean) ? pool : [];
  };
}
