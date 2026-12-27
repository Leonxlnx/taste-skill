# Landmark

Bring two details into register. On the first view each picture is complete. A second view lines up the two measured points and shows the second photograph inside a circular aperture. Drag from the centre out, move the slider with the keyboard or use either title to see a single image.

Choose a real physical feature that appears in both frames. A good test is two views of a building before and after repair. If a reader would learn more from comparing the whole picture, stop there. This is a visual aid. It does not align perspective or measure change in the scene.

## Use

Import the client component `Landmark` from `./Landmark`. Its CSS travels with it. Pass a pair of objects with local `src`, short `title`, descriptive `alt`, an anchor `at: [x,y]` and a relative `span`. Scale coordinates from the top left of each uncropped picture. A point at pixel (400,300) on a 1600 by 900 image becomes [0.25, 0.33333]. If the same window is 160 pixels wide in that photo its span is 0.1. Use comparable spans so the same length appears at about the same scale. Avoid extreme edge positions and photos without enough detail for a close crop.

The parent owns `value` as `{aligned:boolean,reveal:number}`. The radius varies from 0 to 1. The endpoints show the first and second views. Keep the latest choice with `onChange`. Give the labels, instructions and follow-up a meaning specific to the subject. If the chosen image pair changes, update the text and the positions together.

Use `--lm-ink`, `--lm-paper`, `--lm-marker` and `--lm-outline` on your own wrapper class. Keep colour contrast over both pictures. Check long titles and zoom detail on the narrowest screen. Test an immediate reversal, both slider endpoints and a missing image. Reduced motion moves directly to the new view.

The example uses two public-domain reproductions from Hokusai’s series. Supply and credit suitable local images yourself. Its sample references are [The Great Wave](https://commons.wikimedia.org/wiki/File:Great_Wave_off_Kanagawa2.jpg) and [Mannen Bridge](https://commons.wikimedia.org/wiki/File:Fuji_seen_through_the_Mannen_bridge_at_Fukagawa.jpg). Coordinates belong to these specific reproductions.
