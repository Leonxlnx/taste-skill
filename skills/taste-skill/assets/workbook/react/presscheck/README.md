# Flying fish

Presscheck is a three-ink print studio for React 19. Drag the red plate and watch the sun, the eye and the bands on the fins move together. Line up the marks for a clean print, or leave the red ink a little off.

## Add it to a page

Keep `Presscheck.tsx` and `presscheck.css` together. The component imports its own styles. It uses inline SVG and system fonts. It needs no image files, remote services or animation libraries.

```tsx
import { Presscheck } from './Presscheck'

export default function Page() {
  return <Presscheck />
}
```

Give it the full width of its container. The press takes one small viewport height, with a minimum height of 510 pixels. The fish turns to fit the page as the available space changes.

## At the press

- Drag the artwork or tap the arrows. Each tap moves the red plate by 0.2 mm. The small red lines below the numbers show the two offsets.
- Tab to the artwork and use the arrow keys. Hold Shift to move 1 mm at a time. Home lines up both marks. Enter pulls a print.
- **Pull a print** keeps the current layout and ink positions. The roller is skipped when the device requests reduced motion.
- **Save SVG** downloads the print without the registration marks. The file includes the paper, artwork and title. The lettering uses Georgia or a local serif fallback.
- **Adjust ink** or Escape returns to the working plate. **View print** opens the latest print without changing any edits you have made since then.

The press keeps one print in memory until you pull another, reload the page or remove the component. Download the SVG to keep a permanent copy.

## Use the result

`onPrint` receives a `PresscheckPrint` once when a visitor pulls a print. Opening the saved print again does not call it.

| Field | Meaning |
| --- | --- |
| `number` | Print count for this instance, starting at 1 |
| `x` | Horizontal offset in mm, positive to the right |
| `y` | Vertical offset in mm, positive down |
| `aligned` | True when both offsets are zero |
| `svg` | Standalone SVG text with the original page size |

`Example.tsx` exports `Example` as both a named and a default export. Its second example, `WithResult`, uses the callback to keep the first print below the press for comparison.
