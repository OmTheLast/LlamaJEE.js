// All topics share one grammar. The model chooses every variable and expression.
export function graphPrompt(question) {
  return [
    'Solve this JEE physics question as a short calculation graph. Output ONLY plain assignments, one per line.',
    'Choose your own variable names and formulas. First assign the needed numbers, then compute using earlier variables. Last line: answer = expression for the requested blank, including its scale.',
    'Use ASCII names, decimals or 2e-3 notation, + - * / ^ ( ) sqrt abs sinDeg cosDeg pi. Multiply with *. No units, comments, LaTeX, prose or code fences. Never redefine a name. Do not simplify the final expression to a number. The browser will calculate it.',
    'Question:',
    question.trim(),
  ].join('\n');
}
