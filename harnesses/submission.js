// Opt-in postprocessing for a completed H0 response. No generation or answer key.
export const SUBMISSION_VERSION = 'single-decimal-v1';

// Normalize the printed decimal as a string. Floating point can merge distinct choices.
function decimal(source) {
  if (typeof source !== 'string' || source.length > 256) return null;
  const s = source.trim().replace(/^−/, '-');
  if (!/^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(s)) return null;
  const [whole, fraction = ''] = s.replace(/^[+-]/, '').split('.');
  const digits = whole.replace(/^0+/, '') || '0';
  const tail = fraction.replace(/0+$/, '');
  const sign = s[0] === '-' && (digits !== '0' || tail) ? '-' : '';
  return sign + digits + (tail ? '.' + tail : '');
}

// Pasted questions must end with a complete, ordered block of four printed choices.
function pastedChoices(statement) {
  if (typeof statement !== 'string' || statement.length > 20000) return null;
  const lines = statement.trim().split(/\r?\n/).map(x => x.trim());
  if (/^Select one option(?: by its printed (?:number|letter))?\.$/i.test(lines.at(-1))) lines.pop();
  if (lines.length < 5 || lines.slice(0, -4).some(s => /^\([A-Za-z0-9]+\)/.test(s))) return null;
  const matches = lines.slice(-4).map(s => /^\(([1-4A-D])\)[ \t]+(.+)$/.exec(s));
  if (!matches.every(Boolean) || !['1234', 'ABCD'].includes(matches.map(m => m[1]).join(''))) return null;
  return Object.fromEntries(matches.map(m => [m[1], m[2]]));
}

// Only the original, two-string numeric object can qualify. Reject duplicate keys,
// including escaped spellings that JSON.parse would otherwise silently overwrite.
function numericField(payload) {
  if (payload.length > 1024) return null;
  try {
    const obj = JSON.parse(payload);
    if (obj?.type !== 'numeric' || typeof obj.value !== 'string' || Object.keys(obj).length !== 2) return null;
    const strings = payload.match(/"(?:\\.|[^"\\])*"/g);
    if (strings?.length !== 4) return null;
    return decimal(obj.value);
  } catch {
    return null;
  }
}

export function repairSubmission(question, text) {
  const keep = reason => ({ changed: false, text, reason });
  if (question?.response_type !== 'single_select') return keep('not-single-select');
  if (typeof text !== 'string' || text.length > 2 * 1024 * 1024) return keep('invalid-text');
  if (text.match(/\bFINAL_ANSWER\b/gi)?.length !== 1) return keep('missing-or-repeated-final');
  const body = text.trimEnd();
  const offset = body.lastIndexOf('\n') + 1;
  const final = /^[ \t]*FINAL_ANSWER:[ \t]*(\{.*\})$/.exec(body.slice(offset));
  const value = final && numericField(final[1]);
  if (value === null) return keep('not-typed-decimal');

  let options = question.options;
  if (options === undefined || (options && typeof options === 'object' && !Array.isArray(options) && !Object.keys(options).length)) {
    options = pastedChoices(question.statement);
  }
  if (!options || typeof options !== 'object' || Array.isArray(options)) return keep('no-options');
  const labels = Object.keys(options).sort();
  if (labels.length < 2 || labels.length > 4) return keep('unsupported-labels');
  const positions = labels.map((_, i) => String(i + 1));
  if (!labels.every((label, i) => label === positions[i]) && !labels.every((label, i) => label === 'ABCD'[i])) return keep('unsupported-labels');
  // The historical submit parser also accepts positions for lettered options.
  if (positions.includes(value)) return keep('label-or-value');
  const values = labels.map(label => decimal(options[label]));
  if (values.includes(null)) return keep('non-decimal-option');
  if (new Set(values).size !== values.length) return keep('duplicate-values');
  const index = values.indexOf(value);
  if (index < 0) return keep('no-exact-match');
  const label = labels[index];
  const answer = JSON.stringify({ type: 'options', selected_options: [label] });
  return { changed: true, text: text.slice(0, offset) + 'FINAL_ANSWER: ' + answer + text.slice(body.length),
    reason: 'unique-decimal-value', value, label };
}

// Keep the original receipts, draft and raw terminal text intact for review.
export function checkH0Submission(question, result) {
  if (result?.mode !== 'h0' || result.status !== 'completed' || result.finishReason !== 'stop') {
    return { changed: false, text: result?.terminalText, reason: 'ineligible-result' };
  }
  return repairSubmission(question, result.terminalText);
}
