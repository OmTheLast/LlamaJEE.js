# Where the 4B solver went wrong

**In 32 of 43 misses, the solver misread the question or used the wrong concept or method.** It often repeated itself, but repetition was the first clear breakdown in only three cases.

This review covers every miss from the [120-question Mac image test](CONFIRMATION120_NATIVE_2026_12_03.md). The unchanged Qwen3.5-4B scored 66/120. After 30 training updates it scored 77/120. Both scores stand.

## First mistake in each missed answer

| First breakdown | Chemistry | Maths | Physics | Total | Also repeated work |
|---|---:|---:|---:|---:|---:|
| Wrong concept, assumption or method | 10 | 2 | 8 | **20** | 15 |
| Misread symbol, diagram or question | 4 | 4 | 4 | **12** | 7 |
| Error applying a rule or doing a calculation | 1 | 1 | 2 | **4** | 3 |
| Correct solution submitted in an invalid format | 0 | 3 | 1 | **4** | 3 |
| Repeated work without advancing | 0 | 2 | 1 | **3** | 3 |
| **Total** | **15** | **12** | **16** | **43** | **31** |

Each question appears once in the total. The last column overlaps those counts. The test included 40 questions per subject. There were 16 misses on Main and 27 on Advanced.

## What the totals hide

- **Repetition was a warning sign.** It appeared in 31 misses and 15 correct answers. Of the 31 misses, 25 had a reading, method or calculation problem. In one case the solver put two extra factors inside an exponent, then kept checking an earlier calculation.
- **A rejected answer often had a deeper problem.** Of 22 invalid submissions, 16 also had the wrong answer. Six expressed the right answer, but only four had enough correct working to support it. Two of those four repeated or appended an answer. The other two omitted a required field after running out of space.
- **Most misses were shared.** The base model also missed 38 of the 43 questions, including all 12 classified as reading errors at step 30. The two versions could have failed for different reasons. Of the five answers lost after training, two were submission errors, two were calculation errors and one was a method error.

## How the review worked

The review compared each original image, saved draft, final submission and answer key. The first consequential mistake determined the label. A slip corrected before it affected the solution did not count. A response that solved the problem and then broke the submission rules counted as a delivery failure.

This was an automated review with the scores visible. Nine labels had medium confidence. Switching all nine to their recorded alternatives still leaves 32 cases in the two largest categories combined. The original optics wording caveat remains. A mismatch with the printed question alone cannot identify which part of the model caused it.

These counts describe one checkpoint and one test. They cannot predict how many answers a retry would fix. No additional training, generation or browser evaluation ran.

[Counts by exam, answer format and confidence](FIRST_ERRORS_2026_12_12.json) · [Original scores](CONFIRMATION120_NATIVE_2026_12_03.json)
