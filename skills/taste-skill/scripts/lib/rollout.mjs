// An unsuccessful build need not affect visitors. Keep the two
// decisions apart. Which revision handled the request? What changed?
import './help.mjs';

export const releaseStudies=[
  'Open on a single URL. Follow it into the build serving the request.',
  'Hold one request still. Slide its new reply over the last good one.',
  'Start inside the failed check. Pull back to show the release it ran on.',
  'Give both revisions room. Move the live marker and run the same check.',
  'Open the changed line of code to show its effect on a visitor.'
];

export function rollout(s){
  // Ignore a hosting instruction on an unrelated project.
  const deploy=s.replace(/ deploy (?:it |(?:the )?(?:website|site|docs) )?(?:on|to|via|über) (?!production )\w+(?= )/g,' ');
  if(!/ (?:deploy(?:s|ed|ing|ments?)?|ci cd|gitops|(?:software|service|code|web|failed) releases?|release (?:tools?|monitor|management)|rollouts?|bereitstellungen?|production|went live) /.test(deploy)||
     !/ (?:roll ?backs?|roll (?:\w+ ){1,3}back|revert (?:\w+ ){0,4}release|undo (?:a )?deploy\w*|which (?:commit|version) is live|last good (?:release|revision)|(?:back to|to|restoring) (?:the |an? )?(?:previous|earlier|known good|old) (?:deploy\w*|version|build|revision|commit)|zurück(?:rollen|setzen|spielen)|version wiederherstellen|rückgängig) /.test(s)||
     / (?:database|backups?|editor|netcode|release notes|cookie|factory|payment|course) /.test(s))return;
  return {
    id:'trigger',hits:['deployment'],key:'release',
    idea:'Which build is live? Show one request before any chart.',
    test:'Rehearse a switch. Check the revision and the response. Keep this local.',
    studies:releaseStudies.map((study,key)=>({study,key})),
    path:[
      'Keep the URL and history. Change which version answers.',
      ['1234567','3124567','6123457'],'12',
      'open|Release|Show the active revision at reading size. Label a rehearsal.',
      'wide|Request|Keep the address and active revision together.',
      'detail|Response|Locate the same revision in the response. Did the failed release serve traffic?',
      'pair|Difference|Inspect the change against a working release.',
      'work|Rollback|Preview the target. Rehearse the switch on confirmation. Offer reset.',
      'spread|Check|Run the same check again. Verify the version and outcome.',
      'work|Setup|Link the repository to the first deploy. Use the named provider’s official mark.',
      'rows|Scope|Explain limits. Use stated prices and project counts when supplied.',
      'finish|Start|Keep real setup separate from the demo.'
    ]
  };
}
