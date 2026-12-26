# Request waterfall

Use this comparison for a request with two concurrent prerequisites. A renderer needs both invoice data and a font. Making the font 704 ms faster moves rendering forward just 480 ms because the invoice still takes time. The hatched area shows where the wait goes. The time scale stays fixed.

Use a separate trace viewer for retries, streaming responses or arbitrary dependency graphs. This component models a single change using supplied timings. It collects no data.

```html
<link rel="stylesheet" href="./waterfall.css">
<div id="trace"></div>
<script type="module">
  import { mount } from './waterfall.mjs'
  const dispose = mount(document.getElementById('trace'))
</script>
```

Pass options as the second argument. `setup` and `finish` are ordered lists of `[name, milliseconds]`. Supply at least one finishing stage. `input` takes one such pair. The concurrent `source` takes `[name, original, faster]`. Use positive integer milliseconds. The original source must take at least as long as the input.

Set `title`, `choices` (two labels), `group`, `locale`, `waitText`, `savedText` and `optimized` as needed. `describe({ ready, start, wait, earlier, saved, total })` returns plain text after each change. These values are milliseconds. See `demo.html?lang=de` for German.

Set `--wf-accent` and `--wf-surface` on the host. Call `dispose()` on removal or return it from a React effect. Repeated cleanup is safe.
