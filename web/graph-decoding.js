// Restrict syntax and references only. No question, units or physics rules enter the filter.
const calls = ['sqrt','abs','sinDeg','cosDeg'];
const reserved = new Set([...calls, 'pi']);
const namePattern = /^[A-Za-z_][A-Za-z_0-9]*$/;
const numberPattern = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

function expressionAllowed(body, names, partial) {
  let needValue = true, needOpen = false, depth = 0, count = 0;
  const scan = /[ \t]*(\*\*|[()+*\/^-]|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*)/y;
  while (scan.lastIndex < body.length) {
    const start = scan.lastIndex;
    const piece = scan.exec(body);
    if (!piece) {
      const rest = body.slice(start).trimStart();
      if (!rest) break;
      return partial && needValue && !needOpen && rest === '.';
    }
    if (++count > 192) return false;
    const token = piece[1];
    if (needOpen && token !== '(') return false;
    if (needValue) {
      if (token === '(') { depth++; needOpen = false; }
      else if (token === '-' || token === '+') continue;
      else if (numberPattern.test(token)) {
        if (partial && /^[eE][+-]?$/.test(body.slice(scan.lastIndex))) return !/[eE]/.test(token);
        needValue = false;
      } else if (calls.includes(token)) needOpen = true;
      else if (token === 'pi' || names.has(token)) needValue = false;
      else return partial && scan.lastIndex === body.length &&
        [...names,...reserved].some(s => s.startsWith(token));
    } else if (token === ')' && depth > 0) depth--;
    else if (['+','-','*','/','^','**'].includes(token)) needValue = true;
    else return false;
  }
  return partial || (!needValue && !needOpen && depth === 0);
}

export function graphAllowed(text, end = false) {
  if (text.length > 8192 || /[^\t\n -~]/.test(text)) return false;
  const lines = text.split('\n');
  const names = new Set();
  for (let i = 0; i < lines.length; ++i) {
    const line = lines[i].trimStart();
    const partial = !end && i === lines.length - 1;
    if (!line) continue;
    if (names.has('answer') || names.size === 64) return false;
    const split = line.indexOf('=');
    const name = (split < 0 ? line : line.slice(0,split)).trimEnd();
    if (!namePattern.test(name)) return false;
    if (partial && split < 0 && name === line) return true;
    if (reserved.has(name) || names.has(name)) return false;
    if (split < 0) return partial;
    if (!expressionAllowed(line.slice(split+1), names, partial)) return false;
    names.add(name);
  }
  return !end || names.has('answer');
}

// Keep greedy decoding. If the highest score fails, search the remaining vocabulary
// in descending order, using the same lowest-ID tie break as the model.
export function graphChoice(scores, top, prefix, decode) {
  const accepts = id => {
    if (id === 248044 || id === 248046) return graphAllowed(prefix, true);
    const next = decode(id);
    return next.length > prefix.length && next.startsWith(prefix) && graphAllowed(next);
  };
  if (accepts(top)) return top;
  const heap = new Uint32Array(scores.length);
  let size = 0;
  for (let i=0; i<scores.length; i++) {
    if (i !== top && Number.isFinite(scores[i])) heap[size++] = i;
  }
  const better = (a,b) => scores[a] > scores[b] || (scores[a] === scores[b] && a < b);
  function sink(i) {
    while (2*i+1 < size) {
      let child = 2*i+1;
      if (child+1 < size && better(heap[child+1],heap[child])) child++;
      if (!better(heap[child],heap[i])) break;
      const tmp = heap[i]; heap[i] = heap[child]; heap[child] = tmp;
      i = child;
    }
  }
  for (let i=(size>>1)-1; i>=0; i--) sink(i);
  while (size) {
    const id = heap[0];
    if (accepts(id)) return id;
    heap[0] = heap[--size];
    sink(0);
  }
  throw Error('No available token can continue this calculation.');
}
