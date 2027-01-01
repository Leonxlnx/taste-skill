# Karo assembly

The sample frames are original transparent images from the Karo 3D scene in the Taste V3 examples. The scene uses procedural geometry and materials, an orthographic camera, four parts and physical light transport. The opening is animated in three dimensions. There are no sourced watch photographs or customer assets.

The example serves the same baked sequence that the Karo website packs into its mobile WebP file. The individual stills have been separated from that sequence without re-encoding. All fifty-five images use the same camera, canvas and transparent background. The sample is covered by LICENSE.txt.

In a source checkout, the recipe is in `examples/v3/production/karo/bakery.py` and the live sequence is driven by `examples/v3/sites/karo/inside.mjs`. Integrating the exported component does not require Blender or an image-generation service. A new photographed sequence works with the same component. See SKILL.md for camera, image registration and accessibility requirements.
