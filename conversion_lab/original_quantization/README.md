# Keep the original 9B weights

**[Use the browser model](https://ompatnaik.com/llamajee/) or [inspect its files](https://huggingface.co/OmTheLast/LlamaJEE-9B-ONNX-WebGPU).** The export keeps the original MLX 4-bit values, scales and offsets. It applies the training adapter separately, without retraining.

The [release checks](../../research/EXPORT09B04_ORIGINAL_BROWSER_RELEASE.md) matched the original output token for token in 18 of 18 CPU runs and 10 of 10 Chrome runs at the same calculation precision. That includes [two wrong image answers](../image_diagnostics/).

## Inspect the export

The model manifest lists the source revision, adapter and file hashes, and input shapes. The [browser code](../../web/) uses ONNX Runtime WebGPU and the Transformers.js tokenizer.

These scripts assume the original folder layout, with the project root two levels up. A fresh clone lacks the download records, original adapter layout and prepared test inputs. See the [prototype helpers](../browser_proto/) and [image tests](../image_diagnostics/) for dependencies.

Keep the recorded source versions. If you change paths or inputs, start in a new export directory. The exporter rejects a resumed run when the source changes.
