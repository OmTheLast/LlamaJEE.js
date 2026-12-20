# When the model gives a value instead of an option

**The original solver stayed at 21/24.** A format check recovered seven responses across three questions in the method experiment. The separate browser replay stayed at 10/24. No correct answer was lost.

| Saved responses, 24 per row | Correct before → after | Correct with sufficient work | Changed |
|---|---:|---:|---:|
| Plain H0 | 21 → 21 | 19 → 19 | 0 |
| Independent method | 12 → 14 | 9 → 11 | 2 |
| Neutral reminder | 13 → 15 | 7 → 9 | 2 |
| Named method | 14 → 17 | 12 → 15 | 3 |
| Separate browser set | 10 → 10 | 8 → 8 | 0 |

## What the check does

For a single choice, a numeric result such as 41 can identify option 3 if that is the only option showing 41. The check requires an explicit numeric answer, a complete list of decimal choices and an exact match. It leaves the answer alone if the number could also be a label or an option position. A wrong calculation can still pick a wrong option.

Of 12 invalid responses in the [method experiment](METHOD_SELECTION_2026_12_16.md), seven met the rule. Three others could be read as either labels or values, and two gave numbers in a label field. All 84 valid native responses were preserved.

## What this establishes

The first four rows reuse the same 24 checked questions with frozen Qwen3.5-4B step 30. The [browser comparison](FRESH_BROWSER_COMPARISON_2026_11_22.md) uses 24 other development questions and different generation settings. None of its eight single-choice responses had the target format error. Both sets had been used before.

The check ran on saved text before scoring, with no answer key or extra model calls. The original grader and working assessments were retained. Chrome and Node agreed on all 120 saved responses. This measures answer handling only. The live solver is unchanged.

## Try the optional check

Pass a completed H0 result and its visible question to [checkH0Submission](../harnesses/submission.js). It returns the proposed text, a change flag and a reason. The original result stays intact.

~~~js
import { checkH0Submission } from './harnesses/submission.js';

const proposal = checkH0Submission(question, result);
console.log(proposal.changed, proposal.reason, proposal.text);
~~~

[Tests](../harnesses/tests/submission.test.js) · [Aggregate results](SUBMISSION_FORMAT_2026_12_20.json) · [Experiment history](../EXPERIMENT_HISTORY.md)
