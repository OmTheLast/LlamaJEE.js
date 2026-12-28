// Pass a JSON array of first-draft strings on standard input. Emit counts only.
const { readFileSync } = require('node:fs');
const { extract } = require('./motion.js');
const drafts = JSON.parse(readFileSync(0, 'utf8'));
if (!Array.isArray(drafts) || drafts.some(d => typeof d !== 'string')) {
  throw new TypeError('Expected a JSON array of strings.');
}
const counts = { drafts: drafts.length, equalsSign: 0, accepted: 0 };
for (const text of drafts) {
  if (text.includes('=')) counts.equalsSign++;
  try {
    extract(text);
    counts.accepted++;
  } catch (error) {
    if (error.constructor !== Error) throw error;
  }
}
console.log(JSON.stringify(counts));
