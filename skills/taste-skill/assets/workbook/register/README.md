# Register

Use this sampler when the order depends on how warp and weft cross. The four point diagrams, macro surface and saved draft use the same interlacement rules. A dyer still needs a physical sample to confirm colour. This preview assumes a balanced weave with one yarn per direction.

Load `register.css` and give the host a definite height. Each mount appends a separate sampler.

```html
<main id="cloth" style="height: 100svh"></main>
<script type="module">
  import { mount } from "./register.mjs"
  const dispose = mount(document.querySelector("#cloth"), {
    name: "Heddle", material: "Pure wool", width: 150, sett: 10
  })
</script>
```

Width is in centimetres. Sett gives both ends and picks per centimetre. To supply dyes, pass `palette` with six short `[name, "#RRGGBB"]` pairs. The second and sixth entries start on the warp and weft. Type is inherited. Match `--register-ink` to the host text and set `--register-paper` for the ground.

Select a weave and colours. Activate the cloth to reverse the zoom or use the slider for a precise view. Opening the order brings the cloth into full view. Choose 1 to 50 whole metres and save `fabric-spec.txt` with the repeat diagram. Nothing is sent to a mill.

Call `dispose()` on teardown or return it from a React effect. Repeated cleanup is safe.
