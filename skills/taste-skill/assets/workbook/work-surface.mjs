// Only fixed behavior names enter the sketch. All actual content stays in
// the private plan and the user's own record and copy sources.
// The action tied to a workspace state outranks a similarly named shop
// section. In a planner "booking" is a reservation of shared equipment.
const guidance={
  locations:{
    layout:'Pair a compact list of sites with a map. Show operational priority and last observation in the list. Give the selected site one name, reading and next action across both views.',
    entry:'State the area, units, priority rule and time. Keep the original map attribution visible. Keep unmapped records in the list. Use verified coordinates or a marked plan.',
    detail:'Use stable location IDs. Group overlapping targets without dropping records. Make the same choice possible in the list. Separate unknown, stale and unavailable states from zero.',
    action:'Confirm the selected site and quantities before assigning work. Let the user correct a draft. Keep a proposed change separate from a new observation or confirmed action.'
  },
  timesheet:{
    layout:'Use one row per project or task and one dated column per workday. Let the totals align with the entries. On a narrow screen keep the project beside a selected day with its date, day total and whole week still available.',
    entry:'Keep the week, person, project and unit visible. Show the accepted duration format. Preserve blank entries, explicit zero and locked days as distinct states.',
    detail:'Use integer minutes for all rollups. Mark the exact cell for a bad edit and preserve a rejected paste as one correction. Keep keyboard focus near the work.',
    action:'Compare the submitted project minutes with the day totals. Retain the draft on failure. Mark the week as submitted only when its matching receipt arrives. A local file is an export.'
  },
  monitor:{
    layout:'Give time one axis. Compare two aligned strips above the busiest routes with a wider plot beside its contributing endpoints. Keep the selected time, units and first rows on screen. Avoid a wall of unrelated status cards.',
    entry:'State the time window, zone and observation time. For a recording use its date. Reserve live status for fresh readings from a real source.',
    detail:'Use the same time interval in the chart and source rows. Preserve the chosen instant during refresh. Distinguish zero requests, zero failures, partial data and missing telemetry.',
    action:'Show which endpoints contributed to the selection and reconcile their counts. Return to the same interval and route. Give keyboard and touch access to every reading.'
  },
  pipeline:{
    layout:'Compare a board for moving work with a compact list ordered by next contact. Lead with the view that answers the frequent question. Keep the same opportunity selected across views.',
    entry:'Distinguish a client from each open project. Show what needs a reply, who owns it and when. Keep the stage count and any unquoted fees visible.',
    detail:'Keep contact history, scope and the next step beside the selected opportunity. On a phone return to the same entry in the filtered list.',
    action:'Offer a direct stage change without dragging. Recalculate both affected totals. Undo only the changed opportunity. Never report a sent follow-up based on a local note.'
  },
  breakdown:{
    layout:'Compare a wide time series with directly aligned rows against a compact change table with the timeline alongside it. Keep the date pair and unit in the same scan. Fit the answer and first contributing group on a laptop. Retain the current amount and signed change at phone width.',
    entry:'Lead with the observed change, the date range it covers and the earlier range it compares against. Use the same axis for both. Give a clear way to inspect an unmatched day.',
    detail:'Attach each signed difference to its stable group key. Show prior amount and current amount together. Explain zero bases, missing readings and unfinished periods separately. Reconcile the matched rows against the total.',
    action:'Keep the pair of date ranges, selected group, unit and coverage in any export. Return to the same point after inspection.'
  },
  worksheet:{
    layout:'Use an editable matrix when several locations must be compared. Keep the product identifier visible while panning the columns. For a narrow screen, try a single working column with its own location switch and a path to the full record.',
    entry:'Name the unit at the column. Show the difference between an unmeasured count, a zero and a locked field.',
    detail:'Attach each change to row and location. Show the accepted value during correction. Preserve focus by key across filtering, sorting and scrolling.',
    action:'Show the number of edited cells, including hidden ones. Review the whole patch. If a location was edited elsewhere keep the draft and reconcile that cell before committing.'
  },
  queue:{
    layout:'Compare an in-row detail with a side inspector. Keep the deciding fields visible at laptop width. On a narrow browser, group related fields by record and preserve a path back to the same row.',
    entry:'Lead with the key, exception and owner. Align comparable fields across records.',
    detail:'Attach detail to its original key. Keep filters, order and selection stable.',
    action:'Name the eligible count beside the operation. Reconcile selected, skipped and changed IDs. Restore focus after undo.'
  },
  cohort:{
    layout:'Try chart over ranked rows and plot beside a compact evidence table. Choose the arrangement where the same point, base and outcome can be checked together. On narrow screens retain exact readings beside the active period.',
    entry:'State the unit, population and time origin near the series.',
    detail:'Use the chosen period for both the plot and the underlying values. Distinguish no reading from zero.',
    action:'Retain the period, denominator and comparable scale when switching groups or exporting.'
  },
  proofing:{
    layout:'Compare an uninterrupted preview with a narrow discussion against two registered panes. Choose by target size and how often the reviewer switches versions. On a narrow browser return from the note to the source point.',
    entry:'Give the actual artifact the largest uninterrupted area. Identify the selected revision.',
    detail:'Keep one source coordinate system across zoom, crop and resizes. Pair every note with its revision.',
    action:'Attach a decision to one revision and report unresolved items before confirmation.'
  },
  capacity:{
    layout:'Use a dated resource matrix to find who is occupied. Prefer a shared time axis if exact overlap is the decision. On a narrow browser switch day in place and keep all linked resources reachable.',
    entry:'Give dates one axis and named resources the other. Align the time range and show the operating day.',
    detail:'Keep the original interval visible until confirmation. Name the blocking resource and the first interval that fits all choices.',
    action:'Recheck every affected resource. Save or revert the entire booking once. Show the resulting time and restore focus.'
  },
  inbox:{
    layout:'Try list and full conversation, adding a separate evidence pane only when it prevents repeated switching. On a narrow browser open one conversation and return to the same filtered list.',
    entry:'Preserve the case ID and reveal its subject and recipient before the first edit.',
    detail:'Give the message, evidence and composer the reading width. Attach replies to case and recipient. Label internal notes separately.',
    action:'Confirm the recipient at the action. Keep the draft until its actual outcome is known. A local copy cannot imply delivery.'
  }
}

export function workStep(name,role,index) {
  const pattern=guidance[name]
  if(!pattern)throw Error('Unknown work surface.')
  return index===0?pattern.layout:role==='action'?pattern.action:
    role==='help'?'Keep help beside the decision it explains.':
    role==='workspace'?pattern.entry:pattern.detail
}

export function workSurface(name){
  const instruction={
    locations:'Mount one map and list. Keep the same stable ID selected in both, even when two sites occupy one point.',
    timesheet:'Mount the dated project table with minute totals, correctable entries and a review before handoff.',
    monitor:'Mount the time series and source rows. Preserve the active timestamp and show the actual sampling interval.',
    pipeline:'Mount a working view of open opportunities and their next activity. Preserve the active deal and current filters.',
    breakdown:'Mount a comparison tied to the contributing groups. Explain any missing or incomplete observations.',
    worksheet:'Mount one working sheet. Preserve the active product and location during edits. Provide review and correction.',
    capacity:'Mount the schedule. Keep the date, resources and alternative time visible during editing.',
    inbox:'Mount the thread list and reply editor. Keep the recipient visible and drafts isolated.',
    queue:'Mount the working list. Keep selection, filters and reversible actions together.',
    cohort:'Mount a measured comparison with the matching rows. Preserve the active period.',
    proofing:'Mount the registered artwork and its discussion. Preserve the revision ID.'
  }[name]
  if(!instruction)throw Error('Unknown work surface.')
  return [
    '<div class="wb-page wb-workspace">',
    '  <header class="wb-task">',
    '    <div class="wb-heading"><h1 class="wb-title"><!-- task name --></h1></div>',
    '    <!-- Keep only actions that affect the whole current view here. -->',
    '  </header>',
    '  <main class="wb-work" data-workspace="'+name+'">',
    '    <!-- '+instruction+' See '+name+'/README.md. -->',
    '  </main>',
    '  <!-- Open secondary tasks beside or in place of their source. Restore focus on return. -->',
    '</div>',''
  ].join('\n')
}

export const workingCSS=`
.wb-workspace {max-inline-size:100%; min-inline-size:0; box-sizing:border-box; padding:clamp(1rem,3vw,2.4rem)}
.wb-task {display:flex; align-items:center; flex-wrap:wrap; gap:.625rem 1rem; margin-block-end:1rem}
.wb-task .wb-heading {flex:1 1 17rem}
.wb-work {min-inline-size:0}
.wb-work :where(time,[data-numeric]) {font-variant-numeric:tabular-nums}
.wb-workspace .wb-subhead {font-size:1.125rem; line-height:1.32}
.wb-workspace .wb-control {font-size:.875rem; line-height:1.38}
@media (forced-colors:none) {
  .wb-work .wh-root {--wh-paper:var(--wb-paper,Canvas); --wh-ink:var(--wb-ink,CanvasText); --wh-action:var(--wb-action,CanvasText); --wh-on:var(--wb-label,Canvas)}
  .wb-work .wm-root {--wm-paper:var(--wb-paper,Canvas); --wm-ink:var(--wb-ink,CanvasText); --wm-accent:var(--wb-link,CanvasText)}
  .wb-work .wl-root {--wl-paper:var(--wb-paper,Canvas); --wl-ink:var(--wb-ink,CanvasText); --wl-action:var(--wb-action,CanvasText); --wl-on:var(--wb-label,Canvas)}
  .wb-work .wd-root {--wd-paper:var(--wb-paper,Canvas); --wd-ink:var(--wb-ink,CanvasText); --wd-accent:var(--wb-link,CanvasText)}
  .wb-work .ws-root {--ws-paper:var(--wb-paper,Canvas); --ws-ink:var(--wb-ink,CanvasText); --ws-accent:var(--wb-action,CanvasText); --ws-on:var(--wb-label,Canvas)}
  .wb-work .wk-root {--wk-paper:var(--wb-paper,Canvas); --wk-ink:var(--wb-ink,CanvasText); --wk-accent:var(--wb-action,CanvasText); --wk-on:var(--wb-label,Canvas)}
  .wb-work .wi-root {--wi-paper:var(--wb-paper,Canvas); --wi-ink:var(--wb-ink,CanvasText); --wi-accent:var(--wb-action,CanvasText); --wi-on:var(--wb-label,Canvas)}
  .wb-work .wq-root {--wq-paper:var(--wb-paper,Canvas); --wq-ink:var(--wb-ink,CanvasText); --wq-accent:var(--wb-action,CanvasText); --wq-on:var(--wb-label,Canvas)}
  .wb-work .wp-root {--wp-paper:var(--wb-paper,Canvas); --wp-ink:var(--wb-ink,CanvasText); --wp-accent:var(--wb-action,CanvasText); --wp-on:var(--wb-label,Canvas)}
  .wb-work .wc-root {--wc-paper:var(--wb-paper,Canvas); --wc-ink:var(--wb-ink,CanvasText); --wc-1:var(--wb-link,CanvasText); --wc-2:var(--wb-ink,CanvasText)}
}
`
