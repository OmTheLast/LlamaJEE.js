# Test four input positions per call

This lab compares single-position and grouped prompt reading. It uses the pinned 4B browser package with all 32 decoder blocks. Allow about 2.11 GiB for additional files. Both sets of weights stay loaded during the experimental solve. Use a disposable checkout and a local web server. Do not upload the model files.

1. Run the control in an unchanged checkout. Use the project's normal web dependencies. Build in `web` with `VITE_PROFILE_4B=1 VITE_GPU_STATE_4B=1 VITE_GPU_KV_4B=1 VITE_REUSE_4B=1 VITE_QWEN4B_MODEL_ROOT=/weights/ npm run build`. Serve the built site with the pinned package available at `/weights/`.
2. In a clean copy, run `python3 labs/grouped-input/group_layers.py /path/to/package /path/to/new-directory` from the repository root. The exporter was tested with ONNX 1.20.1. It checks each layer against the model manifest and writes 32 additional files. Make those files available under the same local `/weights/` route alongside the originals.
3. Run `git apply --check labs/grouped-input/grouped-input.patch` and then `git apply labs/grouped-input/grouped-input.patch` in that copy. Add `VITE_GROUPED_4B=1` to the control build command. Serve the resulting site in a fresh WebGPU browser session.
4. Use identical 4B step 30 prompts, H0 and a 768-token limit in the same order. Compare `harness.stages[].generatedIds` on worker completion. Check `profile.groups` on each grouped stage and verify `profile.reused` agrees with the control. Compare reading, generation, loading and memory separately. Stop if any generated token differs.

The patch changes the experimental copy only. It groups independent projections and keeps the four state updates in causal order. It uses the original single-position calls for generating output. [See the measurements and limitations](../../research/GROUPED_INPUT_2027_01_01.md).
