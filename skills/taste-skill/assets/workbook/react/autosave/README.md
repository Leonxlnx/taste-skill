# Autosave

Try a note online and offline. The first version clears both drafts, even when the offline save fails. Select the call that clears the draft and ask the agent to move it. Replay the edit and compare the two revisions.

## Use it

Keep `Autosave.tsx` and `autosave.css` together in a React 19 project with TypeScript and CSS imports. The component includes its own styles and SVG artwork.

```tsx
import { Autosave } from './Autosave'

export default function Demo() {
  return <Autosave />
}
```

`Example.tsx` exports the default `Example` and a named `WithResult` that checks the two outcomes.

## Try the edit

1. Type a short note and choose **Run offline edit**. You can also press Ctrl or Command with Enter in the note.
2. Choose **Inspect code**. Select a line by touch, click or arrow key. The hint explains what the line does.
3. Select `clearDraft()` on line 7. Choose **Keep the draft on error**.
4. Choose **Replay both paths**. The saved copy and the offline draft should each match your original note.
5. Select either commit to compare its results or code. Changing the note clears both sets of results. **Restart with this note** keeps the text and returns to the first version.

The inspector supports Home and End. Tab moves between controls. Reduced motion skips the flights and code movement.

## What runs

The demo runs two independent copies of the displayed function. One write succeeds and the other rejects. The original function uses `finally`, which runs even after an error. The second version calls `clearDraft()` only after a successful write.

The agent edit is a prepared change between two executable functions. There is no model request, network traffic or persistent storage. The note, simulated saved copy and draft live in component memory. Unmounting the component drops them.

## Get the result

The optional `onFix(result: AutosaveResult)` callback runs after each completed replay of revision 2. The result contains `revision`, the original `note`, and the two outcomes below.

| Outcome | status | copy | draft |
| --- | --- | --- | --- |
| `saved` | `'Saved'` | Original note | Empty string |
| `offline` | `'Offline'` | `null` | Original note |

The callback receives a separate snapshot. The example uses it to verify the text without keeping another copy.
