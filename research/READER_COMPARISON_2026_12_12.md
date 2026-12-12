# Four ways to read a JEE question

**Direct images worked best among the three automatic routes.** Qwen3.5-4B answered 19 of 24 questions correctly from the image. Its score fell to 14 when it first wrote a transcription and to 11 when a separate model read the image.

A checked text version scored 21. It included reviewed descriptions of diagrams and required preparation. It shows what was possible with a prepared input.

| Input to the same solver | Correct on first response | Correct after recovery | Correct with sufficient working | Faithful transcriptions |
|---|---:|---:|---:|---:|
| A · Direct image | 13 | 19 | 14 | — |
| B · Qwen reads first | 11 | 14 | 11 | 18 |
| C · LFM3-VL reads first | 8 | 11 | 5 | 8 |
| D · Checked text | 13 | 21 | 19 | — |

All counts are out of 24. A faithful transcription preserves the task, values, signs, units, options and visual relationships. The supported count requires a correct answer, a valid method and enough correct steps to establish it.

## What changed on the same questions

- Qwen's reading pass fixed two misses and lost seven answers the direct route had right.
- The LFM3-VL 2B reader fixed one and lost nine. Six of its 11 correct answers followed a transcription error. Just one of those six had sufficient working.
- Checked text fixed three and lost one. It produced 19 supported answers, up from 14 with direct images.

Both automatic readers lost essential detail on the same five questions. Each depended on a drawing, such as a circuit, a chemical structure or a measuring scale. An accurate copy of the words alone could leave the problem incomplete.

## How the comparison ran

The same frozen 4-bit Qwen3.5-4B step-30 solver ran all 96 attempts in native MLX. The 24 reused development questions included four per subject in each of JEE Main and Advanced. Each automatic reader received the source image and up to 1,024 tokens. The solver then started a new response from the unedited transcription, with no image. Every route received the same answer format and option labels.

The H0 harness allowed 4,096 tokens for a solution. On 45 drafts that hit the limit it asked for a final answer in up to 96 more tokens. The image and checked-text routes both scored 13 on the first response. They recovered six and eight correct answers respectively.

The direct image score matched the earlier 19/24 total, but the prompt changed to match this comparison and two questions switched outcomes. The checked text reproduced all 24 earlier drafts.

The review used masked route labels for working and transcription quality. These are automated judgments. Wording, formatting and image access changed together. This small comparison cannot isolate the cause of each miss or predict browser performance. No weights or website defaults changed.

[Aggregate data and timing](./READER_COMPARISON_2026_12_12.json) · [Earlier error review](./FIRST_ERRORS_2026_12_12.md) · [Experiment history](../EXPERIMENT_HISTORY.md)
