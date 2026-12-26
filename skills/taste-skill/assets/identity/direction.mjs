// Git install. One art decision for an open brief. Keep the output independent
// of the input strings, supplied media, names, project folders and personal data.
import { intent } from '../../scripts/direct.mjs';
import { hash } from '../../scripts/lib/style-random.mjs';
import { fixedColor } from '../../scripts/lib/finish-note.mjs';
import { situation } from '../../scripts/lib/situation.mjs';
import { production } from './production.mjs';
import { evidence } from './work.mjs';
import { expressive } from '../../scripts/lib/series.mjs';

const shoots = {
  revision:[
    'Start inside the file. A great detail at reading distance pulls back into the real editor, then leaves it as a working export.',
    'Stage two possible versions of one piece of work. Let each accepted edit change the finished piece in place. Deliver the chosen version.',
    'Treat the result as a physical specimen on the page. Put an actual request beside it. Turn the specimen over to see what the agent did.',
    'Make a beautiful mistake. Show a tiny but visible flaw in the finished work. Inspect it at source and fix it. Return to the same view to check.',
    'Shoot straight down on a work surface. Slide the output over its source at full scale to check registration. Keep the corrected sheet.',
    'Give the visitor a real commission. Show the client’s material, follow one decision into the app and see it in the final setting.',
    'Put the finished artifact in someone’s hands first. Go back to the edit that made it work at that size. The final handoff fits that use.',
    'Let a small part of the actual editor take over the page. Change a single property with that control, then take the result into a different format.'
  ],
  sync:[
    'Frame a close crop before impact. Play to reveal the source. Let the audio mix change one audible property at that exact frame.',
    'Frame a locked overhead shot like a foley desk. Each object gets a different gesture. Switch off a track and hear what the picture loses.',
    'Build a physical set with distinct acoustics. Carry one sound across the cut into another space. Let us hear both versions in sync.',
    'Leave the cause off screen at first. Show the resulting movement in detail. Reveal the wider take with its direct sound and room tone.',
    'A continuous close tracking shot follows the source of a sound. The camera stops at the frame a visitor can check against the audio.',
    'Play a scene from two listening distances. Keep the source in shot. Return to the full frame with the chosen distance audible.',
    'Give one silent take two plausible materials. Compare the sound of each over the same movement. Get close enough to tell them apart.',
    'Let a dry isolated sound become part of the finished shot. Preserve that frame in print beside the research that explains it.'
  ],
  citation:[
    'Compose the opening from the evidence itself. Move between the actual sources on one point of comparison. Keep the trail back to each original.',
    'Stage a visual puzzle from one source. A second source resolves the missing context. Show both originals behind the saved answer.',
    'Look very closely at one published figure. Pull back to its document. Let a second document change how the visitor reads the first.',
    'Use a source image large enough to investigate. Pinpoint a disputed detail. Let the reader replace the claim beside it and follow its citation.',
    'Lay the sources out at different depths like papers under a camera. Bring one to reading distance without losing where the others were.',
    'Start with what the user wants to make using the answer. Follow a useful part back to its sources. Finish on the object, ready to use.',
    'Frame an unexpected comparison. Line up two different source formats on a shared detail. Let the final note preserve the difference.',
    'Set one finding at publication scale. A key phrase opens the source at the matching passage. Show its place in a whole page at the end.'
  ],
  software:[
    'Build a stage out of real output. Let the visitor find one exception, inspect its cause in the product and keep a corrected example.',
    'Use the customer’s finished work as the image. Step into the most revealing operation. Finish back in their world with the change in use.',
    'Make a functional alphabet from the actual inputs. Let a visitor assemble one example and see the same shapes in its result.',
    'Plan an extreme close-up of just the working area. Pull back into a recognizable app only once. Give the result more room than the browser.',
    'Show two different users acting on one artifact. Keep their place in it across the handoff. End with the artifact in use.',
    'Make the main control big enough to operate directly in the artwork. Use the same setting inside the product. Give the final value a consequence.',
    'Make an object out of the result. Take it apart to inspect what produced it. Carry the selected part back into the assembled view.',
    'Compose one precise cut between the same work at two scales. Let an input at small scale change the large view without moving it.'
  ],
  product:[
    'Light the product directly from above. Arrange only its working parts. Let the user put the decisive part in place. Close on the assembled object.',
    'Work near the surface. Enlarge one physical control until its markings can carry the type. Pull back to show its actual scale in use.',
    'Frame the object edge on. Reveal its depth and material in the next view. Give the buyer an accurate undistorted final view.',
    'Put the result of using it first. Pull back to the thing that made that result. Offer another setting at the same scale.',
    'Show how it fits a hand, pocket or workspace using a real scale reference. Inspect the part that makes this possible at much larger scale.',
    'Begin with the object fitted in its packaging. Bring its contents out in the order someone uses them. Return to exactly what ships.',
    'Use a tight working still life. Show a trace left by use. Let a visitor try the function responsible and keep its evidence at the decision.',
    'Use a clean silhouette in strong side light. Open a detail from the contour into the working mechanism. Return to the outline at true proportions.'
  ],
  type:[
    'Build a graphic alphabet from one cut in the name. Make it hold a real picture at large scale, then carry a small functional mark.',
    'Give one live word enough scale to have an inside. Show the work through that counter. Restore the complete word when the choice is made.',
    'Build a reversible two-ink print. Let the second impression change the meaning. Put the combined mark on the thing a person takes away.',
    'Compose for the actual shape of the title. A picture fits into a line ending. Open it at full proportion, then return to the same alignment.',
    'Draw the mark from a useful object in the project. Enlarge that object and let its moving part become the way to choose the next item.',
    'Turn a sequence of real titles into one graphic composition. Open one at a time into its subject. Retain the selected title at the exit.'
  ],
  image:[
    'Open on a revealing detail. Use a matched horizon or edge to cut into the wider photograph. End at the scale of a person.',
    'Match two photographs at the same viewpoint. Let one change in the scene explain the switch. Keep a clean view of each.',
    'Use the owner’s clearest photograph at full proportion. Let its closest object overlap the type. Bring that object back in a useful detail.',
    'Let one image occupy the whole field. Set a small contrasting view inside its quiet area. Enlarge it into the next part of the story.',
    'Use the original work as the surface under the type. At the next distance, show it in the place it was made for. Finish with its actual use.',
    'Keep one fixed line of sight. Cut between different distances within the work. Finish by revealing what sits just outside the original view.',
    'Start with a trace of a person’s work. Reveal how it was made. Carry its material through the lighting, type and final invitation.',
    'Set two related subjects at deliberately different scales. Let an edge carry across the seam. Give the strongest subject a solo view next.'
  ]
};


// For a fictional example, stage the shot across the site. Leave supplied
// work in its own medium. Select exactly one treatment on a given run.
const stages = {
  revision: [
    'Show the finished work at arm’s length, then at 8×. Put the edit at the point where its material fails. Carry it out of the editor in a working file.',
    'Shoot the client project as a campaign. Let its strongest image break out of the preview and occupy the entire page. Take the live edit back into that shot.',
    'Build two sides of one working piece, front for the audience, back for its author. Keep the edit at the same point on both. Turn it back over for delivery.',
    'Compose a matched pair for two very different uses of the same file. Make a change once and see both update. Let either side be the final proof.',
    'Make the most difficult working part of the customer site big enough to operate directly. Pull out to reveal the whole job under review. Deliver it at phone size.',
    'Stage a continuous action in the client work. Keep it running through the edit. End with the action completed in the corrected version.',
    'Put the broken piece into the client’s actual format. Separate only the part under review. Fit the corrected part back into its exact place and test it there.',
    'Give the visitor the client’s material at full size. Make the effect of one code change visible on its edge. Let that edge become the final signature.'
  ],
  citation: [
    'Make the sources themselves the art. Let one detail fill the page, then line it up against the second source. Give the saved set its own illustrated cover.',
    'Work like a picture editor. Compose very different source formats around one point of comparison. Keep their true proportions in the shareable edition.',
    'Place the quotation in its original setting at reading size. Bring the next source through one word in it. Keep a direct route back to that passage.',
    'Light the real material at table height. Float the question above the relevant passage. The selection becomes a page someone would want to keep.',
    'Show only the fragment that might mislead a reader. Open the sources around it to correct the impression. Preserve both contexts in the saved answer.',
    'Build a pocket edition from the tabs themselves. Enlarge one piece of evidence to the whole spread. Keep the chosen sequence in the final collection.',
    'Open on a visual question. Let the reader change which sources are in reach and watch the answer change. Compose the final note from the active pieces.',
    'Use real details from the sources as windows into the question. Open one at a time to full scale. Each new saved source must add something to the cover.'
  ],
  sync: [
    'Fill the shot with the performance. Shoot at contact height, close enough to see the material yield on impact. Isolate that frame in the research and replay the visitor’s take at the end.',
    'Build a tabletop set. Shoot straight down. Props cast real shadows on one continuous floor. Let a listener remove a layer of sound and see which prop owns it.',
    'Frame the film as an extreme close-up. Stage the whole action between two edges of the subject. Pull back to reveal the setup only after we have heard it.',
    'Carry one sound through two spaces in the same set. Use the cut to compare what is heard. Return to the listener’s preferred take on the final frame.',
    'Follow a single performer in profile against a studio backdrop. Let its own movement set the pace of the cuts. Print a frame the listener can replay.',
    'Treat the shot like stop motion in a real workshop. Build the foreground, the moving prop and the surface it touches. Keep one model on the mixing desk.',
    'Let the workings fill the lens. One moving part sets another off. Cut back to the instant they touch so we can shift a sound and hear the difference.',
    'Find a surprising point of view inside the action. Withhold the wide shot. Reveal how it was recorded and use the listener’s choices in the last replay.'
  ]
};

const jobs = {
  compute: [
    'Design a machine that has to do one job per request. Let an input physically pass through it. Open the casing during a run. Keep the cost on the finished output.',
    'A queue is time. Build a beautiful clock directly from the live schedule. Fit one extra request into the mechanism. Carry the measured difference into the plan.',
    'Give one unit of work a shape you could recognise even in silhouette. Multiply it to launch scale. Show how a different worker count changes their movement and the bill.',
    'Draw a working cutaway at the scale of a full page. Route one real input through successive operations. Let the visitor change the route and read the cost where it lands.',
    'Shoot the finished output first. Separate it into exactly the parts being charged for. Reassemble it at the scale of the visitor’s monthly usage.',
    'Use a single continuous production run as the image. Let a real bottleneck change its rhythm. Show the difference side by side before someone commits to more capacity.',
    'Build a time exposure from one real run. Keep the mark of each operation. Set two runs on the same clock, matched to a live example in the docs.',
    'Set an entire launch in motion. Choose one event and let it take over the frame. Carry its exact request, response and cost into the account view.'
  ],
  sound: [
    'Give the performers a physical presence. Separate them by ear. Make each react to its own recorded part. Bring the whole group back playing the visitor’s mix.',
    'Design an instrument around a single playable phrase. Give every control an audible result. The chosen part becomes the sleeve of the finished take.',
    'Build the picture out of the recording itself. Let the visitor take it apart, rearrange the sounds and press the new sequence into a unique print.',
    'Arrange a complete score as a stage set. Let the listener enter one part and follow it at a different speed. Return with the chosen phrase still in focus.',
    'Follow one note through several instruments. Make their different attacks and decays visible in the material. Give that note back to the listener to play.',
    'Build a tangible edition for one track. Let the markings on that piece work as real playback controls. Pull back to a family of different recordings.',
    'Start with the exact beat where a player might get lost. Stretch time until the different sounds separate. Put it back together in time with a live performance.',
    'Construct the opening out of real repeating measures. Lift a phrase out to try it. Fit it back into the moving composition and let it sound with the others.'
  ],
  archive: [
    'Give one licensed object the entire stage. Show it face on and from an unexpected angle. Let the visitor inspect a crucial detail, then publish the record with that crop.',
    'Open at the smallest feature visible in the source. Align two views over it. Resolve the whole work around the correction before widening to the collection.',
    'Take the lighting and type from a detail on a real piece. Keep the object intact in the public view and enlarge the detail beside its provenance.',
    'Put two objects from the same workshop in conversation. Build the interaction around one visible difference. Give the final entry room to show why it matters.'
  ],
  monitoring: [
    'Use the actual run history to form a moving picture. One missing beat breaks it. Zoom into the precise run and follow the correction back to normal.',
    'Give a single job a performer’s role. Follow it through its checkpoints in real time. Show where the action failed and let the visitor verify the next good run.',
    'Place two real runs on a common timebase. Hold the successful one still. Let the visitor find the part that slipped. Carry its identity into the alert.',
    'Start inside the alert a teammate receives. Pull back to show the exact interruption in a long sequence. Resume the sequence only once the right run returns.'
  ]
};

function job(text) {
  if (/ (?:museum\w*|museen|artwork\w*|archive\w*|archiv|sammlung\w*) /.test(text)&&/ (?:digitiz\w*|digiti[sz]ation|digitalisier\w*|scans?|scanning|catalog\w*|katalog\w*|captures?|metadata|metadaten) /.test(text)) return 'archive';
  if (/ (?:model serving|worker capacity|model hosting|inference provider\w*|tokens? per (?:second|request)) /.test(text)||
      / (?:inference|gpu\w*|inferenz\w*|accelerators?) /.test(text)&&/ (?:workers?|tokens?|rechenzeit|rent\w*|capacity|requests?|compute|models?|cost\w*|billing|hosting|pricing) /.test(text)) return 'compute';
  if (/ (?:crons?|cronjobs?|monitoring|observability|job runs?|uptime|alerting|laufzeit\w*|überwach\w*) /.test(text)) return 'monitoring';
  if (/ (?:music\w*|musik\w*|percussion|songs?|melod\w*|rhythm\w*|instruments?|synthesizers?|drum\w*|musicians?) /.test(text)) return 'sound';
}

function subject(pick,options,text) {
  const cue=situation(pick.kind,' '+text+' ')?.key;
  if (['revision','sync','citation'].includes(cue)) return cue;
  if (options.media==='type'||/^(show|print)-/.test(pick.detail?.id)) return 'type';
  if (pick.kind==='software'||cue) return 'software';
  if (pick.kind==='product') return 'product';
  return 'image';
}

export function assign(pick,options) {
  if (pick.kind==='dashboard'||options.scene==='off'||!expressive(options)) return;
  const text=intent(options.summary||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const key=subject(pick,options,text);
  const slot=hash(pick.seed+'/'+pick.id+'/location');
  const scene=evidence(pick.sample,pick.seed);
  const action=key==='software'&&job(' '+text+' ');
  const shots=scene&&stages[key] || jobs[action] || shoots[key];
  const move=(scene?scene+' ':'')+shots[slot%shots.length];
  const idea=(!action||!options.image&&!options.pool&&!options.artSet)&&
    production(pick.kind,scene&&pick.sample,action,slot,' '+text+' ');
  // Keep the functional brief as the fallback. Replace it with one
  // producible scene in the full page handoff, never a list of options.
  const productionNote=idea&&(scene?scene+' ':'')+idea;
  const open=(!pick.detail?.color||pick.detail.proof)&&!pick.palette&&!pick.gradient&&!options.image&&!options.pool&&!options.artSet&&
    !['work','photo'].includes(options.media)&&!fixedColor(options.summary||'');
  return {
    move,
    ...(productionNote&&{production:productionNote}),
    ...(open&&{studio:key+'-'+hash(pick.seed+'/'+key+'/proof')})
  };
}
