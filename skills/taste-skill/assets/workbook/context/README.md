# Context

Build a sentence by looking up one row across editable TSV files. Each checkbox includes a whole file. An excluded file leaves brackets in the sentence. Select the plus there to include the file. With the default options, choosing a city looks up pickup details across four files.

This fits a small, structured working set where people need to understand which files supplied each fact. It cannot infer an answer, parse arbitrary uploads or protect confidential material. The editor can still open excluded files. Edits live only in memory.

Load `context.css` and provide an empty container.

```html
<div id="brief"></div>
<script type="module">
  import { mount } from './context.mjs'
  const dispose = mount(document.querySelector('#brief'))
</script>
```

`mount(root, options)` accepts `title`, unique `choices`, a positive integer byte `limit`, `files` and `onChange`. Give each file a unique `name`, one nonempty string in `values` per choice, optional `before` and `after` text, `included` and a bracket `width` in em. Use nonempty names and choices. Fields cannot contain tabs or line breaks. The initially included files must fit the limit.

The default limit is 192 UTF-8 bytes. Each row stores the choice, one tab and its value. Rows use LF with no trailing newline. File names cost nothing. After a change, `onChange` receives `{ choice, bytes, context }` with a Map of included names to TSV strings. Initial rendering skips the callback.

Set `--context-paper` to match the background and optionally set `--context-answer` for answer typography. Return `dispose` from a React effect or call it directly. Repeated cleanup is safe.
