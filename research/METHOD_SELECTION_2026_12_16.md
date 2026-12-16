# Does naming the method help?

**The named method scored 14/24. A neutral reminder scored 13, and independent choice scored 12.** All three required a method and first step before solving. The [earlier plain prompt](READER_COMPARISON_2026_12_12.md) scored 21/24 on the same checked texts. The plain prompt remains the reference.

| On 24 questions | Suitable method | Valid start | Correct before recovery | Final correct | Supported | Hit limit |
|---|---:|---:|---:|---:|---:|---:|
| Independent choice | 24 | 13 | 10 | 12 | 9 | 5 |
| Neutral reminder | 24 | 13 | 11 | 13 | 7 | 7 |
| Named method | 22 | 12 | 13 | 14 | 12 | 4 |

A supported answer has enough correct working to justify it. Two named-method openings were unclear. A valid start required a concrete first step that fit the given facts.

## What changed

- The named method fixed four misses and lost three correct answers against the reminder. The reminder had already identified a suitable approach on all four gains. Only one of those four gained a clearly valid first step.
- All three versions failed the submission format on the same four multiple-choice questions. In 10 of those 12 responses the number matched the text of the correct option, but the test required its label. Scores are unchanged.
- The named method led on supported answers. Under a stricter review that withheld disputed working credit, the totals were 9, 6 and 8 in table order. The lead over independent choice depends on those judgments.

## How to read the result

The frozen Qwen3.5-4B mixed step-30 model ran in MLX on 24 reused development questions. Each version had 4,096 tokens and a separate 96-token submission only at the limit. The 72 drafts triggered 16 extra calls. Automated reviewers rated openings before seeing full solutions, with version labels hidden. A separate grader checked the answers.

The earlier run used the same text, weights and settings. Its 21 correct answers included eight from recovery, with 19 supported in the earlier review. The added opening instructions changed the prompt in all three new versions. The comparison across runs cannot isolate why scores fell. This small test gives no reliable case for an automatic method selector. No weights or browser settings changed.

[Aggregate counts](METHOD_SELECTION_2026_12_16.json) · [Experiment history](../EXPERIMENT_HISTORY.md)
