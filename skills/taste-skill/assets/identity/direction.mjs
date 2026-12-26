// Git install. One art decision for an open brief. Keep the output independent
// of the input strings, supplied media, names, project folders and personal data.
import { intent } from '../../scripts/direct.mjs';
import { hash } from '../../scripts/lib/style-random.mjs';
import { fixedColor } from '../../scripts/lib/finish-note.mjs';
import { situation } from '../../scripts/lib/situation.mjs';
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

function subject(pick,options) {
  const text=intent(options.summary||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const cue=situation(pick.kind,' '+text+' ')?.key;
  if (['revision','sync','citation'].includes(cue)) return cue;
  if (options.media==='type'||/^(show|print)-/.test(pick.detail?.id)) return 'type';
  if (pick.kind==='software'||cue) return 'software';
  if (pick.kind==='product') return 'product';
  return 'image';
}

export function assign(pick,options) {
  if (pick.kind==='dashboard'||options.scene==='off'||!expressive(options)) return;
  const key=subject(pick,options);
  const slot=hash(pick.seed+'/'+pick.id+'/location');
  const shots=shoots[key];
  const move=evidence(pick.sample,pick.seed)||shots[slot%shots.length];
  const open=(!pick.detail?.color||pick.detail.proof)&&!pick.palette&&!pick.gradient&&!options.image&&!options.pool&&!options.artSet&&
    !['work','photo'].includes(options.media)&&!fixedColor(options.summary||'');
  return {
    move,
    ...(open&&{studio:key+'-'+hash(pick.seed+'/'+key+'/proof')})
  };
}
