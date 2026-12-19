// Rotate what the color does, never invent a client's identity.
// Restrict the choices where the composition already calls for a light or dark field.
import './help.mjs';
export const roles = {
  paper:'Keep the page white. Use a color from the picture for links.',
  shadow:'Match the margin to a deep shadow. Use light text and return to a light page below.',
  wash:'Use a pale version of the chosen color. Match the controls to the text.',
  field:'Fill the page with one color from the picture. Check that the subject still stands out.',
  edge:'Match the page to the edge of the picture. Check the crop on a phone.',
  reverse:'Use a dark color from the picture for text. Swap text and background in the next section.'
};
const keys=Object.keys(roles);
export function colorChoices({ id, kinds },media) {
  if(kinds.includes('dashboard')||!['photo','work'].includes(media))return [];
  if(id==='light')return ['shadow'];
  if(id==='courtyard')return ['paper','wash','reverse'];
  if(id==='section')return ['field','reverse'];
  if(id==='showcase')return ['field','wash','shadow'];
  return keys;
}
