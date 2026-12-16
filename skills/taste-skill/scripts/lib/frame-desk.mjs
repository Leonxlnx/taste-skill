// Application compositions. T task, C scope, N controls, W work,
// S supporting information and A action. The containing app owns any shell.
import './help.mjs';

export const deskParts = {
  T:['title','h1','Name this task or selection'],
  C:['scope','div','Scope or condition'],
  N:['tools','div','Local controls with visible labels'],
  W:['work','div','Work at reading size'],
  S:['detail','div','Evidence for this decision'],
  A:['actions','div','Command and its effect or reason it is blocked']
};

export const deskSpace = [
  '--space: clamp(.875rem, 2.45vw, 2.5rem);',
  'padding: var(--space) clamp(.5rem, 50% - 9rem, var(--space)); gap: 1.15rem var(--space); align-items: start;',
  'line-height: 1.45; overflow-wrap: anywhere;'
];
export const deskBase = {
  T:'font-weight: 610; line-height: 1.18; letter-spacing: -.025em; text-wrap: balance;',
  N:'display: flex; flex-wrap: wrap; align-items: center; gap: .55rem 1rem;',
  A:'display: flex; flex-wrap: wrap; align-items: center; gap: .65rem 1rem;'
};

const gap = 'display: grid; align-content: start; gap: 1rem;';
const bar = 'display: flex; flex-wrap: wrap; align-items: baseline; gap: .65rem 1.25rem;';
const numbers = 'font-variant-numeric: tabular-nums;';
const center = 'align-self: center;', end = 'justify-content: end;';
const fill = 'align-self: stretch;';
const side = 'minmax(13rem, 2fr)', room = 'minmax(0, 5fr)';
const page = 'margin-inline: auto; max-inline-size: ';
const list = 'display: grid; grid-auto-rows: max-content; gap: .4rem;';
const tray = 'justify-content: start; flex-direction: row; align-items: center;';
const column = 'flex-direction: column; align-items: stretch;';
const canvas = 'display: grid; place-items: center; min-block-size: min(60svh, 52vw);';
const picture = 'max-block-size: 70svh; margin-inline: auto; object-fit: contain;';
const compact = 'min-block-size: 0;';
const fold = 'max-block-size: 39svh;';
const inner = (map,order,roles,cue,rules,small={},when=810) => ({
  wide:map, narrow:['minmax(0, 1fr)',order.split('').join('/'),'repeat('+order.length+', auto)'],
  order,roles,cue,rules,small,breakpoint:when
});

// A browser can leave the focused value half under a sticky key. Request
// the closest view explicitly so the table’s scroll padding takes effect.
export const tableFocus = `document.querySelectorAll('.ts-ledger-room > .work').forEach(area => {
  area.addEventListener('focusin', event => {
    if (event.target.closest('td')) {
      event.target.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
    }
  });
});
`;

export const deskFrames = {
  proof: inner(
    [room+' '+side,'TC/WN/WA','auto 1fr auto'],'TCWNA',
    {W:'Live proof or rendered result',N:'Inspector with the affected value first',C:'Selected part or version',A:'Apply or return. Explain unsaved changes.'},
    'Align preview and inspector. Keep scale and selection across tools.',
    {T:center,C:center,N:column,W:fill+canvas,'W :is(img,svg,video)':picture},
    {W:compact,'W :is(img,svg,video)':fold}
  ),
  directory: inner(
    [side+' '+room,'NT/NW/NA','auto 1fr auto'],'NTWA',
    {N:'Filtered list with current item',T:'Current record',W:'Full record with inline edits',A:'A way back to that item with focus restored'},
    'Align label and heading. On phones toggle list and record with hidden. Restore selection.',
    {N:column,W:gap+'max-inline-size: 66ch;', 'N [aria-current]':'font-weight: 650;'},
    {N:tray}
  ),
  inline: inner(
    ['minmax(0, 5fr) minmax(19rem, 3fr)','TN/CN/WW','auto auto 1fr'],'TNCW',
    {W:'Put the edit just below the active row.',C:'Count and way to restore hidden rows'},
    'Keep the row in place. Update its summary. Restore focus to its control.',
    {T:center,N:end+center,W:list+numbers, 'W [aria-expanded="true"]':'font-weight: 650;'},
    {N:tray}
  ),
  folio: inner(
    ['minmax(0, 1fr)','T/C/W/S/A','auto auto auto auto auto'],'TCWSA',
    {C:'Effective state or decisive value',W:'Record, document or proposal',S:'Source with author or time when known',A:'Action on this record'},
    'Align decision, document and source. Give the document the most contrast.',
    {page:page+'52rem;',W:gap+'line-height: 1.6;',C:bar+numbers,S:'max-inline-size: 66ch;'},
    {page:'padding-inline: 1rem;'}
  ),
  switchboard: inner(
    ['minmax(0, 3fr) minmax(0, 4fr)','TC/NN/WW','auto auto auto'],'TCNW',
    {C:'Scope and status',N:'Real sibling views or a labeled selector',W:'The named active view and its own actions'},
    'Switch views just above their content. Preserve scope.',
    {T:center,C:bar+end,N:'gap: 1rem 2rem;',W:gap,'N [aria-selected="true"]':'text-decoration: underline; text-underline-offset: .4em;'},
    {C:'justify-content: start;',N:'gap: .75rem;'}
  ),
  spotlight: inner(
    [room+' minmax(16rem, 3fr)','TC/WS/AS','auto auto 1fr'],'TCWSA',
    {W:'The one pending decision with its editable value',S:'Source or consequence of that decision',A:'Confirm, revise or leave a draft',C:'Draft state and route to overview'},
    'Keep evidence visible during the edit.',
    {page:page+'70rem;',C:center,W:gap+'font-size: clamp(1.13rem, 1.55vw, 1.55rem);',S:gap}
  ),
  'ledger-room': inner(
    ['minmax(0, 1fr) minmax(0, 2fr)','TN/WW/CC','auto auto auto'],'TNWC',
    {N:'Scope and filters',W:'Name the focusable scroll area. Add a table caption, th scope=row first and data-number on amounts. Keep short IDs together with data-code.',C:'Count, missing values and units'},
    'Show the essential pair first. For focusable cells load table.js after the table or port its focus handler.',
    {T:center,N:end,W:'container-type: inline-size; overflow-x: auto; scroll-padding-inline-start: min(42%, 14rem); '+numbers,'W table':'border-collapse: collapse; inline-size: 100%;',
      'W caption':'position: sticky; inset-inline-start: 0; box-sizing: border-box; inline-size: 100cqi;',
      'W :is(th,td)':'text-align: start; padding: .65rem .8rem; vertical-align: baseline;',
      'W :is(th,td):not(:first-child)':'overflow-wrap: break-word;', 'W [data-code]':'white-space: nowrap;',
      'W [data-number]':'text-align: end; white-space: nowrap;',
      'W tr > th:first-child':'--key: min(42cqi, 14rem); position: sticky; inset-inline-start: 0; box-sizing: border-box; inline-size: var(--key); min-inline-size: var(--key); background: var(--paper,Canvas); color: var(--ink,CanvasText);',
      C:bar+numbers},
    {N:tray,'W :is(th,td)':'padding-inline: .5rem;'}
  ),
  worktop: inner(
    ['minmax(0, 1fr) minmax(0, 1fr)','TC/NN/WW/AA','auto auto 1fr auto'],'TCWNA',
    {W:'Canvas or work surface with an accessible representation',N:'Short toolbar for the current tool',C:'Selected part with its position or relevant value',A:'Keyboard equivalents and undo'},
    'Align controls with the work. On phones put tools below the result.',
    {T:center,C:bar+end,W:canvas,'W :is(img,svg,video,canvas)':picture,N:'gap: .5rem .85rem;'},
    {W:compact,C:'justify-content: start;','W :is(img,svg,video,canvas)':fold}
  ),
  inbox: inner(
    ['minmax(0, 5fr) minmax(12rem, 2fr)','TC/WC/SC/AC','auto auto auto 1fr'],'TWSAC',
    {T:'Current request',W:'Message or full request',C:'Position in queue and way back',S:'Evidence needed to act',A:'Action on this request'},
    'Give the request a wide column. Group evidence and action. Name the destination.',
    {page:page+'72rem;',W:'max-inline-size: 68ch; line-height: 1.6;',C:list,S:bar,A:'align-self: start;'},
    {C:bar}
  ),
  inspector: inner(
    ['minmax(16rem, 3fr) minmax(0, 7fr)','TN/CW/SW/AW','auto auto 1fr auto'],'TNWCSA',
    {N:'Selection controls',W:'Selected object in its context',C:'Property and source of current value',S:'Change this property and preview the result',A:'Apply or cancel without losing position'},
    'Align inspector and preview. On phones edit below the preview.',
    {N:end,W:canvas,'W :is(img,svg,video)':picture,S:gap,C:bar},
    {N:tray,W:compact,'W :is(img,svg,video)':fold}
  ),
  'triage-desk': inner(
    ['minmax(15rem, 3fr) minmax(0, 5fr)','NT/NW/NS/NA','auto auto auto 1fr'],'NTWSA',
    {N:'Pending cases with count and current selection',T:'Open case',W:'Reason and history',S:'Next eligible owner, age or constraint',A:'Resolve or assign, with a way to undo'},
    'Pair the queue with one full case. On a phone switch views and return to the exact next eligible row.',
    {N:column,W:gap,S:bar+numbers,'N [aria-current]':'font-weight: 650;'},
    {N:tray}
  ),
  audit: inner(
    ['minmax(0, 5fr) minmax(0, 3fr)','TN/WW/CA','auto auto auto'],'TNWCA',
    {N:'Switch between all fields and differences',W:'Direct field groups, each with a field name followed by labeled old and new values',C:'Unresolved count with affected amount',A:'Apply only the selected changes or revise'},
    'Align both sources to one field name. Mark differences in words. Keep each complete pair together on a phone.',
    {page:page+'75rem;',T:center,N:end,W:gap+numbers,'W > *':'display: grid; grid-template-columns: 2fr 3fr 3fr; gap: .75rem; align-items: baseline;',
      'W > * > *':'min-inline-size: 0;',C:bar+numbers,A:end},
    {N:tray,A:tray,'W > *':'grid-template-columns: minmax(0, 1fr); gap: .4rem;'}
  ),
  roster: inner(
    ['minmax(0, 4fr) minmax(0, 5fr)','TN/WW/CS','auto auto auto'],'TNWCS',
    {N:'Active date and move controls',W:'Time by resource with visible names. Supply a grouped list for narrow views.',C:'Available capacity at this time',S:'Selected block, proposed destination and conflict feedback'},
    'Preserve the chosen date and resource. Name a conflict in place before confirmation.',
    {T:center,N:end,W:numbers+'overflow-x: auto;',C:bar+numbers,S:gap},
    {N:tray},920
  ),
  telemetry: inner(
    ['minmax(0, 3fr) minmax(0, 4fr)','TN/CC/WW/SS','auto auto auto auto'],'TCNWS',
    {N:'Period and a way to step through samples',C:'Value, unit, interval and data status',W:'Plot with a directly labeled selection',S:'Accessible readings and source in the same interval'},
    'Line up the selected sample and the reading it comes from. State missing or stale data in words.',
    {T:center,N:end,C:bar+numbers+'font-size: clamp(1.16rem, 2.2vw, 2rem);',
      W:numbers,'W > :is(svg,canvas,img)':'inline-size: 100%; block-size: auto;',S:numbers+'overflow-x: auto;'},
    {N:tray}
  ),
  surveyor: inner(
    ['minmax(15rem, 2fr) minmax(0, 5fr)','TN/SW/SC','auto 1fr auto'],'TNWCS',
    {N:'Named spatial and list views with search',S:'Ordered matches with direct selection',W:'Spatial field showing the selected area',C:'Relationships, extent or non-spatial directions'},
    'Use the same selection in the field and list. Keep the last extent when returning from a record.',
    {T:center,N:end,S:list,W:canvas,'W :is(svg,canvas,img)':picture,C:bar},
    {N:tray,W:compact,'W :is(svg,canvas,img)':fold}
  ),
  editions: inner(
    ['minmax(0, 1fr) minmax(14rem, 1fr) minmax(16rem, 1fr)','TNN/WWC/WWS/WWA','auto auto 1fr auto'],'TNWCSA',
    {N:'Named version switch',W:'Versions with shared origin, scale and keyboard controls',C:'Owner, version and review state',S:'Comments for that version',A:'Decision on the visible version'},
    'Anchor every change to the same point on the work. Keep review controls outside the image.',
    {T:center,N:end,W:canvas,'W :is(img,svg,video)':picture,C:bar,S:list},
    {N:tray,W:compact,'W :is(img,svg,video)':fold}
  ),
  layers: inner(
    ['minmax(12rem, 2fr) minmax(0, 5fr)','NT/NC/NW/NS/NA','auto auto auto auto auto'],'NTCWSA',
    {N:'Scopes and current selection',T:'Selected preference',C:'Who or what this setting applies to',W:'Effective value and the local exception if any',S:'Inherited value with its source',A:'Change or restore with consequences'},
    'Keep inheritance visible through the edit. Explain the effective setting again when scope changes.',
    {page:page+'68rem;',N:column,W:gap,C:bar,S:'max-inline-size: 54ch;','W output':'font-size: 1.275rem; font-weight: 610;'},
    {N:tray}
  ),
  distribution: inner(
    ['minmax(12rem, 2fr) minmax(0, 5fr)','TT/CW/SW/.A','auto auto 1fr auto'],'TCWSA',
    {C:'Remaining shared total with its unit',W:'Claims in source order. Keep destinations and quantities labeled.',S:'Proposed effect on both sides',A:'Confirm a valid transfer or go back'},
    'Show both sides of the transfer in one unit before applying.',
    {page:page+'80rem;',C:numbers+'font-size: clamp(1.2rem, 2.1vw, 1.72rem);',W:list+numbers,S:gap+numbers},
    {C:bar}
  ),
  agenda: inner(
    ['minmax(0, 1fr) minmax(0, 1fr)','TN/CA/WW','auto auto auto'],'TNCWA',
    {N:'Day switch with current day named',C:'Next available time and any time zone',W:'One appointment per child with time, name and conflicts',A:'Choose an open slot or move the selected item'},
    'Keep times readable. Name the conflict and next available slot.',
    {page:page+'64rem;',T:center,N:end,C:bar+numbers,A:end,W:gap+numbers,
      'W > *':'display: grid; grid-template-columns: minmax(5rem, 1fr) minmax(0, 4fr); gap: .85rem; align-items: baseline;',
      'W > * > *':'min-inline-size: 0;'},
    {N:tray,A:tray,'W > *':'grid-template-columns: minmax(4rem, 1fr) minmax(0, 3fr); gap: .6rem;'}
  ),
  handover: inner(
    ['minmax(0, 1fr) minmax(0, 1fr)','TN/WW/CA','auto auto auto'],'TNWCA',
    {N:'Process scope or stage switch',W:'One child per stage, with its own heading and count. Mark the current stage with data-current.',C:'Affected item and reason it is waiting',A:'Move by button and show the destination'},
    'Widen the active stage. On phones show one with a switch and neighboring counts.',
    {T:center,N:end,W:'display: flex; align-items: start; gap: var(--space);',
      'W > *':'min-inline-size: 0; flex: 1;','W > [data-current]':'flex: 1.55;',C:bar+numbers,A:end},
    {N:tray,A:tray,W:gap},940
  )
};
