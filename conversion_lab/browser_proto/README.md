# First 9B browser prototype

**Chrome and the CPU produced the same 271 tokens on a text problem.** Both answered 6 for an image of 2 + 3. The original model answered 4. The [released version](../original_quantization/) keeps the original 4-bit weights.

[Results and failed checks](../../research/EXPORT09B02_BROWSER_PROTOTYPE.md) · [Measurements](summary.json)

## Reproduce the prototype

<details>
<summary>Set up the files and run the checks</summary>

Use an isolated Python environment with the [recorded versions](package-versions.json). Under `data/jee/training/next01/export09b01/`, place Qwen3.5-9B revision `c202236235762e1c871ad0ccb60c8ee5ba337b9a` in `upstream-bf16/` and the [converted adapter](../#convert-a-training-adapter) in `peft-reliable01-step060-v1/`. These inputs require separate setup.

From the repository root, set a time limit for each process. The first two commands compare individual layers against Transformers and ONNX Runtime.

```sh
cd conversion_lab/browser_proto
python export09b_layer_probe.py --layer 29 --version v3 --accuracy-level 0
python export09b_layer_probe.py --layer 31 --version v3 --accuracy-level 0
python export09b_text_proto.py
python run_export09b_text_proto.py --max-new-tokens 384
python export09b_vision_probe.py
python make_export09b_image_fixture.py
python run_export09b_text_proto.py --image --max-new-tokens 64
```

</details>

The exporter writes to `data/jee/training/next01/export09b02/`. Resume only with matching source, configuration, adapter and file hashes. Use a new version for changed inputs.

## Check Chrome

Serve only a test folder with the HTML pages, exported folders, ONNX Runtime Web in `runtime/`, Transformers.js in `transformers/` and the matching tokenizer JSON files in `tokenizer/`. Open `export09b_text_browser.html`. Add `?image=1` for the fixed 384 × 384 image prepared in Python.

The browser has a stop control and a ten-minute limit. Peak memory was unmeasured. This prototype uses Qwen3.5-specific shapes, the Transformers implementation and ONNX Runtime's quantizer. Upstream licenses apply.
