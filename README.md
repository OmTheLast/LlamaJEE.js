<h1 align="center">LlamaJEE.js</h1>

**Solve JEE Main and Advanced questions in your browser and see the working behind each answer.**

[Open the solver](https://ompatnaik.com/llamajee/) · [See a sample](assets/solver-preview.png)

Desktop WebGPU · Questions stay on your device · No account or API key · Phone support untested

Built by Om Patnaik · September–December 2026

[![Sample preview of the solver showing a physics question, its answer and the first step](assets/solver-preview.png)](https://ompatnaik.com/llamajee/)

## Try a question

| Where | First step |
|---|---|
| [Browser](web/README.md) | Load **4B** (up to 3.1 GB plus runtime memory). Paste the question and all options. |
| [Apple Silicon Mac](local_lab/README.md#run-it) | Run the **9B** lab to compare saved models on the same question. |

A correct answer can hide a wrong step. Open **Working** to check the method before relying on it.

## Did training help?

![Correct answers on two different tests. Chrome text fell from 12/24 to 10/24. Mac images rose from 66/120 to 77/120.](charts/comparison.svg)

After 30 training updates, Qwen3.5-4B got **2 fewer answers right in [Chrome](research/FRESH_BROWSER_COMPARISON_2026_11_22.md)** and **11 more on the [Mac](research/CONFIRMATION120_NATIVE_2026_12_03.md)**. The tests used different questions. Compare each result with its own base model.

<details>
<summary>Build notes, data and checks</summary>

I kept the original model as a control. I scored the working separately because a correct answer can hide a bad calculation. On the Mac, the working score barely changed, from 188 to 187 out of 240.

Rebuild the chart from the [Chrome data](research/FRESH_BROWSER_COMPARISON_2026_11_22.json) and [Mac data](research/CONFIRMATION120_NATIVE_2026_12_03.json).

```sh
python3 charts/make_comparison.py  # Rebuild the chart
npm --prefix web ci                # Install browser dependencies
npm --prefix web run check         # Test the solver interface and answer checks
```

The tests run without downloading model weights. See the [browser release checks](research/STEP30_BROWSER_RELEASE_2026_11_06.md) for results with the model loaded.

Built with Qwen3.5, MLX, MLX-VLM, ONNX Runtime and Transformers.js. [Model credits and Apache 2.0 terms](README-DETAILS.md).

</details>

[Experiments](EXPERIMENT_HISTORY.md) · [Training data](research/PILOT120_DATASET_2026_10_30.md) · [Solving methods](harnesses/) · [Browser conversion](conversion_lab/) · [Lessons](ISSUES_AND_LESSONS.md)
