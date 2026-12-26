# Cutout

Cutout lets a print designer set a short word across an illustration, bend its baseline and move it in front of a wing. Watching the word lift over the edge helps explain which layer will cover the other. The print view offers three paper colors and a local SVG download.

Copy the `[data-wb-cutout]` element from demo.html and load cutout.css. Keep its data attributes and sibling order. Replace the SVG drawing with your own paths in the two illustration groups. Use presentation attributes for exported colors and fonts. Each `data-tall` transform positions its group in portrait. Set the three `--cutout-` color variables and the height on your host.

```js
import { mount } from './cutout.mjs'
const dispose = mount(root, { filename: 'macaw.svg' })
dispose()
```

Return the cleanup function from a React effect. It cancels motion, detaches listeners, disconnects the size observer and revokes the download URL. Repeated cleanup is safe.

The example fits up to twelve characters. It suits short Latin display words. Use a shaping engine for connected scripts or longer copy. The SVG keeps editable text and includes no external resources. Its system font may differ on another machine. The editor uses modern SVG, canvas text metrics and ResizeObserver.
