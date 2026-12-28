// A graph is a sequence of scalar definitions. Only earlier nodes can be read.
// The question and any reference answer are deliberately absent from this API.
const functions = new Map([
  ['sqrt', Math.sqrt], ['abs', Math.abs],
  ['sinDeg', x => Math.sin(x * Math.PI / 180)],
  ['cosDeg', x => Math.cos(x * Math.PI / 180)],
]);
const identifier = /^[A-Za-z_][A-Za-z_0-9]*$/;
const numeral = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/;
const literal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/;

function expression(source, values, fail) {
  const scanner = /\s*(\*\*|[()+*\/^-]|(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*)/y;
  const inputs = new Set(), tokens = [];
  while (scanner.lastIndex < source.length) {
    const match = scanner.exec(source);
    if (!match) fail('Unsupported symbol');
    if (tokens.push(match[1]) > 192) fail('Expression too long');
  }
  let index = 0;
  function take(token) {
    if (tokens[index] !== token) return false;
    index++;
    return true;
  }
  function finite(x) {
    if (!Number.isFinite(x)) fail('Value outside the finite real numbers');
    return x;
  }
  function group() {
    const x = sum();
    if (!take(')')) fail('Expected closing parenthesis');
    return x;
  }
  function atom() {
    if (take('(')) return group();
    const token = tokens[index++];
    if (!token) fail('Expected value');
    if (numeral.test(token)) return finite(Number(token));
    if (token === 'pi') return Math.PI;
    if (functions.has(token)) {
      if (!take('(')) fail('Expected opening parenthesis');
      return finite(functions.get(token)(group()));
    }
    if (!identifier.test(token)) fail('Expected a number or name');
    if (!values.has(token)) fail('Unknown name ' + token);
    inputs.add(token);
    return values.get(token);
  }
  function signedPower() {
    if (take('-')) return -signedPower();
    if (take('+')) return signedPower();
    const x = atom();
    return take('^') || take('**') ? finite(x ** signedPower()) : x;
  }
  function product() {
    let x = signedPower();
    while (true) {
      if (take('*')) x = finite(x * signedPower());
      else if (take('/')) x = finite(x / signedPower());
      else return x;
    }
  }
  function sum() {
    let x = product();
    while (true) {
      if (take('+')) x = finite(x + product());
      else if (take('-')) x = finite(x - product());
      else return x;
    }
  }
  const value = sum();
  if (index !== tokens.length) fail('Unexpected token ' + tokens[index]);
  return { value, inputs: [...inputs] };
}

export function calculateGraph(text, overrides = new Map()) {
  if (typeof text !== 'string' || text.length > 8192) throw Error('Expected up to 8192 characters');
  const nodes = [], values = new Map();
  for (const [i, source] of text.split(/\r?\n/).entries()) {
    if (!source.trim()) continue;
    const fail = message => { throw Error('Line ' + (i + 1) + ' — ' + message); };
    if (nodes.length >= 64) fail('Too many assignments');
    const parts = source.split('=').map(part => part.trim());
    const [name, formula] = parts;
    if (parts.length !== 2 || !identifier.test(name) || !formula) fail('Expected name = expression');
    if (name === 'pi' || functions.has(name)) fail('Reserved name ' + name);
    if (values.has(name)) fail('Repeated name ' + name);
    const result = expression(formula, values, fail);
    const editable = name !== 'answer' && literal.test(formula);
    if (overrides.has(name)) {
      if (!editable || !Number.isFinite(overrides.get(name))) fail('Expected a finite input');
      result.value = overrides.get(name);
    }
    values.set(name, result.value);
    nodes.push({ name, formula, editable, ...result });
  }
  if (nodes.at(-1)?.name !== 'answer') throw Error('Last assignment must define answer');
  for (const name of overrides.keys()) if (!values.has(name)) throw Error('Unknown input ' + name);
  const used = new Set(['answer']);
  for (let i = nodes.length - 1; i >= 0; --i) {
    const node = nodes[i];
    node.used = used.has(node.name);
    if (node.used) for (const dep of node.inputs) used.add(dep);
  }
  return { nodes, value: values.get('answer'), linked: used.size > 1 };
}
