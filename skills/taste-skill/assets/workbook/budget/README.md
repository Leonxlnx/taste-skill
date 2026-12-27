# Budget

Use the terms the customer supplies. If the task only needs a static price, keep it static. For an estimate link `budget.css`, provide a container and call `mount`. Return its cleanup from a React effect. All arithmetic here uses integer cents.

## Flat price per started block

Use `quote` for custom UI, or mount a stepped chart with a quantity field, continuous slider and keyboard buttons for checking the next price. On the chart, the solid part shows usage and the lighter remainder shows capacity you already have. A full tier can include many units. Crossing it by one changes the bill. Show only billable usage.

```js
import { quote, mount } from './budget.mjs'
const rate = { included: 200, blockSize: 50, blockCents: 300 }
const cost = quote(251, rate)
// { blocks: 2, cents: 600, through: 300, remaining: 49 }
const destroy = mount(root, {
  ...rate, label: 'Prints this month', value: 231, max: 500, currency: 'EUR'
})
```

Supply real `blockSize` and `blockCents` above zero. `included` and `baseCents` default to zero. A mounted chart also needs `max`. Show one to sixteen paid blocks in a chart. The pure function has no such limit. Use a two-decimal currency (default USD), `lang: 'de'` for German and `--wb-meter-ink` for a contrasting chart color. `title` is optional. This variant omits seat charges, plan names and annual estimates.

## Monthly base with per-run overage

Estimate monthly job monitoring costs when usage crosses one included allowance. The price panel changes from Core to Flex at run 10,001. Only extra runs incur the per-run fee. The line items also respond to member changes. Annual cost assumes twelve identical months.

Use this for one fixed monthly base plus two unit prices. Graduated rates, annual discounts and fluctuating traffic need a different calculation.

Link `budget.css`, then provide a container and mount the module.

```html
<div id="quote"></div>
<script type="module">
  import { mount } from './budget.mjs'
  const destroy = mount(document.querySelector('#quote'), {
    runs: 12750, members: 2, lang: 'en'
  })
</script>
```

All options are optional. Set `title` for the heading or `lang` to `de` for German. The controls support 0 to 25,000 monthly runs, including the first 10,000, and 0 to 20 extra members. Pass positive integer USD cents for `baseCents` (2400), `runCents` (1) and `memberCents` (600). Keep monthly prices below $1,000 for the display size.

Set `--wb-budget-base` and `--wb-budget-accent` for tier backgrounds and `--wb-budget-ink` for text legible on both. The surrounding container supplies type and foreground color.

Call `destroy()` before remounting. No data leaves the page.
