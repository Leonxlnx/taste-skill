// A single build suggestion in the Git install. Select it from the
// existing sequence and material. Do not invent a second art direction,
// use the summary as copy or read any image files here.
import './help.mjs';
import { expressive } from './series.mjs';

export function workshop(pick,options) {
  const name=pick.story?.edition;
  if (!name||pick.kind==='dashboard'||options.scene==='off'||!expressive(options)) return;
  const {media=pick.kind==='software'?'ui':null}=options;
  const count=options.views??options.pool??1;
  const matches=names=>names.split(' ').includes(name);
  const local=(file,why)=>'If it fits, try scripts/'+file+'. '+why;
  const movement=(file,why)=>'See '+file+'.mjs in assets/continuity/README.md. '+why;
  const subject=pick.detail?.id.split('-')[0];
  const print=subject==='print';
  const sound=subject==='listen';
  const page=media==='photo'||media==='work';

  if ((page||media==='data'||media==='model')&&
      /\b(?:equirectangular|lunar (?:surface|orbit|map)|moon map|globe projection|planetary map|mondoberfläche|mondkarte|weltkugel)\b/i.test(options.summary))
    return movement('globe','With a 2:1 global map, turn the surface to a real place. Keep a still and a locator. Use measured heights only.');

  // Match a specific operation. A record shop needn't become a sequencer.
  const brief=(options.summary||'').toLowerCase().replace(/[-\u2013\u2014]/g,' ');
  if (!/\b(?:avoid|without|omit|no|never|static|still|ohne|kein\w*|vermeide\w*|statisch\w*)\b/.test(brief)) {
    if ((page||media==='ui')&&
        /\b(?:screenshot[s]?|photograph|scan|foto|bildschirmfoto|aufnahme)\b/.test(brief)&&
        /\b(?:lift (?:a |one |the )?detail|inspect (?:a |one |the )?detail|zoom (?:in)?to (?:the |a )?detail|detail (?:anheben|vergrößern)|lupe|magnify)\b/.test(brief))
      return movement('inlay','Raise one readable part of the actual image. Give phones a closer crop and keep the original available.');
    if ((media==='ui'||media==='data')&&
        /\b(?:trace|task[s]?|jobs?|retries|profiling|laufzeit|aufgaben)\b/.test(brief)&&
        /\b(?:replay|scrub|time budget|wiedergeben|zeitbudget)\b/.test(brief))
      return movement('chronicle','Replay measured times on one dial. Keep exact values and names in a table. Use only a handful of tasks.');
    if ((!media||media==='type'||media==='ui')&&!options.image&&!options.display&&
        !/\b(?:font file|brand font|hausschrift)\b/.test(brief)&&
        /\b(?:woven|weave|interlaced|geflochtene|gewebte) (?:type|letters?|word|lettering|title|schrift|buchstaben)\b/.test(brief))
      return movement('kinotype','Turn the strokes of one short word over in strips of ink. Keep its spelling. Use only for A to Z.');
  }
  // Match the material and how it should move. Never trade supplied
  // photography, a technical model or a named typeface for a demo.
  if ((!media||media==='type'||media==='ui')&&!options.image&&!options.display&&
      !/\b(?:avoid|without|omit|no|never|static|still|font file|brand font|ohne|kein\w*|vermeide\w*|statisch\w*|hausschrift)\b/.test(brief)) {
    if (/\b(?:fold(?:ing|ed)? (?:the |our )?(?:type|words?|lettering|headline)|(?:lettering|headline|type) into (?:steps|stairs)|(?:schrift|wörter|buchstaben) (?:zu stufen )?falten)\b/.test(brief))
      return movement('chromatype','Fold short A to Z lines into steps. Choose the brand ink. Keep supplied type and real spellings.');
    if (/\b(?:glass|lens|prism|glas|linse|prisma)\b/.test(brief)&&
        /\b(?:caustics?|refract\w*|bend (?:the )?light|lichtbrechung|licht (?:durch|brechen))\b/.test(brief))
      return movement('dyeplate','Cast the subject’s colors through a lens. Reserve space for live copy. Try both ends, then export a still.');
  }
  if (!/\b(?:no|without|omit|ohne|kein(?:e|en)?)\s+(?:sound|audio|motion|animation\w*|ton|bild\w*|foto\w*|music|musik|video\w*|foley)\b/.test(brief)) {
    if (/\b(?:foley|sound effects? for (?:silent )?(?:films?|clips?)|sound takes?|verton\w*|geräuschspuren?)\b/.test(brief))
      return movement('takes','Let the listener switch sound takes over a short clip without losing the frame. Start on request.');
    if (page&&/\b(?:rotate|roll|turn|drehen|drehbar\w*)\b/.test(brief)&&/\b(?:horizon|orientation|fotografie|photograph|camera|horizont|drehpunkt|pivot)\b/.test(brief))
      return movement('roll','Turn one real photograph about a fixed detail. Choose the visible point and check the crop at both ends.');
    if (/\b(?:jointed paper|paper (?:puppets?|automata|automaton|cut ?outs?|marionettes?)|articulated (?:drawing|cut ?outs?)|hampelmann|papierfigur\w*|gelenkfigur\w*)\b/.test(brief))
      return movement('hinge','Draw each rigid part separately. Pin them at the actual joints and move a chain with one control.');
    if ((page||media==='type'||media==='ui')&&/\b(?:poster|print|artwork|layout|plakat\w*|anzeige\w*)\b/.test(brief)&&/\b(?:formats?|formate\w*|aspect ratios?|resize|reflow|reformat\w*|seitenverhältni\w*)\b/.test(brief))
      return movement('reflow','Change the format in place. Keep the subject in view as the same headline finds its new lines.');
  }

  if (page) {
    if (/\b(?:text over (?:an? |the )?(?:photo|image)|(?:photo|image) overlay|visible subject|focal (?:point|area)|avoid covering|text auf dem (?:foto|bild)|bildausschnitt)\b/i.test(options.summary))
      return movement('focus','Keep the marked details clear of the actual controls. If a crop cannot fit, move the action alongside.');
    if(count>=3&&/\b(?:photo (?:essay|sequence|story|series)|fixed (?:image|photo) order|same (?:images|photographs|photos)|bildfolge|fotoreihe|fotoreportage|bildstrecke|gleiche fotos)\b/i.test(options.summary))
      return 'Use photoEditions in assets/sequence/pages.mjs. Pass photo ratios in reading order. Keep the same work and words. Compare five arrangements. See assets/sequence/README.md.';
    if(count>=3&&count<=8&&matches('album diptych negatives horizon')){
      return local('spread.mjs --mode '+(name==='negatives'?'strip':'spread')+' --seed '+pick.seed,
        'Mark what must stay visible in each photo. Open a full view without losing the selection.');
    }
    if (count>=3&&matches('archive album table wall screening negatives')) {
      const layout=name==='table'||name==='album'?'table':name==='archive'||name==='wall'?'wall':'ring';
      return local('exhibit.mjs --layout '+layout+' --seed '+pick.seed,
        'Open one real work in place. Keep that choice on the next page. Use a back only if it exists.');
    }
    if (matches('aperture horizon cutout figures layers stencil markings')){
      return local('layers.mjs photo.jpg','Supply your file. Trace one edge. Pass the title behind the subject. Check both crops.');
    }
    if (matches('postcard distance scale focus window')){
      return movement('handoff','Move the same photograph into a new setting. Carry the chosen side. Keep its path clear of controls.');
    }
    if (matches('facade proofsheet diptych bench')){
      return local('panels.mjs --seed '+pick.seed,'Cut one picture at real landmarks. Open one detail, then resolve the full view without losing the crop.');
    }
    if (matches('press imprint proof signature')&&print) {
      return local('decal.mjs','On a real surface, pin the chosen design by its four corners. Offer the same flat artwork to read.');
    }
    if (matches('lens specimen drawing instrument')){
      return local('peek.mjs photo.jpg "detail" "Full view"','Supply the file and real labels. Point the link at the exact detail the words describe.');
    }
    if (media==='work'&&matches('field tileset repeat tiles section surface')){
      return movement('bend','Use adjacent pieces of one artwork. Straighten the chosen piece before opening it at full size.');
    }
  }

  if (media==='type'||media==='work'&&matches('typeset alphabet imprint register')) {
    if (matches('press imprint stencil')&&print)
      return local('paper.mjs '+(name==='imprint'?'sleeve':'turn'),'Put the real setting on the surface. Keep type and scale when the reader opens it flat.');
    if (matches('alphabet cutout signature stencil'))
      return local('solid.mjs --mask mark.png --render','Supply a transparent cut of your actual lettering. Take it from relief to a flat print in the same ink.');
    if (matches('focus signal tiles repeat tileset proofsheet'))
      return local('contour.mjs '+(name==='tiles'?'bank':name==='signal'?'wake':'hinge'),'Select the same face. Use one real word. Keep it readable at rest.');
    const mode=({field:'orbit',window:'reel',register:'proof',typeset:'press'})[name]||'swell';
    return local('typeset.mjs --mode '+mode,'Try two real lines of copy. Keep the final wording in HTML and match the site font.');
  }

  if (media==='film')
    return movement('cue',sound?
      'Use playback time for the playhead. Let scrolling frame the shot. Leave playback under user control.':
      'Let the frame and the surrounding type move together. Leave playback under user control. Use the poster at rest.');
  if (media==='model')
    return movement('cue',matches('axis flight assembly bench')?
      'Link one camera move to the real joint or part. Let direct manipulation take over before it can jump.':
      'Move from the whole model to one working detail. Bind a mark to that point through the camera change.');
  if (media==='ui'||media==='data'){
    if (matches('revision transaction pipeline history')&&subject==='request')
      return local('typeset.mjs --mode proof','Keep one real phrase from source to output. Animate the excerpt only. Leave the complete code selectable.');
    if (matches('tiles exception tileset field signal repeat proofsheet')) {
      // Only count discrete, identified objects. A price, a time series
      // or a large total has no honest one-mark-per-record treatment.
      const copy=options.summary||'';
      const countable=/\b(?:screenings|showings|concerts|tickets|seats|runs|jobs|tasks|entries|records|events|samples|specimens|plants|vorstellungen|termine|konzerte|sitzplätze|veranstaltungen|einträge|exponate|pflanzen|aufgaben|proben)\b/i;
      const skip=/%|\b(?:percent\w*|prozent\w*|rates?|trends?|prices?|trading|time[- ]?series|(?:hundreds|thousands|millions|billions) of|millionen|tausende|zeitreihen?|preise?|no (?:charts?|graphs?)|ohne (?:grafik|diagramm)\w*)\b/i;
      const sized=copy.match(/\b\d[\d.,]*\s+\S+/g)||[];
      const outside=sized.some(s=>{
        const n=parseInt(s.replace(/[.,]/g,''),10);
        return countable.test(s)&&(!n||n>240);
      });
      if (countable.test(copy)&&!skip.test(copy)&&!outside) {
        const film=/\b(?:screenings|showings|tickets|seats|vorstellungen|sitzplätze)\b/i.test(copy);
        const args=film?'seats --mark ticket':name==='field'||name==='signal'?'block':'rows --mark page';
        return local('units.mjs --layout '+args+' --seed '+pick.seed,
          'Replace the sample with 1 to 240 public records, one mark each. Regroup by a real property and keep the selected record visible.');
      }
    }
    if (matches('tiles exception tileset field proofsheet'))
      return local('bento.mjs wide,tall,square','Give the result most space. Use the other views to locate its input and verify its effect. Keep data shared.');
    if (matches('console signal instrument history'))
      return local('reply.mjs "Start" "Running" "Done"','Replace these with real states. Let the same action change the result, its description and the final total.');
    return movement('cue','Connect two views of one working sample. Keep its selection. Stop the sequence as soon as the visitor edits either view.');
  }
  if (matches('register signal')&&sound)
    return local('typeset.mjs --mode reel','Connect the chosen track title to its credit. Keep playback independent of the transition.');
}
