// Optional request to the same 4B response. Keep the original problem unchanged.
export function withMotion(prompt) {
  const marker = '\nQuestion:\n';
  const index = prompt.indexOf(marker);
  if (index < 0) throw new Error('The question section is missing.');
  return prompt.slice(0, index) + [
    '',
    'For a projectile or free fall under constant gravity, start WORK with a separate plain text line:',
    'y(t) = H + V*t - K*t^2',
    'Replace H, V and K with decimal numbers. H is the initial height above the landing level in metres, V is the initial vertical velocity in m/s (resolve the launch angle), K is half of g. Use the launch level as zero for a level flight. If g is omitted, state an assumption of 9.8 m/s².',
    'Use no LaTeX or units on that line. Skip the line for drag, other forces or insufficient data. Then solve the actual question.',
  ].join('\n') + prompt.slice(index);
}

// Compact alternative to the standard five-section opening.
export function equationFirst(prompt) {
  const index = prompt.indexOf('\nQuestion:\n');
  if (index < 0) throw new Error('The question section is missing.');
  const context = prompt.slice(0, index).split('\n').slice(1, 4);
  const question = prompt.slice(index + '\nQuestion:\n'.length);
  const heightGiven = /\b\d+(?:\.\d+)?\s*(?:metres?|meters?|m)\b(?!\s*(?:\/|s\b|per\b|²))/i.test(question.split(/(?:^|\s)\([1Aa]\)\s/)[0]);
  return [
    'Solve briefly. FIRST LINE for an ideal projectile or free fall must be a numeric equation in plain text:',
    heightGiven ? 'y(t) = H + V*t - K*t^2' : 'y(t) = V*t - K*t^2',
    heightGiven ? 'Use only a stated initial height H above landing level. Otherwise H is zero.' : 'Measure displacement from the launch level. The constant term must be zero.',
    'Substitute numbers. V = initial vertical velocity, K = half of gravity. SI units. Resolve angles. If unspecified assume g = 9.8. No units or LaTeX on that line. If unsupported, symbolic or affected by drag, skip it.',
    'Then use four short lines, no restatement:',
    'PLAN: one idea',
    'WORK: calculation for the requested quantity',
    'CHECK: check units or result',
    'FINAL_ANSWER: option or value with units',
    ...context,
  ].join('\n') + prompt.slice(index);
}
