# Hinge

Compare how much passage a folding door leaves and how far its hinges swing out. The moving dimension follows the leading stile, including when travel reverses. For a fixed specification table, a dimensioned drawing is enough.

Use the main element from demo.html, including its palette, fieldsets and data attributes. Give each copy its own radio name and matching slider ID and label. Load hinge.css and call `mount(root, {locale: 'en-GB'})` from hinge.mjs. The locale is optional. Change the initial panel count, width and opening in the inputs. Set translated toggle text in data-open and data-close.

The returned function removes the drawing, listeners and pending animation. Return it directly from a React effect. Native controls retain their values. Reduced motion applies immediately, even during travel.

The model assumes paired leaves stacking left, 72 mm per folded leaf and a 2,300 mm tall frame. Panel width measures between hinge centres. The frame adds 200 mm to the total leaf width. Clear opening equals travel fraction times leaf count times the difference between panel width and 72 mm. Fold depth measures perpendicular hinge displacement from the track. Values round to the nearest millimetre.

These are comparison dimensions. Verify installation tolerances, hardware and required clearances with the door supplier before ordering. No data leaves the page.
