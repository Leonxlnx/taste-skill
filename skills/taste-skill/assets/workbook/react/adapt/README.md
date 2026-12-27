# Adapt

Edit one exhibition title on a billboard, book cover and mobile story. Each print uses the same hand-drawn alphabet and swallow. The title’s measured width determines line breaks, the bird’s position and its angle in flight.

## Try it

1. Choose **Try “South Bound”**. The billboard and cover gain a second line. Watch the swallow turn and move to make room. **Restore title** brings back the previous title.
2. Select **Campaign title** and type `Tour 2026`. Changes appear as you type. Escape cancels the current edit. Enter leaves the field.
3. Tap a print to see it alone. Choose another format to recompose the same sheet. Tap the sheet again or press Escape outside the field to see all three.
4. With a format button focused, use Left, Right, Home or End. Tab reaches each preview and the editor. Space and Enter activate buttons. Reduced motion skips the transitions.

## Integration

Import the named `Adapt` export from `Adapt.tsx` in a React 19 client app. The module imports its scoped CSS. Give its parent a definite height of at least 390 px. The default export from `Example.tsx` demonstrates a controlled, full-viewport host.

| Prop | Contract |
| --- | --- |
| `value`, `onChange(title)` | Controlled title string. Feed the new title back on every edit. |
| `view`, `onViewChange(view)` | Controlled `AdaptView`, one of `"all"`, `"billboard"`, `"cover"` or `"story"`. |
| `defaultValue`, `defaultView` | Initial values for uncontrolled use. `<Adapt />` starts with `Flyway` and all formats. |
| `unfold` | Set to `true` for the opening move from billboard to overview. Defaults to `false`. |

Titles accept up to 16 characters. The artwork uses uppercase A–Z, digits, spaces, apostrophes, hyphens, periods, ampersands and exclamation marks. The editor folds common accents and strips unsupported characters. An empty field removes the headline. Line breaks balance visual width and may divide a word. The fictional exhibition, dates and palette are fixed. The host owns storage and export.

## Design references

[Figma Buzz’s launch](https://www.figma.com/blog/introducing-figma-buzz/) informed the move between an individual asset and the campaign overview. [Figma’s resizing guide](https://help.figma.com/hc/en-us/articles/34324344840855-Resize-assets-in-Figma-Buzz) informed the independent rules for text, illustration and identity. [Pentagram’s LIT project](https://www.pentagram.com/work/lit) suggested using the subject’s movement to guide the type. All artwork is original inline SVG.
