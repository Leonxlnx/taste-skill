// Draw fresh objects for every editor. A task may need none of these.
import './help.mjs';
import { hoopoe } from './mascot-flight.mjs';
import { shell } from './mascot-swim.mjs';
import { bellows } from './mascot-metal.mjs';
import { moth } from './mascot-forest.mjs';
import { atlas } from './mascot-fold.mjs';
import { mole } from './mascot-marks.mjs';

export function drawings() {
  return [
    { art:hoopoe(), use:'Pick up a letter. Let the bill meet the paper before it rises.' },
    { art:shell(), use:'Show a hidden detail. The pearl looks out as the shell opens.' },
    { art:bellows(), use:'Expand a row. The crocodile rolls as its folds open.' },
    { art:moth(), use:'Switch a light on. The moth spreads its wings and then rests.' },
    { art:atlas(), use:'Open a guide. The house stands up from a folded page.' },
    { art:mole(), use:'Inspect a detail. The mole lifts the lens to its eye.' },
  ];
}
