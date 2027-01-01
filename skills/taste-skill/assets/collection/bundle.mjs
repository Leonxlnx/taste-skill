// Package one selected template. The host resolves assets from the installed skill.
const enc=new TextEncoder()
const dec=new TextDecoder()
const bytes=s=>typeof s==='string'?enc.encode(s):s
const text=a=>typeof a==='string'?a:dec.decode(a)
const json=data=>JSON.stringify(data,null,2)+'\n'
const mediaKey=/^media\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|png|jpe?g|avif|wav|mp3)$/i
const moduleKey=/^designs\/[a-z0-9_-]+\/[a-z][a-z0-9-]*\.(?:mjs|css|d\.mts|json)$/
const imports=/(?:\bfrom\s*|@import\s*|\bimport\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g
const audioData=/^data:audio\/(wav|mpeg);base64,([A-Za-z0-9+/]+={0,2})$/
const contentType=s=>s.endsWith('.wav')?'audio/wav':s.endsWith('.mp3')?'audio/mpeg':'image/'+s.split('.').pop().replace(/^jpg$/,'jpeg')
const imageData=/^data:image\/(png|jpeg|webp|avif);base64,([A-Za-z0-9+/]+=*)$/
function resolve(key,relative){
  const [base,folder]=key.split('/')
  const file=relative.startsWith('../')?base+'/'+relative.slice(3):base+'/'+folder+'/'+relative.slice(2)
  if(!moduleKey.test(file))throw Error('Unsupported import '+relative)
  return file
}
function asData(data,mime){
  const arr=bytes(data)
  if(typeof Buffer!=='undefined')return 'data:'+mime+';base64,'+Buffer.from(arr).toString('base64')
  let bin=''
  for(let i=0;i<arr.length;i+=0x4000)bin+=String.fromCharCode(...arr.subarray(i,i+0x4000))
  return 'data:'+mime+';base64,'+btoa(bin)
}
function replace(value,apply){
  if(typeof value==='string')return apply(value)
  if(Array.isArray(value))return value.map(v=>replace(v,apply))
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,replace(v,apply)]))
  return value
}
const styleName=id=>id.split('-').map(s=>s.slice(0,1).toUpperCase()+s.slice(1)).join('')
const sizes={
  "exploded-frame": [
    960,
    604
  ],
  "prism-assemblies": [
    1120,
    408
  ],
  "pixel-routes": [
    1080,
    415
  ],
  "floating-marks": [
    1100,
    495
  ],
  "photo-helix": [
    1120,
    676
  ],
  "lit-matrix": [
    1110,
    450
  ],
  "sticker-sets": [
    1224,
    425
  ],
  "key-light": [
    882,
    370
  ],
  "topic-tree": [
    952,
    619
  ],
  "comparison-areas": [
    1044,
    432
  ],
  "contour-field": [
    1054,
    544
  ],
  "media-dissolve": [
    932,
    420
  ],
  "visual-bento": [
    1112,
    784
  ],
  "fading-wall": [
    1130,
    584
  ],
  "chromatic-haze": [
    1120,
    550
  ],
  "integration-orbit": [
    510,
    492
  ],
  "icon-transfer": [
    512,
    482
  ],
  "layered-media": [
    1010,
    530
  ],
  "pattern-mat": [
    936,
    562
  ],
  "block-field": [
    980,
    362
  ],
  "color-steps": [
    1024,
    245
  ],
  "baseline-sprite": [
    840,
    236
  ],
  "logo-ribbon": [
    1190,
    216
  ],
  "inline-symbols": [
    314,
    104
  ],
  "offset-figure": [
    694,
    226
  ],
  "photo-ribbon": [
    1240,
    425
  ],
  "pixel-scatter": [
    828,
    616
  ],
  "print-cylinder": [
    690,
    462
  ],
  "icon-halo": [
    690,
    660
  ],
  "letter-portal": [
    1050,
    592
  ],
  "bilingual-glass": [
    1030,
    530
  ],
  "proof-flow": [
    1080,
    740
  ],
  "focal-fraction": [
    860,
    600
  ],
  "poster-plane": [
    840,
    710
  ],
  "route-sphere": [
    786,
    708
  ],
  "spectral-tide": [
    1120,
    688
  ],
  "branch-traces": [
    1150,
    422
  ],
  "print-spread": [
    1120,
    655
  ],
  "ink-hemisphere": [
    616,
    570
  ],
  "relief-terrace": [
    1120,
    670
  ],
  "picture-phrases": [
    1120,
    296
  ],
  "photo-wreath": [
    772,
    752
  ],
  "portfolio-wash": [
    1120,
    616
  ],
  "gesture-prints": [
    660,
    636
  ],
  "metric-sweep": [
    1152,
    424
  ],
  "satin-current": [
    1120,
    645
  ],
  "ink-spokes": [
    545,
    478
  ],
  "print-wheels": [
    634,
    650
  ],
  "light-studies": [
    1088,
    215
  ],
  "contact-atlas": [
    1184,
    594
  ],
  "city-marks": [
    720,
    736
  ],
  "corner-wipe": [
    770,
    760
  ],
  "signal-horizon": [
    1190,
    362
  ],
  "headline-flock": [
    1120,
    710
  ],
  "dash-aperture": [
    1050,
    620
  ],
  "studio-border": [
    1000,
    570
  ],
  "image-parallax": [
    606,
    798
  ],
  "luminous-horizon": [
    1120,
    535
  ],
  "dot-sphere": [
    500,
    545
  ],
  "mark-columns": [
    420,
    620
  ],
  "ink-crossing": [
    1240,
    302
  ],
  "interface-miniatures": [
    1200,
    678
  ],
  "gallery-cove": [
    1120,
    670
  ],
  "shape-proof": [
    1130,
    368
  ],
  "marble-maze-silhouette": [
    895,
    714
  ],
  "isometric-connection-board": [
    1010,
    702
  ],
  "pull-apart-portrait-blinds": [
    1084,
    773
  ],
  "glass-tiles-assembling-a-moving-image": [
    1255,
    774
  ],
  "sculpted-icon-vessels": [
    1100,
    608
  ],
  "pinched-light-volume": [
    1024,
    610
  ],
  "logo-bands-on-a-wireframe-sphere": [
    1050,
    738
  ],
  "stepped-photo-resolution": [
    1118,
    697
  ],
  "fiber-optic-burst": [
    1350,
    550
  ],
  "reel-to-reel-waveform": [
    1200,
    418
  ],
  "signal-passing-through-an-object": [
    1176,
    546
  ],
  "rivers-of-light-with-swirling-eddies": [
    1110,
    567
  ],
  "slanted-mirror-panels": [
    1060,
    783
  ],
  "glazed-cellular-mosaic": [
    1150,
    578
  ],
  "objects-drawn-in-luminous-characters": [
    1100,
    672
  ],
  "racetrack-comparison": [
    1080,
    550
  ],
  "expanding-thumbnail-branches": [
    1190,
    498
  ],
  "brushed-metal-slats": [
    1110,
    567
  ],
  "grouped-pipeline-stages": [
    1180,
    394
  ],
  "photo-palette-picker": [
    1046,
    651
  ],
  "two-sided-hanging-pass": [
    981,
    764
  ],
  "glowing-segmented-breakdown": [
    850,
    600
  ],
  "voxel-lattice-with-inset-colors": [
    943,
    740
  ],
  "backup-timeline": [
    1046,
    503
  ],
  "split-halftone-and-false-color": [
    1338,
    573
  ],
  "two-ended-comparison-gauges": [
    1210,
    424
  ],
  "granular-landscape-medallion": [
    922,
    729
  ],
  "crop-map": [
    862,
    698
  ],
  "wall-of-tube-televisions": [
    1110,
    736
  ],
  "isometric-product-lineup": [
    1130,
    700
  ],
  "spun-metal-logo": [
    1118,
    604
  ],
  "transparent-transfer-tube": [
    948,
    628
  ],
  "tapered-cover-stack": [
    1160,
    497
  ],
  "foil-curtain": [
    1060,
    605
  ],
  "thermal-color-eddies": [
    1110,
    567
  ],
  "packed-threshold-circles": [
    1020,
    596
  ],
  "wired-desk-illustration": [
    1128,
    685
  ],
  "colored-edge-trails": [
    1010,
    646
  ],
  "coiled-ribbon-funnel": [
    807,
    735
  ],
  "radar-chart-with-paired-fader-banks": [
    1080,
    536
  ],
  "relief-map-with-miniature-landmarks": [
    1152,
    604
  ],
  "gouache-brush-reveal": [
    1040,
    768
  ],
  "twin-eyepiece-photo-viewer": [
    1088,
    649
  ],
  "panorama-from-separate-exposures": [
    1170,
    568
  ],
  "stitched-leather-pleats": [
    1110,
    567
  ],
  "iridescent-ripples-beneath-a-particle-field": [
    1110,
    567
  ],
  "stop-motion-ingredient-filling": [
    826,
    787
  ],
  "granules-on-shifting-dark-ridges": [
    1110,
    567
  ],
  "printed-silk-in-suspension": [
    947,
    699
  ],
  "illustrated-matching-cards-with-photo-backs": [
    1130,
    657
  ],
  "numbered-instrument-diagram": [
    1164,
    552
  ],
  "annotated-signal-traces": [
    1140,
    510
  ],
  "connected-point-cloud": [
    871,
    735
  ],
  "gap-chart-with-word-hatching": [
    1120,
    514
  ],
  "speech-bubbles-in-perspective": [
    954,
    703
  ],
  "architecture-diagram-with-inspection-points": [
    1170,
    575
  ],
  "capacity-comparison-with-shared-peaks": [
    1156,
    503
  ],
  "ink-separations": [
    724,
    834
  ],
  "opalescent-rim": [
    1024,
    706
  ],
  "scalloped-display-channel": [
    1115,
    514
  ],
  "pictogram-expansion": [
    1113,
    555
  ],
  "interlocking-shape-repeat": [
    1150,
    551
  ],
  "rippled-mirror-floor": [
    1278,
    730
  ],
  "carved-symbol-cube": [
    844,
    687
  ],
  "suspended-circle-comparison": [
    1080,
    550
  ],
  "rank-history-scrubber": [
    1144,
    528
  ],
  "photo-derived-logo-dissolve": [
    1160,
    638
  ],
  "bounce-lettering": [
    1120,
    550
  ],
  "integration-hub": [
    1100,
    680
  ],
  "perforated-pin-relief": [
    1100,
    560
  ],
  "rough-ink-contours": [
    880,
    737
  ],
  "grain-screened-portrait": [
    800,
    802
  ],
  "cut-paper-photo-splice": [
    815,
    845
  ],
  "halftone-overprint": [
    853,
    688
  ],
  "engraved-finish-selector": [
    998,
    680
  ],
  "signal-comparison": [
    1080,
    444
  ],
  "perforated-picture-overlay": [
    1275,
    767
  ],
  "illustrated-roster": [
    1244,
    474
  ],
  "broken-landscape-blocks": [
    1100,
    560
  ],
  "color-coded-rack-inventory": [
    1100,
    656
  ],
  "ink-registration": [
    940,
    630
  ],
  "twin-lines-on-illustrated-pedestals": [
    930,
    632
  ],
  "pictogram-comparison": [
    954,
    758
  ],
  "powder-relief": [
    1090,
    586
  ],
  "activity-calendar": [
    1050,
    396
  ],
  "paired-project-wheels": [
    1160,
    544
  ],
  "refracted-image-edges": [
    1290,
    567
  ],
  "masked-portrait-reveal": [
    1170,
    655
  ],
  "inflatable-fabric-symbols": [
    1144,
    644
  ],
  "symbol-brush-over-a-photograph": [
    1000,
    808
  ],
  "worn-video-sleeves": [
    1130,
    628
  ],
  "image-inside-a-cut-gemstone": [
    1011,
    757
  ],
  "marbled-pointer-wake": [
    1112,
    584
  ],
  "chrome-emblem-with-a-dot-scan": [
    1130,
    700
  ],
  "portrait-with-pigment-streaks": [
    846,
    815
  ],
  "wireframe-to-material-reveal": [
    1198,
    738
  ],
  "halftone-ink-developing-on-paper": [
    1154,
    732
  ],
  "stippled-gear-train": [
    844,
    701
  ],
  "motion-path": [
    878,
    516
  ],
  "registered-multi-format-photograph": [
    1231,
    819
  ],
  "grainy-stepped-interference-bands": [
    1110,
    567
  ],
  "radial-glass-loops": [
    1110,
    567
  ],
  "stepped-duotone-overprint": [
    1388,
    649
  ],
  "rounded-terrace-plinth": [
    1110,
    884
  ],
  "interwoven-light-tracks": [
    1080,
    607
  ],
  "course-shaped-color-tunnel": [
    1090,
    625
  ],
  "silhouette-fading-to-headlights": [
    1248,
    698
  ],
  "route-density-heatmap": [
    998,
    616
  ],
  "route-and-elevation": [
    1088,
    665
  ],
  "trend-comparison": [
    1160,
    565
  ],
  "street-route-emblem": [
    926,
    818
  ],
  "pointillist-still-life": [
    991,
    656
  ],
  "overlapping-frosted-lenses": [
    1110,
    567
  ],
  "product-breaking-the-frame": [
    1050,
    814
  ],
  "integration-paths-with-grouped-endpoints": [
    1170,
    650
  ],
  "paint-to-photo-conveyor": [
    1174,
    321
  ],
  "grab-to-switch": [
    1174,
    705
  ],
  "doodle-surround": [
    938,
    816
  ],
  "foreshortened-tile-field": [
    938,
    671
  ],
  "exploded-selection-schematic": [
    994,
    735
  ],
  "grouped-duration-scatter": [
    1120,
    573
  ],
  "hidden-line-viewer": [
    852,
    727
  ],
  "portrait-across-stacked-capsules": [
    724,
    748
  ],
  "looped-brush-texture": [
    1096,
    534
  ],
  "milestone-flag": [
    792,
    626
  ],
  "process-with-shared-inputs": [
    1198,
    391
  ],
  "daylight-dial": [
    964,
    565
  ],
  "falling-metric-discs": [
    1100,
    590
  ],
  "symbols-in-a-variable-dot-field": [
    1350,
    510
  ],
  "staggered-strip-boundary": [
    1201,
    675
  ],
  "diagonal-pools-of-soft-color": [
    1140,
    536
  ],
  "jointed-numerals": [
    1440,
    567
  ],
  "timeline-on-a-receding-spiral": [
    1120,
    568
  ],
  "rotating-layers-of-translucent-color": [
    1150,
    568
  ],
  "paths-turning-into-a-shared-stem": [
    1216,
    464
  ],
  "logo-matrix-turning-into-case-photos": [
    1110,
    554
  ],
  "flexible-contact-strip": [
    1160,
    461
  ],
  "bubble-gallery": [
    1120,
    650
  ],
  "a-trail-of-printed-labels": [
    1100,
    551
  ],
  "photographs-mixing-through-square-patches": [
    1056,
    620
  ],
  "a-photo-column-bends-out-of-an-index": [
    1150,
    647
  ],
  "twisted-stack-of-fine-ruled-planes": [
    964,
    565
  ],
  "image-hotspots": [
    1080,
    604
  ],
  "a-pool-of-light-drifting-in-from-the-edge": [
    1110,
    567
  ],
  "a-shower-of-decals-that-piles-up": [
    1100,
    592
  ],
  "photographic-markers-with-viewing-sectors": [
    1160,
    650
  ],
  "a-reactive-translucent-shell": [
    971,
    656
  ],
  "a-stack-of-slits-opening-into-full-width-images": [
    1046,
    684
  ],
  "site-readings": [
    1156,
    590
  ],
  "separated-map-data-layers": [
    967,
    689
  ],
  "regional-patchwork-with-landmark-silhouettes": [
    1072,
    659
  ],
  "tilted-portrait-behind-a-hinged-headline": [
    1140,
    625
  ],
  "emissive-dot-scoreboard": [
    1080,
    472
  ],
  "photographs-resolving-through-granular-edges": [
    1072,
    659
  ],
  "rotating-figure-in-a-coarse-bitmap": [
    940,
    910
  ],
  "pixel-trail-headline": [
    1000,
    475
  ],
  "growing-tubular-frame": [
    1150,
    551
  ],
  "inclined-orbits-with-transparent-beads": [
    1074,
    661
  ],
  "checker-reveal": [
    1130,
    571
  ],
  "liquid-metal-tile-contracting-into-a-bead": [
    958,
    679
  ],
  "oval-viewport-behind-a-patchwork-of-films": [
    1046,
    686
  ],
  "cover-discs-on-a-receding-track": [
    1144,
    552
  ],
  "construction-drawing-resolving-into-an-elevation": [
    1072,
    604
  ],
  "full-image-between-compressed-strips": [
    1120,
    551
  ],
  "a-lit-crop-within-a-dark-wide-shot": [
    1094,
    684
  ],
  "free-photo-field-with-anchored-expansion": [
    1128,
    665
  ],
  "portrait-stage-with-an-illustrated-middle-layer": [
    1188,
    626
  ],
  "split-texture-swatches-opening-into-a-product": [
    1160,
    650
  ],
  "artwork-reel-opening-into-a-flat-print": [
    995,
    697
  ],
  "a-perforated-print-opening-into-its-landscape": [
    1102,
    636
  ],
  "contour-gallery": [
    1156,
    588
  ],
  "composition-chart-with-a-subdivided-base": [
    856,
    625
  ],
  "milestones-on-a-glowing-path-in-perspective": [
    1144,
    685
  ],
  "share-ring-with-a-movable-outer-edge": [
    1160,
    536
  ],
  "inline-thumbnails-gathering-into-a-filmstrip": [
    1114,
    632
  ],
  "a-numeric-reading-surrounded-by-a-particle-ring": [
    820,
    710
  ],
  "illuminated-grid-registered-to-a-landscape": [
    1110,
    650
  ],
  "growth-sequence-anchored-at-one-stem": [
    925,
    681
  ],
  "brand-shapes-settling-into-columns": [
    1130,
    536
  ],
  "process-handoffs": [
    1271,
    582
  ],
  "a-dimensional-emblem-docking-into-a-smaller-slot": [
    1000,
    658
  ],
  "rolling-contour-of-fine-sample-bars": [
    1160,
    536
  ],
  "archival-photos-splitting-the-year": [
    1150,
    692
  ],
  "mirrored-comparison-with-offset-value-markers": [
    1144,
    552
  ],
  "a-portrait-opening-into-a-point-tunnel": [
    1056,
    644
  ],
  "suspended-wire": [
    1130,
    578
  ],
  "frosted-art-gallery": [
    1130,
    658
  ],
  "light-passing-between-photographed-objects": [
    1230,
    609
  ],
  "a-local-eddy-in-a-misty-photograph": [
    1118,
    569
  ],
  "contour-reveal": [
    1080,
    593
  ],
  "cube-index": [
    960,
    743
  ],
  "a-specimen-emerging-from-a-field-of-objects": [
    1088,
    663
  ],
  "linked-floor-plan-and-exploded-level-view": [
    1120,
    650
  ],
  "translucent-fins-crossing-a-section-seam": [
    1024,
    617
  ],
  "a-photo-sphere-seen-from-both-sides": [
    1084,
    743
  ],
  "logo-globe-to-rows": [
    900,
    706
  ],
  "an-iridescent-wake-on-brushed-pigment": [
    1110,
    567
  ],
  "objects-circulating-around-a-cutout-portrait": [
    566,
    651
  ],
  "braided-loop-of-repeated-ceramic-pieces": [
    872,
    744
  ],
  "product-still-lifes-sharing-one-reflective-surface": [
    1080,
    630
  ],
  "loose-object-field-with-a-lift-into-detail": [
    1070,
    640
  ],
  "cutouts-on-a-flexible-strip-of-color-samples": [
    1190,
    536
  ],
  "portrait-editions-with-a-personal-graphic-score": [
    1120,
    563
  ],
  "film-still-index": [
    1188,
    597
  ],
  "a-thumbnail-grid-unfurling-into-a-curved-ribbon": [
    1114,
    625
  ],
  "portrait-roster": [
    1198,
    570
  ],
  "a-split-reel-alternating-prints-and-proofs": [
    1032,
    562
  ],
  "hinged-picture-rail-with-receding-ends": [
    1144,
    549
  ],
  "countermoving-rows-of-photos-and-figures": [
    1260,
    461
  ],
  "vertical-poster-reel-with-an-ambient-color-field": [
    1052,
    684
  ],
  "event-ticket": [
    1080,
    536
  ],
  "extruded-lettering-built-from-fine-contours": [
    1280,
    481
  ],
  "partner-shortlist": [
    934,
    610
  ],
  "print-loupe": [
    992,
    670
  ],
  "spot-color-in-a-drawn-work-scene": [
    1150,
    712
  ],
  "team-roles-threaded-to-surrounding-portraits": [
    1118,
    698
  ],
  "workflow-with-revisions": [
    1126,
    588
  ],
  "parallel-process-diagrams-with-aligned-explanations": [
    1190,
    582
  ],
  "fill-gauge-cut-to-an-object-silhouette": [
    1060,
    473
  ],
  "animated-emblems-with-a-common-circular-mask": [
    814,
    742
  ],
  "a-mark-pulled-apart-as-a-construction-drawing": [
    1037,
    665
  ],
  "halftone-clouds-with-a-light-brush-behind-a-symbol": [
    1110,
    567
  ],
  "radial-name-index-with-a-central-image": [
    916,
    782
  ],
  "individual-portrait-badges-with-die-cut-edges": [
    892,
    424
  ],
  "a-wide-moving-slit-opening-into-a-full-photograph": [
    1216,
    588
  ],
  "an-open-arc-of-prints-closing-into-a-file": [
    1156,
    634
  ],
  "kaleidoscope-made-from-photographic-cutouts": [
    739,
    733
  ],
  "a-pixel-edge-shedding-and-catching-blocks": [
    1232,
    304
  ],
  "a-bunch-of-swinging-key-tags": [
    1017,
    755
  ],
  "genre-names-surrounded-by-matching-covers": [
    1065,
    642
  ],
  "ingredient-patterns-emerging-behind-packages": [
    1252,
    523
  ],
  "filaments-focused-through-a-stack-of-lenses": [
    852,
    682
  ],
  "round-trips-on-unequal-signal-paths": [
    1144,
    528
  ],
  "size-comparison": [
    1440,
    530
  ],
  "luminous-particles-along-solid-edges": [
    1248,
    321
  ],
  "linked-pools-of-active-units": [
    1100,
    575
  ],
  "radial-profiles": [
    1140,
    348
  ],
  "slotted-plates-with-assembly-labels": [
    1144,
    612
  ],
  "three-way-intersection-with-an-outer-process": [
    798,
    686
  ],
  "a-skyline-with-connections-under-the-ground": [
    1076,
    414
  ],
  "layered-valley-with-a-clear-center": [
    1150,
    567
  ],
  "a-drawn-timeline-with-nested-repeats": [
    1084,
    474
  ],
  "offset-display-samples-on-a-shared-baseline": [
    1198,
    572
  ],
  "a-shallow-ribbon-cradling-product-cutouts": [
    1390,
    650
  ],
  "type-index": [
    680,
    690
  ],
  "tracking-eyes": [
    848,
    402
  ],
  "a-brush-exposing-two-scales-of-check": [
    1113,
    584
  ],
  "a-patchwork-balloon-tied-to-one-point": [
    1440,
    958
  ],
  "a-refractive-sphere-around-a-cutout": [
    1174,
    651
  ],
  "staggered-word-built-from-raised-keys": [
    970,
    707
  ],
  "a-liquid-peephole-spanning-a-page-seam": [
    1046,
    617
  ],
  "video-transition-through-a-moving-glyph-band": [
    1198,
    697
  ],
  "an-action-portrait-with-cut-paper-accents": [
    525,
    753
  ],
  "slide-rail": [
    1134,
    632
  ],
  "a-mirrored-frame-of-illustrated-process-steps": [
    1440,
    1100
  ],
  "an-illuminated-patch-moving-over-a-route-map": [
    1130,
    657
  ],
  "a-drawing-appearing-on-an-illustrated-desk": [
    1073,
    645
  ],
  "a-stream-of-stipples-rolling-into-a-vortex": [
    1048,
    614
  ],
  "a-family-of-prints-made-from-one-texture": [
    1188,
    604
  ],
  "sliced-repetitions-at-the-edge-of-a-wordmark": [
    1156,
    617
  ],
  "photo-light-well": [
    1110,
    567
  ],
  "weighted-comparison": [
    1440,
    989
  ],
  "an-exploded-architectural-stack-with-side-notes": [
    1440,
    1140
  ],
  "a-mark-surrounded-by-its-earlier-versions": [
    1118,
    641
  ],
  "a-miniature-facility-on-an-isometric-grid": [
    1130,
    739
  ],
  "loop-range-dial": [
    1118,
    631
  ],
  "screenshot-spotlight": [
    968,
    697
  ],
  "a-silhouette-built-from-leaning-oval-strokes": [
    932,
    650
  ],
  "a-plume-of-points-collecting-into-wavefronts": [
    1110,
    591
  ],
  "a-mark-woven-from-columns-of-tiny-symbols": [
    766,
    766
  ],
  "an-expanding-spiral-typeset-one-glyph-at-a-time": [
    850,
    854
  ],
  "color-grading-window-over-a-subdued-full-frame": [
    1188,
    663
  ],
  "interrupted-spectral-rings-in-shallow-focus": [
    1110,
    567
  ],
  "a-cover-casting-stepped-echoes": [
    1032,
    628
  ],
  "a-frosted-silhouette-holding-small-objects": [
    679,
    561
  ],
  "photo-mosaic": [
    1100,
    526
  ],
  "product-lineup": [
    1198,
    564
  ],
  "a-device-paired-with-an-oversized-relief-symbol": [
    1380,
    526
  ],
  "a-short-echo-of-displaced-photo-fragments": [
    1161,
    648
  ],
  "transparent-cylindrical-bands-of-type": [
    1032,
    842
  ],
  "a-pointer-carrying-a-miniature-image-mosaic": [
    1042,
    655
  ],
  "flexible-rules-following-a-table-row": [
    1096,
    546
  ],
  "a-torn-patch-of-photographic-negative": [
    871,
    761
  ],
  "aerial-hotspots-with-moving-cloud-cover": [
    1152,
    686
  ],
  "a-photographic-edge-becoming-a-wipe": [
    1161,
    677
  ],
  "partner-tiles-with-open-slots-at-the-edges": [
    1440,
    536
  ],
  "edge-lit-relief-behind-a-wordmark": [
    1020,
    780
  ],
  "logo-wall-clearing-around-live-text": [
    1188,
    528
  ],
  "a-cutout-threaded-through-a-number": [
    1094,
    528
  ],
  "a-physical-cover-turning-over-a-matching-scene": [
    1100,
    700
  ],
  "torn-fibers-between-two-surfaces": [
    1165,
    653
  ],
  "product-cutouts-with-attached-readings": [
    1118,
    600
  ],
  "screen-layers-meeting-along-a-tilted-plane": [
    1095,
    672
  ],
  "halftone-portraits-dissolving-into-square-cells": [
    739,
    727
  ],
  "a-staggered-braid-of-repeating-silhouettes": [
    1160,
    550
  ],
  "overlapping-pictograms-with-a-shared-spectrum": [
    1030,
    302
  ],
  "liquid-light-inside-a-dark-emblem": [
    879,
    657
  ],
  "stepped-image-reveal": [
    1120,
    646
  ],
  "one-source-feeding-comparable-stacks": [
    1050,
    646
  ],
  "hanging-sample-rack": [
    932,
    728
  ],
  "a-current-dividing-around-a-dark-core": [
    1110,
    567
  ],
  "a-diagonal-pulse-through-a-field-of-needles": [
    1160,
    575
  ],
  "alternating-solid-and-clear-links-under-tension": [
    576,
    720
  ],
  "composition-shown-as-a-row-of-bent-fins": [
    1046,
    546
  ],
  "metallic-range-glyphs": [
    1110,
    528
  ],
  "ranked-logos-with-tied-positions-and-inline-measures": [
    854,
    561
  ],
  "a-light-ring-with-a-defocused-near-edge": [
    1110,
    567
  ],
  "kinetic-wordmark": [
    1150,
    407
  ],
  "route-predictions-over-an-isometric-junction": [
    1090,
    640
  ],
  "sensor-returns-around-a-top-down-object": [
    895,
    690
  ],
  "a-film-contact-sheet-in-a-round-opening": [
    840,
    756
  ],
  "a-media-wall-with-nested-demonstrations": [
    1144,
    764
  ],
  "integrations-seen-through-a-rippled-lens": [
    1146,
    664
  ],
  "pointer-flock-meeting-a-photographed-gesture": [
    1440,
    508
  ],
  "chapter-progress-around-a-cropped-sphere": [
    1174,
    546
  ],
  "voxel-core-with-outward-signal-cones": [
    1100,
    690
  ],
  "light-leaking-between-diagonal-cuts": [
    1110,
    567
  ],
  "poster-archive": [
    1026,
    713
  ],
  "historical-series-splitting-into-forecasts": [
    1073,
    523
  ],
  "directly-labeled-learning-curves": [
    1000,
    497
  ],
  "a-fan-with-a-continuous-color-sequence": [
    1130,
    533
  ],
  "a-streak-continuing-through-a-printed-surface": [
    982,
    705
  ],
  "fine-wave-bundles-crossing-above-a-baseline": [
    1150,
    493
  ],
  "listening-wheel": [
    866,
    616
  ],
  "product-labels": [
    1140,
    815
  ],
  "variable-share-caps-on-daily-bars": [
    1040,
    480
  ],
  "a-beam-spreading-onto-a-curved-floor": [
    1043,
    557
  ],
  "blind-emboss": [
    970,
    538
  ],
  "contribution-comparison": [
    990,
    545
  ],
  "an-embossed-watermark-made-from-bent-rules": [
    1113,
    640
  ],
  "a-doodle-flowchart-with-loops-and-shared-forks": [
    864,
    651
  ],
  "a-moving-group-of-named-pointers": [
    1440,
    815
  ],
  "a-process-diagram-on-two-interlacing-bands": [
    1160,
    388
  ],
  "a-sequence-of-transparent-frames-on-one-photograph": [
    1156,
    666
  ],
  "a-reel-alternating-real-device-silhouettes": [
    1144,
    442
  ],
  "a-fine-point-mesh-folding-over-the-page": [
    1130,
    493
  ],
  "an-anomaly-isolated-on-a-quiet-sparkline": [
    1024,
    322
  ],
  "a-timing-waterfall-with-nested-event-ticks": [
    1007,
    491
  ],
  "cascading-windows-with-an-exposed-title-on-each-layer": [
    976,
    675
  ],
  "a-split-flap-board-for-live-totals": [
    1160,
    524
  ],
  "trade-off-plot-with-directly-labeled-marks": [
    1012,
    604
  ],
  "duotone-print-flow": [
    980,
    675
  ],
  "machined-icons-in-a-common-dark-housing": [
    1074,
    447
  ],
  "illustrated-launches-over-a-curved-horizon": [
    1072,
    814
  ],
  "an-illustrated-operator-with-routed-connections": [
    1160,
    772
  ],
  "a-dry-charcoal-stroke-linking-two-pieces-of-media": [
    1188,
    665
  ],
  "patch-cables-between-photographed-devices": [
    1188,
    611
  ],
  "grouped-port-labels-under-a-pair-of-views": [
    1024,
    420
  ],
  "a-family-of-miniature-instrument-readouts": [
    1080,
    585
  ],
  "connection-recipes-drawn-from-shared-parts": [
    1160,
    650
  ],
  "waveform-with-measured-phase-intervals": [
    1140,
    510
  ],
  "enamel-badge-lineup": [
    1440,
    864
  ],
  "tangent-visualizer": [
    840,
    520
  ],
  "pixel-trend-comparison": [
    1120,
    545
  ],
  "sparse-concurrent-task-field": [
    1178,
    366
  ],
  "paired-contributor-rails-around-live-totals": [
    1230,
    470
  ],
  "a-traveling-highlight-across-the-parts-of-a-product": [
    1216,
    688
  ],
  "turntable-with-fixed-macro-views": [
    1144,
    602
  ],
  "staggered-metrics-on-a-halftone-path": [
    1094,
    552
  ],
  "notes-in-the-margins": [
    1140,
    568
  ],
  "dappled-shade-on-a-solid-color-surface": [
    1150,
    553
  ],
  "luminous-portrait-emblems-with-foreground-details": [
    566,
    634
  ],
  "a-receding-vault-of-spectral-arcs": [
    1110,
    567
  ],
  "a-physical-dial-coupled-to-a-photographic-sample": [
    1084,
    624
  ],
  "flow-ribbons-with-illuminated-junctions": [
    1084,
    602
  ],
  "cropped-engravings-on-split-ink-grounds": [
    1252,
    544
  ],
  "full-bleed-photograph-settling-inside-a-frame": [
    1156,
    673
  ],
  "a-selected-thumbnail-extending-into-a-device": [
    1144,
    552
  ],
  "screen-portfolio": [
    1062,
    619
  ],
  "numerals-built-with-interchangeable-pictograms": [
    1110,
    445
  ],
  "a-series-of-figures-enclosed-by-subject-outlines": [
    1084,
    474
  ],
  "wave-fronts-projected-around-a-central-object": [
    1104,
    674
  ],
  "a-radial-current-of-directional-symbols": [
    1160,
    480
  ],
  "route-index": [
    1150,
    536
  ],
  "product-ripple": [
    1080,
    648
  ],
  "photo-passage": [
    1148,
    746
  ],
  "product-availability": [
    864,
    550
  ],
  "travel-time-islands-around-multiple-origins": [
    972,
    624
  ],
  "raw-route-and-street-matched-path": [
    963,
    638
  ],
  "painted-map-dissolving-into-paper-at-the-edge": [
    1024,
    808
  ],
  "chord-diagram-with-weighted-sectors": [
    924,
    709
  ],
  "a-scatterplot-regrouping-into-bubble-clusters": [
    1082,
    659
  ],
  "equal-area-tile-cartogram": [
    978,
    666
  ],
  "a-zoomable-sunburst-with-a-persistent-parent": [
    854,
    739
  ],
  "a-radial-network-of-document-thumbnails": [
    916,
    778
  ],
  "a-media-reel-inside-hand-drawn-housings": [
    1156,
    546
  ],
  "illustrated-characters-entering-through-objects": [
    1280,
    664
  ],
  "reading-glass": [
    1110,
    533
  ],
  "a-winding-channel-through-fields-of-type": [
    968,
    613
  ],
  "twilight-bands-with-a-rising-star-field": [
    1110,
    567
  ],
  "a-figure-conducting-a-disassembled-wordmark": [
    1440,
    780
  ],
  "chapter-dial": [
    1130,
    485
  ],
  "light-following-the-reach-of-a-subject": [
    1024,
    685
  ],
  "material-swatches-shaped-by-their-own-stiffness": [
    988,
    705
  ],
  "portrait-charts": [
    1183,
    687
  ],
  "a-halftone-reveal-that-holds-the-subject-in-light": [
    934,
    669
  ],
  "milestone-strand": [
    1080,
    350
  ],
  "threaded-paths-through-a-translucent-plate": [
    759,
    769
  ],
  "a-curtain-of-linked-objects-at-varying-focus": [
    1150,
    536
  ],
  "cutout-lettering": [
    840,
    760
  ],
  "a-color-index-built-from-overlapping-file-tabs": [
    1156,
    588
  ],
  "pulling-back-from-one-unit-to-a-full-array": [
    1198,
    697
  ],
  "etched-photo": [
    1150,
    567
  ],
  "a-paired-sound-comparison-on-one-waveform": [
    1080,
    465
  ],
  "an-over-and-under-weave-on-a-curved-sleeve": [
    1110,
    567
  ],
  "a-landscape-pulling-back-into-a-moving-contact-sheet": [
    1115,
    648
  ],
  "a-central-material-loupe-surrounded-by-products": [
    1006,
    690
  ],
  "a-wipe-of-overlapping-rounded-strokes": [
    1097,
    655
  ],
  "a-family-of-gradient-illustrations-with-inked-side-face": [
    1270,
    488
  ],
  "paired-photographic-seams-moving-in-opposite-directions": [
    1200,
    744
  ],
  "six-inward-facing-screens-around-a-clear-center": [
    1220,
    778
  ],
  "a-device-pair-inside-a-marker-stroke": [
    1130,
    749
  ],
  "a-series-of-miniature-shortcut-diagrams": [
    1206,
    385
  ],
  "a-band-of-light-bending-around-a-dark-opening": [
    1110,
    567
  ],
  "a-twisting-chain-of-closely-packed-editions": [
    1270,
    692
  ],
  "screen-light-spilling-onto-a-reading-surface": [
    1012,
    758
  ],
  "a-tabletop-group-with-long-shadows-from-a-shared-light": [
    1216,
    912
  ],
  "a-luminous-seam-between-dark-planes": [
    1250,
    497
  ],
  "app-tiles-as-miniature-stages-for-illustrated-actions": [
    1118,
    674
  ],
  "objects-spilling-into-a-shaped-boundary": [
    1148,
    526
  ],
  "waterline-reveal": [
    1080,
    568
  ],
  "a-dispersed-conversation-of-portraits-and-replies": [
    1277,
    621
  ],
  "photo-conversation": [
    840,
    808
  ],
  "one-continuous-illustration-across-two-devices": [
    1316,
    850
  ],
  "product-pairing": [
    1370,
    723
  ],
  "an-overlapping-deck-of-illustrated-categories": [
    1160,
    678
  ],
  "tall-image-shutters-linked-to-a-panorama": [
    1320,
    750
  ],
  "a-portrait-pieced-together-from-related-works": [
    938,
    594
  ],
  "a-balanced-tower-of-rotated-product-views": [
    784,
    944
  ],
  "reflected-light-arcs-on-a-textured-tabletop": [
    1156,
    684
  ],
  "a-metric-held-inside-a-product-opening": [
    878,
    644
  ],
  "a-transparent-product-drawing-in-one-ink": [
    825,
    876
  ],
  "an-illustrated-balancing-act-for-integrations": [
    848,
    917
  ],
  "a-continuous-wire-path-through-an-isometric-cube": [
    619,
    657
  ],
  "charm-picker": [
    1292,
    544
  ],
  "a-spiral-printed-on-a-fixed-grid-of-luminous-marks": [
    1080,
    664
  ],
  "layout-material-studies": [
    1440,
    864
  ],
  "layout-instrument-guide": [
    1440,
    900
  ],
  "layout-travel-notes": [
    1440,
    916
  ],
  "layout-mix-desk": [
    1440,
    864
  ],
  "layout-collection-index": [
    1440,
    870
  ],
  "layout-shortcut-showcase": [
    1440,
    880
  ],
  "layout-dance-weekend": [
    1440,
    875
  ],
  "layout-motion-essay": [
    1440,
    875
  ],
  "layout-painting-explorer": [
    1440,
    880
  ],
  "layout-photo-palette": [
    1440,
    868
  ],
  "layout-turntable-specifications": [
    1440,
    790
  ],
  "layout-subtitle-delivery": [
    1440,
    700
  ],
  "layout-field-studies": [
    1440,
    875
  ],
  "layout-poster-club": [
    1440,
    880
  ],
  "layout-proof-review": [
    1440,
    790
  ],
  "layout-postcard-press": [
    1440,
    875
  ],
  "layer-counter": [
    770,
    670
  ]
}
function react(id,title,code){
  const [width,height]=sizes[id] || [760,400]
  const low=Math.min(Math.round(height*.79),id==='inline-symbols'?56:id==='visual-bento'?500:218)
  const size=id.startsWith('layout-')?"width:'100%', minHeight:'min(84svh, 900px)', height:'clamp(580px, 85svh, 900px)'":id==='inline-symbols'?"width:'min(100%, "+width+"px)', height:'"+height+"px'":"width:'100%', aspectRatio:'"+width+" / "+height+"', minHeight:'"+low+"px', maxHeight:'"+Math.round(height*1.35)+"px'"

  return `'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { mount, type Options } from './designs/${id}/index.mjs'
import { example } from './example'
import './fonts/fonts.css'
import './designs/${id}/style.css'

export type { Options }
export { example }

export interface Props {
  options?: Partial<Options>
  style?: CSSProperties
  className?: string
}

/** Pass a stable options object. A change remounts this instance and clears its old listeners. */
export default function ${title}({ options = example, className, style }: Props) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current
    if (!element) return
    const remove = mount(element, { ...example, ...options })
    return () => { remove() }
  }, [options])
  return <div ref={host} data-component="${code}" className={className} style={{ ${size}, position:'relative', ...style }} />
}
`
}

// Single modules load directly. Only linked layouts need a local import map.
function standalone(id,files,example,src){
  const map={},seen=new Set()
  function css(key){
    if(seen.has(key))return ''
    seen.add(key)
    return text(files.get(key)).replace(/@import\s*['"]([^'"]+)['"];?/g,(_,s)=>css(resolve(key,s)))
      .replace(/url\(["']\.\/([a-z0-9-]+\.woff2)["']\)/g,(_,s)=>'url("'+asData(files.get('fonts/'+s),'font/woff2')+'")')
  }
  for(const [key,body] of files)if(key.endsWith('.mjs')){
    const code=text(body).replace(imports,(all,relative)=>all.replace(relative,'@study/'+resolve(key,relative)))
    map['@study/'+key]=asData(code,'text/javascript')
  }
  const single=Object.keys(map).length===1
  const moduleName='@study/designs/'+id+'/index.mjs'
  const embedded=replace(example,s=>mediaKey.test(s)?asData(files.get(s),contentType(s)):s)
  const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c')
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${src.name.replaceAll('&','&amp;').replaceAll('<','&lt;')}</title>
<style>html,body,#root{width:100%;height:100%;margin:0;overflow:hidden}#root{position:relative;isolation:isolate}body{font-family:"Inter Tight",sans-serif}button,input,textarea,select{font:inherit}
${css('fonts/fonts.css')}
${css('designs/'+id+'/style.css')}
</style>
${single?'':'<script type="importmap">'+safe({imports:map})+'</script>'}
</head><body><main id="root" data-component="${src.reviewId}"></main>
<script type="application/json" id="options">${safe(embedded)}</script>
<script type="module">
import { mount } from ${safe(single?map[moduleName]:moduleName)}
const options=JSON.parse(document.getElementById('options').textContent)
const release=mount(document.getElementById('root'),options)
addEventListener('pagehide',event=>{if(!event.persisted)release()})
</script></body></html>
`
}

function instructions(id,name,s,credits){
  const list=credits.flatMap(c=>[c,...(c.underlying||[])]).map(c=>'- '+c.file+' · '+c.creator+' · ['+c.license+']('+c.licenseUrl+') · [original]('+c.source+')').join('\n')
  return [
    '# '+s.name,'',s.interaction,'',s.adaptation,'',
    '## Try it locally','',
    'Open `preview.html` directly. Its images and fonts are embedded. This file is a snapshot of the exported options.',
    'For an editable web project, serve this directory as a static folder and open `index.html`. Edit `example.json` and refresh.',
    '','## React and Next.js','',
    'Copy this directory into your project. The examples below assume the folder is called `'+id+'` and sits next to the file importing it. Change the path to your actual folder name.',
    '',
    'A page or server component can pass serializable overrides directly. Omit `options` for the supplied example.',
    '',
    '```tsx',
    "import "+name+" from './"+id+"/Component'",
    '',
    'export default function Page() {',
    '  return <'+name+' />',
    '}',
    '```',
    '',
    'For a nested edit, callback or browser event, put this small wrapper in its own file. Keep the client directive at the top. Read `example` inside the client wrapper so its bundled media paths and object values are available when you spread them.',
    '',
    '```tsx',
    "'use client'",
    "import "+name+", { example, type Options } from './"+id+"/Component'",
    '','const options: Options = { ...example }','','export default function Adapted() {',
    '  return <'+name+' options={options} />','}','```','',
    'Edit the typed sample in `example.ts` or provide your own options. Replace local artwork with public URLs when supplying your own media. Keep the options reference stable to preserve the current interaction. The default component fits its sample proportions. Override its width, height, minHeight and maxHeight with the `style` prop when embedding it. If your framework restricts global CSS imports, move the two CSS imports from `Component.tsx` to its root entry.',
    '','## Plain JavaScript','',
    'Load `fonts/fonts.css` and `designs/'+id+'/style.css`, then import `mount` from `designs/'+id+'/index.mjs`. Call `const remove = mount(element, options)` and call `remove()` before replacing the content. The options contract lives beside the module.',
    '','## Reference','',
    '['+s.source+']('+s.url+') · '+s.section+' · observed '+s.observed,
    ...(s.reference?['','['+s.sourceLabel+']('+s.reference+')'+(s.award?' · '+s.award:'')]:[]),
    '','## Media','',
    'The implementation is independent. The reference site’s artwork and code are excluded. Replace sample media and copy before shipping a client project. Font licenses are under `fonts/`. The MIT license covers the implementation. Each example image retains its own terms.',
    '',list||'No external sample images are needed.',''
  ].join('\n')
}

// Normalize required collections before rebasing a preview or collecting its assets.
// An intentional empty optional collection stays empty.
export function bindLists(input,defaults,lists){
  if(!lists||!input||typeof input!=='object')return input
  const result={...input}
  for(const [key,[least]] of Object.entries(lists)){
    const value=input[key]
    if(least>0&&(!Array.isArray(value)||value.length<least)&&Array.isArray(defaults[key]))result[key]=structuredClone(defaults[key])
  }
  return result
}
export async function bundle(id,config,read){
  if(!/^[a-z][a-z0-9-]+$/.test(id))throw Error('Invalid template ID')
  const files=new Map()
  const load=async file=>{
    if(!files.has(file))files.set(file,bytes(await read(file)))
    return text(files.get(file))
  }
  const entry='designs/'+id+'/'
  const source=JSON.parse(await load(entry+'source.json'))
  if(!/^[ACLMNRV]\d{2,3}$/.test(source.reviewId))throw Error('Missing component ID')
  files.set('SKILL.md',bytes(await read(entry+'SKILL.md')))
  const original=JSON.parse(text(await read(entry+'example.json')))
  const example=config?bindLists(config,original,source.lists):original
  async function walk(file){
    if(!moduleKey.test(file))throw Error('Unsupported module '+file)
    if(files.has(file))return
    const body=await load(file)
    for(const [,dep] of body.matchAll(imports))await walk(resolve(file,dep))
    if(file.endsWith('/index.mjs')){
      const base=file.slice(0,-9)
      await walk(base+'index.d.mts')
      await load(base+'source.json')
    }
  }
  await walk(entry+'index.mjs')
  await walk(entry+'style.css')
  const fonts=text(await read('fonts/fonts.css')).trim().split(/\r?\n/)
  const allText=Array.from(files.values(),text).join(' ')+json(example)
  const keep=fonts.filter(line=>{
    const fam=line.match(/font-family:"([^"]+)"/)?.[1]
    return fam&&(fam==='Inter Tight'||allText.includes(fam))
  })
  for(const line of keep){
    const file=line.match(/\.\/([a-z0-9-]+\.woff2)/)?.[1]
    if(!file)throw Error('Unknown font filename')
    const name=file.split('-latin-')[0]
    files.set('fonts/'+file,await read('fonts/'+file))
    await load('fonts/'+name+'-OFL.txt')
  }
  files.set('fonts/fonts.css',keep.join('\n')+'\n')
  const photos=new Set(),mine=new Map(),credits=[],groups=new Map()
  const options=replace(example,s=>{
    if(mediaKey.test(s))photos.add(s)
    else if(s.startsWith('media/'))throw Error('Invalid media path')
    else if(s.startsWith('data:audio/')){
      if(mine.has(s))return mine.get(s)
      const m=audioData.exec(s)
      if(!m)throw Error('Use WAV or MP3 audio')
      const file='media/uploads/audio-'+(mine.size+1)+(m[1]==='mpeg'?'.mp3':'.wav')
      files.set(file,Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)))
      mine.set(s,file)
      return file
    }
    else if(s.startsWith('data:image/')){
      if(mine.has(s))return mine.get(s)
      const m=imageData.exec(s)
      if(!m)throw Error('Please use PNG, WebP, JPG or AVIF uploads')
      const file='media/uploads/photo-'+(mine.size+1)+'.'+m[1]
      files.set(file,Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)))
      mine.set(s,file)
      return file
    }
    return s
  })
  for(const src of photos){
    const folder=src.slice(0,src.lastIndexOf('/')+1)
    if(!groups.has(folder))groups.set(folder,JSON.parse(text(await read(folder+'credits.json'))))
    const record=groups.get(folder).find(c=>folder+c.file===src)
    if(!record)throw Error('Missing credit for '+src)
    const {modelSource,...credit}=record
    if(modelSource&&/^[a-z0-9-]+\.py$/.test(modelSource.file)&&typeof modelSource.body==='string'){
      files.set('models/'+modelSource.file,modelSource.body)
    }
    credits.push({...credit,file:src});files.set(src,await read(src))
  }
  files.set('LICENSE.txt',await read('studio/LICENSE.txt'))
  files.set('credits.json',json(credits))
  const notices=Array.from(new Set(credits.flatMap(c=>[c,...(c.underlying || [])]).map(row=>row.notice).filter(Boolean)))
  if(notices.length)files.set('THIRD-PARTY-NOTICES.txt',notices.join('\n\n---\n\n')+'\n')
  const name=styleName(id)
  files.set('Component.tsx',react(id,name,source.reviewId))
  files.set('styles.d.ts',"declare module '*.css'\n")
  files.set('example.json',json(options))
  // Only rewrite complete media string literals. Never interpolate user copy into code.
  const typed=json(options).replace(/"media\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|png|jpe?g|avif|wav|mp3)"/gi,(literal,pos,input)=>{
    if(input[pos-1]==='\\'||input[pos+literal.length]===':')return literal
    return 'new URL("./'+literal.slice(1,-1)+'", import.meta.url).href'
  })
  files.set('example.ts',"import type { Options } from './"+entry+"index.mjs'\n\nexport const example: Options = "+typed)
  files.set('preview.html',standalone(id,files,options,source))
  files.set('index.html',`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${id}</title>
  <link rel="stylesheet" href="./fonts/fonts.css">
  <link rel="stylesheet" href="./${entry}style.css">
  <style>html,body,main{margin:0;height:100%}main{position:relative;isolation:isolate}body{font-family:"Inter Tight",sans-serif}button,input,textarea,select{font:inherit}</style>
</head>
<body>
  <main data-component="${source.reviewId}"></main>
  <script type="module">
    import { mount } from './${entry}index.mjs'
    const options = await fetch('./example.json').then(response => response.json())
    const remove = mount(document.querySelector('main'), options)
    addEventListener('pagehide', event => { if (!event.persisted) remove() })
  </script>
</body>
</html>
`)
  files.set('README.md',instructions(id,name,source,credits))
  const result=new Map()
  for(const [key,value] of files)result.set(key,bytes(value))
  return result
}
