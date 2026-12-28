// Coefficients are ordered by increasing power of time, in SI units.
// The tokenizer accepts a small math notation only. No script evaluation.
'use strict';
const Motion = (() => {
  const fail = message => { throw new Error(message); };
  function polynomial(input) {
    const tokens = input.match(/sin|cos|\d+(?:\.\d+)?|[^\s]/g) || [];
    if (tokens.length > 80) fail('Use a shorter equation.');
    let index = 0;
    const take = token => tokens[index] === token && (++index > 0);
    function product() {
      let result = [1, 0, 0];
      do {
        let term;
        const token = tokens[index++];
        if (token === '(') {
          term = sum();
          if (!take(')')) fail('Close each parenthesis.');
        } else if (token === 'sin' || token === 'cos') {
          // Only accept a literal angle with an explicit degree sign.
          if (!take('(')) fail('Use parentheses for the angle.');
          const angle = tokens[index++];
          if (!/^\d/.test(angle) || Number(angle) > 360 || !take('°') || !take(')')) {
            fail('Use a constant angle in degrees, such as sin(30°).');
          }
          const radians = Number(angle) * Math.PI / 180;
          term = [token === 'sin' ? Math.sin(radians) : Math.cos(radians), 0, 0];
        } else if (token === 't') term = [0, 1, 0];
        else if (/^\d/.test(token)) term = [Number(token), 0, 0];
        else fail('Use numbers, t, signs, products, squares or sine and cosine of a degree angle.');
        if (term.some(x => Math.abs(x)>1e6)) fail('Coefficient out of range.');
        if (take('^')) {
          if (!take('2')) fail('Only squared terms are supported.');
          term = multiply(term, term);
        }
        result = multiply(result, term);
      } while (take('*') || ['t', '(', 'sin', 'cos'].includes(tokens[index]));
      return result;
    }
    function multiply([a,b,c], [d,e,f]) {
      if (c*f || b*f || c*e) fail('Use a quadratic height function.');
      const coefficients = [a*d, a*e+b*d, a*f+b*e+c*d];
      if (!coefficients.every(x => Math.abs(x) <= 1e6)) fail('Coefficient out of range.');
      return coefficients;
    }
    function sum() {
      let sign = take('-') ? -1 : 1;
      let result = product().map(x => sign*x);
      while (['+', '-'].includes(tokens[index])) {
        sign = tokens[index++] === '+' ? 1 : -1;
        const term = product();
        result = result.map((x,i) => x + sign*term[i]);
      }
      return result;
    }
    const coefficients = sum();
    if (index !== tokens.length) fail('Unexpected notation. Try the example format.');
    return coefficients;
  }

  function parse(line) {
    if (line.length > 240) fail('Equation too long.');
    const normalized = line.trim().replace(/^\\\[([\s\S]*)\\\]$/, '$1')
      .replace(/^\\\((.*)\\\)$/, '$1').replace(/^\$\$(.*)\$\$$/, '$1')
      .replace(/^\$(.*)\$$/, '$1').trim()
      .replace(/−/g, '-').replace(/²|\^\{2\}/g, '^2')
      .replace(/\\(?:cdot|times)|×|·/g, '*').replace(/\\geq?|≥/g, '>=')
      .replace(/\\(?:quad|,|;|left|right)/g, ' ').replace(/_\{([12])\}/g,'_$1');
    const match = normalized.match(/^y(?:_?([12]))?\s*\(\s*t\s*\)\s*=\s*([^,;]+?)(?:\s*[,;]\s*t\s*>=\s*(\d+(?:\.\d+)?))?$/);
    if (!match) fail('Use y(t) = … or y1(t) and y2(t), one per line. Add , t >= 1 for a delay.');
    const start = Number(match[3] || 0);
    const [a,b,c] = polynomial(match[2]);
    const height = t => (c*t+b)*t+a;
    const velocity = t => b+2*c*t;
    if (!(c < 0 && start <= 120)) fail('Use downward acceleration and a start within 120 s.');
    const initial = height(start);
    if (initial < -1e-8) fail('Height starts below ground. Check the launch time.');
    const apex = Math.max(start, -b/(2*c));
    const top = height(apex);
    // Use the descending root. A release moving down can have its vertex before launch.
    const v = velocity(start);
    const landing = v < 0
      ? start + 2*initial/(Math.sqrt(v*v-4*c*initial)-v)
      : apex + Math.sqrt(top/(-c));
    if (!(top >= 0.01 && top <= 10000 && landing <= 120 && landing-start >= 0.05))
      fail('Use a flight of at least 0.05 s, up to 120 s and a peak of 0.01–10,000 m.');
    return {id: match[1] || '1', a,b,c,start,apex,top,end:landing,height,velocity};
  }

  function crossings(p,q) {
    const a = p.c-q.c, b = p.b-q.b, c = p.a-q.a;
    const d = b*b-4*a*c;
    let roots = [];
    if (!a && b) roots = [-c/b];
    if (a && d >= 0) {
      const k = -0.5*(b+(b < 0 ? -1 : 1)*Math.sqrt(d));
      roots = d === 0 ? [-b/(2*a)] : [k/a,c/k];
    }
    return roots.filter(t => t > Math.max(p.start,q.start) && t < Math.min(p.end,q.end))
      .sort((x,y) => x-y);
  }

  function scene(source) {
    const lines = source.trim().split(/\r?\n/).filter(line => line.trim());
    if (!lines.length || lines.length > 2) fail('Enter one or two height functions.');
    const paths = lines.map(parse).sort((p,q) => p.id-q.id);
    if (paths.length === 2 && paths[0].id === paths[1].id) fail('Use distinct labels y1(t) and y2(t).');
    return {paths, meetings: paths.length === 2 ? crossings(...paths) : [],
      duration: Math.max(...paths.map(p => p.end)), top: Math.max(...paths.map(p => p.top))};
  }

  // Only read whole equation lines. Never guess which conflicting draft to use.
  function extract(draft) {
    if (draft.length > 65536) fail('Paste a shorter passage.');
    const lines = draft.split(/\r?\n/).filter(line =>
      /^\s*(?:\${1,2}|\\\[|\\\()?\s*y(?:_?(?:\d+|\{\d+\}))?\s*\(\s*t\s*\)\s*=/.test(line));
    if (!lines.length) fail('No explicit height function found. Put y(t) = … on its own line.');
    const source = lines.join('\n');
    scene(source);
    return source;
  }
  return {scene, extract};
})();
if (typeof module !== 'undefined') module.exports = Motion;
if (typeof window !== 'undefined') window.LlamaMotion = Motion;
