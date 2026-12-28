// One small decision inside real content. Choose after the brief has ruled
// out subjects. Nothing in the wording comes from the user's text.
import './help.mjs';

const studies={
  listen:[
    'For two takes, keep the same beat under the playhead. Match gain.',
    'Set the track number and duration on the title baseline. Let playback fill the existing time scale.',
    'Space by phrase. Keep the beat clear through rests.',
    'Keep the last play position visible on pause. Offer a distinct replay state at the end.',
    'Draw the selected sound from its samples. Let the played section change ink in time with playback.',
    'On a sound change, let the old name give way inside a fixed button. Size both states with reply.mjs.'
  ],
  review:[
    'Align the file name to its image. Keep the same name at selection.',
    'Keep one landmark in the same place across a comparison. Switching versions should preserve zoom.',
    'Mark the frame without dimming the image. Keep its crop at selection.',
    'Set shot names flush to the crop. Give the differing end of a long filename room before shortening the middle.',
    'Return from a close view to the same shot and focus. Keep the next frame within reach.',
    'Pair the selected crop with its note. Keep both together when moving from a grid into a single frame.'
  ],
  show:[
    'Align times to first title lines. Space between days. Skip rules per act.',
    'Take one cutout from the event artwork. Let the date tuck into its shape without covering a digit.',
    'Give a real break extra space. Distinguish doors, start and finish by the words beside the time.',
    'Show any overlap on a shared time scale. Keep both titles readable when choosing a time.',
    'Carry date and act into booking. Hold the time still when seats change.',
    'Align start times with the first line even when a title wraps. Show a new day once for the group.'
  ],
  request:[
    'Select a real input value. Show where that value lands in the result. Keep both selectable.',
    'On code tabs pair the actual language mark with its name. Switch the copied sample too.',
    'Match the operation name to the result heading. Show only the changed value at display scale.',
    'Keep the last successful result visible during a retry. Label which request it belongs to.',
    'Match the same value between two formats. Reserve the strongest contrast for the change.',
    'Keep the line that proves the result visible on phones. Offer the whole sample for copying.'
  ],
  table:[
    'Anchor prices to the first line even when a name wraps. Give shared portions one label.',
    'Show one measure at its real scale beside a familiar object. Carry the unit into the order.',
    'Group the day and its hours like a line on the door. Give exceptions a line directly beneath it.',
    'Take an identifying detail from the package into the selector. Keep the name with each option.',
    'Crop to receipt scale. Keep the item with its name.',
    'Group by what changes. Set serving and price once per choice, with exceptions beside the dish.'
  ],
  print:[
    'Align page changes to the binding. Mask the changing page so type never stretches.',
    'Set a real extract at reading size. Match a line ending to the same line in the full page.',
    'Preserve the margins in a comparison of editions. Align the trim edges at one scale.',
    'Set the same word at reading and display size. Tune its spacing independently at each size.',
    'Find a small production decision in the work. Show it as a sharp detail beside the whole piece.',
    'Use a physical edge to align the credit. Set the work title like the title inside the book.'
  ],
  work:[
    'Bring the work back in use after the close view. Align one edge across the cut.',
    'Give authorship one line sharing a baseline with the work title. Keep all credits with their project.',
    'Let an object run out of frame. Hold the same edge still while the next view reveals its purpose.',
    'Match a detail to its original place in the whole. Return to the same point after inspection.',
    'At the next project, let a shape in one work meet a corresponding edge in the next.',
    'Keep work proportions in thumbnails. Align by one physical edge.'
  ],
  visit:[
    'Show the last turn as the visitor will see it.',
    'Name the entrance in the directions link.',
    'Align hours by day. Show exceptions alongside.',
    'Match detail and wide views at a doorway or window.',
    'Pair each choice with the practical difference a photo misses. Give the selected one a distinct edge.',
    'Carry a feature of the place into the booking. Group the practical details.'
  ],
  object:[
    'Take the shape of the actual finish sample into the selector. Keep the selected name legible.',
    'Hold one edge still when changing size. Let the opposite edge show the difference at a common scale.',
    'Keep the angle and crop through a finish change. Check the last choice survives a quick reversal.',
    'Align prices by the decimal. Keep the unit close. Fit the changing total with reply.mjs.',
    'Take a detail from the pack into the size choice. Show what comes in one order.',
    'Carry the selected view through to the next step. Keep the exact variant name with it.'
  ],
  desk:[
    'Reserve the widest total. Align decimals and keep the unit out of the digit column.',
    'Preview edits in place. Reconcile both totals before commit.',
    'Use one quieter weight for unchanged figures. Mark a change by shape as well as color.',
    'In a filtered view, show the matching count next to the filter. Keep the overall total in place.',
    'Return from detail to the same record. Keep the active edge visible beneath sticky headings.',
    'Show the affected rows in place when undoing. Keep the trigger within reach.'
  ],
  tool:[
    'Echo one distinctive corner of the actual tool in its launcher. Keep the control name explicit.',
    'Leave the trigger fixed. When the result arrives, move emphasis to the exact thing that changed.',
    'On a second edit, keep the previous choice visible until its replacement is ready.',
    'Align a feature title to the working part of its demo. Remove the sentence that describes the click.',
    'Fit the changing value with reply.mjs. Give the number and its unit a single reading order.',
    'Carry the same sample from input to finished output. Reserve contrast for the edited part.'
  ],
  page:[
    'Align a short title with an edge in the work. Find it again on a phone.',
    'Echo one distinctive cut in the main image at the close. Keep the surrounding controls plain.',
    'Keep a short heading and one surprising fact together. Give the evidence the rest of the width.',
    'Fit the longest real label. Align the other controls on that baseline.',
    'Keep the number and unit on one baseline when the value changes.',
    'Use the local name of the destination in the link itself. Keep its icon inside the hit area.'
  ]
};

// Preflighted ink and one action on each paper. Only offer a swatch
// for a software demo with no art or palette. Never apply it by default.
const swatches=[
  'fafaf9 191d27 253ac6',
  '161621 f7f6fb b2a1ff',
  'fffafa 27101d b41053',
  'eff8fc 092c37 067277',
  '201e1c fff9df f1d64f',
  'f8f6ff 241629 7d32aa',
  '111f2a e1f4ff 60cbfb',
  'ffffff 222322 4b6222',
  'faf9e6 352020 95282c',
  '281929 fff1f1 ff97b2',
  'f0f5ff 0b2249 184ccd',
  '0e0e0f f8f8f8 9beb97',
  'ecfffc 23212f 663598',
  '281b14 f6efe0 e4ae75',
  'fcfcfc 1d1b19 9a4105',
  '252322 f9f8f0 bcdaed'
];

function subject(kind,text){
  if(kind==='dashboard')return 'desk';
  if(/(?<![\p{L}\d])(?:proofing|photos?|photo[ -]?galler\p{L}*|proofs|bildauswahl|photo[ -]?proofing|kundengalerie|fotograf\p{L}*)(?![\p{L}\d])/iu.test(text)&&
    /(?<![\p{L}\d])(?:favou?rites?|clients?|select\p{L}*|reviews?|approv\p{L}*|proofing|kunde\p{L}*|auswahl|bildauswahl)(?![\p{L}\d])/iu.test(text))return 'review';
  if(kind!=='software'&&/(?<![\p{L}\d])(?:festivals?|einlass|abendkasse|timetables?|concerts?|screenings?|line[ -]?up|cinema|spielplan|programm|konzert\p{L}*|kino\p{L}*)(?![\p{L}\d])/iu.test(text))return 'show';
  if(/(?<![\p{L}\d])(?:music\p{L}*|sounds?|recordings?|audio\p{L}*|drums?|podcasts?|musik\p{L}*|klang\p{L}*|beats?)(?![\p{L}\d])/iu.test(text))return 'listen';
  if(kind==='software')
    return /(?<![\p{L}\d])(?:apis?|endpoints?|webhooks?|sdk|json|requests?|anfragen|schnittstelle\p{L}*)(?![\p{L}\d])/iu.test(text)?'request':'tool';
  if(/(?<![\p{L}\d])(?:caff?[eéè]s?|restaurant\p{L}*|coffees?|roaster\p{L}*|rösterei\p{L}*|bakery|bäckerei|kaffee\p{L}*|speisekarte)(?![\p{L}\d])/iu.test(text))return 'table';
  if(/\b(?:hotel\w*|book (?:a |an |the |your )?(?:rooms?|stays?|nights?|visits?|tickets?|appointments?|tours?)|zimmer buchen|unterkunft)\b/iu.test(text))return 'visit';
  if(/(?<![\p{L}\d])(?:books?|edition\p{L}*|typeface\p{L}*|type (?:foundr\p{L}+|famil\p{L}+)|variable fonts?|printmaking|letterpress|siebdruck\p{L}*|magazines?|bücher|buch\p{L}*|druck\p{L}*|schrift\p{L}*)(?![\p{L}\d])/iu.test(text))return 'print';
  return ({product:'object',portfolio:'work',place:'visit'})[kind]||'page';
}

// Check raw terms as "no blue" is also a direction.
export function fixedColor(raw){
  return /#|\b(?:[a-f0-9]{6}|brand\w*|identity|existing|redesign|palette|colou?r\w*|logos?|dark|light|mono(?:chrom\w*)?|theme|corporate|preserve|screenshot\w*|photo\w*|hsl\w*|rgb\w*|okl\w*)\b/i.test(raw)||
    /\b(?:black|white|cream|gr[ea]y|coral|aqua|turquoise|mint|cyan|teal|violet|burgundy|brick|yellow|taupe|olive|pastel|lavender|charcoal|plum|ruby|slate|rose|navy|blue|red|orange|green|pink|gold|purple|brown|indigo|amber|magenta|lime)\b/i.test(raw)||
    /\b(?:identität|beibehalten|dunk|hell|besteh|marke|farb|schwarz|grau|rot|blau|grün|gelb|weiss|weiß|lila|türkis|braun|violett)/i.test(raw);
}

export function detailDraw(kind,raw,text,flags){
  const key=subject(kind,text),list=studies[key],offset=Object.keys(studies).indexOf(key)*8;
  const {media,image,type,invent,lightForm,kinetic,scene}=flags;
  const print=(key==='print'||key==='show')&&(!media||media==='work'||media==='type')&&!flags.pool&&!flags.views;
  const graphic=(print||kind==='software'&&(media==='ui'||media==='data')&&key!=='review')&&
    (type||media==='type')&&!image&&!invent&&!kinetic&&!lightForm;
  const free=graphic&&scene!=='off'&&!fixedColor(raw);
  // Low seven bits hold a detail. Keep a drawing slot above it. A fixed
  // palette only needs the slot, so no specific ink can be inferred.
  const slots=print?4:8;
  const roll=seed=>{
    const v=Math.imul(seed,0x9e3779b9)>>>28;
    return offset+1+seed%list.length+(graphic?128*(1+(free?v:v%slots)):0);
  };
  const slot=n=>(n>>7)%slots;
  return {
    rate(history){
      const ids=history.slice(-4).flatMap(p=>p.d?[p.d]:[]);
      if(!ids.length)return;
      const used=ids.map(i=>i%128),art=ids.filter(i=>i>127).slice(1-slots).map(slot);
      return seed=>{
        const n=roll(seed);
        return (used.includes(n%128)?2.5:0)+(graphic&&art.includes(slot(n))?2:0);
      };
    },
    pick(seed){
      const n=roll(seed),i=seed%list.length;
      const result={id:key+'-'+(i+1),cue:list[i]};
      if(free){
        const [paper,ink,mark]=swatches[(n>>7)-1].split(' ').map(v=>'#'+v);
        result.color={paper,ink,mark,next:mark,other:paper};
      }
      // A color brief or a static page still leaves room for art direction.
      if(graphic){
        result.art=print?[
          'Cut a letter from the title into the next shape.',
          'Mix two inks only where they overlap.',
          'Let the spacing change with the scale.',
          'Bring one printed edge up close.'
        ][slot(n)]:[
          'Set a real answer at poster size. Keep its source on the same baseline.',
          'Inset a working selector where it changes the output.',
          'Let the results set tile sizes. Open one at reading size.',
          'Give one real control depth. Show its setting in the result.',
          'Cut the changed part out of the original. Keep both in register.',
          'Fit a live result into the line break of the title.',
          'Align input and output on a repeated value. Keep that value still.',
          'Crop the output to one legible detail. Open the full result there.'
        ][slot(n)];
      }
      return {detail:result,d:n};
    }
  };
}
