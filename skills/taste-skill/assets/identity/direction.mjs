// Git install. One art decision for an open brief. Keep the output independent
// of the input strings, supplied media, names, project folders and personal data.
import { intent } from '../../scripts/direct.mjs';
import { hash } from '../../scripts/lib/style-random.mjs';
import { fixedColor } from '../../scripts/lib/finish-note.mjs';
import { situation } from '../../scripts/lib/situation.mjs';
import { production } from './production.mjs';
import { expressive } from '../../scripts/lib/series.mjs';

const shoots = {
  revision: [
    'Start in the actual preview with an edit selected. Keep the affected element in view when the visitor accepts or undoes that change.',
    'Show two proposed changes to the same file. Let the visitor inspect a conflict and keep one version. Reflect that choice in the running preview.',
    'Hold a failing check next to the exact line the agent proposes to fix. Rerun it after the edit and show the result where the failure was.',
    'Keep the prompt and the affected region visible in one window. Compare the result at a second width before committing the change.',
    'Open the current changes. Let someone accept just one hunk and immediately see what is still pending.',
    'Make a small correction in the preview. Reveal the corresponding code at the cursor and keep the selection when switching views.',
    'Show the handoff between two agents on a shared file. Pin the changed lines so a reader can tell what the second agent added.',
    'Show a change in context. Keep the previous state available while the visitor reviews the exact difference in the product.'
  ],
  citation: [
    'Start with one answer inside the browser. Activate a citation to select the sentence that supports it in the source tab.',
    'Show two sources disagreeing about a specific fact. Keep the paragraphs aligned while the visitor checks the date of each.',
    'Open a summary of the selected tabs. Deselect one and update just the claim that depended on it.',
    'Use a question that requires two tabs. Show what came from each in the final answer and let the visitor verify either.',
    'Start at a passage someone saved. Return to its original location without losing the selection or current notes.',
    'Let the reader change an ambiguous search term. Keep matching text in view as the browser narrows the source set.',
    'Open the comparison at one measurable difference. Link each value directly to its source and preserve the unit.',
    'Expose a gap in an answer. Let a reader add the missing page and check the claim that can now be supported.'
  ],
  sync: [
    'Use the actual timeline. Keep the impact point fixed as the listener compares two takes.',
    'Select a single source inside the editor. Show its place in the mix before and after the edit.',
    'Show the same recorded interval at two scales. Preserve the playhead as the visitor adjusts the cue.',
    'Let someone audition a replacement for a real region. Keep the original take available at the same timestamp.',
    'Show the difference between the recorded onset and the event in the frame. Let the listener realign them in place.',
    'Use a quiet section of the recording to demonstrate what the selected track contributes. Solo it without moving the playhead.',
    'Mark one range in the working view. Change its speed and update the loop boundaries to keep the same passage audible.',
    'Show a single edit in the waveform and the matching change in the preview. Restore the original to compare.'
  ],
  software: [
    'Open on one real result in its working view. Expose the input that produced it and keep the output in view on edit.',
    'Keep a visitor’s selection as the product moves from overview to detail. Let them change one property and see the updated overview.',
    'Frame a real task in progress. Resolve one blocking condition and show which action becomes available.',
    'Keep an original and an edited state in the same viewport. Attach the comparison control to the change.',
    'Show the exact part of the working view a teammate would inspect. Follow their correction back to the shared result.',
    'Start with an actual recorded input. Let the visitor change one value and trace the difference to the result.',
    'Show a saved result in the real product. Reopen it at the decision that matters and let the visitor revise that choice.',
    'Let the visitor test the core control directly. Keep the resulting state when they open the full view.'
  ],
  compute: [
    'Put the working request and its response in a single console. Tie streamed output to the actual token counter.',
    'Select a model in the request editor. Show how that choice changes the request and its price for the same input.',
    'Follow one request through the queue. Separate time waiting from time generating in the trace.',
    'Open a sample completion at the first returned token. Make the wait before it visible on the same timeline as the rest.',
    'Keep one batch visible while its worker count changes. Update only the jobs affected by the new assignment.',
    'Use a real usage record to reconcile input and output tokens with the billed amount. Keep quantities and units aligned.',
    'Compare two saved runs of one request. Open the differing parameters in the console without losing the common prompt.',
    'Mark where a request reaches its configured limit. Let the visitor adjust that setting and inspect what the new run returns.'
  ],
  sound: [
    'Anchor the loop to the same passage as speed changes. Show the real beats on the track.',
    'Start with a short passage in the player. Isolate one part and preserve the playhead across the switch.',
    'Use a recorded phrase in the actual editor. Let the listener adjust a loop edge and hear exactly what changed.',
    'Keep all parts aligned while moving one voice in and out of the mix. Reflect that choice on the track itself.',
    'Show where the player resumes after practice. Keep the previous cue visible until a new one is set.',
    'Choose a region from the recording. Expand that region for a precise edit and update it in the overview.',
    'Place a reference take at the same start time as the practice take. Change the audible one without restarting.',
    'Show a passage at normal speed. Let the listener slow it and return to the same point in the original.'
  ],
  archive: [
    'Start on a catalog record. Zoom into the actual scan while keeping the accession number attached.',
    'Open a detail at native resolution. Let the visitor compare that area across two captures at the same scale.',
    'Keep a source label and its transcription aligned in the editor. Make a correction appear in the searchable record.',
    'Use a single archive item. Let a visitor change its crop and see the published result while retaining the original.'
  ],
  monitoring: [
    'Keep one row in the job history selected. Show how its latest run changes the alert state.',
    'Show the last successful run and the next expected time in one history. Follow a missing check-in to its alert.',
    'Compare two actual runs on a common scale. Keep the threshold visible as the slower run crosses it.',
    'Open an alert at the recorded incident. Follow it back to the exact check and show what recovery changes.'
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
  // A sample is content in the user's product. Never let it commission
  // a replacement hero or override a supplied screen, even for an open brief.
  const software=pick.kind==='software';
  const action=software&&key==='software'&&job(' '+text+' ');
  const shots=shoots[action]||shoots[key];
  const move=shots[slot%shots.length];
  const productionNote=!software&&!options.image&&!options.pool&&!options.artSet&&
    production(pick.kind,undefined,undefined,slot,' '+text+' ');
  const open=(!pick.detail?.color||pick.detail.proof)&&!pick.palette&&!pick.gradient&&!options.image&&!options.pool&&!options.artSet&&
    !['work','photo'].includes(options.media)&&!fixedColor(options.summary||'');
  return {
    move,
    ...(productionNote&&{production:productionNote}),
    ...(open&&{studio:key+'-'+hash(pick.seed+'/'+key+'/proof')})
  };
}
