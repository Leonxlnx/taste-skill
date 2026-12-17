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
const current = {
  'N [aria-current]:not([aria-current=""],[aria-current="false" i])':
    'font-weight: 650; text-decoration: underline; text-decoration-thickness: .12em; text-underline-offset: .18em;'
};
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
    {W:'Live preview',N:'Inspector, affected value first',C:'Selected part or version',A:'Apply or return. Flag unsaved changes.'},
    'Align preview and inspector. Keep scale and selection across tools.',
    {T:center,C:center,N:column,W:fill+canvas,'W :is(img,svg,video)':picture},
    {W:compact,'W :is(img,svg,video)':fold}
  ),
  directory: inner(
    [side+' '+room,'NT/NW/NA','auto 1fr auto'],'NTWA',
    {N:'Filtered list and selection',T:'Current record',W:'Full record with inline edits',A:'Return focus to that item'},
    'Align label and heading. On phones toggle list and record with hidden. Restore selection.',
    {N:column,W:gap+'max-inline-size: 66ch;', ...current},
    {N:tray}
  ),
  inline: inner(
    ['minmax(0, 5fr) minmax(19rem, 3fr)','TN/CN/WW','auto auto 1fr'],'TNCW',
    {W:'Edit below the active row',C:'Count and control to restore hidden rows'},
    'Keep the row in place. Update its summary. Return focus to the control.',
    {T:center,N:end+center,W:list+numbers, 'W [aria-expanded="true"]':'font-weight: 650;'},
    {N:tray}
  ),
  folio: inner(
    ['minmax(0, 1fr)','T/C/W/S/A','auto auto auto auto auto'],'TCWSA',
    {C:'Status or key value',W:'Document or proposal',S:'Source with author or time if known',A:'Decision'},
    'Align decision and source with the document. Give it the most contrast.',
    {page:page+'52rem;',W:gap+'line-height: 1.6;',C:bar+numbers,S:'max-inline-size: 66ch;'},
    {page:'padding-inline: 1rem;'}
  ),
  switchboard: inner(
    ['minmax(0, 3fr) minmax(0, 4fr)','TC/NN/WW','auto auto auto'],'TCNW',
    {C:'Scope and status',N:'Related views or labeled selector',W:'Active view, name and actions'},
    'Switch views just above their content. Preserve scope.',
    {T:center,C:bar+end,N:'gap: 1rem 2rem;',W:gap,'N [aria-selected="true"]':'text-decoration: underline; text-underline-offset: .4em;'},
    {C:'justify-content: start;',N:'gap: .75rem;'}
  ),
  spotlight: inner(
    [room+' minmax(16rem, 3fr)','TC/WS/AS','auto auto 1fr'],'TCWSA',
    {W:'Edit one pending value',S:'Source or effect',A:'Confirm, revise or save draft',C:'Draft status and link to overview'},
    'Keep evidence visible during the edit.',
    {page:page+'70rem;',C:center,W:gap+'font-size: clamp(1.13rem, 1.55vw, 1.55rem);',S:gap}
  ),
  'ledger-room': inner(
    ['minmax(0, 1fr) minmax(0, 2fr)','TN/WW/CC','auto auto auto'],'TNWC',
    {N:'Scope and filters',W:'Name this focusable scroll area. Use a caption, th scope=row first, data-number on amounts and data-code on short IDs.',C:'Count, gaps and units'},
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
    {W:'Work surface with text equivalent',N:'Current tools',C:'Selection with position or value',A:'Keyboard controls and undo'},
    'Align controls with the work. On phones put tools below the result.',
    {T:center,C:bar+end,W:canvas,'W :is(img,svg,video,canvas)':picture,N:'gap: .5rem .85rem;'},
    {W:compact,C:'justify-content: start;','W :is(img,svg,video,canvas)':fold}
  ),
  inbox: inner(
    ['minmax(0, 5fr) minmax(12rem, 2fr)','TC/WC/SC/AC','auto auto auto 1fr'],'TWSAC',
    {T:'Current request',W:'Full message',C:'Queue position and way back',S:'Evidence for the decision',A:'Reply or act'},
    'Give the message room. Group evidence and action. Name the destination.',
    {page:page+'72rem;',W:'max-inline-size: 68ch; line-height: 1.6;',C:list,S:bar,A:'align-self: start;'},
    {C:bar}
  ),
  inspector: inner(
    ['minmax(16rem, 3fr) minmax(0, 7fr)','TN/CW/SW/AW','auto auto 1fr auto'],'TNWCSA',
    {N:'Selection controls',W:'Selected object in place',C:'Property and source',S:'Edit and preview this value',A:'Apply or cancel in place'},
    'Align inspector and preview. On phones edit below the preview.',
    {N:end,W:canvas,'W :is(img,svg,video)':picture,S:gap,C:bar},
    {N:tray,W:compact,'W :is(img,svg,video)':fold}
  ),
  'triage-desk': inner(
    ['minmax(15rem, 3fr) minmax(0, 5fr)','NT/NW/NS/NA','auto auto auto 1fr'],'NTWSA',
    {N:'Queue, count and selection',T:'Open case',W:'Reason and history',S:'Eligible owner, age or constraint',A:'Resolve or assign with undo'},
    'Pair queue and case. On phones switch views and return to the next eligible row.',
    {N:column,W:gap,S:bar+numbers,...current},
    {N:tray}
  ),
  audit: inner(
    ['minmax(0, 5fr) minmax(0, 3fr)','TN/WW/CA','auto auto auto'],'TNWCA',
    {N:'Show all or differences',W:'Group each field name with labeled old and new values',C:'Unresolved count and amount',A:'Revise or apply selected changes'},
    'Align both values to one name. Label changes in words. Keep pairs together on phones.',
    {page:page+'75rem;',T:center,N:end,W:gap+numbers,'W > *':'display: grid; grid-template-columns: 2fr 3fr 3fr; gap: .75rem; align-items: baseline;',
      'W > * > *':'min-inline-size: 0;',C:bar+numbers,A:end},
    {N:tray,A:tray,'W > *':'grid-template-columns: minmax(0, 1fr); gap: .4rem;'}
  ),
  roster: inner(
    ['minmax(0, 4fr) minmax(0, 5fr)','TN/WW/CS','auto auto auto'],'TNWCS',
    {N:'Date and move controls',W:'Times by named resource. Group into a list on phones.',C:'Free capacity at this time',S:'Selection, destination and conflicts'},
    'Keep date and resource. Name conflicts before confirmation.',
    {T:center,N:end,W:numbers+'overflow-x: auto;',C:bar+numbers,S:gap},
    {N:tray},920
  ),
  telemetry: inner(
    ['minmax(0, 3fr) minmax(0, 4fr)','TN/CC/WW/SS','auto auto auto auto'],'TCNWS',
    {N:'Period and sample controls',C:'Value, unit, interval and data status',W:'Plot with selection labeled in place',S:'Accessible readings and source for that interval'},
    'Align the sample and reading. Label missing or stale data in words.',
    {T:center,N:end,C:bar+numbers+'font-size: clamp(1.16rem, 2.2vw, 2rem);',
      W:numbers,'W > :is(svg,canvas,img)':'inline-size: 100%; block-size: auto;',S:numbers+'overflow-x: auto;'},
    {N:tray}
  ),
  surveyor: inner(
    ['minmax(15rem, 2fr) minmax(0, 5fr)','TN/SW/SC','auto 1fr auto'],'TNWCS',
    {N:'Map and list with search',S:'Ordered matches with direct selection',W:'Map with selection',C:'Extent or written directions'},
    'Sync map and list. Keep the last extent on return.',
    {T:center,N:end,S:list,W:canvas,'W :is(svg,canvas,img)':picture,C:bar},
    {N:tray,W:compact,'W :is(svg,canvas,img)':fold}
  ),
  editions: inner(
    ['minmax(0, 1fr) minmax(14rem, 1fr) minmax(16rem, 1fr)','TNN/WWC/WWS/WWA','auto auto 1fr auto'],'TNWCSA',
    {N:'Named version switch',W:'Same origin and scale. Add keyboard controls.',C:'Owner, version and review state',S:'Version comments',A:'Decision on this version'},
    'Anchor changes to one point. Keep controls outside the image.',
    {T:center,N:end,W:canvas,'W :is(img,svg,video)':picture,C:bar,S:list},
    {N:tray,W:compact,'W :is(img,svg,video)':fold}
  ),
  layers: inner(
    ['minmax(12rem, 2fr) minmax(0, 5fr)','NT/NC/NW/NS/NA','auto auto auto auto auto'],'NTCWSA',
    {N:'Scope and selection',T:'Selected preference',C:'Who or what it affects',W:'Effective value and any local exception',S:'Inherited value and source',A:'Change or restore. Show effects.'},
    'Keep inheritance visible. Update the effective value when scope changes.',
    {page:page+'68rem;',N:column,W:gap,C:bar,S:'max-inline-size: 54ch;','W output':'font-size: 1.275rem; font-weight: 610;'},
    {N:tray}
  ),
  distribution: inner(
    ['minmax(12rem, 2fr) minmax(0, 5fr)','TT/CW/SW/.A','auto auto 1fr auto'],'TCWSA',
    {C:'Remaining total and unit',W:'Claims in order with labeled destinations and quantities',S:'Effect on each side',A:'Confirm a valid move or go back'},
    'Show both sides of the transfer in one unit before applying.',
    {page:page+'80rem;',C:numbers+'font-size: clamp(1.2rem, 2.1vw, 1.72rem);',W:list+numbers,S:gap+numbers},
    {C:bar}
  ),
  agenda: inner(
    ['minmax(0, 1fr) minmax(0, 1fr)','TN/CA/WW','auto auto auto'],'TNCWA',
    {N:'Day switch with date',C:'Next opening and time zone',W:'One appointment per child with time, name and conflicts',A:'Pick an opening or move the selection'},
    'Keep times readable. Name the conflict and next available slot.',
    {page:page+'64rem;',T:center,N:end,C:bar+numbers,A:end,W:gap+numbers,
      'W > *':'display: grid; grid-template-columns: minmax(5rem, 1fr) minmax(0, 4fr); gap: .85rem; align-items: baseline;',
      'W > * > *':'min-inline-size: 0;'},
    {N:tray,A:tray,'W > *':'grid-template-columns: minmax(4rem, 1fr) minmax(0, 3fr); gap: .6rem;'}
  ),
  handover: inner(
    ['minmax(0, 1fr) minmax(0, 1fr)','TN/WW/CA','auto auto auto'],'TNWCA',
    {N:'Scope or stage switch',W:'One child per stage with heading and count. Mark the active one with data-current.',C:'Item and reason for wait',A:'Move by button. Show destination.'},
    'Widen the active stage. On phones show one with a switch and neighboring counts.',
    {T:center,N:end,W:'display: flex; align-items: start; gap: var(--space);',
      'W > *':'min-inline-size: 0; flex: 1;','W > [data-current]':'flex: 1.55;',C:bar+numbers,A:end},
    {N:tray,A:tray,W:gap},940
  )
};
