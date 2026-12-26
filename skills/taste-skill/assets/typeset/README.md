# Typeset

Use a sentence that already belongs to the page. A customer selects a paragraph and sees the words that will go on a print. A proofreader follows a clause into the edited version. In an exhibition the last name in a passage becomes the title of the work.

From the project directory run one of these commands with Node 22 or later. Replace `<skill>` with the skill folder. All assets stay local.

```sh
node "<skill>/scripts/typeset.mjs" --mode orbit --seed 41
node "<skill>/scripts/typeset.mjs" --set passages.json --mode proof
```

The first command opens no browser. Open the reported HTML, enter both texts, drag through the change and use **Save code**. The second writes the same starter directly to a fresh folder. Reuse an exported `passages.json` or write your own.

```json
{
  "from": "The reading room stays open until midnight on Fridays.",
  "to": "Open until midnight",
  "mode": "proof",
  "face": "newsreader",
  "stock": "red",
  "ms": 900,
  "seed": 41
}
```

Only `from` and `to` are required. Keep each below 321 characters. Treat the ZIP like the original copy. It includes both texts. Keep `OFL.txt` if you use the Latin type in `font.css`. Check the fallback face for other scripts.

## Direct the transition

|Change|When to use it|
|---|---|
|`proof`|Identical words retain their place in the reading order. Terms that would collide yield to a clearer phrase. With no matches, a cut sweeps between passages.|
|`orbit`|Bend actual lines into a rotating imprint. A short title fits at its centre.|
|`press`|Set a printed programme into folds. Let it open on the chosen event.|
|`swell`|Carry a lyric, spoken phrase or sound description along a wave.|
|`reel`|Turn a credit or a band of packaging copy around a cylinder.|

Use one for a single change that matters. Preview with the actual words and face. Leave the letterforms in place for practical controls, prices and navigation. When the task is reading, offer a direct switch. Never make someone wait for the words.

## On a page

Keep both views in the DOM. The stage takes the taller height. Each passage remains ordinary, selectable text at rest. Put any controls outside the stage. Use untransformed text with comfortable padding. Avoid scrollable or clipped text, decoration behind individual letters, complex shaping and CSS effects on the type. The temporary canvas reads basic colour, family, weight, size and positions. It does not duplicate every font feature or decorative style.

```html
<link rel="stylesheet" href="./typeset.css">
<div id="setting">
  <p data-typeset-view>The reading room stays open until midnight on Fridays.</p>
  <p data-typeset-view>Open until midnight</p>
</div>
<button type="button" id="short">Show the short version</button>
<script type="module">
  import { typeset } from './typeset.mjs'
  const stage = typeset(document.getElementById('setting'), { mode: 'proof' })
  const button = document.getElementById('short')
  let short = false
  button.onclick = () => {
    short = !short
    stage.go(Number(short))
    button.textContent = short ? 'Show the full text' : 'Show the short version'
  }
</script>
```

Serve modules over local HTTP. The bundled `index.html` also works offline by itself.

- Supply 2 to 12 child views. Use short runs. Overlong text, unsupported writing modes, joined scripts and unavailable canvas use a direct switch. For a multilingual project test the actual fonts and languages.
- Call `go(index)` on selection or `go(index,true)` for an immediate switch. `onChange(index)` reports a change of settled text. Indices start at zero.
- For a timeline pass progress to `seek(fraction, fromIndex, toIndex)`. It defaults to views 0 and 1. Hold 0 and 1 long enough to read. A reverse seek uses the same path.
- Reuse the handle for the life of the stage. Call `refresh()` after changing inherited styles. Font load, size and text changes refresh automatically. Call `destroy()` on removal. Remount if adding or removing views.
- A reduced motion or forced colour preference switches immediately. Both passages are readable with no JavaScript and in print.

In React, copy `TypesetView.tsx`, `typeset.mjs`, `typeset.d.mts` and `typeset.css` together. Give the component an `index` from page state or drive its ref on a timeline. Use a single controller per scene.

Import `Typeset` from `./TypesetView`. This name is distinct from the JavaScript entry even on case-insensitive drives.

```tsx
<Typeset views={[fullText, shortText]} index={short ? 1 : 0} mode="proof" duration={800} />
```
