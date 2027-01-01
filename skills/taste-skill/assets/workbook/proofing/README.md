# Review a revision

Link every note to a stable version ID and a point in the source image. Keep the work and the thread side by side until either becomes unreadable. On narrow screens the thread follows the full image.

```js
import { mount } from './proofing.mjs'
import './proofing.css'

const dispose=mount(root,{
  versions:[
    {id:'front-a',name:'Front 01',alt:'First label artwork',src:firstURL},
    {id:'front-b',name:'Front 02',alt:'Revised label artwork',src:secondURL}
  ],
  notes: savedNotes, initial:'front-b',
  onChange:(all,active)=>updateLocalReview(all,active.version)
})
```

Use trusted local image URLs. Supply real descriptions. Keep the intrinsic aspect ratio on the image and put padding on the stage. CSS variables on `.wp-root` control the colors and `--wp-height`. The add button activates a marker. Click the detail or move in 1% steps with the arrow keys, 5% with Shift. Press Enter to focus the note, Escape to cancel. A point links to its thread and the thread links back. Changing revision is paused during a draft. Call the disposer on unmount. If hosting separate files, release object URLs you own after disposal.

In React, `review({versions,notes})` creates a local model. Update render state with the return value of `add({x,y},text)`, `resolve(id,true)`, `switchTo(id)` or `select(id)`. Retrieve all notes using `all()`. Resolution belongs to a single note. Approval of a revision is a separate, permissioned product decision. Only confirm a remote change when the service confirms it.

For a custom viewer use `register(naturalWidth,naturalHeight,box,fit)`. Measure the image after each resize. Pass a viewport rectangle for a centred, borderless image and use pointer client coordinates. The returned `locate(x,y)` ignores letterboxing and returns fractions from 0 to 1. `project(point)` returns viewport coordinates and a visibility flag. Subtract the overlay’s origin to place pins. Account separately for rotation, perspective or an off-centre crop. Never clamp a cropped detail to the edge of a different image.

For a registered pair with enough source detail, follow study R214 to magnify the same source point on both sides. Check each crop at the edges. If the camera or layout changed, show independent views. On a curved package use the inverse surface map for each hit and the forward map for each marker.

The mounted view preserves the point and moves its numbered button by one step if it collides. When an area is too crowded, a plus sign identifies a group. Selecting the number again visits the next thread. Every thread retains its own button. For your own view, `pinTargets(points,width,height,spacing)` maps input fractions to a list of positions in CSS pixels and zero-based `members` from the input. Recalculate after resizing.

Test two notes less than one target width apart after a resize. Keep the source marks fixed and offset or group only the buttons, with a way to reach each thread by keyboard. A click on a note must return to the correct revision, position and thread even if other notes were resolved.

[Adobe Acrobat review callouts](https://helpx.adobe.com/acrobat/using/commenting-pdfs.html) inform the relationship between detail and comment. See also Telepathic Instruments in study R051 for numbering.
