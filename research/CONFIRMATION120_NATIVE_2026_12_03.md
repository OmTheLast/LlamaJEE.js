# The 4B adapter delivered more correct answers on 120 reserved questions

3 December 2026. **The unchanged base scored 66/120 (55.0%); original mixed step 30 scored 77/120 (64.2%).** The adapter gained 16 answers and lost five: 11 net gains, or 9.2 percentage points. This tests an existing checkpoint; no new training ran.

This was a native Mac test using question images. It is not a browser accuracy result or a new model release.

![Native base and step 30: exact answers and answers backed by sufficient working](../charts/confirmation120.png)

## What improved, and what did not

| Measurement | Unchanged base | Step 30 |
|---|---:|---:|
| Correct final answers | 66/120 | 77/120 |
| Correct before final-answer recovery | 59/120 | 68/120 |
| Correct with sufficient decisive working | 59/120 | 68/120 |
| Procedure points | 188/240 | 187/240 |
| Sufficient working, regardless of final format | 72/120 | 72/120 |
| Repetitive, unproductive working | 57/120 | 46/120 |
| First responses reaching the token cap | 42/120 | 34/120 |
| Invalid final-answer formats | 29/120 | 22/120 |
| Runtime failures | 0 | 0 |

**The clearest gain is in delivering usable answers.** Eleven of the 16 gains came from cases where the base had an invalid final format; five came from valid but incorrect answers. Of five losses, three became format failures and two became valid wrong answers. An invalid format can coexist with incorrect reasoning, so this breakdown is not a causal diagnosis.

Correct answers with sufficient working increased by 9. Total procedure points changed by -1. Procedure scoring is 0 for invalid or absent working, 1 for a useful approach with a material gap, and 2 for sufficient correct decisive steps. A score of 2 does not certify every extra sentence or check. Working was reviewed with model labels hidden where practical; this is automated review, not external human expert certification.

A secondary review of the intended answer, allowing for formatting defects, found 81/120 correct for the base and 83/120 for step 30. These descriptive judgments do not replace the frozen primary answer score. They help separate scientific content from answer delivery.

## Where the scores changed

| Subject and exam | Base | Step 30 |
|---|---:|---:|
| Chemistry Main | 11/20 | 12/20 |
| Chemistry Advanced | 11/20 | 13/20 |
| Mathematics Main | 11/20 | 14/20 |
| Mathematics Advanced | 13/20 | 14/20 |
| Physics Main | 14/20 | 18/20 |
| Physics Advanced | 6/20 | 6/20 |

Physics Advanced remained 6/20 for both. The models still misread some symbols and diagrams, made method and sign errors, and sometimes reached correct labels through flawed explanations. A higher total does not make the system a reliable JEE tutor.

## What was fixed before testing

The set contained 120 distinct question families: 20 in each subject × Main/Advanced group, with 60 single-choice, 36 multiple-choice and 24 numerical-answer questions. It was reserved before model evaluation. The audit found no known overlap with project training or earlier evaluated families. Its six public source papers also supplied earlier development questions; exposure during Qwen's pretraining is unknown.

Both conditions used the same pinned MLX base, images, prompts, deterministic decoding and H0 policy. The direct response had 4,096 tokens and 300 seconds. Only a token-length stop triggered a 96-token, 90-second final-answer request using that model's own draft. Model order alternated by question. Answers and reference methods stayed outside solver inputs. Each request started a new question context; evaluation did not update weights.

All 240 conditions and 316 generation calls completed. Stage outputs, resume records and final file hashes were checked; no failed call was retried to improve a score. Desktop load varied, so recorded timings are not a controlled speed comparison. Both model objects shared one process, so memory peaks are not separate model-memory benchmarks.

Scoring used fixed official keys and a predeclared format contract, with exact multiple-choice sets and no partial JEE marks. A pre-run numeric guard prevented taking only the first number from a fraction or exponent. Source questions, keys and private review traces are not included in the public package.

## Uncertainty and wording sensitivities

There were 61 answers correct in both conditions and 38 wrong or invalid in both. A paired question bootstrap gave a 95% interval of +1.7 to +16.7 percentage points; the exact paired-binomial two-sided p-value is 0.0266. These summaries do not account for clustering by paper or topic and do not establish full-syllabus accuracy.

Review flagged 2 wording or interpretation caveats. The official-key scores above remain unchanged. Excluding those items symmetrically gives 66/118 and 76/118, a net gain of 10. This is a secondary sensitivity check, not a replacement result or a claim that the official keys are wrong.

## What this means for the project

The answer-gain requirement of six net gains is met. The recorded procedure requirement is eight additional points; this run changed procedure points by -1. The full promotion decision also includes preservation, completion and browser checks; this test does not automatically pass them. The checkpoint remains experimental, with no deployment or default-model change.

The earlier [fresh browser test](FRESH_BROWSER_COMPARISON_2026_11_22.md) remains 12/24 for base and 10/24 for step 30. Its questions, text inputs, runtime and output limits differed. The new native result does not overturn that finding or establish why the results differ. These 120 questions are now used evaluation data and will not be reused as fresh checkpoint-selection evidence.

[Aggregate data and pinned identities](CONFIRMATION120_NATIVE_2026_12_03.json). Rebuild the chart with `python charts/make_confirmation120.py` from the repository root; Matplotlib is required. The chart uses only public aggregates and does not run a model.
