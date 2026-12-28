// Keep both parts of the runtime at the same pinned version as the 4B worker.
import './model.worker.js';
import * as ort from 'onnxruntime-web/webgpu';
import moduleUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';

ort.env.wasm.wasmPaths = {
  mjs: new URL(moduleUrl, self.location.href).href,
  wasm: new URL(wasmUrl, self.location.href).href,
};
