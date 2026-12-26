# Branches

Use this for a small change with two local implementations and a shared test case. The original keeps running when the fork opens. Choosing either version brings it back to the center. Escape restores the previous choice. Use a separate review flow for deployment, untrusted code or asynchronous work.

Load `branches.css` and give the host `data-wb-branches`. Add one text field with `data-input` and a button with `data-compare`. Its optional label spans accept `data-when="initial"`, `"compare"` or `"single"`. Inside `data-stage`, place exactly two sibling sections with `data-output`. Each needs one inner wrapper holding its preview and a `data-choose` button.

```js
import { mount } from './branches.mjs'

const dispose = mount(root, {
  run: [renderOriginal, renderFork],
  selected: 0,
  onChoose(index, panel, value) {
    saveSelection(index)
  }
})
```

Each synchronous renderer receives the shared string, its section and an AbortSignal. The second runs on first comparison or when selected initially. Both update on subsequent input. Selection lives in memory. Return `dispose` from an effect or call it on removal. Cleanup is repeatable and restores control attributes. Renderers own their preview content.

The demo runs a fixed local patch and exports a sample ticket with a fixed admission number. It does not call an AI service or issue admissions. Open `demo.html?lang=de` for German.
