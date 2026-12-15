// Fastest Nested JSON Flattener to Dotted CSV
//
// Strategy (chosen by benchmarking several designs on synthetic
// log/wide/arrays/deep/text/numbers/practice-shaped inputs):
//   * JSON.parse the whole input (a hand-written scanner was slower).
//   * Walk each row once, resolving key paths through a segment tree:
//     each tree node caches its children by single key, its full dotted
//     column name, and its column index, so repeated paths never rebuild
//     or re-hash long dotted strings. Leaf columns are registered by full
//     name, so a dotted key ("a.b") and a nested path (a -> b) merge into
//     one column. All dictionaries are prototype-free, so keys such as
//     __proto__ and constructor behave as ordinary names.
//   * Cells are formatted (and CSV-quoted) during the walk and stored as
//     flat [columnIndex, cell, ...] pairs per row.
//   * Column names are sorted with JavaScript's default string order,
//     mapped to final positions, and each row is emitted by filling a
//     reused cells array and joining it natively.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const NEEDS_QUOTE = /[",\n\r]/; // for header names
const NEEDS_QUOTE_NO_DQUOTE = /[,\n\r]/; // when '"' is already ruled out

function quoteField(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + (s.indexOf('"') < 0 ? s : s.replaceAll('"', '""')) + '"';
}

// Quote a string cell: a double quote alone already forces quoting, so
// check for it first and only scan for the other triggers when absent.
function quoteString(s) {
  if (s.indexOf('"') >= 0) return '"' + s.replaceAll('"', '""') + '"';
  if (NEEDS_QUOTE_NO_DQUOTE.test(s)) return '"' + s + '"';
  return s;
}

function formatCell(v) {
  const t = typeof v;
  if (t === 'string') return quoteString(v);
  if (t === 'number' || t === 'boolean') return '' + v;
  if (v === null) return '';
  // Array: compact JSON text, never flattened. Two or more items mean a
  // comma is present, so quoting is certain; only '"' doubling is in doubt.
  const s = JSON.stringify(v);
  if (v.length > 1) {
    return '"' + (s.indexOf('"') < 0 ? s : s.replaceAll('"', '""')) + '"';
  }
  return quoteString(s);
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let inputName = '';
for (const name of readdirSync(inputDir)) {
  if (name.endsWith('.in')) { inputName = name; break; }
}
const rows = JSON.parse(readFileSync(inputDir + '/' + inputName, 'utf8'));

const names = []; // provisional column index -> dotted name
const nameIndex = Object.create(null); // dotted name -> provisional index
// Segment-tree node: [childrenByKey, columnIndex, fullDottedName]
const root = [Object.create(null), -1, ''];
const rowPairs = new Array(rows.length);

function walk(obj, node, pairs) {
  const kids = node[0];
  for (const key in obj) {
    const v = obj[key];
    let child = kids[key];
    if (child === undefined) {
      child = [Object.create(null), -1, node[2] ? node[2] + '.' + key : key];
      kids[key] = child;
    }
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, child, pairs);
    } else {
      let idx = child[1];
      if (idx < 0) {
        idx = nameIndex[child[2]];
        if (idx === undefined) {
          idx = names.length;
          nameIndex[child[2]] = idx;
          names.push(child[2]);
        }
        child[1] = idx;
      }
      pairs.push(idx, formatCell(v));
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  walk(rows[i], root, pairs);
  rowPairs[i] = pairs;
}

// Default sort: UTF-16 code-unit order over the whole dotted name.
const sorted = names.slice().sort();
const perm = new Array(names.length); // provisional index -> final position
for (let j = 0; j < sorted.length; j++) perm[nameIndex[sorted[j]]] = j;

const columnCount = names.length;
let out = '';
for (let j = 0; j < columnCount; j++) {
  if (j > 0) out += ',';
  out += quoteField(sorted[j]);
}
out += '\n';

const cells = new Array(columnCount);
for (let i = 0; i < rowPairs.length; i++) {
  cells.fill('');
  const pairs = rowPairs[i];
  for (let p = 0; p < pairs.length; p += 2) {
    cells[perm[pairs[p]]] = pairs[p + 1];
  }
  out += cells.join(',') + '\n';
}

writeFileSync(outputDir + '/' + inputName.slice(0, -3) + '.out', out);
