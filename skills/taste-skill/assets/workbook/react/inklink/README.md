# Inklink

Inklink makes a two-part answer from page excerpts. Each word that travels into the answer comes from a tagged run in the corresponding quote. Select a value, a quote or a publication name to read the passage in context.

The default example is a fictional gig at The Attic. All the copy and the trumpet-playing cat were created for this demo. It uses no external images, sound, remote fonts, network calls or live model. The supplied tags stand in for the extraction step. The component performs the comparison locally.

## Try it

1. The venue gives **14 Jun** and the box office gives **£18**. The earlier guide still lists 12 Jun and £15.
2. Turn off **Prefer latest**. Both dates and both prices stay visible with their own citations.
3. Turn it back on and uncheck **The Attic**. The answer now combines 12 Jun from Town Weekly with £18 from Box Office.
4. Uncheck **Town Weekly** too. The seller has no date, so the poster says **No date**. Include a page again to restore the missing detail.
5. **Replay** repeats the current extraction with the current filters.

## Use in React

Copy `Inklink.tsx` and `inklink.css` together. The named component imports the stylesheet. `Example.tsx` exports the complete illustrated scene by default and the sample data as `gig`. The component uses React 19 with the automatic JSX runtime. It accepts a decorative React node and falls back to a typographic ampersand.

```tsx
import { Inklink } from "./Inklink";
import type { InklinkData } from "./Inklink";

const data: InklinkData = {
  question: "Where does the walk start and when?",
  fields: [{ id: "where", name: "meeting point" }, { id: "when", name: "start time" }],
  pages: [
    {
      id: "guide",
      title: "Walk guide",
      published: "2026-04-04",
      before: "Bring a waterproof coat.",
      passage: ["Meet at ", { field: "where", text: "East Gate" }, " at ",
        { field: "when", text: "9 am" }, "."],
      after: "The route takes two hours."
    },
    {
      id: "park",
      title: "Park office",
      published: "2026-04-06",
      passage: ["Our walk now starts at ", { field: "when", text: "10 am" }, "."]
    }
  ]
};

export default function Walk() {
  return <Inklink data={data} initialSelection={{ preferLatest: true }} />;
}
```

### Input and decisions

- Give the two fields and each page a stable, unique ID. Use short, verbatim runs for display values. Surrounding strings own punctuation and spaces. Supply optional `before` and `after` paragraphs for the reader.
- Pages stay in the supplied order. Their one-based positions are printed on the poster. `reconcileInklink(data, selection)` returns one result per field, including choices, their zero-based page and run indexes, and distinct superseded values.
- The default selection includes every page and prefers the most recent mention of **each field separately**. Publication dates use UTC calendar days in `YYYY-MM-DD` form. Missing or invalid dates remain in the comparison. Two conflicting claims on the same latest day both survive.
- With recency off, every included claim competes. Exact matches share a value and retain citations to each supporting page. Different spellings remain distinct. The component does no unit conversion or inference.
- Set `initialSelection.excluded` to an array of page IDs to omit on mount. `onChange(selection, answers)` receives the new exclusions, recency preference and computed answers on a filter change. Change the React key to reset the selection for a new question.
- Pass a noninteractive `artwork` element for the central illustration. The example uses original inline SVG. Artwork is decorative and remounts on replay or filter change.

### Layout and input

Three short excerpts and compact values give the poster room to breathe. Additional pages wrap onto new rows. Desktop arrows are drawn for unambiguous single-source answers in a one-row spread. Smaller screens use matching citation numbers and the same travelling text. A container query switches layouts at 740 CSS pixels.

The root accepts `className` and `style`. Set CSS variables on that class to change the paper, type, marks or fonts. The main variables are `--ink-paper`, `--ink-type`, `--ink-blue`, `--ink-red`, `--ink-highlight`, `--ink-sans`, `--ink-display` and `--ink-serif`. The optional local families are Instrument and InkPress. The default minimum height is 100svh. Override `--ink-height` for an embedded spread.

Use Tab to reach citations, page checkboxes and the recency switch. Enter or Space activates each button. The native source dialog supports Escape and left or right arrows. Reduced motion removes the flights, drawing, character motion and pointer tracking. Resizing and font loading trigger fresh measurements.

## Use the result on your page

Import `{ WithResult }` from `./Example` to try the connected version. The listing uses each field’s remaining evidence from `onChange`. Exclude the only source of a date. Its price can still be known. If a date has either no source or two conflicting values, ask the editor to check it. Never take the first conflicting match.
