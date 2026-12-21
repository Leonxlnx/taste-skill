// When there is no art yet, derive one graphic idea from the same
// evidence that shaped the page. A different crop alone won't do that.
import './help.mjs';
import { hash } from './style-random.mjs';
import { timedArt } from './timed-work.mjs';

export const shots = [
  'Look down. Show depth with one shadow.',
  'Catch it doing its job. Frame the point of contact.',
  'Show the last step of making it. Keep the result clear.',
  'Set it against one wall. Let side light catch the texture.',
  'Lead with the part people touch. Pull back for scale.',
  'Give scale with a familiar object in the same light.',
  'Cut a two-ink silhouette. Keep one telling detail.',
  'Look along its longest edge. Let the near end fill a corner.'
];

export function timetable(s){
  if(/ (?:directory|platform|listings|merchandise|reviews|software|hire|blog|verzeichnis|vermietung|agentur|magazine|weddings?|photographers?|jobs?|ticketing|radio stations?|audio player|live albums?|concert recordings?|podcasts?|livealbum|konzertmitschnitt\w*) /.test(s))return;
  if(/ (?:line ?up|stages?|running order|timetable|acts|talks|conference tracks?|parallel|spielplan|bühnen?|zeitplan|vorträge) /.test(s))
    return s.match(/ (festivals?|musikfestivals?|konferenz(?:en)?|conferences?|concerts?|konzerte?|gigs?) /)?.[1];
}

const studies={
  ...timedArt,
  wayfinding:[
    'Pair an arrival photo with the same destination seen from the turn.',
    'Find the corner in a site photo. Crop to the sign, then show its full approach.',
    'Look for a wide shot with a passerby for scale. Keep their line of sight clear.',
    'Crop a photo to the letters on a surface. Keep that edge as you pull back.',
    'Try mount.mjs on a blank wall in a licensed photo. Label the study.',
    'Follow one real name from a directory to its sign in a second photo.',
    'Pair two photographed approaches to one turn. Align on a landmark.',
    'Crop to an arrow. Cut to a photograph of the view it points to.'
  ],
  lineup:[
    'Print the full bill. Reprint just the chosen acts on request.',
    'Give each stage a paper strip. Interlock the strips where sets overlap.',
    'Punch the day’s times into one stub. Repeat its perforations in the plan.',
    'Stack stages like rooms. Light their windows during the chosen sets.',
    'Cast shadows from venue names. Mix the inks where sets overlap.',
    'Size marks by duration. Print the chosen ones together after selection.',
    'Look across the stage wings. Bring the chosen name from the back into the light.',
    'Aim a beam at each stage. Cross beams only where sets overlap.'
  ],
  programme:[
    'Project the title onto a wall in perspective. Square it up beside the time.',
    'Use backlit letters. Leave the chosen title lit at the exit.',
    'Open two masks to the width of the title. Close around its time.',
    'Cast the date as a shadow in an aisle. Bring the selected day into the foreground.',
    'Frame the title inside its biggest letter. Pull back to compare times.',
    'Print the headline in two offset inks. Align them on the chosen showing.',
    'Lay the venue type along the curve of a balcony. Face the next title straight at the reader.',
    'Project the day at a sharp angle. Land the beam on the chosen time.'
  ],
  class:[
    'Draw a workbench from above. Leave an exact outline for each tool.',
    'Give one real hand movement a full page of space. Trace the path it leaves on the material.',
    'Enlarge a thumb-sized sample. Pull back to the finished piece.',
    'Print with an offcut. Frame class dates with its impression.',
    'Cut through the work in section. Keep one edge still while the next stage takes shape.',
    'Frame a finished detail between two tools.',
    'Pin the tool in place. Move the material under it until the finished edge crosses the page.',
    'Print one mark per technique. Carry the chosen mark to its class date.'
  ],
  table:[
    'Draw the counter in one long elevation. Stock it from today’s menu.',
    'Write the house name around a dish. Bring its contents into focus at the menu.',
    'Draw one ingredient at the scale of a window sign. Echo its cut edge on the menu.',
    'Paint one full-height letter on a window. Pull back to the name and address.',
    'Compose a still life of two dishes. Hold the view as ingredients change.',
    'Use the rings a cup leaves on paper. Frame the hours in one.',
    'Hand-set a single menu sheet. Follow one dish to the table.',
    'Draw one place setting from above. Pull back to include the guests.'
  ],
  journey:[
    'Make a woodcut of one landmark. Enlarge one cut into the route line.',
    'Print a continuous strip of the day’s stops. Leave a gap for every real pause.',
    'Take a rubbing along the route. Change texture with the ground.',
    'Set the distance in the stride of the lettering. Bring it to rest at the meeting point.',
    'Draw a distant landmark. Approach until its texture shows.',
    'Set the stop names into a horizon. Keep the next one in view.',
    'Cast long shadows along the route. Match light to travel times.',
    'Cut a long view into the outline of an item guests bring. Open it out at departure.'
  ],
  repair:[
    'Locate the fault on a large side view. Pull out the part that needs attention.',
    'Cut through a moving joint. Let it move again at pickup.',
    'Put a worn edge over an unworn one. Leave the difference visible as a strip of ink.',
    'Draw the motion that causes the fault. Stop at contact for the next check.',
    'Lay tools out at working size. Follow one to the repair.',
    'Turn one part over to show what the mechanic checks.',
    'Pull a part along its axis. Reassemble it at pickup.',
    'Move a reflection across the surface to reveal wear.'
  ],
  exchange:[
    'Frame one real value like a printer’s proof. Leave it still as the input becomes the result.',
    'Fill the page with the result. Pull back to the document or tool that uses it.',
    'Pick a field in the output. Locate its exact source in the input.',
    'Set the same value at two scales. Match their baselines as it enters the receiving tool.',
    'Try one incomplete record. Repair the input and watch just that result change.',
    'Let a reader cut away the surrounding noise to see what the tool kept.',
    'Change languages on a working request. Keep the corresponding lines aligned and the response still.',
    'Follow a single mark in the source. Keep its color as it crosses into the finished result.'
  ],
  lookup:[
    'Trace the answer with one stroke of ink. Pull back to see its place in the whole source.',
    'Cut a window the height of the answer. Slide back to the page.',
    'Set a large index in real initials. Open at the first matching line.',
    'Shrink a highlighted quote into its exact place on the page.',
    'Set the source and result on different planes. Align the line they share when opening the source.',
    'Mark each match along the edge of the document. Open at the mark nearest the answer.',
    'Cut a paper silhouette to real line lengths. Reveal the match.',
    'Turn the matched phrase into a bookmark that stays with the reader on return.'
  ]
};

export function artBrief(book,key,{artSet,media,views,pool,drawn,scene}){
  if(artSet||views||pool||book.scene||book.seam||book.custom||scene==='off'||
     (book.chapter&&!book.ink&&book.chapter!=='track')||
     media&&media!=='type'&&!(media==='ui'&&book.kind==='software'))return;
  if(book.task==='wayfinding'&&!media)key=book.task;
  if(key==='slot'&&book.steps.some(s=>s.label==='Triage'))key='repair';
  if(!Object.hasOwn(studies,key))return;
  // Share the camera digit used for a plain draw. No third piece of history.
  const start=(hash(book.seed+'/art')>>>3)&7;
  for(let n=0;n<8;n++){
    const i=(start+n)%8, motif='art/'+key+'/'+i;
    if(drawn?.has(motif))continue;
    drawn?.add(motif);
    return {motif,turn:book.turn+' '+studies[key][i]};
  }
}
