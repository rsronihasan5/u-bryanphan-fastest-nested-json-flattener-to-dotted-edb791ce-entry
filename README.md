# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rsronihasan5/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rsronihasan5/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![Node.js 22](https://img.shields.io/badge/node-22-green)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow)](./LICENSE)

Entry for the make.fun bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce):
flatten a JSON array of objects into one CSV table, least CPU time wins.

## How it works

- `main.ts` is a one-line shim importing `main.mjs` (Node.js 22 runs it as
  `node main.ts`).
- The single input file in `/input` (or `$MAKEFUN_INPUT_DIR`) is read and
  parsed with `JSON.parse`; the table is written to the matching `.out`
  file in `/output` (or `$MAKEFUN_OUTPUT_DIR`).
- Nested plain objects are flattened with dotted column names
  (`user.name`, `a.b.c`); arrays stay as compact JSON text, `null` and
  missing fields are empty cells, and an empty object names no column.
- Columns are every dotted name any row has, sorted in JavaScript's
  default string order (UTF-16 code units). A dotted key (`"a.b"`) and the
  same nested path share one column.
- CSV fields are quoted exactly when they contain a comma, double quote,
  LF, or CR, with inner quotes doubled; every line ends with one LF.

## Speed notes

Designs were benchmarked on synthetic log, wide-sparse, arrays, deep,
text, numbers, and practice-shaped inputs. The winning design walks each
row once through a segment tree that caches each key path's dotted name
and column index (so repeated paths never rebuild or re-hash long names),
formats and quotes cells during the walk, stores flat
`[columnIndex, cell, ...]` pairs per row, then fills a reused cells array
in sorted-column order and joins it natively; when columns were
first seen already in sorted order the emit loop skips the permutation
lookup entirely. Prototype-free dictionaries
keep keys like `__proto__` and `constructor` ordinary.

## License

MIT — see [LICENSE](./LICENSE).
