# Sync

Use one undo history when several responsive layouts share a setting. The improv workshop preview lets you take the last place from any layout and see whether the other layouts offer a waitlist. All reservations live in memory. There is no checkout or account.

This works for small, local, synchronous edits. Server writes, independent histories and concurrent collaborators need separate coordination.

## Integration

Load `sync.css` and import `mount` from `sync.mjs`. Pass a wrapper with `data-wb-sync` and an options object. In React, return the cleanup from an effect.

- Supply `initial` or a nonempty `history` of immutable states, oldest first. The default `limit` is 80.
- Mark native buttons and form controls with `data-sync-action`. Reserve `undo` and `redo` for history. Other actions call `reduce(state, action, control)`. Return a new state, or the same object for no change.
- Use `render(state, previous, action)` to update content and return a shared panel key. Put opaque `data-sync-panel="key"` siblings inside each sized `data-sync-track`. Keep controls outside the moving layers.
- Undo and redo shortcuts work inside the wrapper. A new edit discards redo history. Reduced motion switches immediately.

Call the returned cleanup before removing the wrapper. It leaves the last state visible and safely tolerates repeated calls.
