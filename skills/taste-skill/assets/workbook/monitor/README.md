# Inspect one interval

Use this for the response times and failures of a service. [WRITER](https://mobbin.com/screens/32414e6a-da6f-44d3-bf38-bcf415fb544f?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps the date filter, request counts and latency units together. [ElevenLabs](https://mobbin.com/screens/17bfb444-4520-487d-9cf1-d1cc6584be43?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) aligns success and latency by time above a list of paths. In this pattern one selection changes the readings in both plots and the table. Use your own typography and colour tokens. Give a narrow screen its own label and table checks.

Import `monitor.mjs`, include `monitor.css` and provide an element with id `service`. The fixture below is a recorded window. Replace it with approved aggregates. Keep tokens, query strings, user identifiers and private hosts out of the page.

```js
import {monitor,mount} from './monitor.mjs'

const start=Date.UTC(2026,1,18,14)
const step=60_000
const data={
  start,step,count:6,percentile:95,
  routes:[
    {id:'image',name:'Image export',points:[
      {at:start,failed:1,durations:[[110,95],[720,5]]},
      {at:start+step,failed:6,durations:[[103,30],[350,8],[504,2]]},
      {at:start+2*step,failed:0,durations:[]},
      {at:start+3*step,failed:0,durations:[[120,15]]},
      {at:start+5*step,failed:0,durations:[[70,103]]}
    ]},
    {id:'text',name:'Text export',points:[
      {at:start,failed:1,durations:[[380,2]]},
      {at:start+step,failed:0,durations:[[54,9]]},
      {at:start+2*step,failed:0,durations:[]},
      {at:start+5*step,failed:0,durations:[[62,27]]}
    ]}
  ]
}
const {latency,calls,failed}=monitor(data).inspect(start)
console.assert(latency===380&&calls===102&&failed===2)
let cursor
const remove=mount(document.getElementById('service'),{
  ...data,title:'Export service · recorded sample',at:start,timeZone:'UTC',
  ready:handle=>{cursor=handle}
})
```

## Input contract

Pass the timestamp at the **start** of every interval and its length in milliseconds. Use whole-second boundaries. The window includes its start and excludes its end. Each route ID identifies one contributor to the same group of requests. List all expected contributors, including ones that reported nothing. Use each request once. Do not mix regions or stages with overlapping populations. The default failure label means server errors. Change it with `labels` when you supply a different numerator. The [API Gateway metric definitions](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-metrics-and-dimensions.html) explain the numerator and denominator.

- Each pair counts requests at **one exact observed duration**. Ten at 50 ms and one at 100 ms are `[[50,10],[100,1]]`. Merge those frequencies across the selected routes and take the nearest rank, rounding up. A mean of precomputed p95s does not produce the pooled percentile. For buckets with upper bounds or sketches, use the backend’s documented aggregation with its precision instead. See [Prometheus on histograms and summaries](https://prometheus.io/docs/practices/histograms/).
- A point with an empty distribution and zero failures means no traffic. With traffic, zero failures is a measured 0%. An omitted point means no reading. When contributors are missing, the overall figure stays unknown and observed rows remain available.
- `monitor(data).series(ids)` and `.inspect(at,ids)` accept an optional iterable of route IDs. Return values use fractions for rates. Avoid sending the browser high-cardinality raw logs. Limit a window to 10,000 intervals for the model and 720 for the display. Often 30–90 are enough.
- `cursor.at()` reads the selected interval. `cursor.select(at)` moves to an exact timestamp. `cursor.update(nextData)` replaces the window without moving the chosen time if the same interval is present. When it drops out or resolution changes, the function returns false and leaves the visible snapshot alone. The visitor can switch to the new window using Latest. Display collection time and freshness from the source outside the component. A timestamp alone cannot establish that the feed is live.
- Use `onPoint(detail)` to update a second view. Use `locale`, `timeZone`, and `labels` for the working language. Set `--wm-ink`, `--wm-paper`, `--wm-accent` and `--wm-error` to colours that retain contrast on the product surface. Call `remove()` on unmount. The mount function does not poll, transmit, log or persist the supplied data.

## Acceptance

Select each interval with touch and with a keyboard. In the sample, the first two have traffic. The third is idle, the fourth incomplete and the fifth entirely missing. The last has 130 calls, no failures and a 70 ms p95. Inspect the same selection after refreshing, changing time zone, resizing and switching to a narrow screen. A gap must not connect the two surrounding samples.
