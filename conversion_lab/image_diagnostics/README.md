# What changed in the image answers?

**The original 9B model missed both test images.** Compressing the model again changed one wrong answer to another.

| Generated image | Correct | Original MLX | First ONNX export |
|---|---:|---:|---:|
| 2 + 3 | 5 | 4 | 6 |
| 8 − 1 | 7 | 2 | 2 |

These tests measure conversion fidelity. The original errors remain unexplained. [Full comparison](../../research/EXPORT09B03_IMAGE_DIAGNOSTICS.md) · [Measurements](SUMMARY.json)

## Inspect the checks

The scripts need the original `src/jee` layout, [prototype dependencies](../browser_proto/), MLX helpers and macOS Arial. Supply the pinned upstream and MLX weights separately.

Generate images first. Record the original outputs before testing the decoder. Keep memory and time limits and count only completed runs.

The HTML test covers one projection. Serve its original weights, test arrays and ONNX Runtime Web locally. [See the full export](../original_quantization/).
