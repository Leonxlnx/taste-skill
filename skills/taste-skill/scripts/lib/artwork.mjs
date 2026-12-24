// An editing product, not a request for artwork on its marketing page.
// Require a named authoring task or a medium, a control and an output.
import './help.mjs';

export function artwork(s,compare){
  const has=re=>re.test(s);
  const known=has(/ (?:photo|image|logo|icon|video|animation|vector|typography|lettering|motion graphics|3d (?:model\w*|design)|poster) (?:editor|maker|designer|generator|tool|software) | (?:bild|foto|video|grafik|schrift|vektor|animations?|plakat)editor /);
  const relief=has(/ (?:extrud\w*|extrusion\w*) /)&&has(/ (?:word|text|letters?|wort|schrift\w*|logos?) /);
  if(!known&&((!relief&&(!has(/ (?:lettering|typography|illustrations?|icons?|logos?|posters?|graphics?|pictures?|photos?|textures?|schrift(?:en|zug|züge|art|arten)?|buchstaben|typografie|plakate?|grafik\w*|bilder|fotos) /)||
    !has(/ (?:editor|editing|edit|draw|type|rotate|(?:re)?shape|crop|paint|maker|gestalten|drehen|bearbeiten|ein(?:tippen|geben)) /)))||
    !has(/ (?:png|svg|webp|gif|mp4|glb|stl|renders?|export\w*|zuschneiden|save as) /)))return;
  if(has(/ (?:storage|recognition|approval|approve|review|analyse|analyze|extract\w*|detection|erkennung|freigabe|auslesen) /))return;
  const file=has(/ (?:download\w*|export\w*|png|svg|gif|mp4|webp|glb|stl|save as|herunterladen) /);
  return {
    id:'canvas',hits:['artwork'],key:'artwork',
    idea:'Open on an example people can change.',
    test:'Follow one edit to its final size and back.',
    path:[
      'Keep the same design and choices. Carry the artwork out of the editor.',
      ['1234567','3412567','5123467'],'12 34',
      'open|Design|Show the finished work. Let one change travel through the page.',
      'work|Control|Attach one working control to what it changes.',
      'detail|Detail|Move close. Compare the same spot before and after the edit.',
      'shelf|Versions|Compare a few treatments on one subject. Keep the chosen one.',
      'wide|Editor|Open that version in the real editor. Keep one workspace.',
      'spread|Placement|Fit the design into a real use. Show what happens at small sizes.',
      file?'pair|File|Check the output against the preview at true size. Put format limits here.':
        'pair|Revision|Let a visitor try a change and restore the original.',
      compare,
      'finish|Continue|Open or save the current design. Keep the latest version visible.'
    ]
  };
}
