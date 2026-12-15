// Shared vocabulary for the style selector and the local layout tool.
import './help.mjs';
import { readFileSync } from 'node:fs';

export const styles = JSON.parse(readFileSync(new URL('../../library/styles.json', import.meta.url), 'utf8'));
export const index = new Map(styles.map(row => [row.id, row]));

export const menus = {
  pair: 'Put identity and one useful destination at opposite ends. Group other links near their content.',
  center: 'Center the name. If there are several destinations, balance them on its two sides.',
  corner: 'Group the few destinations vertically in a quiet corner, clear of the main action.',
  rail: 'Use a narrow side index. On phones keep the active destination and a short way back.',
  inset: 'Keep navigation close to the name in one compact group, leaving the opposite edge open.',
  edge: 'Align the menu with a strong edge of the subject. Start there, even when it sits well inside the page.',
  local: 'Let the title identify the page. Put short links where visitors actually choose.',
  quiet: 'Use one clear menu control with named destinations. For a single link, show it directly.',
  bar: 'Place shared controls in one row near the working area. Keep local actions with their items.',
  tabs: 'Put real sibling views near the current scope. Omit the switch when there is just one view.',
  toolbar: 'Group tools by the part they change. Keep the primary command available on narrow screens.',
  side: 'Use a side list for context. Keep the current selection visible on return.',
  within: 'Put actions beside what they affect. Leave broader navigation in the existing shell.'
};

// These positions describe type relative to the work. A subject or a face
// takes precedence over them. A narrow view gets its own composition.
export const positions = {
  'low-left': ['Place the title low on the left. Align the action across the bottom on the right.', 'corner'],
  'low-right': ['Anchor a right-aligned title at the lower right. Keep the action on its short edge.', 'inset'],
  'mid-left': ['Start a compact title partway down the left. Leave the floor of the image unbroken.', 'rail'],
  'mid-right': ['Set a narrow title at mid-height on the right, with a direct action just below.', 'local'],
  'high-right': ['Fit the title to the upper right. Set the main action low on the same axis.', 'edge'],
  'low-center': ['Set a short, centered title low in the scene. Bind the action to the line below.', 'pair'],
  'high-center': ['Place the title high on the central axis. Let the subject lead down to the action.', 'quiet'],
  'high-left': ['Set the title in the upper left and the main action on a separate low edge.', 'center']
};
export const canPlace = r => r.shape === 'cover' && ['horizon', 'macro', 'spectrum', 'habitat'].includes(r.id);
export const lane = kind => kind === 'dashboard' ? 'dashboards' : 'sites';
export const guide = r => 'subskills/' + r.family + '/SKILL.md';
