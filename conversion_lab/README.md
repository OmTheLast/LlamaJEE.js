# Run the 9B model in a browser

**[Open the solver](https://ompatnaik.com/llamajee/) and choose a 9B checkpoint.** Text downloads total about 5.69 GB. Image support adds 1.84 GB and remains experimental.

| To see how it works | Start here |
|---|---|
| Run the released model | [Browser code](../web/) · [Model files](https://huggingface.co/OmTheLast/LlamaJEE-9B-ONNX-WebGPU) |
| See why the export changed | [First prototype](browser_proto/) · [Image tests](image_diagnostics/) |
| Check the final export | [Original 4-bit weights](original_quantization/) |

## Convert a training adapter

Convert the changes learned at Reliable01 step 60 from MLX to Hugging Face PEFT. The base model stays untouched.

<details>
<summary>Run the converter</summary>

Run from the repository root with Python, NumPy and `safetensors`. The output directory must be new.

```sh
python conversion_lab/convert_mlx_lora_to_peft.py \
  --source adapters/reliable01-step060/adapter.safetensors \
  --settings adapters/reliable01-step060/jee_adapter.json \
  --output peft-reliable01-step060-v1 \
  --base-model Qwen/Qwen3.5-9B \
  --base-revision c202236235762e1c871ad0ccb60c8ee5ba337b9a
```

</details>

Expect 18 tensors, a config and a manifest. The converter checks layer coverage and tests the transposed matrices on random inputs. Rank 4 and scale 2 give `lora_alpha=8`.

[Compare outputs](../research/EXPORT09B01_STAGE_B_RESULT.md) before merging the adapter. Browser use still requires ONNX export.
