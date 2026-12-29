// Wall time in the worker. Inspect metadata only, without forcing extra GPU reads.
function phase() {
  return {
    passes: 0, setupMs: 0, layersMs: Array(32).fill(0), headsMs: Array(16).fill(0),
    readMs: 0, searchMs: 0, decodeMs: 0, streamMs: 0, elapsedMs: 0,
  };
}

export class InferenceProfile {
  constructor(layerTypes, entered) {
    this.layerTypes = layerTypes;
    this.entered = entered;
    this.input = phase();
    this.output = phase();
    this.windows = [];
    this.samples = {};
  }

  begin(pos, reading) {
    this.current = reading ? this.input : this.output;
    this.current.passes++;
    const index = Math.floor(pos / 128);
    this.window = this.windows[index] ??= { passes: 0, linearMs: 0, fullMs: 0 };
    this.window.passes++;
    this.sample = pos === 0 || (pos + 1) % 128 === 0 ? pos + 1 : 0;
  }

  layer(i, elapsed, tensors) {
    this.current.layersMs[i] += elapsed;
    const linear = this.layerTypes[i] === 'linear_attention';
    this.window[linear ? 'linearMs' : 'fullMs'] += elapsed;
    if (this.sample) this.observe(linear ? 'linear' : 'full', tensors);
  }

  observe(group, tensors) {
    const sample = this.samples[this.sample] ??= {};
    if (!sample[group]) {
      sample[group] = Object.fromEntries(Object.entries(tensors).map(([name, tensor]) =>
        [name, { location: tensor.location, type: tensor.type, size: tensor.size }]));
    }
  }
}
