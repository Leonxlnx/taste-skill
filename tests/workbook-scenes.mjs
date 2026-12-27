// node tests/workbook-scenes.mjs
// Test recommendations without a browser. Real gesture tests run against local builds.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { sceneFor, scenes, sceneResult } from '../skills/taste-skill/assets/workbook/scenes.mjs'
import { sceneFiles } from '../skills/taste-skill/assets/workbook/scene-files.mjs'

const table=[
  ["autosave","Keep the draft after an offline save fails.","ui",1],
  ["autosave","Rette die Notiz beim Speichern im Offline-Modus.","work",1],
  ["autosave","Fix the offline autosave that clears the draft.","ui",1],
  ["","Restore a connection to an offline account.","ui",1],
  ["","Fix the offline draft save in a video game.","ui",1],
  ["","Keep the editor draft visible offline.","ui",1],
  ["","Save the draft offline.","ui",1],
  ["presscheck","Correct the red ink offset and pull a proof.","work",1],
  ["presscheck","Behebe den Versatz der Farbplatte im Probedruck.","ui",1],
  ["presscheck","Check the lithograph registration marks before exporting a proof.","work",2],
  ["","Upload the printing proof.","work",1],
  ["","Check the offset price for the new printing proof.","work",1],
  ["","Adjust the printing registration marks.","photo",2],
  ["proofglass","Compare details in two lithographs with a loupe.","work",2],
  ["proofglass","Vergleiche die Stempel der beiden Plakate unter der Lupe.","photo",2],
  ["proofglass","Magnify corresponding lines in the prints.","work",2],
  ["","Magnify one detail in a poster.","work",1],
  ["","Compare detail in two prints.","work",2],
  ["","Compare print details under the loupe in a camera manual.","work",2],
  ["recut","Keep the subject in view across photo crops for three formats.","photo",3],
  ["recut","Wähle den Fokus für die Bildausschnitte auf Plakat und Eintrittskarte.","work",3],
  ["recut","Reframe the photo around a face in two sizes.","ui",3],
  ["","Crop photos for social media.","photo",3],
  ["coverprint","Crop photos around a face for a magazine cover in two sizes.","work",5],
  ["","Keep the subject in view across photo crops for three formats.","photo",1],
  ["sunroom","Choose the time of day when the bench is in shade.","work",1],
  ["sunroom","Ändere die Uhrzeit und prüfe den Schatten auf der Bank.","ui",1],
  ["sunroom","Move the sun through the day over the window sill.","model",1],
  ["","Choose an afternoon seat by the window.","ui",1],
  ["","Show an afternoon photo of a shaded bench.","work",1],
  ["","Choose the weather forecast time for a sun room.","work",1],
  ["relief","Keep the waypoint selected from trail map to elevation profile.","data",1],
  ["relief","Wechsle vom Wanderweg ins Höhenprofil und wähle den Wegpunkt.","ui",1],
  ["relief","Select the same stop on the route and altitude profile.","work",1],
  ["","Show a trail map and elevation profile.","data",1],
  ["","Pin the stop on the map in live navigation with elevation profile.","ui",1],
  ["","Select an elevation profile from the map.","data",1],
  ["cast","Extract fields from the concert programme to a table of events.","ui",1],
  ["cast","Lies die Konzerttermine als Liste aus. Extrahiere alle Felder der Konzerte.","data",1],
  ["cast","Turn the festival line-up into event records.","work",1],
  ["","Extract fields from a venue contact page. Show the concert programme next.","work",2],
  ["","Extract the ages of concert venues with contact names.","data",2],
  ["","Export the concert listing as a calendar import with event fields.","ui",1],
  ["","Parse event fields in a trace.","ui",1],
  ["","Show events at the festival.","ui",3],
  ["coverprint","Reposition a photo on the magazine cover.","photo",4],
  ["coverprint","Setze den Bildausschnitt für das Foto auf der Titelseite.","work",6],
  ["coverprint","Crop the image for the cover of the new issue.","ui",4],
  ["","Crop an album cover photo for vinyl.","work",4],
  ["","Choose a cover from four images.","photo",4],
  ["","Crop the cover image for the magazine.","photo",2],
  ["","Show images for each insurance cover and zoom in.","work",4],
  ["","Zoom in on the ocean. Select a magazine cover photo.","photo",5],
  ["scope","Compare registered images from three sources.","ui",3],
  ["scope","Vergleiche die ausgerichteten Aufnahmen aus drei Quellen.","photo",3],
  ["scope","Compare the telescope images in the open tabs.","data",3],
  ["","Compare the telescope images from different sources.","photo",2],
  ["","Compare unregistered telescope images from these sources.","photo",4],
  ["","Search for published images using these sources and compare the results.","ui",4],
  ["","Compare the images of two instruments for sale.","photo",5],
  ["","Open the tabs that show the observatory. Compare aligned images.","work",3],
  ['trace','Which agent edit broke the route test? Keep the working changes.','ui',1],
  ['trace','Finde die erste fehlerhafte Änderung im Testlauf.','work',1],
  ['trace','Find which commit made the checks fail.','ui',2],
  ['flock','Choose a bird call in a field recording and save its time.','work',1],
  ['flock','Speichere die Rufe der Kraniche in der Aufnahme.','data',1],
  ['flock','Mark each bird call on the audio track.','ui',1],
  ['','Identify bird species and mark the calls in the recording.','work',1],
  ['','Choose a bird call in a field recording.','photo',2],
  ['','Find which edit changed the test title.','ui',1],
  ['','Show the failed checks for every commit.','work',1],
  ["grace","Replay a missed job and compare alert delays with different grace periods.","data",1],
  ["grace","Vergleiche, wann ein Cronjob je nach Kulanzzeit einen Alarm auslöst.","ui",1],
  ["grace","Try another grace window and see if late worker pings would trigger a notification.","ui",2],
  ["inspector","Click an element in the live preview, find its source line and edit a prop.","ui",1],
  ["inspector","Wähle ein Element in der Vorschau und ändere die passende Eigenschaft.","ui",2],
  ["inspector","Select a rendered component and change the value of its JSX property.","work",1],
  ["sonogram","Select an excerpt from the field recordings, listen and view the spectrogram.","work",1],
  ["sonogram","Markiere einen Ausschnitt der Aufnahme und spiele ihn im Spektrogramm ab.","data",1],
  ["sonogram","Let me hear a bird call and save the selected frequency plot as a WAV excerpt.","ui",1],
  ["","Monitor jobs and their grace periods.","ui",2],
  ["","Vary the microphone input live and listen with a real time spectrogram.","work",2],
  ["","Pick an element and inspect the source.","ui",1],
  ["","Pick an element in the preview. Edit the source address in a form.","ui",2],
  ["","Replay a job and compare alerts under different grace periods.","photo",2],
  ["","Select a widget to see which sources an article cites.","ui",1],
  ["","Play recordings and show a frequency plot.","photo",1],
  ["","Change the notification time for my job interview.","ui",1],
  ["panorama","Move through our curved series of six photographs. Open a gallery image uncropped.","photo",6],
  ["cascade","Which React components render when the festival day changes?","ui",2],
  ["ink","Pull two inks across the print and inspect their registration.","work",1],
  ["interval","Scroll from a wide view into the foreground through three photographs.","photo",3],
  ["typeset","Animate the weight axis of our new variable typeface.","type",0],
  ["gesture","Draw a freehand stroke and edit the Bézier handles.","ui",1],
  ["breakpoint","Repair the exhibition grid when its narrow viewport overflows.","ui",1],
  ["prism","Choose a lens and frame the bird at different focal lengths.","photo",1],
  ["","Travel through the items in our photo gallery.","photo",4],
  ["","View the team photo and visit the studio.","photo",1],
  ["","Choose a printed poster from the shop.","work",5],
  ["","See if the schedule fits on a phone.","ui",3],
  ["","Check whether the agent can fix a double charge.","ui",2],
  ["","Edit the weight for your parcel.","ui",1],
  ["","Discover the mountain panorama at sunrise.","photo",1],
  ["","Never add a freehand drawing tool.","ui",1],
  ["","Choose the font weight for the heading.","type",0],
  ["","Use the variable font. Build a motion demo with our camera.","type",0],
  ["","Show a cropped series of photographs with a panorama.","photo",2],
  ["","Choose our screen print at the gift shop.","work",6],
  ["","Try to draw a line. Buy a drawing tool.","ui",2],
  ["","Take our responsive layout and show a carousel.","ui",1],
  ["","Preview the image of a freehand drawing.","photo",1],
  ["interval","Scrolle von der Ferne in den Vordergrund.","photo",4],
  ["prism","Wähle die Brennweite und den Bildausschnitt.","photo",1],
  ["gesture","Zeichne und glätte die Freihandkurve.","ui",1],
  ["ink","Ziehe die zwei Druckfarben übereinander.","work",3],
  ["typeset","Animiere die variable Schrift im Verlauf.","work",1],
  ["breakpoint","Den Überlauf im Raster beheben.","ui",2],
  ["panorama","Die gebogene Galerie zeigt die Fotos.","photo",3],
  ["cascade","Welche Komponenten muss React neu zeichnen?","ui",2],
  ["forecast","Change the context to see the next word probabilities.","data",1],
  ["forecast","Compare odds of the next tokens.","ui",2],
  ["forecast","Ändere den Kontext und wähle das nächste Wort.","data",3],
  ["section","Move a cutting plane through the building and explore each floor.","work",1],
  ["section","Verschiebe die Schnittebene durch die Geschosse.","work",1],
  ["plume","Select a color and match it in another print.","work",7],
  ["plume","Find the closest colour on a related photograph.","photo",2],
  ["plume","Welche Bilder haben ähnliche Farbtöne?","photo",6],
  ["optics","Steer the light through the prism and change the colour of the beam.","ui",2],
  ["optics","Verändere das Spektrum und steuere die Brechung am Prisma.","work",3],
  ["prism","Compare the original and a tight crop of the same photo.","photo",1],
  ["prism","Frame a detail and crop a photo.","photo",1],
  ["","Look at the wall colour and show paint swatches.","photo",3],
  ["","Match a paint color from a single image.","photo",1],
  ["","Check pricing on tokens and usage predictions.","data",2],
  ["","We sell movie tickets. Use a cutting plane to illustrate cost.","ui",1],
  ["","The meeting rooms let people move between workshops.","work",2],
  ["","Choose a sawtooth waveform and switch the oscillator.","ui",3],
  ["","Design an AI browser that can change the next word.","ui",1],
  ["","Explore token probabilities with a calculator for estimating prompt costs.","data",1],
  ["","Change the light in the building.","work",1],
  ["","Look at the dispersion of a light beam.","work",2],
  ["","Compare one photograph with a sample and choose your favourite.","photo",5],
  ["","Compare magnification and focal length. Skip the camera.","photo",2],
  ["","There is no need to change the next word probabilities.","ui",3],
  ["","Drag our screen printed logo to explore the archive.","photo",5],
  ["","Choose which of the three concerts to attend from a photo of each one.","photo",3],
  ["","Options for export. Capture the receipt in an invoice.","ui",1],
  ["","Crop a photo to 2:1 before publishing.","photo",2],
  ["","Offer the tower photo collection with a beautiful panoramic city view.","photo",10],
  ["","Our camera feels just as familiar up close.","photo",4],
  ["","Freehand drawings by artists in our collection of prints.","work",4],
  ["","Use a photo of a freehand drawing at the top.","work",1],
  ["","Choose the correct API token to context switch.","ui",5],
  ["","Select a ticket for our annual freehand drawing school summer session.","work",4],
  ["","Switch between records and matching receipts.","ui",3],
  ["","The world is refracted by glass in her lens.","photo",3],
  ["","Spare replacement lenses for our prescription glasses.","photo",3],
  ["","Pick a light for your room. Compare colour swatches.","work",3],
  ["","Use the same variable font weight for all animation headings.","type",0],
  ["","The forecast for next month with prices and suggested flights.","ui",2],
  ["","Build a cross section of a single cable that illustrates four different materials.","work",2],
  ["","Choose between the small and large cropped image sizes.","photo",3],
  ["panorama","Let readers see the three photos in a curved strip.","work",3],
  ["interval","Travel from a crowd shot to a close view of the hand.","photo",3],
  ["forecast","Try a new context and see next token probabilities change.","data",1],
  ["optics","Adjust the dispersion and focus of the lens.","work",1],
  ["section","Drag the cutting plane through the rooms.","work",1],
  ["prism","Adjust framing to zoom in and see a detail.","photo",1],
  ["typeset","Shape a timing curve for the variable type animation.","type",0],
  ["","Add three motion examples in a grid organized by font weight.","ui",1],
  ["","Use a mobile layout for the variable font specimen.","type",0],
  ["jacquard","Switch the weft colour and magnify the woven fabric.","work",1],
  ["jacquard","Wechsle die Bindung und vergrößere das Gewebe.","ui",1],
  ["jacquard","Inspect the warp threads in an interlaced textile.","data",1],
  ["atlas","Rerank the articles as the search terms change.","work",1],
  ["atlas","Erkläre die Reihenfolge der Suchtreffer anhand einzelner Wörter.","ui",1],
  ["atlas","How do query words affect the BM25 score?","data",1],
  ["folio","Retiming by hand. Drag the owl layer to edit a keyframe on the poster.","work",1],
  ["folio","Ziehe die Ebene im Plakat auf der Zeitachse.","ui",2],
  ["folio","Move an illustration layer as the playhead advances.","work",2],
  ["inklink","Compare the answer when I exclude a tab.","ui",1],
  ["inklink","Entferne eine Quelle und prüfe das Datum in der Antwort.","data",2],
  ["inklink","Uncheck the oldest source and see the corrected facts.","work",2],
  ["binding","Turn the pages of the book to inspect old prints.","work",7],
  ["binding","Blättere durch die Seiten mit den Tafeln.","photo",2],
  ["binding","Flip through the photos in this album.","photo",12],
  ["dispatch","Stop a background worker to see when the alert arrives.","ui",1],
  ["dispatch","Unterbrich den Dienst und warte auf den Alarm.","data",2],
  ["dispatch","Find the missed cron check-in.","ui",1],
  ["rostrum","Plan a camera move over a still photograph.","work",1],
  ["rostrum","Kamerafahrt im Bild abspielen.","photo",1],
  ["rostrum","Preview the animation of the camera across a print.","work",1],
  ["delta","Approve individual updates to the ferry timetable.","data",1],
  ["delta","Übernimm zwei Änderungen im Fahrplan.","ui",1],
  ["delta","Keep only some of the revisions to this bus route.","ui",1],
  ["","See if the print from the loom fits.","work",2],
  ["","Change the warp speed of the starship when the loom turns on.","film",1],
  ["","Buy a scarf woven from cotton threads.","work",2],
  ["","Compare samples of cotton on our textile shop page.","data",2],
  ["","Search the archive by its title.","work",2],
  ["","BM25 is one of the methods we offer. View the scoring article.","data",1],
  ["","Show a sports score on the results page.","data",1],
  ["","Play a video on our photo grid to see the timeline.","work",1],
  ["","Export the edited poster and a PDF of our timeline.","photo",1],
  ["","Uncheck the dinner reservation on Saturday.","ui",2],
  ["","Compare two sources of our original quote.","data",2],
  ["","Remove one airline from the results.","ui",1],
  ["","Remove ads in the tabs and play the documentary.","work",2],
  ["","Keep the paintings together in a wall of photos.","photo",5],
  ["","Turn a page of the printed catalogue.","work",2],
  ["","Turn the pages and inspect this image in your camera.","work",1],
  ["","A flip book of illustrations.","photo",1],
  ["","How we monitor all the jobs in our project.","ui",2],
  ["","Add a worker and set an alert budget.","ui",1],
  ["","Show the notification settings for the job board.","ui",2],
  ["","Pause the job to allow a longer running task.","ui",1],
  ["","Set shutter speed for a moving camera.","photo",1],
  ["","We specialise in still photography and motion pictures.","work",2],
  ["","Let me zoom in and see the original still photograph.","photo",1],
  ["","Use a camera move over an image.","film",1],
  ["","Review the last changes to the site.","ui",1],
  ["","Send me updates on this route.","ui",1],
  ["","Choose our summer timetable and find the next stop.","data",1],
  ["","Keep the early ferry tickets on hand.","ui",1],
  ["","Try the turntable to change the music.","ui",1],
  ["","Do not switch the weave or weft.","work",1],
  ["","Motion poster editor with keyframes.","work",0],
  ["","Keep this list of job alerts static.","data",1],
  ["","Check ferry prices.","ui",0],
  ["","Overlay the answer on an image of the article.","photo",1],
  ["","Compare two illustrations. Turn the pages of a book.","work",4],
  ["","Search the help articles about improving search rankings.","ui",1],
  ["","Accept the latest updates to our API routes.","ui",1],
  ["","Test the route to keep shopping cart updates.","ui",1],
  ["","Stop alerts for my job search.","data",1],
  ["","We monitor job boards and send alerts when a posting goes offline.","data",1],
  ["","Move a poster on the timeline of our history.","work",1],
  ["","Turn on image caching for this web page.","work",3],
  ["","Our agent will remove citations from the response.","ui",2],
  ["","Select the page to print from a flip calendar.","work",3],
  ["","Show a camera move during a live video with still introductions.","work",2],
  ["","Show the camera move in a photo of a booth.","photo",1],
  ["","Alert job applicants if an appointment is missed.","ui",1],
  ["binding","Flip the pages to inspect the prints.","work",2],
  ["dispatch","Alert contacts when a background job goes silent.","data",1],
  ["transect","Compare the same pixel row across registered photographs from five dates.","photo",5],
  ["transect","Move a transect through annual satellite images.","work",6],
  ["transect","Sieh dieselbe Pixelzeile in den ausgerichteten Bildern aus mehreren Jahren.","photo",4],
  ["","Choose one date from a series of photographs.","photo",5],
  ["","Compare the same line across years of delivery records.","ui",8],
  ["","See the same line over the years in our satellite frames.","photo",2],
  ["","One annual image. Check an aligned transect.","work",4],
  ["landmark","Line up a detail in two woodblock prints.","work",2],
  ["landmark","Align the same mountain in both photographs.","photo",3],
  ["landmark","Lege die Gipfel in zwei Drucken übereinander.","work",2],
  ["landmark","Richte den Punkt auf beiden Fotos aus.","photo",2],
  ["","Align the text and show the image details.","work",2],
  ["","Register for a workshop on details in prints.","work",2],
  ["","Line up a detail in two prints.","photo",1],
  ["","Align a feature of the app using two interface images.","ui",2],
  ["","Choose a detail in two prints.","work",2],
  ["montage","Unfold three series of photographs into an index.","photo",6],
  ["montage","Open each set of photographs from the folded portfolio.","work",8],
  ["montage","Öffne die Fotos der drei Serien direkt in der Übersicht.","photo",7],
  ["montage","Turn the portfolio into a contact sheet of pictures.","photo",5],
  ["","Show the photos from my projects above the fold.","photo",6],
  ["","Unfold two photos from a series.","photo",2],
  ["","Browse the portfolio of photographs.","photo",5],
  ["","Publish a price index for the new photo albums.","work",8],
  ["ribbon","Sample a CSS gradient along a curve in a photograph.","photo",1],
  ["ribbon","Trace a path through the image to extract a gradient.","work",1],
  ["ribbon","Pick three points in this picture to make a gradient.","photo",4],
  ["ribbon","Ziehe drei Punkte im Foto und erstelle einen Farbverlauf.","photo",1],
  ["ribbon","Entnimm die Farben entlang der Kurve im Bild für den Verlauf.","work",3],
  ["","Create a beautiful CSS gradient.","work",1],
  ["","Sample the dominant colour of a photo and make a gradient.","photo",1],
  ["","Draw a gradient line over the photo.","photo",1],
  ["","Trace a curved line in the photo. Offer a CSS gradient picker.","photo",2],
  ["","Extract a price from a photo of a line chart.","photo",2],
  ["","Ziehe eine Linie mit Farbverlauf über das Bild.","work",1],
  ["","Do not sample a gradient along a curve in a photograph.","photo",1],
  ["","Extract a gradient from a line in a photo.","data",1],
  ["foundry","Drag the flower petals of the icon and compare the two embossing depths.","ui",1],
  ["foundry","Change the curvature of this radial logo.","work",1],
  ["foundry","Edit a vector favicon with repeated blades.","work",3],
  ["foundry","Biege die Kontur der einzelnen Blütenblätter im Signet.","work",1],
  ["foundry","Verändere die Tiefe der Prägung im radialen Logo.","ui",1],
  ["","Build an icon generator to create a vector favicon.","work",1],
  ["","Change the colours of all the flower icons.","ui",3],
  ["","Show the 3D floral logo.","ui",2],
  ["","Edit the new 3D flower logo wall.","work",2],
  ["","Drag to reorder the radial symbols of our vector icon library.","work",2],
  ["","Edit a flower icon and its vector outline.","photo",4],
  ["","Do not change the depth of the radial logo.","work",1],
  ["","Drag the vector path and edit it. See a flower in our app icon.","ui",3],
  ["patch","Try two proposed edits to a layout and accept just one of them.","ui",1],
  ["patch","Apply the fix but leave out the changes to the logo.","ui",2],
  ["patch","Let me bring back only the approved files from the preview.","ui",1],
  ["patch","Aus dem Entwurf einzelne Änderungen übernehmen.","work",1],
  ["patch","Teste die Vorschläge und behalte nur die Korrektur am Titel.","ui",2],
  ["","Accept every proposed change.","ui",2],
  ["","Accept changes to the terms for each user.","ui",1],
  ["","Select each image and keep the edits.","photo",2],
  ["","Preserve file formats and keep the change to just one.","ui",1],
  ["","Apply the edits individually.","type",0],
  ["","Review two changes. Apply one of these settings.","ui",2],
  ["","Kunden können nur die Preisänderungen annehmen.","data",2],
  ["replay","Retry the webhook without billing the customer twice.","ui",1],
  ["replay","Try again after the request timed out and send the same key.","ui",1],
  ["replay","Retry an idempotent POST and look at the new response.","data",2],
  ["replay","Wiederhole die Anfrage mit demselben Schlüssel.","data",2],
  ["replay","Verhindere eine doppelte Buchung beim zweiten Versuch.","ui",1],
  ["","Resend the password reset link when the request times out with a new key.","ui",1],
  ["","Try again to watch a recording of duplicate events.","ui",1],
  ["","Show whether two customers bought the same order twice.","data",2],
  ["","Use the same key to retry. Check our API.","ui",2],
  ["","Retry the job with a new key.","photo",2],
  ["","Retry a timed out request.","ui",2],
  ["","Never retry the webhook with the original key.","ui",2],
  ["encore","Choose photos from the concert for a client shortlist.","photo",6],
  ["encore","From the stage photograph move to the close-up of the drummer.","work",3],
  ["encore","Arrange a series of photographs for the client.","photo",4],
  ["encore","Eine Auswahl der besten Aufnahmen vom Konzert zusammenstellen.","photo",4],
  ["encore","Von der Probe geht es im Bild bis zur Nahaufnahme.","photo",5],
  ["","See a photograph of each band and choose which tickets to buy.","photo",7],
  ["","Choose the client photos.","photo",2],
  ["","The band commissioned the photographs. Open the venue details.","photo",3],
  ["","Select headshots from the band photographs.","photo",3],
  ["","Upload the concert photographs.","photo",3],
  ["","Choose from the new concert images.","data",5],
  ["","See the curved gallery wall and opening hours in our photographs.","photo",6],
  ["","Visit the portfolio index of photographs from our series.","photo",7],
  ["","Read our documentation on React component rendering.","ui",1],
  ["","Scroll to the close of the bookshop exhibition.","photo",4],
  ["adapt","Edit the exhibition title on the billboard and book cover.","work",1],
  ["adapt","Resize the campaign for three different formats.","ui",1],
  ["adapt","Übertrage die Überschrift auf die anderen Formate.","work",1],
  ["adapt","Change the artwork across the whole set of aspect ratios.","work",1],
  ["pivot","Adjust the desk lamp to fit beneath the shelf.","ui",1],
  ["pivot","Check the lamp clearance above the table.","work",1],
  ["pivot","Prüfe, ob die Schreibtischleuchte unter das Regal passt.","work",1],
  ["pivot","Zieh die Tischlampe am Gelenk nach unten.","ui",1],
  ["routing","Move a browser tab between profiles.","ui",1],
  ["routing","Choose which links should always open in your work profile.","ui",1],
  ["routing","Verschiebe den Tab ins private Profil.","ui",1],
  ["routing","Assign a domain to a browser profile.","ui",1],
  ["polyrhythm","Play a three against four rhythm.","work",1],
  ["polyrhythm","Layer two drum patterns at a shared tempo.","ui",1],
  ["polyrhythm","Spiele drei gegen vier auf den Trommeln.","ui",1],
  ["polyrhythm","Listen to the two rhythms together.","ui",1],
  ["","Edit a title for a report in two file formats.","ui",1],
  ["","Change the text between three font sizes.","ui",1],
  ["","Switch the browser to the next colour scheme.","ui",1],
  ["","Edit the profile page and update the browser icon.","ui",1],
  ["","Route the ticket to a new tab.","ui",1],
  ["","Move a desk to the shelf.","ui",1],
  ["","Find a lamp with a better bulb.","ui",1],
  ["","Check if the bulbs fit the lamp.","ui",1],
  ["","See three on four players on the pitch.","ui",1],
  ["","Play a song for a concert.","ui",1],
  ["","Change the title and move it up.","ui",1],
  ["","Preview the poster in three formats.","ui",1],
  ["","Recompose the design across formats.","photo",4],
  ["","Move the browser tab between accounts.","work",1],
  ["","Edit the title in all the formats.","work",0],
  ["","Fold the lamp toward the shelf.","photo",2],
  ["","Switch accounts. Move a tab.","ui",1],
  ["","Move the tab to the other profile.","data",4],
  ["","Adjust a spotlight for the stage.","work",1],
  ["","Try three against four. Play this video.","ui",1],
  ["","Inspect this desk lamp and its hinge in an exploded view.","ui",1],
  ["","Change the pressure curve for the pen stroke.","work",1],
  ["","Compare the render time of a React component on a laptop.","ui",2],
  ["","Can a sender open links in another browser profile?","ui",1],
  ["","Compare how often these two next tokens win when I turn up the temperature.","ui",1],
  ["","Review a set of wording changes to our policies and export the approval log.","work",1],
  ["","Show the full photograph and a strip of close-ups of the coast.","photo",4],
  ["","Freeze the weight of the variable font and animate only the width axis.","type",0],
  ["","Review the relative document rankings before and after the search update.","data",1],
]
const catalog=scenes()
const names=catalog.map(row=>row.name)
assert.deepEqual(new Set(table.map(row=>row[0]).filter(Boolean)),new Set(names))
assert.equal(new Set(names).size,names.length)
const terms=JSON.parse(readFileSync(new URL('../skills/taste-skill/assets/workbook/scene-terms.json',import.meta.url),'utf8'))
assert.deepEqual(terms.map(c=>c.id),[...names].sort())
for(const c of terms){
  assert.match(c.question,/^[^\n?]+\?$/)
  for(const key of ['material','operation','outcome','avoid'])assert.ok(c[key].split('|').every(t=>t.trim()))
}
const source=fileURLToPath(new URL('../skills/taste-skill/assets/workbook/react/',import.meta.url))
const read=(...parts)=>readFileSync(join(...parts),'utf8').replaceAll('\r\n','\n')
for(const {name,action,needs}of catalog){
  assert.match(name,/^[a-z]+$/)
  assert.ok(action&&needs)
  const files=sceneFiles(name)
  assert.equal(files.length,4)
  for(const file of files){
    assert.equal(file,basename(file))
    const text=read(source,name,file)
    assert.ok(text.length>50)
    if(file.endsWith('.tsx')){
      assert.match(text,/^['"]use client['"]/)
      assert.doesNotMatch(text,/\b[A-Z]:[\\/]|file:\/\/|localhost:\d+/)
    }
  }
  const [component,sheet,,example]=files
  assert.match(read(source,name,sheet),/@media|@container/)
  assert.match(read(source,name,component),/\bexport\s+(?:default\s+)?(?:function|const|\{)/)
  assert.doesNotMatch(read(source,name,component),/\bfetch\(|dangerouslySetInnerHTML|\beval\(|\bnew Function\(/)
  const usage=read(source,name,example)
  assert.match(usage,/export default/)
  const cue=sceneResult(name)
  if(cue){
    assert.match(usage,/export function WithResult\(/)
    const hook=cue.split(' ')[0]
    assert.ok(usage.includes(hook+'={'),name+' should show '+hook)
    assert.ok(read(source,name,component).includes(hook+'?:'),name+' should expose '+hook)
    assert.ok(read(source,name,'README.md').includes('WithResult'))
  }
}
for(const bad of ['..','/.','../../.git','bad','constructor','prototype','__proto__','',null,false]){
  assert.throws(()=>sceneFiles(bad))
}
const spec=([,goal,source,views])=>({role:'feature',goal,source,views})
const decide=(parts,motion='normal',kind='site')=>sceneFor({parts,motion,kind})
for(const row of table){
  const one=spec(row),label=row[1]
  assert.equal(decide([one])?.name||'',row[0],label)
  assert.equal(decide([one],'showcase')?.name||'',row[0],label)
  assert.equal(decide([one],'still'),undefined)
  assert.equal(decide([one],'calm'),undefined)
  assert.equal(decide([one],'normal','dashboard'),undefined)
  assert.equal(decide([{...one,role:'end'}]),undefined)
  assert.equal(decide([{...one,role:'pricing'}]),undefined)
  assert.equal(decide([{...one,goal:'Avoid '+one.goal}]),undefined)
}
const pair=table.slice(0,2).map(spec)
assert.equal(decide(pair).index,1)
assert.equal(decide(pair).name,table[1][0])
assert.equal(decide([]),undefined)
assert.deepEqual(names.filter(n=>sceneResult(n)).sort(),['autosave','cast','coverprint','delta','dispatch','flock','foundry','grace','inklink','inspector','presscheck','prism','proofglass','recut','relief','ribbon','scope','sonogram','sunroom','trace'])
assert.equal(sceneResult('__proto__'),undefined)
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-scenes-'))
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const run=(args,success=true)=>{
  const p=spawnSync(process.execPath,[cli,...args],{cwd:temp,windowsHide:true,encoding:'utf8',timeout:120000})
  if(p.error)throw p.error
  assert.equal(p.status,success?0:1,p.stderr||p.stdout?.slice(0,200))
  return p.stdout.trim()
}
try {
  assert.deepEqual(run(['--scenes']).split('\n').map(l=>l.split(' ')[0]),names)
  assert.deepEqual(JSON.parse(run(['--scenes','--json'])),catalog)
  for(const args of [['--scenes','unknown'],['--scene','../ink'],['--scene','constructor'],['--scene','ink','--json'],['--components','--scenes'],['--scene','ink','--scenes'],['--scene','ink','--component','press']])
    run(args,false)
  const search=(q,...opts)=>run(['--scenes','--find',q,...opts])
  const probe=JSON.parse(search('Move a tab between browser profiles','--json'))
  assert.equal(probe[0].name,'routing')
  assert.match(probe[0].question,/\?$/)
  assert.ok(probe.length<=3)
  assert.deepEqual(JSON.parse(search('A new website for our company','--json')),[])
  assert.match(search('Ein Foto anklicken und daraus einen Farbverlauf ziehen'),/ribbon/)
  for(const a of [[''],['a'.repeat(361)],['test','--event','act'],['window','--scene','pivot']])
    run(['--scenes','--find',...a],false)
  assert.deepEqual(readdirSync(temp),[])
  const brief={offer:'Draw in a browser',reader:'Illustrators',action:'Edit the line',title:'Draw a loop',proof:'Start with an empty canvas',media:'ui',views:1,motion:'showcase',
    sections:[['demo','Draw a freehand stroke and edit its Bézier curves','ui',2],['feature','Choose the line width','ui',1]]}
  writeFileSync(join(temp,'task.json'),JSON.stringify(brief))
  const preview=JSON.parse(run(['software','task.json','--seed','14','--json']))
  assert.equal(preview.scene?.name,'gesture')
  assert.equal(preview.scene?.index,1)
  assert.match(preview.scene.needs,/path/)
  assert.match(preview.response,/--scene gesture/)
  assert.deepEqual(readdirSync(temp),['task.json'])
  run(['software','task.json','--seed','14'])
  assert.ok(!existsSync(join(temp,'.taste-skill','scene-gesture')))
  for(const name of names){
    const path=run(['--scene',name])
    const folder='.taste-skill/scene-'+name
    assert.equal(path,folder+'/README.md')
    const files=sceneFiles(name)
    if(name==='typeset'){
      files.push('InkPress.woff2','OFL.txt')
      const font=join(source,'../../identity/fonts/mona-sans')
      assert.equal(read(temp,folder,'OFL.txt'),read(font,'OFL.txt'))
      assert(readFileSync(join(temp,folder,'InkPress.woff2')).equals(readFileSync(join(font,'latin.woff2'))))
    }
    assert.deepEqual(readdirSync(join(temp,folder)).sort(),files.sort())
    for(const file of sceneFiles(name))assert.equal(read(temp,folder,file),read(source,name,file))
  }
  const firstFile=join(temp,'.taste-skill','scene-gesture','README.md')
  writeFileSync(firstFile,'Changes in progress')
  assert.equal(run(['--scene','gesture']),'.taste-skill/scene-gesture-2/README.md')
  assert.equal(read(firstFile),'Changes in progress')
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('React scenes',names.length,'sources and examples,',table.length,'matches, eligibility, CLI, project isolation and second exports OK')
