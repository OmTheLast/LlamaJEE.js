# Does a transcript help the image solver?

**The image alone scored 19/24. Adding Qwen’s own transcription scored 17/24.** The combined input fixed three misses and lost five previously correct answers. The direct image remains the reference.

| Result on the same 24 questions | Image | Image and transcript |
|---|---:|---:|
| Correct on first response | 13 | 13 |
| Drafts that reached the limit | 11 | 10 |
| Correct after a separate submission, among those drafts | 6 | 4 |
| Total correct | 19 | 17 |
| Correct with sufficient working | 13 | 14 |
| Drafts with repeated work | 14 | 10 |

## Did the image help when the transcript was wrong?

On six questions with missing or incorrect details, the [earlier transcript-only run](READER_COMPARISON_2026_12_12.md) got one right. The combined input got three right and the image alone got four. In one circuit question, the solver repeated a wiring error from the transcript and still picked the right option.

The extra text and the cross-check instruction changed together. The results cannot tell which one caused an individual gain or loss.

## Comparison details

The frozen Qwen3.5-4B step-30 model ran locally in MLX on 24 reused development questions. Each new solve received the original image and its saved, unedited Qwen transcription. The image took priority in a conflict. The H0 harness allowed 4,096 tokens and a separate 96-token submission only when the draft reached its limit. The original image responses were reused unchanged.

An automated review scored the working again with route labels hidden. One borderline image response lost working credit for an incorrect physical assumption. Using its earlier grade would put both routes at 14 supported answers. The earlier review flagged 11 image drafts for repetition, so the apparent reduction is also sensitive to grading. The answer scores come from the same frozen grader.

This small trial measured native performance. No training or browser changes were made.

[Aggregate counts](HYBRID_INPUT_2026_12_12.json) · [Experiment history](../EXPERIMENT_HISTORY.md)
