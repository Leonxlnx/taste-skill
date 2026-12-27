# Routing

A calendar invite opens two links in two local browser profiles. Both links start in Personal. The public agenda opens there, but the client notes are locked. Move the notes tab to Studio to read it. The next invite changes the notes host, so the difference between an exact match and a wildcard is visible before and after the next click.

All content, artwork, hostnames and events are fictional. The browser windows are React views. The component never navigates, requests a file, reads a real profile, grants permissions, accesses a calendar or persists data. No audio plays. The waveform and times illustrate two different editions of the same recording.

## Integration

Use the named `Routing` export in a React 19 client app. The module imports `routing.css`. No font files, icon packages or animation libraries are required. The default export from `Example.tsx` fills the viewport. For a self-contained scene inside a page, render `<Routing />` in a container at least 320 CSS pixels wide.

```tsx
"use client";

import { useState } from "react";
import { initialRouting, Routing, type RoutingResult } from "./Routing";

export default function LinkPreview() {
  const [preview, setPreview] = useState<RoutingResult>(() => initialRouting());
  return (
    <div>
      <Routing value={preview.state} onChange={setPreview} />
      <output>{preview.hosts.notes} · {preview.notesAccess}</output>
    </div>
  );
}
```

| Prop | Behavior |
| --- | --- |
| `value?: RoutingState` | Controlled state. Pass back `result.state` on each change. |
| `defaultInvite?: Invite` | Uncontrolled starting invite, `"rehearsal"` or `"premiere"`. |
| `defaultRule?: RoutingRule` | Uncontrolled starting rule, `"off"`, `"exact"` or `"domain"`. |
| `onChange?: (result: RoutingResult, action: RoutingAction) => void` | A user action has produced a new view. The action type is `open`, `move`, `tab`, `rule`, `invite` or `reset`. Moves include `via`, either `drag`, `shortcut` or `button`. |
| `className?: string` | Added to the outer region. The `--rte-accent`, `--rte-paper` and `--rte-poster` custom properties set the main action, page and poster colors. |

`initialRouting(rule?, invite?)` builds a starting result. `route(state, action)` applies an action without mutating its input. `resolveRouting(state)` returns the state, current hosts, `notesAccess` and `next` with the other invite’s name, host and predicted profile. The state includes `location` for each link, `active` for each profile and `focus` for the expanded profile. Use these helpers to keep the visible tabs and their locations consistent.

`profileFor(host, rule)` expects a bare hostname. The examples below use the same matcher that runs when the calendar links open.

| Studio rule | Rehearsal · `docs.hum.example` | Premiere · `mix.hum.example` | Public agenda · `stage.example` |
| --- | --- | --- | --- |
| Off | Personal, locked | Personal, locked | Personal |
| `docs.hum.example` | Studio, readable | Personal, locked | Personal |
| `*.hum.example` | Studio, readable | Studio, readable | Personal |

The wildcard matches subdomains only. A one-time move overrides the destination of the live tab and leaves the rule alone. A rule change reopens only the notes. An invite change replaces both links using that rule. Reset always restores the rehearsal with the rule off.

## Interaction checks

1. Start at 1440 × 900. Select **Public agenda** in Personal, review the times, then select **Client notes**. The private text is absent. Choose **Move tab to Studio**. Personal reveals the agenda and Studio shows the notes. Its Session tab is still available.
2. Select **docs.hum.example**, then **Next invite**. The preview predicts Personal for `mix.hum.example`. The premiere notes land in Personal and lock. Choose **\*.hum.example**. The notes move to Studio and become readable. Choose **Previous invite** and confirm that the rehearsal notes stay in Studio.
3. Drag an attachment or tab to either browser. Releasing outside the browsers or pressing Escape cancels the gesture. Move both tabs to Studio and use **Reopen agenda** in Personal to restore the public tab. Reopen the private link from the calendar to verify the current rule. Reset.
4. Use Tab to reach a control, Enter or Space to activate it, and Left, Right, Home or End to select a browser tab. Shift + Left sends the focused tab or attachment to Personal. Shift + Right sends it to Studio. The address bar also offers a transfer button on open documents.
5. Check 390 and 320 CSS pixels. Both tab strips remain available. Tap either profile or a tab to expand it. Drag onto a collapsed strip to open its profile. Vertical scrolling remains available outside the draggable tabs and attachment buttons.
6. Enable reduced motion. The destination, selected tab, access result and next-invite prediction should remain identical. Only direct pointer tracking remains during a drag. Check repeated rapid moves and two independent mounted instances.

The moving tab is a temporary, noninteractive rendering of the link. It travels between measured source and destination rectangles using the Web Animations API. The actual decision is synchronous and independent of animation completion.

## Design references

[Choosy](https://choosy.app/) informed the distinction between choosing a profile once and applying a rule. [Arc’s release notes](https://resources.arc.net/hc/en-us/articles/20498377604887-Arc-for-macOS-2023-Release-Notes) describe routing links by domain. [Motion’s Smooth Tabs example](https://motion.dev/examples/react-smooth-tabs) illustrates visual continuity across tab changes. The two-profile composition, documents, motion and inline SVG artwork were built for this scene.
