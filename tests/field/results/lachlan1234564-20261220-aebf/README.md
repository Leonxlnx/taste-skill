# Taste Skill field study

**25 of 25 sites complete** with 87 linked subpages. 0 incomplete, 0 failed and 0 unstarted. All 50 sampled task runs passed. The archive includes 125 comparison views and 25 three-frame interactions. The weekly cutoff was not reached.

[Results commit](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/commit/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a) · [Gallery](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/tree/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof#middle-sections) · [HTML](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/index.html) · [Run locally](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/tree/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a#open-the-gallery-locally) · [Manifest](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/manifest.json)

## Setup and reproduction

Check out `codex/v2.6.1` at `c3f24d92206b4e84deb523789c72688c9a051e5c`. With Node 24.16.0 run `node tools/pack.mjs`, then `node tests/field/blind-25.mjs` with `--check`, `plan`, `brief ID` and `gallery` separately. Verify and extract the new ZIP labelled 2.6.0. Give each fresh builder its brief, local skill and matched inputs where applicable. Keep the prescribed commands and seeds. Use GPT-6.3 Astra with persistent reasoning, identical tools and one first handoff per ID.

```sh
git clone --branch dev --single-branch https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf.git study
git -C study switch --detach 0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a
python3 -m http.server 8000 --bind 127.0.0.1 --directory study
```

Open the [local gallery](http://127.0.0.1:8000/) in a clean browser. Follow the [protocol](https://github.com/Leonxlnx/taste-skill/blob/c3f24d92206b4e84deb523789c72688c9a051e5c/tests/field/blind-25.md) or [replay the checks](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/tree/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/review) in isolated Chrome at 1440 × 900 and 390 × 844, 1×.

## Findings

**Measured**

- [03 and 20](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/review/style-options.json) paired `--views` with `--media film` and `--media model` respectively. The [validator](https://github.com/Leonxlnx/taste-skill/blob/c3f24d92206b4e84deb523789c72688c9a051e5c/skills/taste-skill/scripts/style.mjs#L463-L465) rejected both commands before writing files. In the same runs, 03 switched to `photo` and 20 dropped `--views`.
- [Each matched set](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/comparisons.md) kept one direction across its three wordings. The guesthouses (01, 12, 22) used Salon, the shops (07, 16, 21) Light and the APIs (05, 11, 25) Instrument.
- [10](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/10/checks.json) had one pixel of scroll. The gallery uses workflow states, with [literal positions](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/tree/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/10) saved separately. Changing riders and resolving a delay preserved 12 deliveries and 31.9 km.
- [24](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/24/checks.json) exported [eight WebVTT cues](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/24/coast-revised.vtt). Chrome parsed all eight at both widths. The revised cue ran from 3.850 to 6.450 seconds.

**Reviewer impression** — I preferred [22](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/22/middle.jpg) for comparing room prices and [12](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/12/phone.jpg) for checking step-free access. [01](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a/proof/01/middle.jpg) used that space for breakfast, an inclusion shared by all rooms.

## Limits

I saw the generator and [recorded ratings](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/blob/2db6f1c6d0a93f2ddc7f9130f357d55872059be4/review/ratings.json) before opening the plan. T3 trimmed the briefs’ final newline. In 01–04 the upstream protocol and empty gallery were briefly accessible. No peer work was present. The phone was emulated. [Setup and asset exceptions](https://github.com/lachlan1234564/taste-field-25-lachlan1234564-20261220-aebf/tree/0d3e8942c4b1bc3b6082b12ccfdfcaf7326c2b2a#method-and-rights) are documented. One build per wording per subject cannot establish a universal winner.
