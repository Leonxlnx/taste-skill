// An optional source suggestion needs a specific task and usable material.
// The subjects in Example.tsx are never a reason to choose a scene.
const descriptions=[
  ['panorama','Unfold a curved photo series to inspect the whole frame.','Photographs and crops from one coherent series.'],
  ['cascade','Separate live interface layers and compare updates.','A small working view with a change that affects only some parts.'],
  ['ink','Print an illustration by hand in two ink passes.','Two registered plates or a custom canvas drawing.'],
  ['interval','Travel through three photographs with the subject in front of the type.','Matched photographs, focal points and subject outlines.'],
  ['typeset','Shape and scrub a variable type animation.','A variable font supporting a wide weight range.'],
  ['gesture','Smooth a freehand stroke and edit the curves.','An editable path or a blank drawing surface.'],
  ['breakpoint','Find an overflow bug and watch the layout repair.','A working responsive grid with content of different widths.'],
  ['prism','Frame a photograph and see what the crop leaves out.','A high resolution photograph and its focal point.'],
  ['forecast','Change the context and watch possible next words redistribute.','A small tree of continuations with known probabilities at each step.'],
  ['section','Move a cutting plane through a building and turn the model to elevation.','A measured space and a model to adapt. The example is a printworks.'],
  ['plume','Find the closest patch of colour in another picture.','A set of local photographs or prints with related colours.'],
  ['optics','Steer light through a lens and expose a print.','A brief about light as a medium, with focus and dispersion to explore.']
]

export function scenes(){
  return descriptions.map(([name,action,needs])=>({name,action,needs}))
}

// Each entry is [permitted material, minimum views, task, action or constraint].
// Require both ideas in the same instruction. Keep the examples out of names,
// plan headings, price tables, footers, generic design requests and opt-outs.
const rules={
  panorama:['photo work',3,
    /\b(curved|bend|gebogen\w*|gewolbt\w*|uncropped|unbeschnitten\w*)\b/,
    /\b(series|gallery|pictures?|photographs?|photos?|frames?|album|collection|serie|galerie|bilder|fotos|aufnahmen)\b/],
  interval:['photo work',3,
    /\b(zoom|travel|fly|push|scroll\w*|transition|fahrt|durchfahrt|fahre\w*|beweg\w*)\b/,
    /\b(distance|crowd|close|closer|foregrounds?|approach|near|far|layers?|overlap|occlusion|ferne|nah|naher|vordergrund|nahe)\b/],
  cascade:['ui data',1,
    /\b(render\w*|re ?render\w*|repaint\w*|memoiz\w*|neu\s+zeichnen)\b/,
    /\b(react|components?|komponenten|memoized|memoization|prop(?:s|agation)?)\b/],
  ink:['work ui',1,
    /\b(screen ?print\w*|printing plates?|squeegee|siebdruck\w*|druckplatten?|rakel|(?:two|zwei|2) (?:inks?|colou?r print\w*|druckfarben))\b/,
    /\b(drag|pull|register|registration|align|layer\w*|passes|overprint\w*|offset\w*|drucken|passer|ziehen|ubereinander)\b/],
  typeset:['type work ui',0,
    /\b(variable (?:font\w*|type\w*|letter\w*)|weight axis|schriftgewicht\w*|variable schrift\w*|font weight\w*)\b/,
    /\b(scrub\w*|animate[ds]?|animating|motion curve|timing curve|stagger\w*|interpolat\w*|keyframes?|animier\w*|verlauf|kurve\w*|beweg\w*)\b/],
  gesture:['work ui',1,
    /\b(freehand|beziers?|pressure sensitive|pen strokes?|drawing tool|freihand\w*|stiftwerkzeug\w*)\b/,
    /\b(edit\w*|draw|smooth\w*|handles?|adjust|reshape|glatt\w*|zeichne\w*|bearbeit\w*)\b/],
  breakpoint:['ui',1,
    /\b(repair|fix\w*|debug\w*|correct|resolve|beheben|reparier\w*|korrigier\w*)\b/,
    /\b(breakpoints?|responsive|viewport\w*|overflow\w*|clips?|clipped|umbruche|fensterbreite|uberlauf\w*|abgeschnitten\w*)\b/,
    /\b(layout\w*|grid\w*|css|tiles?|rows?|columns?|raster|zeile\w*|spalten?)\b/],
  forecast:['data ui type',1,
    /\b(next words?|next tokens?|word predictions?|continuations?|token probabilities|token distribution|nachste\w* wort\w*|wortvorhersage\w*|folgewort\w*)\b/,
    /\b(contexts?|likelihoods?|probabilit\w*|predict\w*|distributions?|likel\w*|odds|kontext\w*|wahrscheinlich\w*|vertei\w*)\b/,
    /\b(choose|edit\w*|change\w*|replace\w*|compare\w*|pick|try|tries|tried|trying|watch|vorher\w*|wahl\w*|ander\w*|vergleich\w*|tausch\w*)\b/],
  section:['work ui data',1,
    /\b(building\w*|rooms?|floors?|architectur\w*|storeys?|sawtooth|ground plan|gebaude\w*|stockwerk\w*|raume\w*|architekt\w*|geschoss\w*)\b/,
    /\b(cutaway|cutting plane|section plane|cross section\w*|cut through|schnitt\w*|aufschneiden|querschnitt\w*)\b/,
    /\b(move|explore|slice|cut through|scrub\w*|drag|sweep|shift|beweg\w*|zieh\w*|verschieb\w*)\b/],
  plume:['work photo',2,
    /\b(colou?rs?|hues?|swatch\w*|palette\w*|pigments?|farb\w*)\b/,
    /\b(closest|match\w*|nearest|similar|similarity|ahnlich\w*|nachst\w*|passt|passend\w*)\b/,
    /\b(pictures?|prints?|plates?|photographs?|photos?|images?|collection|illustrations?|paintings?|posters?|bilder\w*|bild\w*|poster\w*|fotos?|druck\w*)\b/],
  optics:['work ui',1,
    /\b(dispersion|refract\w*|prisms?|light print\w*|lichtbrechung|brechung|prism\w*)\b/,
    /\b(colou?rs?|focus|rays?|beams?|light|spectrum|optics?|licht\w*|fokus|strahl\w*|spektrum)\b/,
    /\b(direct|move|bend|split|vary|steer|drag|change|adjust|refract|shape|lenk\w*|beweg\w*|steuer\w*|verschieb\w*|brich|stell\w*)\b/],
  prism:['photo',1,
    /\b(focal lengths?|lenses|framing|field of view|crop(?:ping|s)?(?: a| the| one| this| your)? (?:photograph|photo|picture|image)|(?:wide|tight|full|detail|closer) crops?|brennweite\w*|bildwinkel|objektiv\w*)\b/,
    /\b(choose|select|zoom|change|frame|compare|magnify|adjust|wahl\w*|wechsel\w*|ausschnitt\w*|bildausschnitt\w*|zoom\w*)\b/]
}

const incidental=new Set(['help','pricing','contact','end','visit','action','people','resource','policy','navigation'])
const optOut=/\b(never|without|avoid|skip|omit|do not|don['’]?t|not|no|none|nicht|kein\w*|ohne|verzichte\w*|vermeid\w*)\b/

export function sceneFor(brief){
  if(brief.kind==='dashboard'||!['showcase','normal'].includes(brief.motion))return
  // Prefer one real task in the body. The hero already has a job to do.
  for(let turn=1;turn<=brief.parts.length;turn++){
    const index=turn%brief.parts.length
    const row=brief.parts[index]
    if(incidental.has(row.role))continue
    const text=row.goal.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[-_/‐‑–—\s]+/g,' ')
    if(optOut.test(text))continue
    const sentences=text.split(/[.!?;]\s+/)
    const hits=descriptions.filter(([name])=>{
      const [sources,min,...groups]=rules[name]
      return sources.split(' ').includes(row.source)&&row.views>=min&&
        sentences.some(s=>groups.every(re=>re.test(s)))
    })
    if(hits.length!==1)continue
    const [[name,action,needs]]=hits
    return {name,index,action,needs}
  }
}
