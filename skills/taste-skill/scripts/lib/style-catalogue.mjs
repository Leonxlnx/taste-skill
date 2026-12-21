// Shared vocabulary for the style selector and the local layout tool.
import './help.mjs';
import { readFileSync } from 'node:fs';

export const styles = JSON.parse(readFileSync(new URL('../../library/styles.json', import.meta.url), 'utf8'));
export const index = new Map(styles.map(row => [row.id, row]));

export const menus = {
  pair: 'Name and key link at opposite ends. Move other links to the content.',
  center: 'Center the name. Balance links on its sides.',
  corner: 'Stack short links in a quiet corner, clear of the action.',
  rail: 'Narrow side index. Keep the current link and a way back on phones.',
  inset: 'Group related links near the name. Put the main destination at the far edge.',
  edge: 'Align the menu with a strong edge of the subject.',
  local: 'Let the title identify the page. Put links at the choice.',
  quiet: 'One menu control. Show a lone link directly.',
  bar: 'Shared controls in one row. Local actions with their items.',
  tabs: 'Sibling views beside the scope. Omit for a single view.',
  toolbar: 'Group by what changes. Keep the main command in reach.',
  side: 'Side list. Keep the current selection visible on return.',
  within: 'Local actions by their targets. Keep the existing shell.'
};

// Place words relative to the work. Protect faces. Recompose on phones.
export const positions = {
  'low-left': ['Title low left. Action across the bottom on the right.', 'corner'],
  'low-right': ['Right-align the title low right. Action on its short edge.', 'inset'],
  'mid-left': ['Compact title midway down the left. Keep the floor clear.', 'rail'],
  'mid-right': ['Narrow title halfway down the right. Action just below.', 'local'],
  'high-right': ['Title upper right. Action low on the same axis.', 'edge'],
  'low-center': ['Short centered title low in the scene. Action on the next line.', 'pair'],
  'high-center': ['Title high in the center. Lead down to the action.', 'quiet'],
  'high-left': ['Title top left. Action on a separate low edge.', 'center']
};
export const canPlace = r => r.shape === 'cover' && ['horizon', 'macro', 'spectrum', 'habitat'].includes(r.id);
export const lane = kind => kind === 'dashboard' ? 'dashboards' : 'sites';
export const guide = r => 'subskills/' + r.family + '/SKILL.md';
