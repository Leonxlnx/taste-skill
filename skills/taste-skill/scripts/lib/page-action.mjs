// Match one visible page decision to the example, using the same index
// as finish-note. Keep these out of the visitor's copy and local history.
import './help.mjs';

const examples={
  print:[
    'a night train timetable with long station names|Put a crowded line under the reader. Let them find it on the actual spread. Use that open spread at download.',
    'a dance programme in poster and ticket sizes|Lead with the largest format. Fit all the others to its edge. Let each one open flat at reading size.',
    'a field guide with long species names|Join the index directly to the images. Pick an entry to make its real page the centre of the composition.',
    'a poetry reading|Begin inside the piece. Pull the full page back into view. Let the reader continue on the next page.',
    'film titles|Pair one large frame with a continuous strip of small ones. Open each in the same frame and hold its place.',
    'a museum catalogue|Set the title into a real scene. Show the print at the same angle. Make the spine an index into the contents.'
  ],
  listen:[
    'two phrases that almost line up|Run two parts against one moving edge. The distance between accents sets the picture. Keep the final timing in playback.',
    'a late entrance|Start with an isolated part. Give each layer its own size in a shared visual score and let the listener choose the mix.',
    'a quiet detail in a dense passage|Start in the full mix. Open a large listening window around the chosen sound. Offer a matched return to the whole.',
    'one repeated phrase|Give the variations equal space on one beat grid. Keep the clock running across a swap. Reuse the chosen cut in the full track.',
    'a strong downbeat|Use a playable cover. Take the beat into the rhythm of the next titles. Keep the playback controls stable.',
    'a short rest between phrases|Show the silence at true length. Let the listener set a loop across it and keep both ends on a close view.'
  ],
  review:[
    'a tight crop and its wider shot|Put the crop inside the full frame. Open it in place. Keep that exact crop in the final selection.',
    'two near-identical frames|Present one full image. Swap the second into the same bounds. Carry the chosen version into the next action.',
    'a marked area|Keep one image still. Open each comment at the point it refers to and show what changed underneath.',
    'one undecided selection|Pull a candidate out of the grid into a full review. Leave its slot open and return it there.',
    'a pair that must stay together in the final selection|Keep the pair at a fixed ratio while its neighbours change. Let both travel as one choice into the review.',
    'a new edit of an approved frame|Make a single before and after the main event. Copy the chosen version to the proof, with its status intact.'
  ],
  show:[
    'a short gap between acts|Let duration set the size of each work in a programme of pictures. Keep the chosen gap visible in the visit plan.',
    'the same work at two different times|Set times right into the event artwork. Let the choice become the start of a visit, with only compatible options nearby.',
    'one performer|Open on a performance. Let its image become a route through the line-up and take the title into the booking.',
    'a first visit|Connect a piece of the artwork to each venue. Use it again beside the exact arrival instructions.',
    'a late arrival|Use the arrival time as a cut through the schedule. Give the next complete act the main image and a route to its door.',
    'the start of the evening|Let each choice assemble part of a personal running order. Turn the result into a single take-home programme.'
  ],
  request:[
    'a missing title|Name the field. Put a cursor in the gap. Find it in the source, then repair the same record inside the app that needs it. Keep code with the call.',
    'two inputs that differ by one field|Name what changes. Edit one line above a full-width answer. Pin the first result and replace only the line that changed. Copy the revision.',
    'a batch with one exception|Lead with the finished batch. Open the failed item in its row, retry there and watch it rejoin the result. Update the count and carry the batch into the next task.',
    'one answer in a long response|Lead with the answer someone needs. Open the full response around it. Use that exact passage in a working search result and link it to its original.',
    'one record in two formats|Name the input and output. Hold a selected field in place while the rest becomes the chosen format. Let the working view double as the setup example.',
    'an input with accented names|Name the destination. Show a completed entry in its real layout. Open it to reveal the call behind it. Edit the input and check the same entry in context.'
  ],
  table:[
    'one order as served|Show the assembled order at a glance. Pick an item to see what goes into it. Keep the chosen portion with the price.',
    'two sizes shown at the same scale|Line up the portions in one picture. Offer each at its actual edge. Carry the selected name and quantity into the order.',
    'one item at the counter|Cut from the whole item to the cross section on the same axis. Place the choices beside the ingredient that differs.',
    'a real ingredient|Start with the crop or source. Follow it through preparation. Land on the dishes made with it in the menu.',
    'the smallest thing on the menu at its actual serving size|Set the visual scale with a familiar object. Open related choices around it. Show what fits in a single order.',
    'a favourite in its usual setting|Use one wide setting as an index. Pair each visible dish with the right menu entry. Close with the place to try it.'
  ],
  work:[
    'what someone sees from across the room, then within reach|Open inside a project. Let its close view lead into another work at the same scale. Return to the full set with the new piece in focus.',
    'a finished detail matched to the decision that shaped it|Show the outcome first. Fit an earlier study into the same outline. Use that comparison as the link into the case.',
    'what stays fixed across two editions or applications|Start with a wall of applications. Pick one to isolate a common shape and find it again in the next project.',
    'the part people touch most and how it holds up in use|Take a real material sample from an image. Give it a full screen. Match it to a second application in context.',
    'one piece seen by its maker and by its audience|Pair two viewpoints on a shared edge. Use that edge to move between process and finished work. Credit the people there.',
    'an awkward constraint|Start with the hardest corner. Follow its edge across a full image. Use the same crop in a direct link to more work of that kind.'
  ],
  visit:[
    'the view from the entrance|Make the view a guide to real destinations. Open one at a time. Match the last image to the entrance in the directions.',
    'the same spot in two different lights|Organise the visit around time of day. Give each time its own view and keep the chosen hour beside the practical details.',
    'the quietest space and its position in the whole place|Match one small detail to a wide view. Give the visitor a way to choose the exact space and see what is nearby.',
    'the last stretch of a real visit in reverse|Begin at the destination. Pair each step back with a landmark. End at the arrival point with real directions.',
    'a detail at eye level|Use a single viewpoint to compare the options. Let the chosen image fill the next section and keep it at enquiry.',
    'the moment of arrival|Let the visitor pick a starting point. Bring its view and travel time together. Use the same place in the final plan.'
  ],
  object:[
    'the surface that meets the hand|Start close enough to see the finish. Let the visitor try a finish there. Let the whole object reflect the choice.',
    'the smallest moving joint|Keep the joint in place across views. Let a control set the working angle. Show the space it needs in the real setting.',
    'one object at two distances|Start in use. Open the product at full detail in the same position. Carry the chosen size back into context.',
    'the reverse side|Invite a turn at the edge of the product. Make the reverse the guide to the parts. Return to the front to order.',
    'an edge where two materials meet|Let the product edge divide two finishes in a single view. Take the selected finish into a close-up and the order.',
    'a single item in a familiar space|Use the real setting as a scale. Compare compatible options in place. Keep the selected object beside its measurements.'
  ],
  tool:[
    'a project midway through|Name the finished piece. Start inside the draft. Carry the first edit into the next view. Open the result at full size.',
    'an awkward input|Say what the tool can fix. Give the input the full stage. Correct it in place. Keep the change through delivery.',
    'two versions|Name the choice. Switch versions right at the changed edge. Keep the chosen version on export.',
    'one unusually large job|Name the whole job. Open one piece in place. Show the effect on the whole when closing.',
    'a changed setting|Say what the user controls. Put that setting on the result. Take its value into the next use. Show a result before any click.',
    'a real result in use|Describe the use. Start with the finished piece. Trace one decision back. Make a new version from the same material.'
  ],
  page:[
    'two close alternatives|Hold the scene still. Swap just the differing part. Bring the chosen one back in the next full view.',
    'a real object the visitor takes away|Give the result the opening. Use its parts to navigate the process. Reassemble it at the moment of choice.',
    'a first attempt|Build a first and second pass around one fixed edge. Let the choice visibly change the outcome at the end.',
    'a specific moment the visitor can recognise immediately|Begin in context. Take one detail large enough to explain the offer. Use it as the way into the next step.',
    'one constraint that shapes the result|Let the actual limit determine the available space. Show two outcomes at the same scale and name what fits.',
    'a familiar task at an unfamiliar scale|Open with a close view of the action. Match it to a much wider scene. Bring that scene into the final choice.'
  ]
};

const specimens=[
  'Make a working timetable. Edit one destination. Fit the word to the narrowest board. Let that row open a flat spread at print scale.',
  'Set a poster in the opening. Edit the title there. Try the same line across tickets at actual size. Let a ticket lead into the specimen.',
  'Set the sample inside an open book. Choose an entry by initial. Fit the name to the margin and use its first letter to explore the character set.',
  'Choose a line break in a live reading. Fit the type around it. Compare two settings in real columns. Offer the printable piece beside the last line.',
  'Typeset a full credit reel. Edit a name right on the screen. Carry its width into a full cast list. Use a single end frame to open the specimen.',
  'Walk from a wall title to a label. Try the same words at both distances. Show the real catalogue as a continuous strip of pages.'
];

// The example can change. Keep one usable action and its consequence.
export function pageAction(id,specimen=false){
  if(typeof id!=='string'||!/^[a-z]+-[1-6]$/.test(id))return;
  const [subject,n]=id.split('-');
  if(!Object.hasOwn(examples,subject))return;
  const [sample,action]=examples[subject][n-1].split('|');
  return {
    example:'If the example is open, try '+sample+'. Use evidence or label a concept.',
    pageAction:specimen&&subject==='print'?specimens[n-1]:action
  };
}
