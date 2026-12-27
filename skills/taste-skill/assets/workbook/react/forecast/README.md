# Forecast

Copy `Forecast.tsx` with `forecast.css`. Render `<Forecast />` for the sky lesson. Switch **dawn** to **noon** and the chance of **blue** rises from 29% to 72%. The sample uses hand-written percentages. No model runs or sends requests.

## Replace the lesson

```tsx
import { Forecast, type ForecastModel } from "./Forecast"

const game: ForecastModel = {
  before: "On",
  topics: ["Friday", "Sunday"],
  topicLabel: "day",
  after: "we play",
  words: ["chess", "cards", "tennis"],
  odds: [[55, 30, 15], [12.5, 25, 62.5]],
}

export default function Games() {
  return <Forecast model={game} />
}
```

Give at least two topics and exactly three short choices. Each topic gets one row of three finite, nonnegative percentages totaling 100 in word order. On Sunday the example assigns tennis 62.5%. The widths at the ends of the streams scale with the supplied values. Labels show up to two decimals. Set `disclosure` to describe the source of your numbers.

For another choice, add `next` with three steps in word order. Each step has its own `words`, `odds`, and optional `next`. Omit `next` to finish with a period. Switching topics preserves previous choices.

`onChange(sentence, finished)` reports each edit. The sky lesson accepts `initialTime` of `"dawn"`, `"noon"`, or `"dusk"`. Use `className="fc-example"` for a full first viewport.
