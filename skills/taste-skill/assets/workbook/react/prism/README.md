# Prism

Make two frames of one photograph. A curved zoom dial and direct taps change the view. Nine leaves sweep across the actual captured image. Two proofs let the reader return to either framing.

Use for a real choice of framing or detail in one high resolution photograph. Skip it for a generic gallery, charts, clip art or magnifying abstract decoration.

## Start

Import Prism from Prism.tsx and include prism.css. The client component uses React 19. Supply a large local image, its alt text and a name for the tool. A high key subject against a quiet edge works well. By default the image fills the stage. For plain backgrounds like snow or white paper only, the optional matte prop shows the full height of the photo with a narrow edge reflection in the bleed. Inspect that boundary on both screen shapes. The proof always crops from the original.

```tsx
<Prism src="/studio/bird.jpg" alt="A heron wading in a flooded field."
       name="Compare crops" focus={{x:.43,y:.32}} center={{x:.5,y:.52}} />
```

Set focus and center in fractions of the original width and height. For an optional two-word heading, place the title around a centered subject and supply an outline in natural image pixels to restore the foreground. In a dense photo leave the title out. Canvas type can use a supplied InkPress font or the local system fallback. Scale the section with --fg-height and adapt --fg-paper, --fg-ink and --fg-signal to the page. Localize the labels before publishing.

The example expects ./fox.jpg from the public-domain Yellowstone National Park photograph [Red fox sitting in the snow](https://commons.wikimedia.org/wiki/File:Red_fox_sitting_in_the_snow_(55104387112).jpg) by Jacob W. Frank. The demo path matches that source. Replace the image, mask and credit as a set. No remote file is fetched by this module.

## Behavior

Tap the picture for a focus point, drag across the dial or use its arrow keys. Shift adjusts by 0.1×. Home and End reach the limits. The shutter preserves the target crop in image pixels. A first shot at 1× offers a 2.5× detail next. Capture again to compare, then pick a proof to reframe. Escape returns to the camera. Changing src clears the stored pair. Use tools for optional navigation when unzoomed, titleLevel="h1" if this is the page title and onSelect to carry a proof into the next part of a lesson. The images stay in memory. An optional onCapture callback receives coordinates including the exact source rectangle, without extra uploads, clipboard writes or file saves.

The stage caps the canvas at 2.95 million pixels. Rendering sleeps between changes and when the page is hidden. Reduced motion skips the zoom travel, iris sweep and print entrance. Keep the descriptive source image in the document as a fallback. Check photo edges, both crops and tap targets on a phone. After two shots, the return button should have focus. Tab should reach the first print. Escape returns focus to the shutter. Open Compare during the shutter animation and close it immediately. The camera should stay open.

## Use the result on your page

Import `{ WithResult }` from `./Example` to try the connected version. The final print reads the chosen `Frame.source` from `onSelect`. A separate SVG view box crops the same photograph at its natural resolution. Move the lens after choosing and check the print stays the same. Keep its original credit.
