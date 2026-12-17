# Contributing to Taste Skill

Please keep each pull request focused. Describe what broke, how to reproduce it and what you checked. For a visual change, show the same page before and after at desktop and phone widths. Remove private details from screenshots and logs.

[Report security issues privately](https://github.com/Leonxlnx/taste-skill/security/advisories/new). For ideas or questions, use [Discussions](https://github.com/Leonxlnx/taste-skill/discussions).

## Where to start

- [Design instructions](skills/taste-skill/SKILL.md) point to the optional guides and tools. Keep the first read short.
- [Taste Copywriting](skills/taste-copywriting/SKILL.md) also ships in the design skill. Keep its body identical to [the writing guide](skills/taste-skill/references/writing.md).
- [Scripts](skills/taste-skill/scripts) use Node 22 or later without runtime packages. Update the command help when you change an option.
- [Tests](tests) cover the portable ZIPs, the full kit and the installers. For installer changes, include Windows Git Bash and preserve unrelated skills on uninstall.

## Local checks

Run these from the repository root with Node 22 or later. Only the frontmatter check needs the YAML package.

```sh
npm install --ignore-scripts --no-save --no-package-lock yaml@2.6.1
node tests/frontmatter.mjs
node tests/text-encoding.mjs
node tests/security-static.mjs
node tests/pack.mjs
```

Add or run a test for the behavior you changed. See [the workflow](.github/workflows/check-skills.yml) for the full list. Run `node tests/kit-clean.mjs` with Chrome, Edge or Chromium when you change page models or their browser checks.

Leave version numbers and release files to the release process.
