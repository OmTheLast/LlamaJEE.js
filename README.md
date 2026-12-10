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

![On 120 reserved questions, the unchanged base got 66 right and step 30 got 77.](charts/confirmation120.png)

On **120 questions I set aside before testing**, 30 training updates took Qwen3.5-4B from **66 to 77 correct** (16 gained, 5 lost; p = 0.03). [Full report](research/CONFIRMATION120_NATIVE_2026_12_03.md)

**The gain came from finishing and formatting answers, not from better reasoning.** The working score stayed level at 188 vs 187 out of 240. What changed: repetitive working fell from 57 to 46, and invalid final answers from 29 to 22.

A smaller browser test went the other way: 12 vs 10 out of 24 in Chrome, with a 1,280-token limit instead of 4,096. I don't know yet why the two differ. [Browser report](research/FRESH_BROWSER_COMPARISON_2026_11_22.md) · [Both results side by side](charts/comparison.svg)

## How I built the training data

I'm not a JEE expert yet, so AI models wrote and checked the solutions: primary reviewers checked each one against the source paper, and a stronger model took the hard cases. When they disagreed, I held the question back instead of taking a majority vote. Of 300 problem families, 241 passed review; I trained on 30 from a balanced set of 120. No human expert has checked the set yet. [Training data](research/PILOT120_DATASET_2026_10_30.md)

<details>
<summary>Build notes, data and checks</summary>

I kept the original model as a control. I scored the working separately because a correct answer can hide a bad calculation.

Rebuild the charts from the [Chrome data](research/FRESH_BROWSER_COMPARISON_2026_11_22.json) and [Mac data](research/CONFIRMATION120_NATIVE_2026_12_03.json).

```sh
python3 charts/make_confirmation120.py  # Rebuild the 120-question chart
python3 charts/make_comparison.py       # Rebuild the side-by-side chart
npm --prefix web ci                     # Install browser dependencies
npm --prefix web run check              # Test the solver interface and answer checks
```

The tests run without downloading model weights. See the [browser release checks](research/STEP30_BROWSER_RELEASE_2026_11_06.md) for results with the model loaded.

Built with Qwen3.5, MLX, MLX-VLM, ONNX Runtime and Transformers.js. [Model credits and Apache 2.0 terms](README-DETAILS.md).

</details>

[Experiments](EXPERIMENT_HISTORY.md) · [Training data](research/PILOT120_DATASET_2026_10_30.md) · [Solving methods](harnesses/) · [Browser conversion](conversion_lab/) · [Lessons](ISSUES_AND_LESSONS.md)
