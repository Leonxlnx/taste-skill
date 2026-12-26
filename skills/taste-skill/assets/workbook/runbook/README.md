# Runbook

Runbook simulates a four-job build with a repeatable limit failure. Use it to compare policies on a fixed input or teach why a final step is blocked. It does not execute commands, inspect files or measure real performance.

Link `runbook.css` and provide an empty container outside a form.

```html
<section id="preview"></section>
<script type="module">
  import { mount } from './runbook.mjs'
  const dispose = mount(document.querySelector('#preview'), {
    source: 'atlas-web@73c1e30',
    subject: 'Build',
    jobs: ['Compile', 'Unit tests', 'Size check', 'Package'],
    label: 'Bundle limit',
    value: 176,
    limits: [160, 192],
    unit: 'KiB'
  })
</script>
```

The first limit supplies a completed opening run. Choose another threshold and run again to compare with the last result. Cancel restores that result and keeps the selected threshold. Nothing persists across mounts.

Use four short job names, a nonnegative integer value and at least two distinct nonnegative integer limits. Each column represents 100 ms. After the first second, jobs two and three start together. Job three fails when the value exceeds the limit. The final job requires both checks to pass. Reduced motion resolves immediately.

The component inherits typography and color. Set `--rb-accent`, `--rb-fault` and `--rb-focus` on the container to customize it. Call `dispose()` on removal or return it from a React effect. Repeated cleanup is safe.
