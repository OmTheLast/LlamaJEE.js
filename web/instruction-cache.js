// Only keep the fixed part of a solver or submission prompt in the current worker.
export function instructionHead(text) {
  const delimiter = text.startsWith('Solve the JEE problem carefully.') ? '\nQuestion:\n'
    : text.startsWith('Use the question and saved draft to submit the supported answer.') ? '\nQUESTION:\n' : null;
  const end = delimiter ? text.indexOf(delimiter) : -1;
  return end > 0 ? text.slice(0, end) : '';
}

// All calls on a model are serialized. A cached pair remains owned by the cache
// when a solve borrows its references as the initial state for the next position.
export class InstructionCache {
  constructor() { this.entries = []; }

  lookup(checkpoint, ids, length) {
    const index = this.entries.findIndex(e => e.checkpoint === checkpoint &&
      e.ids.length === length && e.ids.every((id, i) => id === ids[i]));
    if (index < 0) return null;
    const [entry] = this.entries.splice(index, 1);
    this.entries.push(entry);
    return entry;
  }

  save(checkpoint, ids, states) {
    if (this.entries.length === 4) this.releaseFirst();
    const entry = { checkpoint, ids: ids.slice(), states: states.slice() };
    this.entries.push(entry);
    return entry;
  }

  releaseFirst() {
    const entry = this.entries.shift();
    for (const pair of entry.states) for (const tensor of pair) tensor.dispose();
  }

  clear() { while (this.entries.length) this.releaseFirst(); }
}
