# Which words stay in a narrow header?

A check on the repeated tiny stacks in the opening previews, December 2026.
For each of three groups in the public field study, order distinct hosts
by SHA-256 of `top` + the local observation ID. Compare the first 60
usable pairs at 1360 × 850 and 390 × 844. Inspect the same narrow top band
at each width. Count one dominant reading per size. Drop the pair when
either band is ambiguous or obstructed. This leaves 109 of 120 referrals
from Awwwards and 54 of 60 other public sites. A missing header here can
be further down the page. These are visual judgements on a convenience
sample. No click rates or performance scores were measured.

| Wide top band | Awwwards | Other |
| --- | ---: | ---: |
| Home, links and a distinct action or utility group | 35 | 29 |
| Home opposite one group | 21 | 5 |
| Contained group | 11 | 6 |
| Centered identity | 12 | 4 |
| Stacked links or multiple lines | 8 | 5 |
| Distributed across the width | 7 | 0 |
| Home and a compact menu | 5 | 2 |
| Integrated into large type or image | 5 | 2 |
| No navigation visible | 5 | 1 |

| Narrow top band | Awwwards | Other |
| --- | ---: | ---: |
| An extra action or utility beside the trigger | 46 | 30 |
| Identity and trigger | 43 | 14 |
| Persistent links or toolbar | 15 | 5 |
| Identity alone | 2 | 5 |
| No navigation visible | 3 | 0 |

## What to try

- In the [Secrid](https://www.awwwards.com/sites/secrid) and
  [53 West 53](https://www.awwwards.com/sites/53west53) samples the
  identity has space on both sides. A visitor can still find the shop
  tools or enquiry on the small screen. Try keeping a useful destination
  exposed if the real label fits beside the menu.
- [Zypsy](https://www.awwwards.com/sites/zypsy-site) and
  [Lesse Studio](https://www.awwwards.com/sites/lesse-studio) give a
  compact stack a counterpart. Check where the name, the utility and
  the picture start. A stack of indistinguishable labels in an otherwise
  empty corner has lost the relationship.
- [QuatreCentQuatre](https://www.awwwards.com/sites/quatrecentquatre)
  compresses the identity itself. Use a short mark only if the project
  provides one. Keep the name readable when space runs out.

For a new brief, test the actual labels, including long place names.
At phone width, follow the focus through the open menu, resize with
a link focused, then go back. Check the same destinations without script.
Do not take these proportions as a distribution to reproduce.

Run `node tests/field/headers.mjs` to check collisions at three text sizes.
Use `node tests/navigation.mjs` to check actual links and the keyboard path.
