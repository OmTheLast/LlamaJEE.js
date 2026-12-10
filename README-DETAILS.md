---
license: apache-2.0
base_model: mlx-community/Qwen3.5-9B-4bit
pipeline_tag: image-text-to-text
tags:
  - mlx
  - lora
  - qwen3.5
  - jee
  - experimental
---

<h1 align="center">Qwen3.5-9B adapters</h1>

**Compare five training checkpoints with the original 9B model on the same 12 JEE questions.**

[Try the browser solver](https://ompatnaik.com/llamajee/) · [Download the MLX adapters](https://huggingface.co/OmTheLast/jee-solver-experimental-mlx-adapters)

The local loader needs an Apple Silicon Mac. The browser uses a [separate WebGPU package](research/EXPORT09B04_ORIGINAL_BROWSER_RELEASE.md). Image reading is experimental.

## Try a checkpoint

Each adapter stores the changes learned during training. The original model weights and image encoder stayed fixed.

| Where | First step |
|---|---|
| Desktop browser | Choose the original 9B model or one of the five checkpoints. Load it and enter a question. |
| Apple Silicon Mac | Follow the [local lab setup](local_lab/README.md) or run the command below from the repository root. |
| Without a download | Compare the [scores](history.csv) and [training charts](charts/README.md). |

The command downloads the pinned base and streams a solution. The expected displacement is **9 m**.

```sh
python -m pip install -r local_lab/requirements.txt
python load_mlx.py --adapter reliable01-step060 --question "A particle starts from rest and accelerates at 2 m/s^2 for 3 s. Find its displacement."
```

## What changed with training?

**The 16-layer adapter got one more answer right but lost three points for its working.** None of the five checkpoints met the rule for replacing the original model.

![Correct answers and points for working on the same 12 questions](charts/latest_tradeoffs.png)

A family is one source question and its exercises. Layers are the parts of the language model that received adapters. Each step is one training update.

| Checkpoint | Families | Layers | Correct | Working | Hit token limit |
|---|---:|---:|---:|---:|---:|
| Original 9B | — | — | 7/12 | 17/24 | 5 |
| `reliable01-step030` | 30 | 3 | 7/12 | 16/24 | 4 |
| `reliable01-step060` | 30 | 3 | 7/12 | 18/24 | 5 |
| `reliable01-step090` | 30 | 3 | 7/12 | 17/24 | 5 |
| `coverage16-step060` | 30 | 16 | 8/12 | 14/24 | 2 |
| `data60-step060` | 60 | 3 | 7/12 | 16/24 | 5 |

[Raw scores](history.csv) · Rebuild with `python3 charts/make_charts.py` from the repository root with Matplotlib installed.

<details>
<summary>How to read the scores</summary>

All six runs used Validation01, seed 0, temperature 0, a 4,096-token limit and a 240-second deadline. Each valid solution earned two points, partial working earned one and invalid working earned zero. These ratings lack independent expert review.

A tie on correct answers required at least 21/24 for working. Reliable01 used rank-4 LoRA, a way to train small adjustments to the last three language layers. Its best working score was 18/24 at step 60.

The training sets balanced JEE Main and Advanced across physics, chemistry and mathematics. Repeated use of these 12 questions for selection limits what the scores tell you about new questions. An [earlier step-60 run](EXPERIMENT_HISTORY.md) tied the base on a separate 29-question test.

</details>

## Check the files

The [loader](load_mlx.py) checks the adapter hash, tensor names and shapes against the [release manifest](release.json) and the selected adapter’s `jee_adapter.json`. The files use MLX-VLM’s format and require the matching base. The tested versions were MLX 0.32.2 and MLX-VLM 0.7.1.

The [MLX base](https://huggingface.co/mlx-community/Qwen3.5-9B-4bit/tree/8b2b98c00a6b4d291155e4890773ca8f769aee53) and [upstream Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) list Apache 2.0. The archive excludes base weights, optimizer state and exam materials.

[Project overview](README.md) · [Training history](EXPERIMENT_HISTORY.md) · [9B retrospective](TRAINING_RETROSPECTIVE.md) · [Browser conversion](conversion_lab/README.md) · [4B step 30](adapters/qwen35-4b-pilot120-step030/README.md)
