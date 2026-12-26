# Budget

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

Call `destroy()` before remounting. React effects can return the cleanup directly. No data leaves the page.
