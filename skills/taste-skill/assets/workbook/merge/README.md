# Merge

Compare two routes that pass the same checkpoints in order. Each choice updates the distance range and advances to an unresolved stage. The component adds the supplied distances in meters and displays kilometers.

Load `merge.css`. Give the host a definite height and contrasting colors. Put a trusted SVG inside a template or pass an SVG element as `options.map`.

```html
<div id="course" style="height: 38rem; color: white; --merge-map: #253943; --merge-ink: #12222c; --merge-a: #85decf; --merge-b: #f5b87d; --merge-focus: #f3edc4">
  <template>
    <svg>
      <g>
        <rect x="-200" y="-200" width="800" height="600" fill="#253943"></rect>
        <g>
          <g data-stage="Station to park">
            <path data-choice="River" data-m="1250" d="M0 50 Q100 160 200 50"></path>
            <path data-choice="Hill" data-m="1100" d="M0 50 L80 10 200 50"></path>
          </g>
        </g>
      </g>
    </svg>
  </template>
</div>
```

The SVG’s first element must be a group containing the whole map. Keep background art outside the common parent of the stage groups. Repeat `g[data-stage]` in route order. Each stage needs two untransformed paths with shared endpoints and short choice names. Avoid IDs on paths because each is cloned several times. Leave space around the route for panning.

```js
import { mount } from './merge.mjs'
const dispose = mount(document.querySelector('#course'), {
  title: 'Choose a route',
  authors: ['Jo', 'Sam'],
  onChange(choices) { console.log(choices) }
})
```

Authors follow path order. An optional `logo` accepts an SVG element. On each choice or undo the callback receives a fresh array indexed by stage. Values are 0 or 1. Unresolved stages have no entry.

Reopen a stage from the completed route to revise it. Undo or Ctrl/Command+Z restores the last decision while focus is inside the tool. Call `dispose()` on removal to disconnect observation and remove the interface.
