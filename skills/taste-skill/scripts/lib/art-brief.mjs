// When there is no art yet, derive one graphic idea from the same
// evidence that shaped the page. A different crop alone won't do that.
import './help.mjs';
import { hash } from './style-random.mjs';
import { timedArt } from './timed-work.mjs';

export const shots = [
  'Look straight down. Let one shadow show depth.',
  'Catch it doing its job. Frame the point of contact.',
  'Show the last step of making it. Keep the result clear.',
  'Set it against one wall. Let side light catch the texture.',
  'Get close to the part people touch. Show the whole next.',
  'Give scale with one familiar object in the same light.',
  'Cut the silhouette from two flat inks. Keep one telling detail.',
  'Look along its longest edge. Let the near end fill a corner.'
];

export function timetable(s){
  if(/ (?:directory|platform|listings|merchandise|reviews|software|hire|blog|verzeichnis|vermietung|agentur|magazine|weddings?|photographers?|jobs?|ticketing|radio stations?|audio player|live albums?|concert recordings?|podcasts?|livealbum|konzertmitschnitt\w*) /.test(s))return;
  if(/ (?:line ?up|stages?|running order|timetable|acts|talks|conference tracks?|parallel|spielplan|bühnen?|zeitplan|vorträge) /.test(s))
    return s.match(/ (festivals?|musikfestivals?|konferenz(?:en)?|conferences?|concerts?|konzerte?|gigs?) /)?.[1];
}

const studies={
  ...timedArt,
  lineup:[
    'Print a bill of names. Recompose it from the visitor’s picks.',
    'Cut each stage into the edge of a strip of paper. Interlock the strips at real overlaps.',
    'Punch the day’s times into one stub. Repeat its perforations in the plan.',
    'Stack the stages like rooms seen from the street. Light the windows for the selected sets.',
    'Cast shadows from venue names. Where two sets coincide, let the inks mix.',
    'Scale marks by duration. Print the chosen ones together once, after selection.',
    'Look across the stage wings. Bring the chosen name from the back into the light.',
    'Light each stage with one beam. Cross the beams only while sets overlap.'
  ],
  programme:[
    'Project the title onto a wall in perspective. Square it up beside the time.',
    'Set the bill as backlit letters in a single row. Leave the selected title lit on the way out.',
    'Open a pair of tall masks to the width of the title. Close them around its starting time.',
    'Cast the date as a shadow in an aisle. Bring the selected day into the foreground.',
    'Frame a title inside its biggest letter. Pull back to the full bill when comparing times.',
    'Use two offset ink impressions of the headline. Bring them into register on the chosen showing.',
    'Lay the venue type along the curve of a balcony. Face the next title straight at the reader.',
    'Set the day as a projection at a sharp angle. Let the beam land on the chosen time.'
  ],
  class:[
    'Draw the working surface from above. Leave one exact outline for every tool in use.',
    'Give one real hand movement a full page of space. Trace the path it leaves on the material.',
    'Show a thumb-sized sample in extreme close-up. Resolve the marks into one finished piece.',
    'Print with an offcut. Frame the class dates with its impression.',
    'Cut through the work in section. Keep one edge still while the next stage takes shape.',
    'Frame a detail of the finished piece between two tools.',
    'Pin the tool in place. Move the material under it until the finished edge crosses the page.',
    'Print one mark per technique. Carry the chosen mark to its class date.'
  ],
  table:[
    'Draw the counter in one long elevation. Let the day’s real menu decide what stands on it.',
    'Write the house name around the rim of a dish. Bring its contents into focus at the menu.',
    'Draw one ingredient at the scale of a window sign. Echo its cut edge on the menu.',
    'Paint one letter as a full-height window sign. Pull back to read the name at the address.',
    'Compose a still life from two menu items. Hold the viewpoint while the ingredients change.',
    'Use the marks a cup leaves on paper. Let one ring pick out the hours of service.',
    'Set the menu by hand as a single printed sheet. Follow one dish into a table setting.',
    'Draw one place at the table from directly above. Pull back to include the rest of the party.'
  ],
  journey:[
    'Frame a named landmark as a single woodcut. Enlarge one cut until it becomes the route line.',
    'Print a continuous strip of the day’s stops. Leave a gap for every real pause.',
    'Take a rubbing from a surface on the route. Let the texture change with the ground.',
    'Set the distance in the stride of the lettering. Bring it to rest at the meeting point.',
    'Draw a distant landmark. Move in close enough to see the texture.',
    'Build the names of the stops into a horizon. Leave the next destination in view.',
    'Throw long shadows across an illustrated route. Tie the light to the travel times.',
    'Cut a long view into the outline of an item guests bring. Open it out at departure.'
  ],
  repair:[
    'Locate the symptom on one large side view. Pull out the part that needs attention.',
    'Draw a cross section through one moving joint. Let it move again at pickup.',
    'Put a worn edge over an unworn one. Leave the difference visible as a strip of ink.',
    'Draw the motion that causes the fault. Stop at contact and show the next check.',
    'Set the tools out at working size. Follow one tool to the exact point of repair.',
    'Turn one part over to show what the mechanic checks.',
    'Pull a part along its axis. Reassemble it at pickup.',
    'Move a reflection over one surface to reveal wear.'
  ],
  exchange:[
    'Frame one real value like a printer’s proof. Leave it still as the input becomes the result.',
    'Give the output the whole surface. Pull back to the document or tool where someone uses it.',
    'Cut a stencil from the sample. Let the chosen fields show through.',
    'Set the same value at two scales. Match their baselines as it enters the receiving tool.',
    'Draw only what the sample returns. When a value is missing leave a hole in the drawing.',
    'Cut a mask from the outline of the result. Reveal its source inside.',
    'Let the shape of the response set the rhythm of a print. Change the sample to recompose it.',
    'Follow a single mark in the source. Keep its color as it crosses into the finished result.'
  ],
  lookup:[
    'Trace the answer with one stroke of ink. Pull back to see its place in the whole source.',
    'Cut a window the height of the answer in a full page. Slide back to the source.',
    'Compose a large index from real initials. Open the entry at the first matching line.',
    'Shrink a highlighted quote into its exact place on the page.',
    'Set the source and result on different planes. Align the line they share when opening the source.',
    'Mark each match along the edge of the document. Open at the mark nearest the answer.',
    'Draw a paper silhouette from the length of each real line. Reveal the text at the match.',
    'Turn the matched phrase into a bookmark that stays with the reader on return.'
  ]
};

export function artBrief(book,key,{artSet,media,views,pool,drawn,scene}){
  if(artSet||views||pool||book.scene||book.seam||book.custom||scene==='off'||
     (book.chapter&&!book.ink&&book.chapter!=='track')||
     media&&media!=='type'&&!(media==='ui'&&book.kind==='software'))return;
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
