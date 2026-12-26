# Context

A crew pickup brief uses four editable TSV files. Choose a city to look up its row. Each checkbox includes one whole file. An excluded file leaves open brackets in its part of the sentence. Select the plus to insert the answer at the caret.

This fits a small, structured working set where people need to understand which files supplied each fact. It cannot infer an answer, parse arbitrary uploads or protect confidential material. The editor can still open excluded files. Edits live only in memory.

Load `context.css` and provide an empty container.

```html
<div id="brief"></div>
<script type="module">
  import { mount } from './context.mjs'
  const dispose = mount(document.querySelector('#brief'))
</script>
```

`mount(root, options)` accepts `title`, unique `choices`, a positive integer byte `limit`, `files` and `onChange`. Give each file a unique `name`, one nonempty string in `values` per choice, optional `before` and `after` text, `included` and a bracket `width` in em. Fields cannot contain tabs or line breaks.

The default limit is 192 UTF-8 bytes. Each row stores the choice, one tab and its value. Rows use LF with no trailing newline. File names cost nothing. Changes report `{ choice, bytes, context }` with a Map of included names to TSV strings.

Set `--context-paper` to match the background and optionally set `--context-answer` for answer typography. Return `dispose` from a React effect or call it directly. Repeated cleanup is safe.
