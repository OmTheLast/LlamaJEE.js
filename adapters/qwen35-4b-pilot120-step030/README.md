<h1 align="center">Qwen3.5-4B · Step 30</h1>

**Run the 4B model with the changes it learned in 30 training updates.**

[Try it in the browser](https://ompatnaik.com/llamajee/) · [Browser package](../../research/STEP30_BROWSER_RELEASE_2026_11_06.md)

This 1.70 MB MLX-VLM adapter needs an Apple Silicon Mac and a separate [3.06 GB base model](https://huggingface.co/mlx-community/Qwen3.5-4B-4bit/tree/0e7ffd5c629ef7719d4cbc04069232580bfa9d9c). The browser uses a separate text-only build.

## Run locally

From this folder, use Python 3.13.11 and the loader below. The first run downloads the pinned base. Expect the answer `3`.

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python load_adapter.py --question 'Compute 1 + 2. Answer only the number.' --max-tokens 32
```

Add `--image question.png` for an image or `--base-dir /path/to/pinned-base --offline` for a cached snapshot. The root loader is for 9B.

## What changed?

| On 24 reused development questions | Original 4B | Step 30 |
|---|---:|---:|
| Correct answers | 15/24 | 19/24 |
| Correct answers with sufficient working | 12/24 | 12/24 |
| Repetitive responses | 8/24 | 11/24 |

Both models used the same [final-answer rules](../../research/PILOT120_ABLATION_2026_11_04.md). The local loader omits those rules. Step 30 got four more answers right, but the count with sufficient working stayed flat. It remains experimental.

Training used 90 exercises from 30 questions. The mix was 60% full solutions, 20% method plans and 20% step checks. Only the final three language layers received rank-4 adapters. The original weights and image encoder stayed fixed.

## Verify it yourself

These checks need Python 3.11 or later and skip the model download.

```sh
python3 load_adapter.py --inspect
python3 -m unittest -v test_package.py
```

Expect 18 tensors and 423,936 finite parameters. Before inference, the loader checks the base files against [revision `0e7ffd5c629ef7719d4cbc04069232580bfa9d9c`](jee_adapter.json).

Adapter SHA-256 · `242e26eb3d61d28983be4cd86fa136cc479fcf86a41e633b2875521523f171cb`

[Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) lists Apache 2.0. This package excludes the base, optimizer state and exam materials.
