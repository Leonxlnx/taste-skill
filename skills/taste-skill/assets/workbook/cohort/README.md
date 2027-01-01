# Compare observed rates

Use matching intervals from the same origin. Each group has a fixed, positive population. A reading counts distinct members present at that point. A member can return later. Use a different measure for play totals that include repeats, changing denominators or irregular timestamps.

```js
import { mount, rates } from './cohort.mjs'
import './cohort.css'

const data = {
  axis: ['Week 1','Week 2','Week 3','Week 4'],
  groups: [
    {id:'a',name:'January',base:480,counts:[480,330,210,174]},
    {id:'b',name:'February',base:610,counts:[610,420,310,null]}
  ]
}
const {inspect,series}=rates(data)
const point=inspect(2)
const one=series(['b'])
const dispose=mount(root,{
  ...data,title:'Returning readers',windowLabel:'Weeks since first visit',
  index:2, pool:true, onPoint:point=>openIssuesAt(point.time)
})
```

The optional pooled value divides the sum of observed counts by the sum of those groups’ eligible populations. Enable it **only** for disjoint groups measuring the same thing. A zero is an observed count. A missing reading is `null`, splits the path and removes the group from that point’s denominator. With nothing observed the rate is `null`. Coverage always names how many groups contribute. Inspect changes in coverage before interpreting a trend.

For complete series you can pass a numeric typed array such as `Uint32Array`. Values are copied when you call `rates` and must be nonnegative safe integers within the group size. Use a regular array when some values are `null`.

Name the unit before combining measurements. For podcast episodes, a listener may hear two episodes. An audience total across those episodes counts listener–episode pairs. Unique listeners across a network require deduplicated IDs. For an elapsed-time comparison keep clock intervals equal and leave trailing values missing after a shorter episode ends. For progress use a percentage axis and give the local clock for each episode at the cursor. Keep a selected interval when returning from the detail or reordering the list.

A tap or horizontal drag selects a time. A vertical gesture scrolls the page. Keyboard arrows, Home and End inspect the same observations. Update the reading on every action. Coalesce URL writes during a long key repeat and flush the last point when the action ends, the control loses focus or the page is hidden.

Mount up to four groups. Adapt `labels`, `locale`, `--wc-paper`, `--wc-ink`, `--wc-height` and `--wc-1` through `--wc-4`. Match one series’ stroke and dash to its table row. Expose both counts alongside every percentage. Enable arrow, Home, End, Page Up and Page Down on the chart. The adjacent buttons work by touch. `ready` receives `{at,select}` to synchronize an actual related view. Call the disposer on unmount or use the pure model in React.

The inspection pattern comes from [YouTube's retention view](https://support.google.com/youtube/answer/9314415?hl=en) and the shared cursor in COROS study R110. The bounded counts here use their own definition. Keep the service’s real definitions when working with actual analytics.
