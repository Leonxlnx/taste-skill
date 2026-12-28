// Rotate what the color does, never invent a client's identity.
// Restrict the choices where the composition already calls for a light or dark field.
import './help.mjs';
export const roles = {
  paper:'Keep white space around the picture. Borrow a link color from it.',
  shadow:'Set light type on the deepest shadow. Fade out at the picture’s edge.',
  wash:'Carry the lightest tint across the edge. Match controls to text.',
  field:'Extend a midtone beyond the frame. Check the silhouette.',
  edge:'Match the page to the edge of the picture. Check the crop on a phone.',
  reverse:'Sample the ink from a shadow. Let that shadow run into the next view.'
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
