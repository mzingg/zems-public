# ZEMS Identity

The visual identity of the ZEMS suite as design tokens, together with the ZEMS mark. The tokens cover colour,
typography, spacing, sizes and shadows in a light and a dark scheme. They use the W3C Design Tokens Community Group
(DTCG) format (format module 2025.10). This module is pure data: no code, no build steps. It is the single source every
ZEMS surface styles itself from.

## Files

| File                          | Content                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `tokens/base.json`            | Scheme-independent tokens: font families, text styles, spacing, radius, sizes  |
| `tokens/scheme.light.json`    | Colour and shadow tokens, light scheme (the default)                           |
| `tokens/scheme.dark.json`     | Colour and shadow tokens, dark scheme (same token paths as light)              |
| `zems_identity.resolver.json` | DTCG resolver manifest: the base set plus a `scheme` modifier (`light`/`dark`) |
| `logo/zems-mark.svg`          | The ZEMS mark: a square accent tile with a white Z, the same in both schemes   |

## Using the tokens

Consumers read the files straight from this folder, either by relative path inside the monorepo or from a git checkout
outside it. Load the base file, then overlay the scheme file. Run from this directory:

```js
import {readFileSync} from 'node:fs';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

for (const scheme of ['light', 'dark']) {
  const tokens = {...read('tokens/base.json'), ...read(`tokens/scheme.${scheme}.json`)};
  console.log(scheme, tokens.color.accent.$value.hex, tokens.shadow.flyout.$value[0].color.alpha);
}
console.log(read('tokens/base.json').typography.display.$value.fontSize);
// light #2563eb 0.3
// dark #60a5fa 0.8
// { value: 3.2, unit: 'rem' }
```

The top-level merge is enough because colour and shadow live only in the scheme files; the general contract is a
per-token deep merge. The token files use a small DTCG subset, and a reader needs no more. The files hold groups and
tokens (a token has `$value`), with `$type` on groups only and no aliases today. The types are `color` (read `hex`, plus
`alpha` in a shadow layer), `dimension` (`px` or `rem`), `fontFamily`, `typography` (all five members, always) and
`shadow` (an array of layers).
